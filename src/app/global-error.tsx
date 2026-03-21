"use client";

import { useEffect } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

// Catches errors in the root layout — must include its own <html> and <body>
export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    console.error("[GlobalError]", error);
  }, [error]);

  return (
    <html lang="es">
      <body
        style={{
          margin: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "100vh",
          backgroundColor: "#111110",
          fontFamily: "monospace",
          padding: "2rem",
        }}
      >
        <div
          style={{
            maxWidth: "560px",
            width: "100%",
            border: "3px solid #FF5252",
            boxShadow: "8px 8px 0px 0px rgba(255,82,82,0.6)",
            backgroundColor: "#1C1C1A",
            padding: "2rem",
            display: "flex",
            flexDirection: "column",
            gap: "1.5rem",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            <AlertTriangle
              style={{ width: 48, height: 48, color: "#FF5252", flexShrink: 0 }}
              aria-hidden="true"
            />
            <div>
              <h1
                style={{
                  margin: 0,
                  fontSize: "1.5rem",
                  fontWeight: 900,
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                  color: "#FAFAF8",
                }}
              >
                Error crítico
              </h1>
              <p
                style={{
                  margin: "0.25rem 0 0",
                  fontSize: "0.875rem",
                  color: "#9CA3AF",
                }}
              >
                La aplicación no pudo iniciar correctamente.
              </p>
            </div>
          </div>

          {error.message && (
            <div
              style={{
                border: "3px solid #FF5252",
                backgroundColor: "rgba(255,82,82,0.1)",
                padding: "1rem",
              }}
            >
              <p
                style={{
                  margin: "0 0 0.5rem",
                  fontSize: "0.7rem",
                  fontWeight: 900,
                  textTransform: "uppercase",
                  letterSpacing: "0.12em",
                  color: "#FF5252",
                }}
              >
                Detalle
              </p>
              <code
                style={{
                  fontSize: "0.8rem",
                  color: "#FAFAF8",
                  wordBreak: "break-all",
                }}
              >
                {error.message}
              </code>
            </div>
          )}

          <button
            onClick={reset}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.5rem",
              padding: "0.75rem 1.5rem",
              backgroundColor: "#FF5252",
              color: "#fff",
              border: "3px solid #FF5252",
              boxShadow: "4px 4px 0px 0px rgba(255,82,82,0.7)",
              cursor: "pointer",
              fontWeight: 900,
              fontSize: "1rem",
              textTransform: "uppercase",
              letterSpacing: "0.05em",
            }}
          >
            <RefreshCw style={{ width: 18, height: 18 }} aria-hidden="true" />
            Reintentar
          </button>
        </div>
      </body>
    </html>
  );
}
