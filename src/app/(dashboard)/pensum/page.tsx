"use client";

import { useState } from "react";
import {
  BookOpen,
  Upload,
  AlertCircle,
  Inbox,
  ToggleLeft,
  ToggleRight,
  Trash2,
} from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SkeletonTable } from "@/components/ui/skeleton";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import { useAsyncData } from "@/hooks/useAsyncData";
import { pensumService } from "@/services/pensum.service";
import type { Pensum } from "@/types/pensum";

export default function PensumListPage() {
  const { data, status, error, refetch } = useAsyncData<Pensum[]>(
    () => pensumService.getPensums(),
    [],
  );
  const [csvUploading, setCsvUploading] = useState(false);
  const [prereqPensumId, setPrereqPensumId] = useState<number | null>(null);
  const [togglingId, setTogglingId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const pensums = data ?? [];

  const handlePensumCsv = async (file: File) => {
    setCsvUploading(true);
    try {
      await pensumService.uploadPensumCsv(file);
      refetch();
    } finally {
      setCsvUploading(false);
    }
  };

  const handlePrereqCsv = async (file: File) => {
    if (!prereqPensumId) return;
    setCsvUploading(true);
    try {
      await pensumService.uploadPrerequisitesCsv(prereqPensumId, file);
      setPrereqPensumId(null);
      refetch();
    } finally {
      setCsvUploading(false);
    }
  };

  const handleToggleActive = async (p: Pensum) => {
    setTogglingId(p.id);
    try {
      await pensumService.updatePensum(p.id, { isActive: !p.isActive });
      refetch();
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async (id: number) => {
    if (deletingId) return;
    setDeletingId(id);
    try {
      await pensumService.deletePensum(id);
      refetch();
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <>
      <Header
        title="Gestión de Pensum"
        subtitle="Visualiza y administra los planes de estudio por carrera"
      />

      <div className="mt-6 flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <Button variant="secondary" size="md" asChild>
            <label className="cursor-pointer">
              <Upload size={14} className="mr-1.5" />
              {csvUploading ? "Subiendo..." : "Subir Pensum CSV"}
              <input
                type="file"
                accept=".csv"
                className="hidden"
                disabled={csvUploading}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handlePensumCsv(file);
                }}
              />
            </label>
          </Button>
        </div>

        {status === "loading" && <SkeletonTable rows={5} cols={5} />}

        {status === "error" && (
          <div className="flex items-center gap-3 p-4 border-2 border-[#FF5252] bg-[#FF5252]/10 rounded-3xl">
            <AlertCircle size={18} className="shrink-0 text-[#FF5252]" />
            <span className="text-sm font-bold uppercase text-[#FF5252]">
              {error ?? "Error al cargar los pensums"}
            </span>
          </div>
        )}

        {status === "success" && pensums.length === 0 && (
          <div className="flex flex-col items-center justify-center gap-3 p-12 border-2 border-dashed border-(--border-muted) rounded-3xl">
            <Inbox size={32} strokeWidth={1.5} className="text-(--fg-muted)" />
            <span className="text-sm font-medium text-(--fg-muted)">
              Sin pensums registrados. Sube un CSV para comenzar.
            </span>
          </div>
        )}

        {status === "success" && pensums.length > 0 && (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Nombre</TableHead>
                <TableHead>Carrera</TableHead>
                <TableHead>Año</TableHead>
                <TableHead>Créditos</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pensums.map((p) => (
                <TableRow key={p.id}>
                  <TableCell>
                    <Badge variant="outline">{p.id}</Badge>
                  </TableCell>
                  <TableCell>
                    <span className="font-bold text-(--fg)">{p.name}</span>
                  </TableCell>
                  <TableCell>
                    <span className="text-(--fg-muted)">
                      {p.careerName ?? `#${p.careerId}`}
                    </span>
                  </TableCell>
                  <TableCell>{p.year}</TableCell>
                  <TableCell>{p.totalCredits} cr</TableCell>
                  <TableCell>
                    {p.isActive ? (
                      <Badge variant="success">Activo</Badge>
                    ) : (
                      <Badge variant="outline">Inactivo</Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <a href={`/pensum/${p.id}`}>
                        <Button variant="ghost" size="icon" title="Ver pensum">
                          <BookOpen size={14} />
                        </Button>
                      </a>
                      <Button
                        variant="ghost"
                        size="icon"
                        title={p.isActive ? "Desactivar" : "Activar"}
                        disabled={togglingId === p.id}
                        onClick={() => void handleToggleActive(p)}
                        className="hover:bg-[#EA580C]/10 hover:text-[#EA580C] hover:border-[#EA580C]"
                      >
                        {p.isActive ? (
                          <ToggleRight size={14} />
                        ) : (
                          <ToggleLeft size={14} />
                        )}
                      </Button>
                      <label className="cursor-pointer">
                        <Button
                          variant="ghost"
                          size="icon"
                          asChild
                          title="Subir prerrequisitos CSV"
                          onClick={() => setPrereqPensumId(p.id)}
                        >
                          <span>
                            <Upload size={14} />
                          </span>
                        </Button>
                        <input
                          type="file"
                          accept=".csv"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              setPrereqPensumId(p.id);
                              void handlePrereqCsv(file);
                            }
                          }}
                        />
                      </label>
                      <Button
                        variant="ghost"
                        size="icon"
                        title="Eliminar pensum"
                        disabled={deletingId === p.id}
                        onClick={() => void handleDelete(p.id)}
                        className="hover:bg-[#FF5252]/10 hover:text-[#FF5252] hover:border-[#FF5252]"
                      >
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </>
  );
}
