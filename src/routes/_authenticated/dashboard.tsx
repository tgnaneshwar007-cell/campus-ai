import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { PageHeader, StubBadge } from "@/components/nexora/PageHeader";
import {
  Sparkles,
  BookOpen,
  ListChecks,
  Calendar,
  LineChart,
  BarChart3,
  ChevronRight,
  Plus,
  CheckCircle2,
  Circle,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard · Campus AI" },
      { name: "description", content: "Your Campus AI academic workspace overview." },
    ],
  }),
  component: Dashboard,
});

const workspaceModules = [
  {
    title: "AI Study Assistant",
    desc: "Upload course files and ask questions with Gemini citations.",
    icon: Sparkles,
    to: "/assistant",
    tag: "Gemini RAG",
  },
  {
    title: "Notes Engine",
    desc: "Structured revision sheets, flashcards, and formulas.",
    icon: BookOpen,
    to: "/notes",
    tag: "Study",
  },
  {
    title: "Question Bank",
    desc: "Timed practice quizzes for core CS subjects.",
    icon: ListChecks,
    to: "/questions",
    tag: "Practice",
  },
  {
    title: "Performance",
    desc: "Estimate semester GPA from internals and attendance.",
    icon: LineChart,
    to: "/predict",
    tag: "Calculator",
  },
  {
    title: "Analytics",
    desc: "Log daily study hours and export CSV reports.",
    icon: BarChart3,
    to: "/analytics",
    tag: "Trends",
  },
  {
    title: "Study Planner",
    desc: "Pomodoro timer, tasks, and exam countdowns.",
    icon: Calendar,
    to: "/planner",
    tag: "Planner",
  },
];

interface TimelineItem {
  id: string;
  t: string;
  d: string;
  tag: string;
  done: boolean;
}

const initialTimeline: TimelineItem[] = [
  { id: "1", t: "DBMS Internal 2", d: "Tomorrow · 10:00 AM", tag: "Exam", done: false },
  { id: "2", t: "OS Assignment 4 submission", d: "Fri · 11:59 PM", tag: "Assignment", done: false },
  { id: "3", t: "Data Structures revision", d: "Weekend · 4 hours", tag: "Study", done: true },
];

function Dashboard() {
  const [userName, setUserName] = useState<string>("Student");
  const [timeline, setTimeline] = useState<TimelineItem[]>(initialTimeline);
  const [newTitle, setNewTitle] = useState("");
  const [showAddEvent, setShowAddEvent] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        const meta = (data.user.user_metadata as { full_name?: string } | undefined)?.full_name;
        setUserName(meta || data.user.email?.split("@")[0] || "Student");
      }
    });

    if (typeof window !== "undefined") {
      const savedTimeline = localStorage.getItem("nexora_timeline");
      if (savedTimeline) {
        try {
          setTimeline(JSON.parse(savedTimeline));
        } catch {
          // ignore
        }
      }
    }
  }, []);

  const saveTimeline = (items: TimelineItem[]) => {
    setTimeline(items);
    if (typeof window !== "undefined") {
      localStorage.setItem("nexora_timeline", JSON.stringify(items));
    }
  };

  const toggleItem = (id: string) => {
    saveTimeline(timeline.map((item) => (item.id === id ? { ...item, done: !item.done } : item)));
  };

  const deleteItem = (id: string) => {
    saveTimeline(timeline.filter((item) => item.id !== id));
    toast.success("Task removed");
  };

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const newItem: TimelineItem = {
      id: Date.now().toString(),
      t: newTitle.trim(),
      d: "Upcoming",
      tag: "Task",
      done: false,
    };
    saveTimeline([newItem, ...timeline]);
    setNewTitle("");
    setShowAddEvent(false);
    toast.success("Task added");
  };

  const today = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  const pendingCount = timeline.filter((t) => !t.done).length;
  const completedCount = timeline.filter((t) => t.done).length;

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        eyebrow={today}
        title={`Welcome, ${userName.split(" ")[0]}`}
        subtitle="Access your document-grounded AI assistant, study planner, and academic tools."
        actions={<StubBadge label="Signed in · Supabase" variant="live" />}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="surface-panel p-5">
          <div className="text-xs font-medium text-muted-foreground">AI RAG Backend</div>
          <div className="mt-1.5 font-display text-xl font-semibold text-foreground">Connected</div>
          <Link
            to="/assistant"
            className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
          >
            Open AI Assistant <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="surface-panel p-5">
          <div className="text-xs font-medium text-muted-foreground">Pending Tasks</div>
          <div className="mt-1.5 font-display text-xl font-semibold text-foreground">
            {pendingCount} upcoming
          </div>
          <div className="mt-3 text-xs text-muted-foreground">
            {completedCount} completed in your local list
          </div>
        </div>

        <div className="surface-panel p-5">
          <div className="text-xs font-medium text-muted-foreground">Quick Navigation</div>
          <div className="mt-1.5 font-display text-xl font-semibold text-foreground">7 Modules</div>
          <div className="mt-3 text-xs text-muted-foreground">
            Press Ctrl+K / Cmd+K anytime to jump
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="surface-panel p-6 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-foreground">
                Upcoming Tasks
              </h2>
              <p className="text-xs text-muted-foreground">Saved locally in your browser</p>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setShowAddEvent(!showAddEvent)}
              className="gap-1 text-xs"
            >
              <Plus className="h-3.5 w-3.5" /> Add
            </Button>
          </div>

          {showAddEvent && (
            <form
              onSubmit={handleAddEvent}
              className="mb-4 flex gap-2 rounded-md border border-border bg-secondary/40 p-2.5"
            >
              <Input
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. Computer Networks Assignment 2"
                className="flex-1 bg-background text-xs"
                autoFocus
              />
              <Button type="submit" size="sm" className="shrink-0 text-xs">
                Save
              </Button>
            </form>
          )}

          {timeline.length === 0 ? (
            <div className="rounded-md border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
              No tasks yet. Click Add to create one.
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {timeline.map((item) => (
                <li key={item.id} className="group flex items-center justify-between py-3">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => toggleItem(item.id)}
                      className="text-muted-foreground hover:text-primary"
                      aria-label={item.done ? "Mark as pending" : "Mark as completed"}
                    >
                      {item.done ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      ) : (
                        <Circle className="h-4 w-4" />
                      )}
                    </button>
                    <div>
                      <div
                        className={`text-sm ${
                          item.done
                            ? "text-muted-foreground line-through"
                            : "font-medium text-foreground"
                        }`}
                      >
                        {item.t}
                      </div>
                      <div className="text-xs text-muted-foreground">{item.d}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded border border-border bg-secondary px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                      {item.tag}
                    </span>
                    <button
                      type="button"
                      onClick={() => deleteItem(item.id)}
                      className="p-1 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 hover:text-destructive"
                      aria-label="Delete task"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="surface-panel p-6 lg:col-span-7">
          <div className="mb-4">
            <h2 className="font-display text-base font-semibold text-foreground">
              Workspace Modules
            </h2>
            <p className="text-xs text-muted-foreground">Select a module to open it</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {workspaceModules.map((mod) => (
              <Link
                key={mod.to}
                to={mod.to}
                className="group flex items-start gap-3 rounded-md border border-border bg-background p-3.5 transition-colors hover:border-primary/40 hover:bg-secondary/40"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-secondary text-primary">
                  <mod.icon className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-medium text-foreground">
                      {mod.title}
                    </span>
                    <span className="shrink-0 text-[10px] font-medium text-muted-foreground">
                      {mod.tag}
                    </span>
                  </div>
                  <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">{mod.desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
