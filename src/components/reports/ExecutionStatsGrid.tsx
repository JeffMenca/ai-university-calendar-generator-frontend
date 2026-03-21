"use client";

import {
  Clock,
  Zap,
  MemoryStick,
  Target,
  TrendingUp,
  Layers,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { formatBytes, formatDurationMs } from "@/lib/utils";
import type { ExecutionStats } from "@/types/api";

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub?: string;
  accent?: string;
}

function StatCard({ icon, label, value, sub, accent }: StatCardProps) {
  return (
    <Card
      className="relative overflow-hidden"
      style={accent ? { borderTopColor: accent, borderTopWidth: "6px" } : {}}
    >
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-1 min-w-0">
            <span className="text-[10px] font-black uppercase tracking-widest text-[var(--fg-muted)]">
              {label}
            </span>
            <span className="text-3xl font-black leading-none text-[var(--fg)] truncate">
              {value}
            </span>
            {sub && (
              <span className="text-xs font-medium text-[var(--fg-muted)] mt-0.5">
                {sub}
              </span>
            )}
          </div>
          <div
            className="shrink-0 p-2.5 border-2 border-[var(--border)] rounded-2xl"
            style={accent ? { color: accent } : {}}
          >
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

interface ExecutionStatsGridProps {
  stats: ExecutionStats;
}

export default function ExecutionStatsGrid({ stats }: ExecutionStatsGridProps) {
  const fitnessPercent = (stats.bestFitness * 100).toFixed(2);
  const conflictCount = stats.conflictLogs.length;

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
      <StatCard
        icon={<Clock className="w-5 h-5" />}
        label="Tiempo de Ejecución"
        value={formatDurationMs(stats.executionTimeMs)}
        sub="duración total"
        accent="#EA580C"
      />
      <StatCard
        icon={<Layers className="w-5 h-5" />}
        label="Generaciones"
        value={stats.totalGenerations.toLocaleString()}
        sub="generaciones totales"
        accent="#EA580C"
      />
      <StatCard
        icon={<MemoryStick className="w-5 h-5" />}
        label="Memoria Pico"
        value={formatBytes(stats.peakMemoryMb)}
        sub="heap used"
        accent="#00E5FF"
      />
      <StatCard
        icon={<Target className="w-5 h-5" />}
        label="Mejor Fitness"
        value={`${fitnessPercent}%`}
        sub="→ 1.00 = perfecto"
        accent="#00E676"
      />
      <StatCard
        icon={<TrendingUp className="w-5 h-5" />}
        label="Continuidad"
        value={`${stats.consecutiveSchedulingPercent.toFixed(1)}%`}
        sub="clases consecutivas"
        accent="#00E676"
      />
      <StatCard
        icon={<Zap className="w-5 h-5" />}
        label="Conflictos"
        value={conflictCount.toString()}
        sub="pendientes de resolver"
        accent={conflictCount > 0 ? "#FF5252" : "#00E676"}
      />
    </div>
  );
}
