"use client";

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
import type { FitnessDataPoint, GAStatus } from "@/types/ga";

interface GAProgressChartProps {
  data: FitnessDataPoint[];
  status: GAStatus;
  currentGeneration: number;
  bestFitness: number;
  memoryUsageMb: number;
}

export function GAProgressChart({
  data,
  status,
  currentGeneration,
  bestFitness,
  memoryUsageMb,
}: GAProgressChartProps) {
  const statusVariant =
    status === "running"
      ? "success"
      : status === "completed"
        ? "default"
        : status === "stopped"
          ? "outline"
          : status === "error"
            ? "danger"
            : "outline";

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between flex-wrap gap-2">
          <CardTitle>Evolución de la función de aptitud</CardTitle>
          <div className="flex items-center gap-2">
            <Badge variant={statusVariant}>{status}</Badge>
            {status === "running" && (
              <span className="text-xs font-bold uppercase text-(--fg-muted)">
                Gen {currentGeneration} &mdash; Fitness {bestFitness.toFixed(4)}
              </span>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <div className="flex items-center justify-center h-48 border-2 border-dashed border-black rounded-3xl bg-(--bg-muted)">
            <p className="font-bold uppercase text-(--fg-muted) text-sm tracking-wide">
              {status === "idle"
                ? "Inicia el AG para ver el progreso en vivo"
                : "Esperando datos..."}
            </p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <LineChart
              data={data}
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
                  value: "Generation",
                  position: "insideBottom",
                  offset: -8,
                  fontSize: 11,
                  fontWeight: 700,
                  fill: "var(--fg-muted)",
                }}
              />
              <YAxis
                yAxisId="fitness"
                domain={[0, 1]}
                tick={{
                  fontSize: 11,
                  fontWeight: 700,
                  fill: "var(--fg-muted)",
                }}
                tickLine={{ stroke: "var(--border-muted)" }}
                axisLine={{ stroke: "var(--border)" }}
                label={{
                  value: "Fitness",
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
                  return key === "memoryUsageMb"
                    ? ([formatBytes(num), "Memory"] as [string, string])
                    : ([num.toFixed(4), "Best Fitness"] as [string, string]);
                }}
              />
              <Legend
                wrapperStyle={{ fontSize: 12, fontWeight: 700, paddingTop: 8 }}
              />
              <Line
                yAxisId="fitness"
                type="monotone"
                dataKey="bestFitness"
                stroke="#EA580C"
                strokeWidth={2}
                dot={false}
                name="Mejor Fitness"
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
        <div className="grid grid-cols-3 border-t-2 border-(--border) mt-4">
          <StatCell label="Gen. Actual" value={String(currentGeneration)} />
          <StatCell
            label="Mejor Fitness"
            value={bestFitness.toFixed(4)}
            highlight
          />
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
