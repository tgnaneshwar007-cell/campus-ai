import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader, StubBadge } from "@/components/nexora/PageHeader";
import { Button } from "@/components/ui/button";
import {
  FileText,
  Layers,
  Map,
  ListOrdered,
  Download,
  Copy,
  Check,
  RotateCw,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Zap,
} from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/notes")({
  head: () => ({ meta: [{ title: "Notes Engine · Campus AI" }] }),
  component: Notes,
});

type FormatType = "summary" | "flashcards" | "mindmap" | "questions" | "revision" | "formula";

const sampleNotes = {
  topic: "Database Normalization (1NF to BCNF)",
  summary: `# Database Normalization (1NF to BCNF)

Normalization organizes relational database tables to minimize redundancy and prevent insert, update, and delete anomalies.

1. 1NF (First Normal Form): Atomic (indivisible) column values, unique column names, primary key defined.
2. 2NF (Second Normal Form): Already in 1NF + no partial dependency (non-prime attributes depend on the full candidate key).
3. 3NF (Third Normal Form): Already in 2NF + no transitive dependency (for X -> Y, X is a superkey or Y is prime).
4. BCNF (Boyce-Codd Normal Form): For every non-trivial functional dependency X -> Y, X must be a superkey.`,
  flashcards: [
    {
      q: "What constitutes First Normal Form (1NF)?",
      a: "All column values must be atomic (no multi-valued or composite attributes) and each record must have a unique identifier.",
      category: "Basics",
    },
    {
      q: "What is a Partial Dependency (addressed in 2NF)?",
      a: "When a non-prime attribute depends on only a part of a composite candidate key rather than the entire composite key.",
      category: "2NF",
    },
    {
      q: "What is Transitive Dependency (eliminated in 3NF)?",
      a: "An indirect functional dependency where A -> B and B -> C, causing A -> C through non-key attribute B.",
      category: "3NF",
    },
    {
      q: "How does BCNF differ from 3NF?",
      a: "In BCNF, for every functional dependency X -> Y, X MUST be a superkey. 3NF allows Y to be a prime attribute, while BCNF does not.",
      category: "BCNF",
    },
  ],
  mindmap: {
    name: "Database Normalization",
    children: [
      {
        name: "1NF: Atomic Values",
        children: [{ name: "No multi-valued attributes" }, { name: "Primary key established" }],
      },
      {
        name: "2NF: Full Functional Dependency",
        children: [
          { name: "Eliminates partial dependency" },
          { name: "Crucial for composite keys" },
        ],
      },
      {
        name: "3NF: No Transitive Dependency",
        children: [
          { name: "X is superkey OR Y is prime" },
          { name: "Eliminates indirect dependencies" },
        ],
      },
      {
        name: "BCNF: Strict 3NF",
        children: [
          { name: "Determinant must be superkey" },
          { name: "Lossless join decomposition" },
        ],
      },
    ],
  },
  questions: [
    {
      mark: 2,
      q: "Define partial dependency with a brief example.",
      ans: "Partial dependency occurs when a non-prime attribute depends on only part of a composite candidate key. Example: In Table(StudentID, CourseID, StudentName), StudentName depends only on StudentID.",
    },
    {
      mark: 5,
      q: "Differentiate between 3NF and BCNF with functional dependencies.",
      ans: "In 3NF, for X -> Y, either X is a superkey OR Y is a prime attribute. In BCNF, X must ALWAYS be a superkey. Every BCNF relation is in 3NF, but not all 3NF relations are in BCNF.",
    },
  ],
  revision: [
    "1NF = Atomic values only (no lists or sets inside cells).",
    "2NF = 1NF + No partial dependency on composite keys.",
    "3NF = 2NF + No transitive dependency (non-key -> non-key).",
    "BCNF = 3NF + Every determinant must be a Super Key.",
    "Decomposition must preserve Lossless-Join property.",
  ],
  formula: [
    {
      title: "Attribute Closure",
      eq: "X+ = { A | X -> A implied by F }",
      desc: "All attributes functionally determined by X under functional dependency set F.",
    },
    {
      title: "Lossless Join (Binary)",
      eq: "(R1 ∩ R2 -> R1) OR (R1 ∩ R2 -> R2)",
      desc: "Decomposition of R into R1 and R2 is lossless if their intersection is a superkey in either relation.",
    },
  ],
};

function Notes() {
  const [activeFormat, setActiveFormat] = useState<FormatType>("summary");
  const [cardIndex, setCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    let content = "";
    if (activeFormat === "summary") content = sampleNotes.summary;
    else if (activeFormat === "revision") content = sampleNotes.revision.join("\n• ");
    else if (activeFormat === "flashcards")
      content = sampleNotes.flashcards.map((f) => `Q: ${f.q}\nA: ${f.a}`).join("\n\n");
    else if (activeFormat === "questions")
      content = sampleNotes.questions.map((q) => `[${q.mark} Marks] ${q.q}\n${q.ans}`).join("\n\n");
    else content = JSON.stringify(sampleNotes[activeFormat], null, 2);

    navigator.clipboard.writeText(content);
    setCopied(true);
    toast.success("Copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const element = document.createElement("a");
    const file = new Blob([sampleNotes.summary], { type: "text/markdown" });
    element.href = URL.createObjectURL(file);
    element.download = "DBMS_Normalization_Notes.md";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    toast.success("Downloaded notes (.md)");
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        eyebrow="Notes Engine"
        title={sampleNotes.topic}
        subtitle="Structured study formats (summary, flashcards, concept tree, exam Q&A, crash sheet, formulas). For custom document Q&A, use the live AI Assistant."
        actions={<StubBadge label="Curriculum Preview" variant="neutral" />}
      />

      {/* Format Selector & Export */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: "summary", title: "Summary", icon: FileText },
            { id: "flashcards", title: "Flashcards", icon: Layers },
            { id: "mindmap", title: "Concept Tree", icon: Map },
            { id: "questions", title: "Exam Q&A", icon: ListOrdered },
            { id: "revision", title: "Crash Sheet", icon: Zap },
            { id: "formula", title: "Formulas", icon: BookOpen },
          ].map((f) => {
            const active = activeFormat === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  setActiveFormat(f.id as FormatType);
                  setIsFlipped(false);
                }}
                className={`flex items-center gap-2 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-muted-foreground hover:bg-secondary hover:text-foreground"
                }`}
              >
                <f.icon className="h-3.5 w-3.5" />
                {f.title}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleCopy} className="gap-1.5 text-xs">
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-600" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            {copied ? "Copied" : "Copy"}
          </Button>
          <Button variant="outline" size="sm" onClick={handleDownload} className="gap-1.5 text-xs">
            <Download className="h-3.5 w-3.5" />
            Download .md
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="surface-panel min-h-[380px] p-6">
        {activeFormat === "summary" && (
          <div className="whitespace-pre-wrap text-sm leading-relaxed text-foreground">
            {sampleNotes.summary}
          </div>
        )}

        {activeFormat === "flashcards" && (
          <div className="flex flex-col items-center py-4">
            <div className="mb-4 flex w-full max-w-md items-center justify-between text-xs text-muted-foreground">
              <span>
                Card {cardIndex + 1} of {sampleNotes.flashcards.length}
              </span>
              <span className="rounded border border-border bg-secondary px-2 py-0.5 text-[11px] font-medium text-foreground">
                {sampleNotes.flashcards[cardIndex].category}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setIsFlipped(!isFlipped)}
              className="flex h-60 w-full max-w-md cursor-pointer flex-col items-center justify-center rounded-lg border border-border bg-secondary/40 p-8 text-center transition-colors hover:border-primary/40"
            >
              <div className="mb-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                {isFlipped ? "Answer" : "Question"}
              </div>
              <div className="font-display text-base font-medium leading-snug text-foreground">
                {isFlipped
                  ? sampleNotes.flashcards[cardIndex].a
                  : sampleNotes.flashcards[cardIndex].q}
              </div>
              <div className="mt-4 flex items-center gap-1 text-xs font-medium text-primary">
                <RotateCw className="h-3 w-3" /> Click to flip
              </div>
            </button>

            <div className="mt-6 flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setCardIndex((prev) => (prev > 0 ? prev - 1 : sampleNotes.flashcards.length - 1));
                  setIsFlipped(false);
                }}
                className="gap-1 text-xs"
              >
                <ChevronLeft className="h-4 w-4" /> Previous
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  setCardIndex((prev) => (prev + 1) % sampleNotes.flashcards.length);
                  setIsFlipped(false);
                }}
                className="gap-1 text-xs"
              >
                Next <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}

        {activeFormat === "mindmap" && (
          <div className="space-y-4">
            <div className="inline-block rounded-md border border-primary/30 bg-secondary px-4 py-2 font-display text-sm font-semibold text-primary">
              {sampleNotes.mindmap.name}
            </div>
            <div className="grid gap-4 border-l-2 border-border pl-4 md:grid-cols-2 lg:grid-cols-4">
              {sampleNotes.mindmap.children.map((branch, i) => (
                <div
                  key={i}
                  className="space-y-2 rounded-md border border-border bg-background p-4"
                >
                  <div className="text-xs font-semibold text-foreground">{branch.name}</div>
                  {branch.children && (
                    <ul className="space-y-1 pl-4 text-xs text-muted-foreground">
                      {branch.children.map((sub, j) => (
                        <li key={j} className="list-disc">
                          {sub.name}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeFormat === "questions" && (
          <div className="space-y-3">
            {sampleNotes.questions.map((q, idx) => (
              <div
                key={idx}
                className="space-y-2 rounded-md border border-border bg-background p-4"
              >
                <span className="inline-block rounded border border-border bg-secondary px-2 py-0.5 text-[11px] font-medium text-foreground">
                  {q.mark} Marks
                </span>
                <h4 className="text-sm font-semibold text-foreground">{q.q}</h4>
                <p className="rounded bg-secondary/40 p-3 text-xs leading-relaxed text-muted-foreground">
                  {q.ans}
                </p>
              </div>
            ))}
          </div>
        )}

        {activeFormat === "revision" && (
          <ul className="space-y-2.5">
            {sampleNotes.revision.map((rev, i) => (
              <li
                key={i}
                className="flex items-start gap-3 rounded-md border border-border bg-background p-3.5 text-sm"
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-secondary text-xs font-semibold text-primary">
                  {i + 1}
                </span>
                <span>{rev}</span>
              </li>
            ))}
          </ul>
        )}

        {activeFormat === "formula" && (
          <div className="grid gap-4 md:grid-cols-2">
            {sampleNotes.formula.map((f, i) => (
              <div key={i} className="space-y-2 rounded-md border border-border bg-background p-4">
                <div className="text-xs font-semibold text-foreground">{f.title}</div>
                <div className="rounded bg-secondary p-2.5 text-center font-mono text-xs text-primary">
                  {f.eq}
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">{f.desc}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
