"use client";

import { Header } from "@/components/layout/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SkeletonCard } from "@/components/ui/skeleton";
import { useAsyncData } from "@/hooks/useAsyncData";
import { getAboutInfo } from "@/services/system.service";
import { AlertTriangle, RefreshCw } from "lucide-react";
import type { AboutInfo } from "@/types/api";

const TECH_STACK = [
  "Next.js 16",
  "NestJS",
  "PostgreSQL",
  "TypeScript",
  "Socket.io",
  "Recharts",
];

export default function AboutPage() {
  const { data, status, error, refetch } =
    useAsyncData<AboutInfo>(getAboutInfo);

  return (
    <>
      <Header title="Acerca del Proyecto" subtitle="Información y créditos" />
      <div className="mt-6 max-w-2xl">
        {status === "loading" && <SkeletonCard rows={4} />}

        {status === "error" && (
          <div className="bg-(--bg-surface) border-2 border-[#FF5252] neo-shadow-red rounded-3xl p-6 flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <AlertTriangle
                className="w-6 h-6 text-[#FF5252] shrink-0"
                aria-hidden="true"
              />
              <p className="font-black uppercase tracking-wide text-(--fg)">
                No se pudo cargar la información
              </p>
            </div>
            {error && (
              <code className="text-xs font-mono text-(--fg-muted) break-all">
                {error}
              </code>
            )}
            <Button
              variant="danger"
              size="md"
              onClick={refetch}
              className="self-start focus:ring-2 focus:ring-[#EA580C]/25 focus:outline-none"
            >
              <RefreshCw className="w-4 h-4 mr-2" aria-hidden="true" />
              Reintentar
            </Button>
          </div>
        )}

        {status === "success" && data && (
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <CardTitle>{data.projectName}</CardTitle>
                <Badge variant="default">v{data.version}</Badge>
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <InfoRow label="Curso" value={data.course} />
              <InfoRow label="Semestre" value={data.semester} />
              <InfoRow label="Año" value={String(data.year)} />
              <InfoRow label="Catedrático" value={data.professor} />

              <div className="border-t-2 border-(--border-muted) pt-4">
                <p className="text-xs font-black uppercase tracking-wider mb-3 text-(--fg-muted)">
                  Estudiantes
                </p>
                <div className="flex flex-col gap-2">
                  {data.students.map((name, i) => (
                    <div
                      key={name ?? i}
                      className="flex items-center gap-3 p-3 border-2 border-(--border-muted) bg-(--bg-muted) rounded-2xl"
                    >
                      <span className="font-black text-sm text-(--fg)">
                        {name}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t-2 border-(--border-muted) pt-4">
                <p className="text-xs font-black uppercase tracking-wider mb-2 text-(--fg-muted)">
                  Tecnologías
                </p>
                <div className="flex flex-wrap gap-2">
                  {TECH_STACK.map((tech) => (
                    <Badge key={tech} variant="outline">
                      {tech}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline gap-3 border-b-2 border-(--border-muted) pb-3 last:border-0">
      <span className="text-xs font-black uppercase tracking-wider w-24 shrink-0 text-(--fg-muted)">
        {label}
      </span>
      <span className="font-bold text-sm text-(--fg)">{value}</span>
    </div>
  );
}
