import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { PageHeader, StubBadge } from "@/components/nexora/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Timer,
  CheckSquare,
  Square,
  Plus,
  Trash2,
  Play,
  Pause,
  RotateCcw,
  Calendar as CalendarIcon,
} from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/planner")({
  head: () => ({ meta: [{ title: "Study Planner · Campus AI" }] }),
  component: Planner,
});

interface GoalItem {
  id: string;
  t: string;
  category: "Exam" | "Assignment" | "DSA" | "Revision";
  done: boolean;
}

interface ExamCountdown {
  id: string;
  name: string;
  date: string;
  target: string;
}

const defaultGoals: GoalItem[] = [
  { id: "1", t: "Finish DBMS Unit 4 & practice 20 MCQs", category: "Exam", done: true },
  { id: "2", t: "1-hour DSA — sliding window problems", category: "DSA", done: false },
  { id: "3", t: "OS internal notes summary & concurrency", category: "Revision", done: false },
];

const defaultExams: ExamCountdown[] = [
  { id: "1", name: "DBMS Internal 2", date: "Tomorrow, 10:00 AM", target: "Target: 90%" },
  { id: "2", name: "OS Internal 2", date: "In 5 days", target: "Target: 85%" },
  { id: "3", name: "University End-Sem", date: "In 42 days", target: "Target: 9.0 GPA" },
];

type TimerMode = "focus" | "shortBreak" | "longBreak";

const TIMER_DURATIONS: Record<TimerMode, number> = {
  focus: 25 * 60,
  shortBreak: 5 * 60,
  longBreak: 15 * 60,
};

function Planner() {
  const [timerMode, setTimerMode] = useState<TimerMode>("focus");
  const [timeLeft, setTimeLeft] = useState<number>(TIMER_DURATIONS.focus);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [sessionsCompleted, setSessionsCompleted] = useState<number>(0);

  const [goals, setGoals] = useState<GoalItem[]>(defaultGoals);
  const [newGoalText, setNewGoalText] = useState("");
  const [newGoalCategory, setNewGoalCategory] = useState<GoalItem["category"]>("Revision");
  const [goalFilter, setGoalFilter] = useState<"all" | "active" | "completed">("all");

  const [exams, setExams] = useState<ExamCountdown[]>(defaultExams);
  const [showAddExam, setShowAddExam] = useState(false);
  const [newExamName, setNewExamName] = useState("");
  const [newExamDate, setNewExamDate] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedGoals = localStorage.getItem("nexora_planner_goals");
      if (savedGoals) {
        try {
          setGoals(JSON.parse(savedGoals));
        } catch {
          // ignore
        }
      }
      const savedExams = localStorage.getItem("nexora_planner_exams");
      if (savedExams) {
        try {
          setExams(JSON.parse(savedExams));
        } catch {
          // ignore
        }
      }
    }
  }, []);

  useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setIsRunning(false);
          if (timerMode === "focus") {
            setSessionsCompleted((s) => s + 1);
            toast.success("Focus session complete.");
          } else {
            toast.info("Break ended.");
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isRunning, timerMode]);

  const switchMode = (mode: TimerMode) => {
    setTimerMode(mode);
    setTimeLeft(TIMER_DURATIONS[mode]);
    setIsRunning(false);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setTimeLeft(TIMER_DURATIONS[timerMode]);
  };

  const saveGoals = (updated: GoalItem[]) => {
    setGoals(updated);
    if (typeof window !== "undefined") {
      localStorage.setItem("nexora_planner_goals", JSON.stringify(updated));
    }
  };

  const toggleGoal = (id: string) => {
    saveGoals(goals.map((g) => (g.id === id ? { ...g, done: !g.done } : g)));
  };

  const deleteGoal = (id: string) => {
    saveGoals(goals.filter((g) => g.id !== id));
    toast.success("Task deleted");
  };

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGoalText.trim()) return;
    const item: GoalItem = {
      id: Date.now().toString(),
      t: newGoalText.trim(),
      category: newGoalCategory,
      done: false,
    };
    saveGoals([item, ...goals]);
    setNewGoalText("");
    toast.success("Goal added");
  };

  const handleAddExam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExamName.trim()) return;
    const newEx: ExamCountdown = {
      id: Date.now().toString(),
      name: newExamName.trim(),
      date: newExamDate.trim() || "Upcoming",
      target: "Target: Pass",
    };
    const updated = [newEx, ...exams];
    setExams(updated);
    if (typeof window !== "undefined") {
      localStorage.setItem("nexora_planner_exams", JSON.stringify(updated));
    }
    setNewExamName("");
    setNewExamDate("");
    setShowAddExam(false);
    toast.success("Exam added");
  };

  const deleteExam = (id: string) => {
    const updated = exams.filter((e) => e.id !== id);
    setExams(updated);
    if (typeof window !== "undefined") {
      localStorage.setItem("nexora_planner_exams", JSON.stringify(updated));
    }
    toast.success("Exam removed");
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const progressPercent =
    ((TIMER_DURATIONS[timerMode] - timeLeft) / TIMER_DURATIONS[timerMode]) * 100;

  const filteredGoals = goals.filter((g) => {
    if (goalFilter === "active") return !g.done;
    if (goalFilter === "completed") return g.done;
    return true;
  });

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        eyebrow="Study Planner"
        title="Tasks, focus timer & exam schedule"
        subtitle="Manage study goals, run Pomodoro focus intervals, and track upcoming exam dates locally."
        actions={<StubBadge label="Local Storage" variant="neutral" />}
      />

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Pomodoro Timer + Exams */}
        <div className="space-y-6 lg:col-span-5">
          <div className="surface-panel space-y-5 p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                <Timer className="h-4 w-4 text-primary" /> Focus Timer
              </div>
              <span className="text-xs text-muted-foreground">
                {sessionsCompleted} completed today
              </span>
            </div>

            <div className="grid grid-cols-3 gap-1.5 rounded-md bg-secondary p-1 text-xs">
              {(
                [
                  { id: "focus", label: "Focus (25m)" },
                  { id: "shortBreak", label: "Short (5m)" },
                  { id: "longBreak", label: "Long (15m)" },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => switchMode(m.id)}
                  className={`rounded py-1.5 font-medium transition-colors ${
                    timerMode === m.id
                      ? "bg-background text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="py-4 text-center">
              <div className="font-mono text-5xl font-semibold tracking-tight text-foreground">
                {formatTimer(timeLeft)}
              </div>
              <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                <div
                  className="h-full bg-primary transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            <div className="flex items-center justify-center gap-2">
              <Button
                type="button"
                onClick={() => setIsRunning(!isRunning)}
                className="gap-1.5 px-5"
              >
                {isRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                {isRunning ? "Pause" : "Start"}
              </Button>
              <Button type="button" variant="outline" onClick={resetTimer} className="gap-1.5">
                <RotateCcw className="h-4 w-4" /> Reset
              </Button>
            </div>
          </div>

          <div className="surface-panel space-y-4 p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                <CalendarIcon className="h-4 w-4 text-primary" /> Exam Schedule
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setShowAddExam(!showAddExam)}
                className="gap-1 text-xs"
              >
                <Plus className="h-3.5 w-3.5" /> Add Exam
              </Button>
            </div>

            {showAddExam && (
              <form
                onSubmit={handleAddExam}
                className="space-y-2 rounded-md border border-border bg-secondary/40 p-3"
              >
                <Input
                  value={newExamName}
                  onChange={(e) => setNewExamName(e.target.value)}
                  placeholder="Exam name (e.g. Compiler Design)"
                  className="bg-background text-xs"
                />
                <div className="flex gap-2">
                  <Input
                    value={newExamDate}
                    onChange={(e) => setNewExamDate(e.target.value)}
                    placeholder="Date (e.g. 14 May)"
                    className="bg-background text-xs"
                  />
                  <Button type="submit" size="sm" className="text-xs">
                    Save
                  </Button>
                </div>
              </form>
            )}

            <ul className="divide-y divide-border">
              {exams.map((ex) => (
                <li key={ex.id} className="group flex items-center justify-between py-2.5">
                  <div>
                    <div className="text-sm font-medium text-foreground">{ex.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {ex.date} · {ex.target}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteExam(ex.id)}
                    className="p-1 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 hover:text-destructive"
                    aria-label="Delete exam"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right: Study Goals */}
        <div className="surface-panel space-y-5 p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-semibold text-foreground">Study Goals</h2>
              <p className="text-xs text-muted-foreground">
                {goals.filter((g) => g.done).length} of {goals.length} completed
              </p>
            </div>
            <div className="flex items-center gap-1 rounded-md bg-secondary p-1 text-xs">
              {(["all", "active", "completed"] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setGoalFilter(f)}
                  className={`rounded px-2.5 py-1 capitalize transition-colors ${
                    goalFilter === f
                      ? "bg-background font-medium text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleAddGoal} className="flex flex-wrap gap-2">
            <Input
              value={newGoalText}
              onChange={(e) => setNewGoalText(e.target.value)}
              placeholder="Add a study goal…"
              className="min-w-[200px] flex-1 bg-background text-sm"
            />
            <select
              value={newGoalCategory}
              onChange={(e) => setNewGoalCategory(e.target.value as GoalItem["category"])}
              className="rounded-md border border-border bg-background px-3 py-2 text-xs font-medium text-foreground"
            >
              <option value="Revision">Revision</option>
              <option value="Exam">Exam</option>
              <option value="DSA">DSA</option>
              <option value="Assignment">Assignment</option>
            </select>
            <Button type="submit" className="gap-1.5 text-xs">
              <Plus className="h-3.5 w-3.5" /> Add Goal
            </Button>
          </form>

          {filteredGoals.length === 0 ? (
            <div className="rounded-md border border-dashed border-border p-8 text-center text-xs text-muted-foreground">
              No goals in this view.
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {filteredGoals.map((g) => (
                <li key={g.id} className="group flex items-center justify-between py-3">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => toggleGoal(g.id)}
                      className="text-muted-foreground hover:text-primary"
                    >
                      {g.done ? (
                        <CheckSquare className="h-4 w-4 text-emerald-600" />
                      ) : (
                        <Square className="h-4 w-4" />
                      )}
                    </button>
                    <span
                      className={`text-sm ${
                        g.done ? "text-muted-foreground line-through" : "text-foreground"
                      }`}
                    >
                      {g.t}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded border border-border bg-secondary px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                      {g.category}
                    </span>
                    <button
                      type="button"
                      onClick={() => deleteGoal(g.id)}
                      className="p-1 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 hover:text-destructive"
                      aria-label="Delete goal"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
