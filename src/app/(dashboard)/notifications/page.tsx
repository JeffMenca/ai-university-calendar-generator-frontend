"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Header } from "@/components/layout/Header";
import StudentSelector from "@/components/student/StudentSelector";
import NotificationList from "@/components/notifications/NotificationList";
import { useNotifications } from "@/hooks/useNotifications";
import type { StudentNotification } from "@/types/notification";

export default function NotificationsPage() {
  const router = useRouter();
  const [studentId, setStudentId] = useState<number | null>(null);

  const { notifications, isLoading, markAsRead, markAllAsRead } =
    useNotifications(studentId);

  const handleNotificationClick = useCallback(
    (notification: StudentNotification) => {
      if (
        notification.type === "SCHEDULE_INVALIDATED" &&
        notification.studentId
      ) {
        router.push(`/my-schedule/${notification.studentId}`);
      }
    },
    [router],
  );

  return (
    <>
      <Header
        title="Notificaciones"
        subtitle="Alertas, advertencias y actualizaciones de horario"
      />

      <div className="mt-6 flex flex-col gap-6">
        <div className="max-w-lg">
          <StudentSelector onSelect={setStudentId} />
        </div>

        {studentId && (
          <NotificationList
            notifications={notifications}
            isLoading={isLoading}
            onRead={(id) => void markAsRead(id)}
            onMarkAllRead={() => void markAllAsRead()}
            onClick={handleNotificationClick}
          />
        )}
      </div>
    </>
  );
}
