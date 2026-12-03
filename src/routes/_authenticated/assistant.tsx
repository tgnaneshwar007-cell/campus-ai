import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { PageHeader, StubBadge } from "@/components/nexora/PageHeader";
import { Button } from "@/components/ui/button";
import {
  Send,
  Paperclip,
  FileText,
  Quote,
  Trash2,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Plus,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";
import {
  listDocumentsFn,
  uploadDocumentFn,
  deleteDocumentFn,
  askAssistantFn,
} from "@/lib/assistant.functions";

export const Route = createFileRoute("/_authenticated/assistant")({
  head: () => ({ meta: [{ title: "AI Assistant · Campus AI" }] }),
  component: Assistant,
});

interface Citation {
  n: number;
  document_id: string;
  name: string;
  page: number | null;
  snippet: string;
}

interface Msg {
  role: "user" | "assistant";
  content: string;
  citations?: Citation[];
  isError?: boolean;
}

const INITIAL_MESSAGE: Msg = {
  role: "assistant",
  content:
    "Upload your course PDFs, Word documents, slides, or notes in the sidebar, then ask any question. Answers are grounded in your uploaded documents with inline citations.",
};

const ACCEPT = ".pdf,.docx,.pptx,.txt,.md,.png,.jpg,.jpeg,.webp,application/pdf,image/*";

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.includes(",") ? result.split(",")[1] : result;
      resolve(base64);
    };
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

function Assistant() {
  const qc = useQueryClient();
  const list = useServerFn(listDocumentsFn);
  const upload = useServerFn(uploadDocumentFn);
  const remove = useServerFn(deleteDocumentFn);
  const ask = useServerFn(askAssistantFn);

  const [messages, setMessages] = useState<Msg[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const docsQuery = useQuery({
    queryKey: ["assistant-docs"],
    queryFn: async () => await list(),
  });

  const uploadMut = useMutation({
    mutationFn: async (file: File) => {
      const dataBase64 = await fileToBase64(file);
      return await upload({
        data: {
          name: file.name,
          mime: file.type || "application/octet-stream",
          dataBase64,
        },
      });
    },
    onSuccess: (_res, file) => {
      toast.success(`Uploaded and indexed ${file.name}`);
      qc.invalidateQueries({ queryKey: ["assistant-docs"] });
    },
    onError: (err: Error) => {
      toast.error(err.message || "Upload failed");
    },
  });

  const deleteMut = useMutation({
    mutationFn: async (id: string) => await remove({ data: { id } }),
    onSuccess: () => {
      toast.success("Document removed");
      qc.invalidateQueries({ queryKey: ["assistant-docs"] });
    },
    onError: (err: Error) => {
      toast.error(err.message || "Delete failed");
    },
  });

  const askMut = useMutation({
    mutationFn: async ({ question, history }: { question: string; history: Msg[] }) => {
      return await ask({
        data: {
          question,
          history: history.map((m) => ({ role: m.role, content: m.content })),
        },
      });
    },
    onSuccess: (res) => {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: res.answer, citations: res.citations },
      ]);
    },
    onError: (err: Error) => {
      const msg = err.message || "Failed to query assistant";
      toast.error(msg);
      setMessages((prev) => [...prev, { role: "assistant", content: msg, isError: true }]);
    },
  });

  const handleFiles = (files: FileList | null) => {
    if (!files) return;
    Array.from(files).forEach((f) => uploadMut.mutate(f));
    if (fileRef.current) fileRef.current.value = "";
  };

  const handleSend = () => {
    const q = input.trim();
    if (!q || askMut.isPending) return;

    const historySnapshot = messages.slice(-8);
    setMessages((prev) => [...prev, { role: "user", content: q }]);
    setInput("");
    askMut.mutate({ question: q, history: historySnapshot });
  };

  const docs = docsQuery.data ?? [];

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        eyebrow="AI Study Assistant"
        title="Document-grounded Q&A"
        subtitle="Upload PDFs, DOCX, PPTX, Markdown, or images. Campus AI indexes your files into Supabase pgvector and answers with source citations."
        actions={
          <div className="flex items-center gap-2">
            {messages.length > 1 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setMessages([INITIAL_MESSAGE])}
                className="gap-1.5 text-xs"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Clear Chat
              </Button>
            )}
            <StubBadge label="Gemini RAG" variant="live" />
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div
          className="surface-panel flex h-[560px] flex-col p-4"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleFiles(e.dataTransfer.files);
          }}
        >
          <div className="flex-1 space-y-4 overflow-y-auto p-2">
            {messages.map((m, i) => (
              <div
                key={i}
                className={m.role === "user" ? "flex justify-end" : "flex justify-start"}
              >
                <div
                  className={
                    m.role === "user"
                      ? "max-w-[80%] rounded-lg bg-primary px-4 py-2.5 text-sm text-primary-foreground"
                      : m.isError
                        ? "max-w-[85%] rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
                        : "max-w-[85%] rounded-lg border border-border bg-secondary/50 px-4 py-3 text-sm text-foreground"
                  }
                >
                  <p className="whitespace-pre-wrap leading-relaxed">{m.content}</p>
                  {m.citations && m.citations.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5 border-t border-border pt-2">
                      {m.citations.map((c) => (
                        <span
                          key={c.n}
                          title={c.snippet}
                          className="inline-flex items-center gap-1 rounded border border-border bg-background px-2 py-0.5 text-[11px] font-medium text-primary"
                        >
                          <Quote className="h-3 w-3" /> [{c.n}] {c.name}
                          {c.page ? ` · p.${c.page}` : ""}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {askMut.isPending && (
              <div className="flex justify-start">
                <div className="flex items-center gap-2 rounded-lg border border-border bg-secondary/50 px-4 py-2.5 text-xs text-muted-foreground">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
                  Searching indexed documents…
                </div>
              </div>
            )}
          </div>

          <div className="mt-3 flex items-center gap-2 rounded-md border border-border bg-background px-2.5 py-1.5">
            <input
              ref={fileRef}
              type="file"
              accept={ACCEPT}
              multiple
              hidden
              onChange={(e) => handleFiles(e.target.files)}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              disabled={uploadMut.isPending}
              className="h-8 w-8 text-muted-foreground hover:text-foreground"
              onClick={() => fileRef.current?.click()}
              title="Upload study document"
              aria-label="Upload study document"
            >
              {uploadMut.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Paperclip className="h-4 w-4" />
              )}
            </Button>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Ask a question about your uploaded documents…"
              className="flex-1 bg-transparent px-2 text-sm text-foreground outline-none placeholder:text-muted-foreground"
            />
            <Button
              type="button"
              size="icon"
              className="h-8 w-8 shrink-0"
              onClick={handleSend}
              disabled={askMut.isPending || !input.trim()}
              aria-label="Send message"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <aside className="space-y-4">
          <div className="surface-panel space-y-3 p-5">
            <div className="flex items-center justify-between">
              <div className="text-xs font-semibold text-foreground">Indexed Documents</div>
              <span className="text-xs text-muted-foreground">
                {docs.length} file{docs.length === 1 ? "" : "s"}
              </span>
            </div>

            {docsQuery.isLoading ? (
              <div className="flex items-center gap-2 py-6 text-xs text-muted-foreground">
                <Loader2 className="h-3.5 w-3.5 animate-spin" /> Loading documents…
              </div>
            ) : docsQuery.isError ? (
              <div className="flex items-center gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{(docsQuery.error as Error).message}</span>
              </div>
            ) : docs.length === 0 ? (
              <div className="rounded-md border border-dashed border-border bg-secondary/40 p-4 text-center text-xs text-muted-foreground">
                No documents uploaded yet. Upload a PDF, DOCX, PPTX, TXT, or image.
              </div>
            ) : (
              <div className="max-h-[300px] space-y-2 overflow-y-auto">
                {docs.map((d) => (
                  <div
                    key={d.id}
                    className="flex items-center gap-2 rounded-md border border-border bg-background p-2.5 text-xs"
                  >
                    <FileText className="h-4 w-4 shrink-0 text-primary" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-medium text-foreground" title={d.name}>
                        {d.name}
                      </div>
                      <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                        {d.status === "ready" ? (
                          <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                        ) : d.status === "error" ? (
                          <AlertCircle className="h-3 w-3 text-red-600" />
                        ) : (
                          <Loader2 className="h-3 w-3 animate-spin text-primary" />
                        )}
                        <span>
                          {d.status === "ready" ? `${d.chunk_count} chunks` : d.error || d.status}
                        </span>
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      disabled={deleteMut.isPending}
                      className="h-7 w-7 shrink-0 text-muted-foreground hover:text-destructive"
                      onClick={() => deleteMut.mutate(d.id)}
                      title="Remove document"
                      aria-label="Remove document"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ))}
              </div>
            )}

            <Button
              type="button"
              variant="outline"
              disabled={uploadMut.isPending}
              className="w-full border-border text-xs font-medium"
              onClick={() => fileRef.current?.click()}
            >
              <Plus className="mr-1.5 h-3.5 w-3.5" />
              {uploadMut.isPending ? "Indexing…" : "Upload Document"}
            </Button>
          </div>
        </aside>
      </div>
    </div>
  );
}
