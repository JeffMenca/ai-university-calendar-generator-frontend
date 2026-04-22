"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { SemesterBreakdown } from "@/types/analytics";

interface SemesterBreakdownChartProps {
  data: SemesterBreakdown[];
}

export default function SemesterBreakdownChart({
  data,
}: SemesterBreakdownChartProps) {
  if (data.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Desglose por Semestre</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-48 border-2 border-dashed border-black rounded-3xl bg-(--bg-muted)">
            <p className="font-bold uppercase text-(--fg-muted) text-sm tracking-wide">
              Sin datos de semestre disponibles
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Semester Breakdown</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart
            data={data}
            margin={{ top: 8, right: 16, left: 0, bottom: 16 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="var(--border-muted)"
              strokeOpacity={0.6}
            />
            <XAxis
              dataKey="semester"
              tick={{
                fontSize: 11,
                fontWeight: 700,
                fill: "var(--fg-muted)",
              }}
              tickLine={{ stroke: "var(--border-muted)" }}
              axisLine={{ stroke: "var(--border)" }}
            />
            <YAxis
              tick={{
                fontSize: 11,
                fontWeight: 700,
                fill: "var(--fg-muted)",
              }}
              tickLine={{ stroke: "var(--border-muted)" }}
              axisLine={{ stroke: "var(--border)" }}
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
            />
            <Legend
              wrapperStyle={{ fontSize: 12, fontWeight: 700, paddingTop: 8 }}
            />
            <Bar
              dataKey="coursesWon"
              name="Cursos Aprobados"
              fill="#00E676"
              radius={[8, 8, 0, 0]}
            />
            <Bar
              dataKey="coursesLost"
              name="Cursos Reprobados"
              fill="#FF5252"
              radius={[8, 8, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
