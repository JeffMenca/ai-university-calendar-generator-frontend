"use client";

import { Inbox } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SkeletonCard } from "@/components/ui/skeleton";
import NotificationItem from "./NotificationItem";
import type { StudentNotification } from "@/types/notification";

interface NotificationListProps {
  notifications: StudentNotification[];
  isLoading: boolean;
  onRead: (id: number) => void;
  onMarkAllRead: () => void;
  onClick?: (notification: StudentNotification) => void;
}

export default function NotificationList({
  notifications,
  isLoading,
  onRead,
  onMarkAllRead,
  onClick,
}: NotificationListProps) {
  const hasUnread = notifications.some((n) => !n.isRead);

  if (isLoading) {
    return (
      <div className="flex flex-col gap-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <SkeletonCard key={i} rows={2} />
        ))}
      </div>
    );
  }

  if (notifications.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 p-12 border-2 border-dashed border-(--border-muted) rounded-3xl">
        <Inbox size={32} strokeWidth={1.5} className="text-(--fg-muted)" />
        <span className="text-sm font-medium text-(--fg-muted)">
          Sin notificaciones aún.
        </span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {hasUnread && (
        <div className="flex justify-end">
          <Button variant="ghost" size="sm" onClick={onMarkAllRead}>
            Marcar todas como leídas
          </Button>
        </div>
      )}
      {notifications.map((n) => (
        <NotificationItem
          key={n.id}
          notification={n}
          onRead={onRead}
          onClick={onClick}
        />
      ))}
    </div>
  );
}
