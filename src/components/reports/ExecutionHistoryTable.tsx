"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDurationMs } from "@/lib/utils";
import type { ExecutionHistoryEntry } from "@/types/api";

const METHOD_LABELS: Record<string, string> = {
  tournament: "Torneo",
  roulette: "Ruleta",
  single_point: "1 Punto",
  uniform: "Uniforme",
  random_reset: "Reset Rand.",
  swap: "Swap",
};

function FitnessBadge({ fitness }: { fitness: number }) {
  const pct = fitness * 100;
  if (pct >= 85) return <Badge variant="success">{pct.toFixed(2)}%</Badge>;
  if (pct >= 70) return <Badge variant="default">{pct.toFixed(2)}%</Badge>;
  return <Badge variant="danger">{pct.toFixed(2)}%</Badge>;
}

interface ExecutionHistoryTableProps {
  history: ExecutionHistoryEntry[];
}

export default function ExecutionHistoryTable({
  history,
}: ExecutionHistoryTableProps) {
  if (history.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Historial de Ejecuciones</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-24 border-2 border-dashed border-[var(--border-muted)] rounded-3xl text-[var(--fg-muted)] text-sm font-bold uppercase tracking-wide">
            Sin ejecuciones previas registradas
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Historial de Ejecuciones</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>#</TableHead>
                <TableHead>Fecha</TableHead>
                <TableHead>Fitness</TableHead>
                <TableHead>Generaciones</TableHead>
                <TableHead>Tiempo</TableHead>
                <TableHead>Memoria</TableHead>
                <TableHead>Conflictos</TableHead>
                <TableHead>Continuidad</TableHead>
                <TableHead>Selección</TableHead>
                <TableHead>Cruce</TableHead>
                <TableHead>Mutación</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {history.map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell className="font-black text-[var(--fg-muted)] text-xs">
                    #{entry.id}
                  </TableCell>
                  <TableCell className="text-xs font-medium whitespace-nowrap">
                    {new Date(entry.runAt).toLocaleString("es-GT", {
                      dateStyle: "short",
                      timeStyle: "short",
                    })}
                  </TableCell>
                  <TableCell>
                    <FitnessBadge fitness={entry.bestFitness} />
                  </TableCell>
                  <TableCell className="font-bold">
                    {entry.totalGenerations.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-xs font-medium whitespace-nowrap">
                    {formatDurationMs(entry.executionTimeMs)}
                  </TableCell>
                  <TableCell className="text-xs font-medium">
                    {entry.peakMemoryMb.toFixed(1)} MB
                  </TableCell>
                  <TableCell>
                    {entry.conflictCount > 0 ? (
                      <Badge variant="danger">{entry.conflictCount}</Badge>
                    ) : (
                      <Badge variant="success">0</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-xs font-bold">
                    {entry.consecutiveSchedulingPercent.toFixed(1)}%
                  </TableCell>
                  <TableCell className="text-xs">
                    {METHOD_LABELS[entry.selectionMethod] ??
                      entry.selectionMethod}
                  </TableCell>
                  <TableCell className="text-xs">
                    {METHOD_LABELS[entry.crossoverMethod] ??
                      entry.crossoverMethod}
                  </TableCell>
                  <TableCell className="text-xs">
                    {METHOD_LABELS[entry.mutationMethod] ??
                      entry.mutationMethod}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
