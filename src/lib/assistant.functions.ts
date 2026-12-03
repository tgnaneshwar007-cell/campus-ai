import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

const MAX_BYTES = 15 * 1024 * 1024; // 15MB

export const listDocumentsFn = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("assistant_documents")
      .select("id, name, mime, size_bytes, status, error, chunk_count, created_at")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data ?? [];
  });

const UploadInput = z.object({
  name: z.string().min(1).max(255),
  mime: z.string().max(200),
  dataBase64: z.string().min(1),
});

export const uploadDocumentFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => UploadInput.parse(input))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const bytes = Buffer.from(data.dataBase64, "base64");
    if (bytes.byteLength === 0) throw new Error("Empty file");
    if (bytes.byteLength > MAX_BYTES) throw new Error("File too large (max 15MB)");

    const safeName = data.name.replace(/[^\w.-]+/g, "_");
    const storagePath = `${userId}/${Date.now()}_${safeName}`;

    const up = await supabase.storage.from("assistant-docs").upload(storagePath, bytes, {
      contentType: data.mime || "application/octet-stream",
      upsert: false,
    });
    if (up.error) throw new Error(`Upload failed: ${up.error.message}`);

    const ins = await supabase
      .from("assistant_documents")
      .insert({
        user_id: userId,
        name: data.name,
        mime: data.mime,
        size_bytes: bytes.byteLength,
        storage_path: storagePath,
        status: "processing",
      })
      .select("id")
      .single();
    if (ins.error) throw new Error(ins.error.message);
    const docId = ins.data.id;

    try {
      const { extractTextFromFile, chunkText, embedTexts } = await import("./assistant.server");
      const pages = await extractTextFromFile(new Uint8Array(bytes), data.mime, data.name);

      const rows: {
        document_id: string;
        user_id: string;
        chunk_index: number;
        page: number | null;
        content: string;
      }[] = [];
      for (const p of pages) {
        const chunks = chunkText(p.text);
        for (const c of chunks) {
          rows.push({
            document_id: docId,
            user_id: userId,
            chunk_index: rows.length,
            page: p.page,
            content: c,
          });
        }
      }
      if (rows.length === 0) throw new Error("No text extracted from document");

      const embeddings = await embedTexts(rows.map((r) => r.content));
      const insertRows = rows.map((r, i) => ({
        ...r,
        embedding: embeddings[i] as unknown as string,
      }));

      // Insert in batches
      for (let i = 0; i < insertRows.length; i += 100) {
        const batch = insertRows.slice(i, i + 100);
        const { error } = await supabase.from("assistant_chunks").insert(batch as never);
        if (error) throw new Error(error.message);
      }

      await supabase
        .from("assistant_documents")
        .update({ status: "ready", chunk_count: rows.length, error: null })
        .eq("id", docId);
      return { id: docId, chunks: rows.length };
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to process";
      await supabase
        .from("assistant_documents")
        .update({ status: "error", error: msg })
        .eq("id", docId);
      throw new Error(msg);
    }
  });

export const deleteDocumentFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { supabase } = context;
    const { data: doc } = await supabase
      .from("assistant_documents")
      .select("storage_path")
      .eq("id", data.id)
      .single();
    if (doc?.storage_path) {
      await supabase.storage.from("assistant-docs").remove([doc.storage_path]);
    }
    const { error } = await supabase.from("assistant_documents").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

const AskInput = z.object({
  question: z.string().min(1).max(2000),
  history: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(4000) }))
    .max(20)
    .optional(),
});

export const askAssistantFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => AskInput.parse(input))
  .handler(async ({ data, context }) => {
    const { supabase } = context;
    const { embedTexts, chatWithContext } = await import("./assistant.server");

    // Any docs?
    const { count } = await supabase
      .from("assistant_documents")
      .select("id", { count: "exact", head: true })
      .eq("user_id", context.userId)
      .eq("status", "ready");
    if (!count || count === 0) {
      return {
        answer:
          "Upload a document first — I answer only from your uploaded files so I can cite the source.",
        citations: [] as {
          n: number;
          document_id: string;
          name: string;
          page: number | null;
          snippet: string;
        }[],
      };
    }

    const [qEmbedding] = await embedTexts([data.question]);
    const { data: matches, error } = await supabase.rpc("match_assistant_chunks", {
      query_embedding: qEmbedding as unknown as string,
      match_count: 6,
    });
    if (error) throw new Error(error.message);

    const hits = (matches ?? []) as {
      id: string;
      document_id: string;
      chunk_index: number;
      page: number | null;
      content: string;
      similarity: number;
    }[];
    if (hits.length === 0) {
      return {
        answer: "I couldn't find anything relevant in your uploaded documents.",
        citations: [],
      };
    }

    const docIds = Array.from(new Set(hits.map((h) => h.document_id)));
    const { data: docs } = await supabase
      .from("assistant_documents")
      .select("id, name")
      .in("id", docIds);
    const nameById = new Map((docs ?? []).map((d) => [d.id, d.name]));

    const contextBlocks = hits
      .map(
        (h, i) =>
          `[${i + 1}] (${nameById.get(h.document_id) ?? "doc"}${h.page ? `, p.${h.page}` : ""}) ${h.content}`,
      )
      .join("\n\n");

    const answer = await chatWithContext(data.question, contextBlocks, data.history ?? []);

    return {
      answer,
      citations: hits.map((h, i) => ({
        n: i + 1,
        document_id: h.document_id,
        name: nameById.get(h.document_id) ?? "document",
        page: h.page,
        snippet: h.content.slice(0, 220),
      })),
    };
  });
