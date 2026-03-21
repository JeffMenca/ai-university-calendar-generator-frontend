"use client";

import type { ReactNode } from "react";
import { Trash2, AlertCircle, Inbox, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export interface TableColumn<T> {
  key: string;
  label: string;
  render: (row: T) => ReactNode;
  width?: string;
}

export interface EntityTableProps<T extends { id: number }> {
  columns: TableColumn<T>[];
  data: T[];
  isLoading: boolean;
  error: string | null;
  onDelete?: (id: number) => void;
  onEdit?: (row: T) => void;
  emptyMessage?: string;
}

function SkeletonRows({ colCount }: { colCount: number }) {
  const widthCycle = ["75%", "55%", "65%", "45%", "60%"];
  return (
    <>
      {Array.from({ length: 5 }).map((_, i) => (
        <TableRow key={i} className="animate-pulse">
          {Array.from({ length: colCount }).map((_, j) => (
            <TableCell key={j}>
              <div
                className="h-4 bg-(--bg-muted)"
                style={{ width: widthCycle[j % widthCycle.length] }}
              />
            </TableCell>
          ))}
        </TableRow>
      ))}
    </>
  );
}

export default function EntityTable<T extends { id: number }>({
  columns,
  data,
  isLoading,
  error,
  onDelete,
  onEdit,
  emptyMessage = "No hay registros para mostrar.",
}: EntityTableProps<T>) {
  if (error) {
    return (
      <div className="flex items-center gap-3 p-4 border-2 border-[#FF5252] bg-[#FF5252]/10 rounded-3xl">
        <AlertCircle size={18} className="shrink-0 text-[#FF5252]" />
        <span className="text-sm font-bold uppercase text-[#FF5252]">
          {error}
        </span>
      </div>
    );
  }

  if (!isLoading && data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 p-12 border-2 border-dashed border-(--border-muted) rounded-3xl">
        <Inbox size={32} strokeWidth={1.5} className="text-(--fg-muted)" />
        <span className="text-sm font-medium text-(--fg-muted)">
          {emptyMessage}
        </span>
      </div>
    );
  }

  const totalCols = columns.length + ((onDelete ?? onEdit) ? 1 : 0);

  return (
    <Table>
      <TableHeader>
        <TableRow>
          {columns.map((col) => (
            <TableHead key={col.key} style={{ width: col.width }}>
              {col.label}
            </TableHead>
          ))}
          {(onDelete ?? onEdit) && (
            <TableHead className="w-20 text-right">Acciones</TableHead>
          )}
        </TableRow>
      </TableHeader>
      <TableBody>
        {isLoading ? (
          <SkeletonRows colCount={totalCols} />
        ) : (
          data.map((row) => (
            <TableRow key={row.id}>
              {columns.map((col) => (
                <TableCell key={col.key}>{col.render(row)}</TableCell>
              ))}
              {(onDelete ?? onEdit) && (
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    {onEdit && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="hover:bg-[#EA580C]/10 hover:text-[#EA580C] hover:border-[#EA580C]"
                        onClick={() => onEdit(row)}
                        title="Editar registro"
                      >
                        <Pencil size={13} />
                      </Button>
                    )}
                    {onDelete && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="hover:bg-[#FF5252]/10 hover:text-[#FF5252] hover:border-[#FF5252]"
                        onClick={() => onDelete(row.id)}
                        title="Eliminar registro"
                      >
                        <Trash2 size={14} />
                      </Button>
                    )}
                  </div>
                </TableCell>
              )}
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );
}
