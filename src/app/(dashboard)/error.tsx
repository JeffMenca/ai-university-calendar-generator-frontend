"use client";

import { useEffect } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function DashboardError({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    // Log to an error tracking service in production
    console.error("[DashboardError]", error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] p-8">
      <div className="w-full max-w-lg bg-(--bg-surface) border-2 border-[#FF5252] neo-shadow-red rounded-3xl p-8 flex flex-col gap-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <div className="flex items-center justify-center w-14 h-14 bg-[#FF5252] border-2 border-[#FF5252] rounded-2xl shrink-0">
            <AlertTriangle className="w-7 h-7 text-white" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-2xl font-black uppercase tracking-tight text-(--fg) leading-none">
              Algo salió mal
            </h1>
            <p className="text-sm font-medium text-(--fg-muted) mt-1">
              Se produjo un error inesperado en este módulo.
            </p>
          </div>
        </div>

        {/* Error detail */}
        {error.message && (
          <div className="border-2 border-[#FF5252] bg-[#FF5252]/10 rounded-3xl p-4">
            <p className="text-xs font-black uppercase tracking-wider text-[#FF5252] mb-1">
              Detalle del error
            </p>
            <code className="text-sm font-mono text-(--fg) break-all">
              {error.message}
            </code>
          </div>
        )}

        {/* Digest */}
        {error.digest && (
          <p className="text-xs text-(--fg-muted) font-medium">
            ID: <code className="font-mono text-(--fg)">{error.digest}</code>
          </p>
        )}

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Button
            variant="danger"
            size="lg"
            onClick={reset}
            className="flex-1 focus:ring-2 focus:ring-[#EA580C]/25 focus:outline-none"
          >
            <RefreshCw className="w-4 h-4 mr-2" aria-hidden="true" />
            Reintentar
          </Button>
          <Button
            variant="secondary"
            size="lg"
            onClick={() => (window.location.href = "/dashboard")}
            className="flex-1 focus:ring-2 focus:ring-[#EA580C]/25 focus:outline-none"
          >
            Volver al inicio
          </Button>
        </div>
      </div>
    </div>
  );
}
