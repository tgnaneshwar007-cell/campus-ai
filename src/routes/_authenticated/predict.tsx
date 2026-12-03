import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { PageHeader, StubBadge } from "@/components/nexora/PageHeader";
import { Sliders } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/predict")({
  head: () => ({ meta: [{ title: "GPA Calculator · Campus AI" }] }),
  component: Predict,
});

interface SubjectScore {
  code: string;
  name: string;
  internal: number;
  attendance: number;
  credits: number;
}

const initialSubjects: SubjectScore[] = [
  {
    code: "CS601",
    name: "Design & Analysis of Algorithms",
    internal: 68,
    attendance: 72,
    credits: 4,
  },
  { code: "CS602", name: "Compiler Design", internal: 74, attendance: 85, credits: 4 },
  { code: "CS603", name: "Operating Systems", internal: 82, attendance: 90, credits: 4 },
  { code: "CS604", name: "Database Management Systems", internal: 88, attendance: 92, credits: 4 },
  { code: "CS605", name: "Computer Networks", internal: 80, attendance: 86, credits: 3 },
];

function Predict() {
  const [internalAvg, setInternalAvg] = useState<number>(78);
  const [attendance, setAttendance] = useState<number>(85);
  const [assignmentScore, setAssignmentScore] = useState<number>(90);
  const [pastCgpa, setPastCgpa] = useState<number>(8.4);
  const [dailyHours, setDailyHours] = useState<number>(4.5);
  const [targetGpa, setTargetGpa] = useState<number>(9.0);
  const [subjects, setSubjects] = useState<SubjectScore[]>(initialSubjects);

  const { estimatedGpa, riskLevel } = useMemo(() => {
    const base =
      0.35 * (internalAvg / 10) +
      0.25 * pastCgpa +
      0.15 * (assignmentScore / 10) +
      0.15 * (attendance / 10) +
      0.1 * Math.min(10, (dailyHours / 5) * 8.5);
    const clampedGpa = Math.min(10.0, Math.max(4.0, parseFloat(base.toFixed(2))));

    let risk = "Low";
    if (attendance < 75 || internalAvg < 60) risk = "High";
    else if (attendance < 80 || internalAvg < 70) risk = "Moderate";

    return { estimatedGpa: clampedGpa, riskLevel: risk };
  }, [internalAvg, attendance, assignmentScore, pastCgpa, dailyHours]);

  const updateSubject = (idx: number, field: "internal" | "attendance", val: number) => {
    const updated = [...subjects];
    updated[idx] = { ...updated[idx], [field]: val };
    setSubjects(updated);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        eyebrow="Performance Calculator"
        title="Semester GPA Estimator"
        subtitle="Deterministic weighted formula calculator using your internals, attendance, assignments, and past CGPA."
        actions={<StubBadge label="Client Formula Calculator" variant="neutral" />}
      />

      {/* Summary Metrics */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="surface-panel p-5">
          <div className="text-xs font-medium text-muted-foreground">Estimated GPA</div>
          <div className="mt-1.5 font-display text-3xl font-semibold text-primary">
            {estimatedGpa.toFixed(2)}
          </div>
          <div className="mt-1 text-xs text-muted-foreground">Out of 10.0 scale</div>
        </div>

        <div className="surface-panel p-5">
          <div className="text-xs font-medium text-muted-foreground">Target Gap</div>
          <div className="mt-1.5 font-display text-3xl font-semibold text-foreground">
            {targetGpa - estimatedGpa > 0
              ? `+${(targetGpa - estimatedGpa).toFixed(2)}`
              : "On Target"}
          </div>
          <div className="mt-1 text-xs text-muted-foreground">
            Target: {targetGpa.toFixed(1)} GPA
          </div>
        </div>

        <div className="surface-panel p-5">
          <div className="text-xs font-medium text-muted-foreground">Attendance / Score Status</div>
          <div
            className={`mt-1.5 font-display text-3xl font-semibold ${
              riskLevel === "High"
                ? "text-destructive"
                : riskLevel === "Moderate"
                  ? "text-amber-600"
                  : "text-emerald-700"
            }`}
          >
            {riskLevel} Risk
          </div>
          <div className="mt-1 text-xs text-muted-foreground">
            {attendance < 75 ? "Below 75% attendance requirement" : "Meets 75% attendance rule"}
          </div>
        </div>
      </div>

      {/* Sliders */}
      <div className="surface-panel space-y-5 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <Sliders className="h-4 w-4 text-primary" />
            Input Parameters
          </div>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setInternalAvg(88);
                setAttendance(92);
                setDailyHours(6);
              }}
              className="text-xs"
            >
              High Target
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setInternalAvg(78);
                setAttendance(85);
                setDailyHours(4.5);
              }}
              className="text-xs"
            >
              Reset Default
            </Button>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <SliderBox
            label="Internals Average"
            value={internalAvg}
            unit="%"
            min={40}
            max={100}
            onChange={setInternalAvg}
          />
          <SliderBox
            label="Attendance"
            value={attendance}
            unit="%"
            min={50}
            max={100}
            onChange={setAttendance}
          />
          <SliderBox
            label="Assignments"
            value={assignmentScore}
            unit="%"
            min={40}
            max={100}
            onChange={setAssignmentScore}
          />
          <SliderBox
            label="Past CGPA"
            value={pastCgpa}
            unit=""
            min={5}
            max={10}
            step={0.1}
            onChange={setPastCgpa}
          />
          <SliderBox
            label="Daily Study Hours"
            value={dailyHours}
            unit="h"
            min={1}
            max={10}
            step={0.5}
            onChange={setDailyHours}
          />
          <SliderBox
            label="Target GPA"
            value={targetGpa}
            unit=""
            min={6}
            max={10}
            step={0.1}
            onChange={setTargetGpa}
          />
        </div>
      </div>

      {/* Subject Table */}
      <div className="surface-panel overflow-hidden">
        <div className="border-b border-border px-6 py-4">
          <h2 className="font-display text-base font-semibold text-foreground">
            Sample Subject Breakdown
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-secondary/50 text-xs text-muted-foreground">
              <tr>
                <th className="px-6 py-3 font-medium">Code</th>
                <th className="px-6 py-3 font-medium">Subject</th>
                <th className="px-6 py-3 font-medium">Credits</th>
                <th className="px-6 py-3 font-medium">Internal (%)</th>
                <th className="px-6 py-3 font-medium">Attendance (%)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {subjects.map((sub, i) => (
                <tr key={sub.code}>
                  <td className="px-6 py-3 font-mono text-xs text-muted-foreground">{sub.code}</td>
                  <td className="px-6 py-3 font-medium text-foreground">{sub.name}</td>
                  <td className="px-6 py-3 text-muted-foreground">{sub.credits}</td>
                  <td className="px-6 py-3">
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={sub.internal}
                      onChange={(e) =>
                        updateSubject(
                          i,
                          "internal",
                          Math.min(100, Math.max(0, Number(e.target.value))),
                        )
                      }
                      className="w-20 rounded border border-border bg-background px-2 py-1 text-xs"
                    />
                  </td>
                  <td className="px-6 py-3">
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={sub.attendance}
                      onChange={(e) =>
                        updateSubject(
                          i,
                          "attendance",
                          Math.min(100, Math.max(0, Number(e.target.value))),
                        )
                      }
                      className="w-20 rounded border border-border bg-background px-2 py-1 text-xs"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function SliderBox({
  label,
  value,
  unit,
  min,
  max,
  step = 1,
  onChange,
}: {
  label: string;
  value: number;
  unit: string;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="space-y-2 rounded-md border border-border bg-secondary/30 p-4">
      <div className="flex items-center justify-between text-xs font-medium">
        <span className="text-foreground">{label}</span>
        <span className="font-mono font-semibold text-primary">
          {value}
          {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full cursor-pointer accent-primary"
      />
    </div>
  );
}
