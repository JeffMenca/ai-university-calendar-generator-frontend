"use client";

import { useEffect, useState } from "react";
import { Wifi, WifiOff, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type ConnectionStatus = "connected" | "disconnected" | "checking";

interface SystemStatusBannerProps {
  apiUrl?: string;
}

const DEFAULT_API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3005/api";

export function SystemStatusBanner({
  apiUrl = DEFAULT_API_URL,
}: SystemStatusBannerProps) {
  const [status, setStatus] = useState<ConnectionStatus>("checking");

  useEffect(() => {
    async function checkHealth() {
      try {
        const res = await fetch(`${apiUrl}/system/health`, {
          method: "GET",
          signal: AbortSignal.timeout(4_000),
        });
        setStatus(res.ok ? "connected" : "disconnected");
      } catch {
        setStatus("disconnected");
      }
    }

    checkHealth();
    const interval = setInterval(checkHealth, 15_000);
    return () => clearInterval(interval);
  }, [apiUrl]);

  return (
    <div
      className={cn(
        "flex items-center gap-2 px-4 py-2 border-b-2 border-black text-sm font-bold uppercase tracking-wide",
        status === "connected" && "bg-[#00E676] text-black",
        status === "disconnected" && "bg-[#FF5252] text-black",
        status === "checking" && "bg-(--bg-muted) text-(--fg)",
      )}
    >
      {status === "connected" && <Wifi size={16} />}
      {status === "disconnected" && <WifiOff size={16} />}
      {status === "checking" && <Loader2 size={16} className="animate-spin" />}

      <span>
        {status === "connected" && "Backend: Conectado"}
        {status === "disconnected" &&
          "Backend: Desconectado — modo sin conexión"}
        {status === "checking" && "Verificando conexión con el backend..."}
      </span>
    </div>
  );
}
