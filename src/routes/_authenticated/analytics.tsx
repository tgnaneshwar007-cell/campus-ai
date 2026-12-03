import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { PageHeader, StubBadge } from "@/components/nexora/PageHeader";
import {
  Area,
  AreaChart,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/analytics")({
  head: () => ({ meta: [{ title: "Analytics · Campus AI" }] }),
  component: Analytics,
});

type TimeWindow = "4W" | "8W" | "12W";

function Analytics() {
  const [timeWindow, setTimeWindow] = useState<TimeWindow>("8W");
  const [heatmapHours, setHeatmapHours] = useState<number[]>(() =>
    Array.from({ length: 42 }, (_, i) => Math.min(6, Math.max(0, (i * 3) % 7))),
  );

  const numWeeks = timeWindow === "4W" ? 4 : timeWindow === "8W" ? 8 : 12;

  const studyData = useMemo(() => {
    return Array.from({ length: numWeeks }, (_, i) => ({
      w: `W${i + 1}`,
      hours: Math.min(40, Math.max(12, 20 + ((i * 5) % 14))),
      target: 25,
    }));
  }, [numWeeks]);

  const attendanceData = useMemo(() => {
    return Array.from({ length: numWeeks }, (_, i) => ({
      w: `W${i + 1}`,
      v: Math.min(100, Math.max(70, 78 + ((i * 4) % 15))),
    }));
  }, [numWeeks]);

  const totalStudyHours = useMemo(
    () => studyData.reduce((acc, curr) => acc + curr.hours, 0),
    [studyData],
  );

  const avgAttendance = useMemo(
    () => Math.round(attendanceData.reduce((acc, curr) => acc + curr.v, 0) / attendanceData.length),
    [attendanceData],
  );

  const handleTileClick = (index: number) => {
    const updated = [...heatmapHours];
    updated[index] = Math.min(8, updated[index] + 1);
    setHeatmapHours(updated);
    toast.success(`Logged +1h for day ${index + 1} (${updated[index]}h total)`);
  };

  const handleExport = () => {
    const csvContent =
      "data:text/csv;charset=utf-8," +
      ["Week,Attendance%,StudyHours"]
        .concat(attendanceData.map((d, i) => `${d.w},${d.v}%,${studyData[i]?.hours || 0}h`))
        .join("\n");
    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(csvContent));
    link.setAttribute("download", `Campus_AI_Analytics_${timeWindow}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Exported CSV report");
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        eyebrow="Analytics"
        title="Study & Attendance Log (Sample Preview)"
        subtitle="Preview of weekly study hours and attendance trends with interactive local day logging and CSV export."
        actions={<StubBadge label="Sample Preview" variant="neutral" />}
      />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 rounded-md bg-secondary p-1 text-xs">
          {(["4W", "8W", "12W"] as const).map((tw) => (
            <button
              key={tw}
              type="button"
              onClick={() => setTimeWindow(tw)}
              className={`rounded px-3 py-1.5 font-medium transition-colors ${
                timeWindow === tw
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {tw === "4W" ? "4 Weeks" : tw === "8W" ? "8 Weeks" : "12 Weeks"}
            </button>
          ))}
        </div>

        <Button variant="outline" size="sm" onClick={handleExport} className="gap-1.5 text-xs">
          <Download className="h-3.5 w-3.5" />
          Export CSV
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="surface-panel p-5">
          <div className="text-xs font-medium text-muted-foreground">Sample Study Logged</div>
          <div className="mt-1.5 font-display text-2xl font-semibold text-foreground">
            {totalStudyHours} hrs
          </div>
          <div className="mt-1 text-xs text-muted-foreground">Across {numWeeks} weeks</div>
        </div>
        <div className="surface-panel p-5">
          <div className="text-xs font-medium text-muted-foreground">Sample Avg Attendance</div>
          <div className="mt-1.5 font-display text-2xl font-semibold text-foreground">
            {avgAttendance}%
          </div>
          <div className="mt-1 text-xs text-muted-foreground">Target threshold: 75%</div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="surface-panel space-y-4 p-6">
          <h3 className="font-display text-base font-semibold text-foreground">
            Attendance Trend (%)
          </h3>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={attendanceData}>
                <CartesianGrid stroke="#E5E7EB" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="w"
                  stroke="#64748B"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  domain={[60, 100]}
                  stroke="#64748B"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="v"
                  stroke="#243B53"
                  strokeWidth={2}
                  fill="#38BDF825"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="surface-panel space-y-4 p-6">
          <h3 className="font-display text-base font-semibold text-foreground">
            Weekly Study Hours vs Target
          </h3>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={studyData}>
                <CartesianGrid stroke="#E5E7EB" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="w"
                  stroke="#64748B"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip />
                <Line type="monotone" dataKey="hours" stroke="#243B53" strokeWidth={2} dot />
                <Line
                  type="monotone"
                  dataKey="target"
                  stroke="#38BDF8"
                  strokeDasharray="4 4"
                  strokeWidth={1.5}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Interactive Local Activity Grid */}
      <div className="surface-panel space-y-3 p-6">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-base font-semibold text-foreground">
            Interactive 6-Week Study Log
          </h3>
          <span className="text-xs text-muted-foreground">Click any tile to add +1h</span>
        </div>
        <div className="grid grid-cols-7 gap-2 sm:grid-cols-14">
          {heatmapHours.map((hrs, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleTileClick(idx)}
              title={`Day ${idx + 1}: ${hrs}h`}
              className={`h-8 rounded border border-border text-[11px] font-medium transition-colors ${
                hrs === 0
                  ? "bg-background text-muted-foreground"
                  : hrs <= 2
                    ? "bg-secondary text-foreground"
                    : hrs <= 4
                      ? "bg-sky-accent/30 text-foreground"
                      : "bg-primary text-primary-foreground"
              }`}
            >
              {hrs}h
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
