import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { PageHeader, StubBadge } from "@/components/nexora/PageHeader";
import { Button } from "@/components/ui/button";
import {
  CheckCircle2,
  AlertCircle,
  Timer,
  RotateCcw,
  ChevronRight,
  ChevronLeft,
  Flag,
  Trophy,
  Play,
  Pause,
} from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/questions")({
  head: () => ({ meta: [{ title: "Question Bank · Campus AI" }] }),
  component: Questions,
});

interface QuizQuestion {
  id: number;
  subject: string;
  difficulty: "Easy" | "Medium" | "Hard";
  q: string;
  options: string[];
  correct: number;
  explanation: string;
}

const defaultQuestionBank: Record<string, QuizQuestion[]> = {
  DBMS: [
    {
      id: 1,
      subject: "DBMS",
      difficulty: "Medium",
      q: "Which normal form is specifically designed to eliminate transitive functional dependencies?",
      options: [
        "First Normal Form (1NF)",
        "Second Normal Form (2NF)",
        "Third Normal Form (3NF)",
        "Boyce-Codd Normal Form (BCNF)",
      ],
      correct: 2,
      explanation:
        "3NF requires a relation to be in 2NF and have no transitive dependencies (where a non-prime attribute depends on another non-prime attribute).",
    },
    {
      id: 2,
      subject: "DBMS",
      difficulty: "Easy",
      q: "Which ACID property guarantees that all database operations within a transaction either succeed completely or are completely rolled back?",
      options: ["Atomicity", "Consistency", "Isolation", "Durability"],
      correct: 0,
      explanation: "Atomicity ensures the 'all-or-nothing' execution of transaction operations.",
    },
    {
      id: 3,
      subject: "DBMS",
      difficulty: "Hard",
      q: "In a B+ Tree index of order m, where are all the actual data record pointers or values stored?",
      options: [
        "Evenly distributed across root and internal nodes",
        "Only in the leaf nodes",
        "Only in the root node",
        "In hash buckets external to the tree",
      ],
      correct: 1,
      explanation:
        "In a B+ Tree, leaf nodes contain all key-value pointers and are linked sequentially for efficient range queries.",
    },
    {
      id: 4,
      subject: "DBMS",
      difficulty: "Medium",
      q: "Which join returns all rows from both tables, filling with NULL values wherever no match exists?",
      options: ["INNER JOIN", "LEFT OUTER JOIN", "CROSS JOIN", "FULL OUTER JOIN"],
      correct: 3,
      explanation:
        "FULL OUTER JOIN combines the results of both LEFT and RIGHT outer joins, padding with NULLs for missing relationships.",
    },
    {
      id: 5,
      subject: "DBMS",
      difficulty: "Hard",
      q: "What concurrency anomaly occurs when a transaction reads data that has been modified by another uncommitted transaction?",
      options: ["Lost Update", "Dirty Read", "Non-repeatable Read", "Phantom Read"],
      correct: 1,
      explanation:
        "A Dirty Read occurs when a transaction reads uncommitted changes from a concurrent transaction that might later roll back.",
    },
  ],
  OS: [
    {
      id: 1,
      subject: "Operating Systems",
      difficulty: "Medium",
      q: "Which of the following is NOT one of the four necessary Coffman conditions for a deadlock to occur?",
      options: ["Mutual Exclusion", "Hold and Wait", "Preemption allowed", "Circular Wait"],
      correct: 2,
      explanation:
        "The condition is 'No Preemption' (resources cannot be forcibly taken away from processes).",
    },
    {
      id: 2,
      subject: "Operating Systems",
      difficulty: "Easy",
      q: "What is the phenomenon where high page fault frequency causes the OS to spend more time swapping pages than executing instructions?",
      options: ["Fragmentation", "Thrashing", "Starvation", "Aging"],
      correct: 1,
      explanation:
        "Thrashing occurs when the working sets of active processes exceed total physical RAM.",
    },
    {
      id: 3,
      subject: "Operating Systems",
      difficulty: "Medium",
      q: "Which scheduling algorithm minimizes average waiting time for a set of processes with known burst times?",
      options: [
        "Round Robin (RR)",
        "First-Come First-Served (FCFS)",
        "Shortest Job First (SJF)",
        "Priority Scheduling",
      ],
      correct: 2,
      explanation:
        "SJF (or Shortest Remaining Time First for preemptive) gives the minimal average waiting time.",
    },
  ],
  DSA: [
    {
      id: 1,
      subject: "Data Structures",
      difficulty: "Medium",
      q: "What is the worst-case time complexity of Dijkstra's algorithm implemented with a binary Min-Heap?",
      options: ["O(V^2)", "O((V + E) log V)", "O(V * E)", "O(E^2)"],
      correct: 1,
      explanation:
        "With a binary heap, extracting min takes O(V log V) and edge relaxations take O(E log V), yielding O((V + E) log V).",
    },
    {
      id: 2,
      subject: "Data Structures",
      difficulty: "Easy",
      q: "Which tree traversal order processes a Binary Search Tree (BST) keys in ascending sorted order?",
      options: [
        "Pre-order (Root, Left, Right)",
        "In-order (Left, Root, Right)",
        "Post-order (Left, Right, Root)",
        "Level-order (BFS)",
      ],
      correct: 1,
      explanation:
        "In-order traversal visits left subtree, root, then right subtree, producing ascending order.",
    },
  ],
};

function Questions() {
  const [activeSubject, setActiveSubject] = useState<string>("DBMS");
  const [questions, setQuestions] = useState<QuizQuestion[]>(defaultQuestionBank.DBMS);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [userAnswers, setUserAnswers] = useState<Record<number, number>>({});
  const [flagged, setFlagged] = useState<Record<number, boolean>>({});
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [timeLeft, setTimeLeft] = useState<number>(600);
  const [timerRunning, setTimerRunning] = useState<boolean>(true);

  useEffect(() => {
    setQuestions(defaultQuestionBank[activeSubject] || defaultQuestionBank.DBMS);
    setCurrentIndex(0);
    setUserAnswers({});
    setFlagged({});
    setIsCompleted(false);
    setTimeLeft(600);
    setTimerRunning(true);
  }, [activeSubject]);

  useEffect(() => {
    if (!timerRunning || isCompleted) return;
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setIsCompleted(true);
          toast.warning("Time's up! Quiz submitted.");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [timerRunning, isCompleted]);

  const currentQ = questions[currentIndex] || questions[0];

  const handleSelectOption = (optIdx: number) => {
    if (isCompleted) return;
    setUserAnswers((prev) => ({ ...prev, [currentIndex]: optIdx }));
  };

  const handleToggleFlag = () => {
    setFlagged((prev) => ({ ...prev, [currentIndex]: !prev[currentIndex] }));
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setIsCompleted(true);
      toast.success("Quiz completed");
    }
  };

  const handleRestart = () => {
    setUserAnswers({});
    setFlagged({});
    setIsCompleted(false);
    setCurrentIndex(0);
    setTimeLeft(600);
    setTimerRunning(true);
  };

  const totalAnswered = Object.keys(userAnswers).length;
  let correctCount = 0;
  let wrongCount = 0;
  questions.forEach((q, idx) => {
    if (userAnswers[idx] !== undefined) {
      if (userAnswers[idx] === q.correct) correctCount++;
      else wrongCount++;
    }
  });
  const accuracy = totalAnswered > 0 ? Math.round((correctCount / totalAnswered) * 100) : 0;

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        eyebrow="Question Bank"
        title="Practice Quizzes"
        subtitle="Timed multiple-choice practice for DBMS, Operating Systems, and Data Structures."
        actions={<StubBadge label="Local Question Bank" variant="neutral" />}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {["DBMS", "OS", "DSA"].map((sub) => {
            const active = activeSubject === sub;
            return (
              <button
                key={sub}
                type="button"
                onClick={() => setActiveSubject(sub)}
                className={`rounded-md border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-muted-foreground hover:bg-secondary hover:text-foreground"
                }`}
              >
                {sub === "DBMS"
                  ? "Database Systems (DBMS)"
                  : sub === "OS"
                    ? "Operating Systems (OS)"
                    : "Data Structures (DSA)"}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setTimerRunning(!timerRunning)}
            className="gap-1.5 text-xs"
          >
            {timerRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {timerRunning ? "Pause" : "Resume"}
          </Button>
          <Button variant="outline" size="sm" onClick={handleRestart} className="gap-1.5 text-xs">
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </Button>
        </div>
      </div>

      {!isCompleted ? (
        <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
          <div className="surface-panel space-y-5 p-6">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 text-muted-foreground">
                <span className="font-medium text-foreground">
                  Question {currentIndex + 1} of {questions.length}
                </span>
                <span>·</span>
                <span>{currentQ.subject}</span>
                <span>·</span>
                <span className="rounded border border-border bg-secondary px-2 py-0.5 text-[11px] font-medium text-foreground">
                  {currentQ.difficulty}
                </span>
              </div>
              <div className="flex items-center gap-1.5 font-mono text-sm font-semibold text-primary">
                <Timer className="h-4 w-4" />
                {formatTimer(timeLeft)}
              </div>
            </div>

            <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
              <div
                className="h-full bg-primary transition-all duration-300"
                style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
              />
            </div>

            <h3 className="font-display text-lg font-semibold leading-snug text-foreground">
              {currentQ.q}
            </h3>

            <div className="space-y-2">
              {currentQ.options.map((opt, i) => {
                const isSelected = userAnswers[currentIndex] === i;
                const isCorrect = i === currentQ.correct;
                const answered = userAnswers[currentIndex] !== undefined;

                let borderStyle = "border-border bg-background hover:bg-secondary/50";
                if (answered) {
                  if (isCorrect)
                    borderStyle = "border-emerald-300 bg-emerald-50 text-emerald-900 font-medium";
                  else if (isSelected) borderStyle = "border-red-300 bg-red-50 text-red-900";
                }

                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleSelectOption(i)}
                    className={`flex w-full cursor-pointer items-center justify-between rounded-md border p-3.5 text-left text-sm transition-colors ${borderStyle}`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded border border-border bg-secondary text-xs font-medium text-foreground">
                        {String.fromCharCode(65 + i)}
                      </span>
                      <span>{opt}</span>
                    </div>
                    {answered && (
                      <div>
                        {isCorrect ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        ) : isSelected ? (
                          <AlertCircle className="h-4 w-4 text-red-600" />
                        ) : null}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {userAnswers[currentIndex] !== undefined && (
              <div className="rounded-md border border-border bg-secondary/40 p-4 text-xs leading-relaxed text-foreground">
                <strong className="block text-primary">Explanation:</strong>
                {currentQ.explanation}
              </div>
            )}

            <div className="flex items-center justify-between pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleToggleFlag}
                className={`gap-1.5 text-xs ${flagged[currentIndex] ? "border-amber-300 bg-amber-50 text-amber-800" : ""}`}
              >
                <Flag className="h-3.5 w-3.5" />
                {flagged[currentIndex] ? "Flagged" : "Flag"}
              </Button>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentIndex((p) => Math.max(0, p - 1))}
                  disabled={currentIndex === 0}
                  className="gap-1 text-xs"
                >
                  <ChevronLeft className="h-4 w-4" /> Previous
                </Button>
                <Button size="sm" onClick={handleNext} className="gap-1 text-xs">
                  {currentIndex === questions.length - 1 ? "Finish" : "Next"}
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          <aside className="space-y-4">
            <div className="surface-panel p-5">
              <div className="text-xs font-semibold text-foreground">Question Navigator</div>
              <div className="mt-3 grid grid-cols-5 gap-2">
                {questions.map((_, idx) => {
                  const isCurrent = currentIndex === idx;
                  const isAnswered = userAnswers[idx] !== undefined;
                  const isFlagged = flagged[idx];

                  let btnStyle = "border-border bg-background text-muted-foreground";
                  if (isCurrent)
                    btnStyle = "border-primary bg-primary text-primary-foreground font-semibold";
                  else if (isFlagged) btnStyle = "border-amber-300 bg-amber-50 text-amber-800";
                  else if (isAnswered)
                    btnStyle = "border-emerald-300 bg-emerald-50 text-emerald-800";

                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setCurrentIndex(idx)}
                      className={`h-9 w-full rounded border text-xs font-medium ${btnStyle}`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="surface-panel p-5">
              <div className="text-xs font-semibold text-foreground">Session Summary</div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <StatCard label="Answered" value={`${totalAnswered}/${questions.length}`} />
                <StatCard label="Correct" value={correctCount.toString()} />
                <StatCard label="Wrong" value={wrongCount.toString()} />
                <StatCard label="Accuracy" value={`${accuracy}%`} />
              </div>
            </div>
          </aside>
        </div>
      ) : (
        <div className="surface-panel space-y-6 p-8">
          <div className="flex flex-col items-center space-y-2 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary text-primary">
              <Trophy className="h-6 w-6" />
            </div>
            <h2 className="font-display text-2xl font-semibold text-foreground">Quiz Completed</h2>
            <p className="text-sm text-muted-foreground">
              Score: <strong className="text-foreground">{correctCount}</strong> /{" "}
              {questions.length} ({accuracy}% accuracy)
            </p>
            <div className="pt-2">
              <Button onClick={handleRestart} size="sm" className="gap-1.5 text-xs">
                <RotateCcw className="h-3.5 w-3.5" /> Retake Quiz
              </Button>
            </div>
          </div>

          <div className="space-y-3 border-t border-border pt-6">
            {questions.map((q, idx) => {
              const userAns = userAnswers[idx];
              const isCorrect = userAns === q.correct;
              return (
                <div
                  key={idx}
                  className="space-y-1.5 rounded-md border border-border bg-background p-4 text-xs"
                >
                  <div className="flex items-center justify-between font-semibold">
                    <span>Question {idx + 1}</span>
                    <span className={isCorrect ? "text-emerald-700" : "text-red-600"}>
                      {userAns === undefined ? "Skipped" : isCorrect ? "Correct" : "Incorrect"}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-foreground">{q.q}</p>
                  <p className="text-muted-foreground">
                    <strong>Answer:</strong> {q.options[q.correct]} — {q.explanation}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-border bg-secondary/40 p-3">
      <div className="text-[11px] text-muted-foreground">{label}</div>
      <div className="mt-0.5 font-display text-base font-semibold text-foreground">{value}</div>
    </div>
  );
}
