"use client";

import { AlertTriangle, Repeat, Info } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type {
  StudentNotification,
  NotificationType,
} from "@/types/notification";

interface NotificationItemProps {
  notification: StudentNotification;
  onRead: (id: number) => void;
  onClick?: (notification: StudentNotification) => void;
}

const TYPE_CONFIG: Record<
  NotificationType,
  {
    icon: React.ReactNode;
    badgeVariant: "danger" | "default" | "outline";
    badgeLabel: string;
  }
> = {
  SCHEDULE_INVALIDATED: {
    icon: <AlertTriangle size={14} strokeWidth={2.5} />,
    badgeVariant: "danger",
    badgeLabel: "Horario invalidado",
  },
  REPETITION_WARNING: {
    icon: <Repeat size={14} strokeWidth={2.5} />,
    badgeVariant: "default",
    badgeLabel: "Advertencia de repetición",
  },
  GENERAL: {
    icon: <Info size={14} strokeWidth={2.5} />,
    badgeVariant: "outline",
    badgeLabel: "General",
  },
};

// Translate backend-generated English notification text to Spanish.
// The backend (Docker) cannot be modified, so translation happens here.
function localizeTitle(type: NotificationType, title: string): string {
  if (type === "SCHEDULE_INVALIDATED") {
    return "Tu horario fue afectado por una actualización";
  }
  if (type === "REPETITION_WARNING") {
    if (
      title.toLowerCase().includes("3rd attempt") ||
      title.toLowerCase().includes("third attempt")
    ) {
      return "Advertencia: tercer intento en un curso";
    }
    return "Advertencia de repetición de curso";
  }
  return title;
}

function localizeMessage(type: NotificationType, message: string): string {
  if (type === "SCHEDULE_INVALIDATED") {
    // Extract schedule number and semester from English message if present
    const scheduleMatch = message.match(/new schedule #(\d+)/i);
    const semesterMatch = message.match(/semester\s+([\w-]+)/i);
    const scheduleNum = scheduleMatch ? `#${scheduleMatch[1]}` : "";
    const semester = semesterMatch ? semesterMatch[1] : "";

    const parts: string[] = [
      "El horario general fue actualizado" +
        (scheduleNum ? ` (nuevo horario ${scheduleNum})` : "") +
        ".",
    ];
    if (semester) {
      parts.push(
        `Tu horario personal del semestre ${semester} puede ya no ser válido.`,
      );
    } else {
      parts.push("Tu horario personal guardado puede ya no ser válido.");
    }
    parts.push("Por favor, regenera tu horario personal.");
    return parts.join(" ");
  }

  if (type === "REPETITION_WARNING") {
    // Attempt to extract course name and attempt count
    const attemptMatch = message.match(/(\d+)\s*(times|attempts?|attempt)/i);
    const courseMatch = message.match(/course[:\s]+"?([^".]+)"?/i);
    const attempts = attemptMatch ? attemptMatch[1] : null;
    const course = courseMatch ? courseMatch[1].trim() : null;

    if (course && attempts) {
      return `Has cursado "${course}" ${attempts} ${parseInt(attempts) === 1 ? "vez" : "veces"}. Revisa el reglamento de la USAC sobre límites de repetición.`;
    }
    if (attempts) {
      return `Este curso ha sido cursado ${attempts} ${parseInt(attempts) === 1 ? "vez" : "veces"}. Revisa el reglamento de repetición de la USAC.`;
    }
    return "Has alcanzado un límite de intentos en un curso. Revisa el reglamento de repetición de la USAC.";
  }

  return message;
}

export default function NotificationItem({
  notification,
  onRead,
  onClick,
}: NotificationItemProps) {
  const config = TYPE_CONFIG[notification.type] ?? TYPE_CONFIG.GENERAL;
  const timeAgo = formatRelativeTime(notification.createdAt);
  const title = localizeTitle(notification.type, notification.title);
  const message = localizeMessage(notification.type, notification.message);

  const handleClick = () => {
    if (!notification.isRead) {
      void onRead(notification.id);
    }
    onClick?.(notification);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={[
        "w-full flex items-start gap-3 p-4 border-2 rounded-3xl transition-all text-left",
        notification.isRead
          ? "border-(--border-muted) bg-(--bg-surface)"
          : "border-(--border) bg-(--bg-muted)",
        "hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none",
      ].join(" ")}
      style={
        notification.isRead ? undefined : { boxShadow: "var(--shadow-neo)" }
      }
    >
      <div
        className={[
          "shrink-0 flex items-center justify-center h-8 w-8 border-2 rounded-2xl",
          notification.type === "SCHEDULE_INVALIDATED"
            ? "border-[#FF5252] text-[#FF5252] bg-[#FF5252]/10"
            : notification.type === "REPETITION_WARNING"
              ? "border-[#EA580C] text-[#EA580C] bg-[#EA580C]/10"
              : "border-(--border-muted) text-(--fg-muted)",
        ].join(" ")}
      >
        {config.icon}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold truncate text-(--fg)">
            {title}
          </span>
          {!notification.isRead && (
            <div className="shrink-0 w-2 h-2 rounded-full bg-[#EA580C]" />
          )}
        </div>
        <p className="text-xs text-(--fg-muted) mt-0.5 line-clamp-2">
          {message}
        </p>
        <div className="flex items-center gap-2 mt-1.5">
          <Badge variant={config.badgeVariant} className="text-[8px]">
            {config.badgeLabel}
          </Badge>
          <span className="text-[10px] text-(--fg-muted)">{timeAgo}</span>
        </div>
      </div>
    </button>
  );
}

function formatRelativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Justo ahora";
  if (mins < 60) return `hace ${mins}m`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `hace ${hours}h`;
  const days = Math.floor(hours / 24);
  return `hace ${days}d`;
}
