// Server-only helpers for the AI Assistant RAG pipeline using Google Gemini API.
const GEMINI_BASE = "https://generativelanguage.googleapis.com/v1beta";
const EMBED_MODEL = "models/gemini-embedding-001"; // supports outputDimensionality: 1536
const CHAT_MODEL = "models/gemini-2.5-flash";

function apiKey() {
  const k = process.env.GEMINI_API_KEY;
  if (!k) {
    throw new Error("AI assistant is not configured. Add GEMINI_API_KEY to your .env file.");
  }
  return k;
}

export async function embedTexts(texts: string[]): Promise<number[][]> {
  const key = apiKey();
  const out: number[][] = [];
  for (let i = 0; i < texts.length; i += 96) {
    const batch = texts.slice(i, i + 96);
    const res = await fetch(`${GEMINI_BASE}/${EMBED_MODEL}:batchEmbedContents?key=${key}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        requests: batch.map((text) => ({
          model: EMBED_MODEL,
          content: { parts: [{ text }] },
          outputDimensionality: 1536,
        })),
      }),
    });
    if (!res.ok) throw new Error(`Embed failed: ${res.status} ${await res.text()}`);
    const json = (await res.json()) as { embeddings: { values: number[] }[] };
    for (const item of json.embeddings) out.push(item.values);
  }
  return out;
}

export async function chatWithContext(
  question: string,
  contextBlocks: string,
  history: { role: string; content: string }[],
) {
  const key = apiKey();
  const system = `You are Campus AI, a study assistant. Answer ONLY using the provided SOURCES. When you use a fact, cite it inline like [1], [2] matching the source numbers. If the sources do not contain the answer, say so briefly. Be concise and clear.`;
  const userMsg = `SOURCES:\n${contextBlocks}\n\nQUESTION: ${question}`;

  const contents = [
    ...history.slice(-6).map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    })),
    { role: "user", parts: [{ text: userMsg }] },
  ];

  const res = await fetch(`${GEMINI_BASE}/${CHAT_MODEL}:generateContent?key=${key}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents,
    }),
  });
  if (!res.ok) throw new Error(`Chat failed: ${res.status} ${await res.text()}`);
  const json = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  return json.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
}

export async function extractTextFromFile(
  bytes: Uint8Array,
  mime: string,
  filename: string,
): Promise<{ page: number | null; text: string }[]> {
  const lower = filename.toLowerCase();
  if (mime === "application/pdf" || lower.endsWith(".pdf")) {
    const { extractText, getDocumentProxy } = await import("unpdf");
    const doc = await getDocumentProxy(bytes);
    const { text } = await extractText(doc, { mergePages: false });
    const pages = Array.isArray(text) ? text : [String(text)];
    return pages
      .map((t, i) => ({ page: i + 1, text: (t || "").trim() }))
      .filter((p) => p.text.length > 0);
  }
  if (mime.includes("word") || lower.endsWith(".docx")) {
    const mammoth = await import("mammoth");
    const { value } = await mammoth.extractRawText({ buffer: Buffer.from(bytes) });
    return [{ page: null, text: value }];
  }
  if (lower.endsWith(".pptx") || mime.includes("presentation")) {
    const JSZip = (await import("jszip")).default;
    const zip = await JSZip.loadAsync(bytes);
    const slideFiles = Object.keys(zip.files)
      .filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n))
      .sort();
    const results: { page: number | null; text: string }[] = [];
    for (let i = 0; i < slideFiles.length; i++) {
      const xml = await zip.files[slideFiles[i]].async("string");
      const text = xml
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim();
      if (text) results.push({ page: i + 1, text });
    }
    return results;
  }
  if (mime.startsWith("image/")) {
    const key = apiKey();
    const b64 = Buffer.from(bytes).toString("base64");
    const res = await fetch(`${GEMINI_BASE}/${CHAT_MODEL}:generateContent?key=${key}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [
              {
                text: "Extract ALL visible text from this image verbatim. If handwritten notes, transcribe them. If diagrams, describe them briefly. Return plain text only.",
              },
              { inlineData: { mimeType: mime, data: b64 } },
            ],
          },
        ],
      }),
    });
    if (!res.ok) throw new Error(`OCR failed: ${res.status}`);
    const json = (await res.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    return [{ page: null, text: json.candidates?.[0]?.content?.parts?.[0]?.text ?? "" }];
  }
  if (mime.startsWith("text/") || lower.endsWith(".txt") || lower.endsWith(".md")) {
    return [{ page: null, text: new TextDecoder().decode(bytes) }];
  }
  throw new Error(`Unsupported file type: ${mime || filename}`);
}

export function chunkText(text: string, maxLen = 900, overlap = 150): string[] {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return [];
  if (clean.length <= maxLen) return [clean];
  const chunks: string[] = [];
  let i = 0;
  while (i < clean.length) {
    let end = Math.min(i + maxLen, clean.length);
    if (end < clean.length) {
      const lastPeriod = clean.lastIndexOf(". ", end);
      if (lastPeriod > i + maxLen * 0.5) end = lastPeriod + 1;
    }
    chunks.push(clean.slice(i, end).trim());
    if (end >= clean.length) break;
    i = end - overlap;
  }
  return chunks;
}
