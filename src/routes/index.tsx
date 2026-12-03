import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Sparkles,
  BookOpen,
  ListChecks,
  Calendar,
  LineChart,
  BarChart3,
  ArrowRight,
  GraduationCap,
  CheckCircle2,
} from "lucide-react";

export const Route = createFileRoute("/")({
  component: Landing,
});

const modules = [
  {
    icon: Sparkles,
    title: "AI Study Assistant",
    desc: "Upload PDFs, slides, and notes. Ask questions and get answers with inline page citations.",
    tag: "Gemini RAG",
  },
  {
    icon: BookOpen,
    title: "Notes Engine",
    desc: "Review structured summaries, flashcards, concept trees, exam Q&A, and formula sheets.",
    tag: "Study",
  },
  {
    icon: ListChecks,
    title: "Question Bank",
    desc: "Timed MCQ practice quizzes for DBMS, Operating Systems, and Data Structures.",
    tag: "Practice",
  },
  {
    icon: LineChart,
    title: "Performance Calculator",
    desc: "Estimate semester GPA from internal marks, attendance, assignments, and past CGPA.",
    tag: "Calculator",
  },
  {
    icon: BarChart3,
    title: "Study Analytics",
    desc: "Track weekly study hours, attendance trends, and export CSV reports.",
    tag: "Trends",
  },
  {
    icon: Calendar,
    title: "Study Planner",
    desc: "Built-in Pomodoro focus timer, study goal checklist, and exam schedule.",
    tag: "Planner",
  },
];

function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="border-b border-border bg-background">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <GraduationCap className="h-4 w-4" />
            </div>
            <span className="font-display text-lg font-semibold tracking-tight text-foreground">
              Campus AI
            </span>
          </Link>

          <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
            <a href="#modules" className="transition-colors hover:text-foreground">
              Modules
            </a>
            <a href="#architecture" className="transition-colors hover:text-foreground">
              Architecture
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              to="/auth"
              className="rounded-md px-3.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Sign in
            </Link>
            <Link
              to="/auth"
              className="inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Open Workspace <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="border-b border-border bg-secondary/40">
        <div className="mx-auto max-w-6xl px-6 py-16 md:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-md border border-border bg-background px-3 py-1 text-xs font-medium text-muted-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-sky-accent" />
                Academic Workspace &amp; RAG Study Assistant
              </div>
              <h1 className="mt-5 font-display text-4xl font-semibold leading-tight tracking-tight text-foreground md:text-5xl">
                An organized academic workspace built for college students.
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
                Campus AI combines a document-grounded study assistant with practical semester
                planning, GPA estimation, and core CS exam practice.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  to="/auth"
                  className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  Enter Campus AI <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href="#modules"
                  className="inline-flex items-center gap-2 rounded-md border border-border bg-background px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
                >
                  View Modules
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-lg border border-border bg-background p-5">
                <div className="flex items-center justify-between border-b border-border pb-3">
                  <span className="text-xs font-semibold text-foreground">
                    Document-Grounded Q&amp;A
                  </span>
                  <span className="rounded bg-secondary px-2 py-0.5 text-[11px] font-medium text-primary">
                    Gemini + pgvector
                  </span>
                </div>
                <div className="mt-4 space-y-3 text-xs">
                  <div className="rounded-md border border-border bg-secondary/40 p-3 text-foreground">
                    <span className="font-semibold text-primary">Question:</span> Summarize Strict
                    2PL from my uploaded DBMS notes.
                  </div>
                  <div className="rounded-md border border-border bg-background p-3 leading-relaxed text-muted-foreground">
                    Strict Two-Phase Locking holds all exclusive locks until transaction commit,
                    preventing cascading rollbacks{" "}
                    <span className="rounded bg-secondary px-1.5 py-0.5 text-[11px] font-medium text-primary">
                      [1] DBMS_Unit4.pdf · p.12
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Modules Grid */}
      <section id="modules" className="mx-auto max-w-6xl px-6 py-16">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl font-semibold text-foreground md:text-3xl">
            Workspace Modules
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Seven focused modules for coursework, revision, and semester planning.
          </p>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {modules.map((item) => (
            <div
              key={item.title}
              className="flex flex-col justify-between rounded-lg border border-border bg-card p-5 transition-colors hover:border-primary/40"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-9 w-9 items-center justify-center rounded-md bg-secondary text-primary">
                    <item.icon className="h-4 w-4" />
                  </div>
                  <span className="text-[11px] font-medium text-muted-foreground">{item.tag}</span>
                </div>
                <h3 className="mt-4 font-display text-base font-semibold text-foreground">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Architecture */}
      <section id="architecture" className="border-t border-border bg-secondary/30">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <div className="grid gap-8 md:grid-cols-2 md:items-center">
            <div>
              <h2 className="font-display text-2xl font-semibold text-foreground">
                Built on Supabase &amp; Google Gemini
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Student accounts are protected with Supabase Authentication and Row-Level Security.
                Uploaded course files are chunked, embedded into 1536-dimensional vectors in
                pgvector, and queried directly via Gemini.
              </p>
            </div>
            <ul className="space-y-3 rounded-lg border border-border bg-card p-6 text-sm">
              {[
                "Supabase Authentication (Email/Password & Google OAuth)",
                "Vector similarity search via pgvector (match_assistant_chunks)",
                "Supports PDF, DOCX, PPTX, TXT, Markdown, and image OCR",
                "Responsive workspace built with React, TypeScript & TanStack Start",
              ].map((point) => (
                <li key={point} className="flex items-start gap-2.5 text-foreground">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-background">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-6 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-4 w-4 text-primary" />
            <span>© {new Date().getFullYear()} Campus AI · Academic Workspace</span>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/auth" className="hover:text-foreground">
              Sign in
            </Link>
            <a href="#modules" className="hover:text-foreground">
              Modules
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
