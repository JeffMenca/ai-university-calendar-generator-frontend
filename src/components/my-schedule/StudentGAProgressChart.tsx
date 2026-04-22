"use client";

import { useEffect, useRef, useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatBytes } from "@/lib/utils";
import type {
  StudentFitnessDataPoint,
  StudentSchedulerStatus,
} from "@/types/student-schedule";

const STATUS_LABELS: Record<StudentSchedulerStatus, string> = {
  idle: "Esperando",
  selecting: "Seleccionando",
  generating: "Generando...",
  completed: "Completado",
  error: "Error",
};

interface StudentGAProgressChartProps {
  data: StudentFitnessDataPoint[];
  status: StudentSchedulerStatus;
  currentGeneration: number;
  bestFitness: number;
  memoryUsageMb: number;
  coursesIncluded: number;
}

export default function StudentGAProgressChart({
  data,
  status,
  currentGeneration,
  bestFitness,
  memoryUsageMb,
  coursesIncluded,
}: StudentGAProgressChartProps) {
  const statusVariant =
    status === "generating"
      ? "success"
      : status === "completed"
        ? "default"
        : status === "error"
          ? "danger"
          : "outline";

  // Simulated progress animation when the GA is running but no PROGRESS events
  // have arrived yet (backend may batch events or fire them rarely).
  const [simData, setSimData] = useState<StudentFitnessDataPoint[]>([]);
  const simRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const simGenRef = useRef(0);

  useEffect(() => {
    if (status === "generating" && data.length === 0) {
      simGenRef.current = 0;
      setSimData([]);
      simRef.current = setInterval(() => {
        simGenRef.current += 1;
        setSimData((prev) => [
          ...prev,
          {
            generation: simGenRef.current,
            bestFitness: 0,
            memoryUsageMb: 0,
            coursesIncluded: 0,
          },
        ]);
      }, 300);
    } else {
      if (simRef.current) {
        clearInterval(simRef.current);
        simRef.current = null;
      }
      setSimData([]);
    }
    return () => {
      if (simRef.current) clearInterval(simRef.current);
    };
  }, [status, data.length]);

  const displayData = data.length > 0 ? data : simData;
  const isSimulating = data.length === 0 && simData.length > 0;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between flex-wrap gap-2">
          <CardTitle>Evolución de la Función de Aptitud</CardTitle>
          <div className="flex items-center gap-2">
            <Badge variant={statusVariant}>
              {STATUS_LABELS[status] ?? status}
            </Badge>
            {status === "generating" && currentGeneration > 0 && (
              <span className="text-xs font-bold uppercase text-(--fg-muted)">
                Gen {currentGeneration} &mdash; Aptitud {bestFitness.toFixed(4)}
              </span>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {displayData.length === 0 ? (
          <div className="flex items-center justify-center h-48 border-2 border-dashed border-black rounded-3xl bg-(--bg-muted)">
            <p className="font-bold uppercase text-(--fg-muted) text-sm tracking-wide">
              {status === "idle" || status === "selecting"
                ? "Seleccione cursos y genere para ver el progreso"
                : "Iniciando generación..."}
            </p>
          </div>
        ) : isSimulating ? (
          // Simulated pulse bars — shown while GA runs with no PROGRESS events yet
          <div className="flex items-end justify-center gap-1 h-48 px-4">
            {Array.from({ length: Math.min(simData.length, 40) }).map(
              (_, i) => (
                <div
                  key={i}
                  className="flex-1 bg-[#EA580C]/30 rounded-sm animate-pulse"
                  style={{
                    height: `${20 + Math.sin(i * 0.5) * 15 + Math.random() * 10}%`,
                    animationDelay: `${i * 50}ms`,
                  }}
                />
              ),
            )}
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <LineChart
              data={displayData}
              margin={{ top: 8, right: 16, left: 0, bottom: 16 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="var(--border-muted)"
                strokeOpacity={0.6}
              />
              <XAxis
                dataKey="generation"
                tick={{
                  fontSize: 11,
                  fontWeight: 700,
                  fill: "var(--fg-muted)",
                }}
                tickLine={{ stroke: "var(--border-muted)" }}
                axisLine={{ stroke: "var(--border)" }}
                label={{
                  value: "Generación",
                  position: "insideBottom",
                  offset: -8,
                  fontSize: 11,
                  fontWeight: 700,
                  fill: "var(--fg-muted)",
                }}
              />
              <YAxis
                yAxisId="fitness"
                domain={["auto", "auto"]}
                tick={{
                  fontSize: 11,
                  fontWeight: 700,
                  fill: "var(--fg-muted)",
                }}
                tickLine={{ stroke: "var(--border-muted)" }}
                axisLine={{ stroke: "var(--border)" }}
                label={{
                  value: "Aptitud",
                  angle: -90,
                  position: "insideLeft",
                  offset: 8,
                  fontSize: 11,
                  fontWeight: 700,
                  fill: "var(--fg-muted)",
                }}
              />
              <YAxis
                yAxisId="memory"
                orientation="right"
                tick={{
                  fontSize: 11,
                  fontWeight: 700,
                  fill: "var(--fg-muted)",
                }}
                tickLine={{ stroke: "var(--border-muted)" }}
                axisLine={{ stroke: "var(--border)" }}
                tickFormatter={(v: number) => `${v.toFixed(0)}M`}
              />
              <Tooltip
                contentStyle={{
                  border: "2px solid #000000",
                  background: "var(--bg-surface)",
                  color: "var(--fg)",
                  borderRadius: "1.5rem",
                  fontWeight: 700,
                  fontSize: 12,
                  boxShadow: "4px 4px 0px 0px rgba(0,0,0,1)",
                }}
                labelStyle={{
                  fontWeight: 900,
                  fontSize: 11,
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                }}
                formatter={(value: unknown, name: unknown) => {
                  const num = typeof value === "number" ? value : 0;
                  const key = typeof name === "string" ? name : "";
                  if (key === "memoryUsageMb") {
                    return [formatBytes(num), "Memoria"] as [string, string];
                  }
                  if (key === "coursesIncluded") {
                    return [String(num), "Cursos"] as [string, string];
                  }
                  return [num.toFixed(4), "Mejor Aptitud"] as [string, string];
                }}
              />
              <Legend
                wrapperStyle={{
                  fontSize: 12,
                  fontWeight: 700,
                  paddingTop: 8,
                }}
              />
              <Line
                yAxisId="fitness"
                type="monotone"
                dataKey="bestFitness"
                stroke="#EA580C"
                strokeWidth={2}
                dot={false}
                name="Mejor Aptitud"
                activeDot={{
                  r: 4,
                  fill: "#EA580C",
                  stroke: "#FFFFFF",
                  strokeWidth: 2,
                }}
              />
              <Line
                yAxisId="memory"
                type="monotone"
                dataKey="memoryUsageMb"
                stroke="#FF5252"
                strokeWidth={1.5}
                strokeDasharray="4 4"
                dot={false}
                name="Memoria (MB)"
              />
            </LineChart>
          </ResponsiveContainer>
        )}

        {/* Stat strip */}
        <div className="grid grid-cols-4 border-t-2 border-(--border) mt-4">
          <StatCell label="Generación" value={String(currentGeneration)} />
          <StatCell
            label="Mejor Aptitud"
            value={bestFitness.toFixed(4)}
            highlight
          />
          <StatCell label="Cursos Incluidos" value={String(coursesIncluded)} />
          <StatCell label="Memoria Usada" value={formatBytes(memoryUsageMb)} />
        </div>
      </CardContent>
    </Card>
  );
}

function StatCell({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`p-3 border-r-2 border-(--border) last:border-r-0 ${highlight ? "bg-[#EA580C] text-white" : ""}`}
    >
      <p
        className={`text-xs font-bold uppercase ${highlight ? "text-white/80" : "text-(--fg-muted)"}`}
      >
        {label}
      </p>
      <p className="text-lg font-black">{value}</p>
    </div>
  );
}
