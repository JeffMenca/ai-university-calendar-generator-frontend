"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getSocket, connectSocket } from "@/services/socket.client";
import { notificationService } from "@/services/notification.service";
import { NOTIFICATION_SOCKET_EVENTS } from "@/types/notification";
import type { StudentNotification } from "@/types/notification";

export function useNotifications(studentId: number | null) {
  const [notifications, setNotifications] = useState<StudentNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const mountedRef = useRef(true);

  const fetchNotifications = useCallback(async () => {
    if (!studentId) return;
    setIsLoading(true);
    try {
      const result = await notificationService.getNotifications(studentId);
      if (mountedRef.current) {
        setNotifications(result.data);
      }
    } catch {
      // Silently handle fetch errors
    } finally {
      if (mountedRef.current) setIsLoading(false);
    }
  }, [studentId]);

  const fetchUnreadCount = useCallback(async () => {
    if (!studentId) return;
    try {
      const count = await notificationService.getUnreadCount(studentId);
      if (mountedRef.current) setUnreadCount(count);
    } catch {
      // Silently handle
    }
  }, [studentId]);

  const refetch = useCallback(() => {
    void fetchNotifications();
    void fetchUnreadCount();
  }, [fetchNotifications, fetchUnreadCount]);

  const markAsRead = useCallback(async (notificationId: number) => {
    await notificationService.markAsRead(notificationId);
    setNotifications((prev) =>
      prev.map((n) => (n.id === notificationId ? { ...n, isRead: true } : n)),
    );
    setUnreadCount((prev) => Math.max(0, prev - 1));
  }, []);

  const markAllAsRead = useCallback(async () => {
    if (!studentId) return;
    await notificationService.markAllAsRead(studentId);
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
  }, [studentId]);

  useEffect(() => {
    mountedRef.current = true;
    if (!studentId) return;

    void fetchNotifications();
    void fetchUnreadCount();

    connectSocket();
    const socket = getSocket();

    const handleNewNotification = (payload: StudentNotification) => {
      if (!mountedRef.current) return;
      if (payload.studentId !== studentId) return;
      setNotifications((prev) => [payload, ...prev]);
      setUnreadCount((prev) => prev + 1);
    };

    const handleScheduleInvalidated = () => {
      if (!mountedRef.current) return;
      refetch();
    };

    socket.on(
      NOTIFICATION_SOCKET_EVENTS.NEW_NOTIFICATION,
      handleNewNotification,
    );
    socket.on(
      NOTIFICATION_SOCKET_EVENTS.SCHEDULE_INVALIDATED,
      handleScheduleInvalidated,
    );

    return () => {
      mountedRef.current = false;
      socket.off(
        NOTIFICATION_SOCKET_EVENTS.NEW_NOTIFICATION,
        handleNewNotification,
      );
      socket.off(
        NOTIFICATION_SOCKET_EVENTS.SCHEDULE_INVALIDATED,
        handleScheduleInvalidated,
      );
    };
  }, [studentId, fetchNotifications, fetchUnreadCount, refetch]);

  return {
    notifications,
    unreadCount,
    isLoading,
    markAsRead,
    markAllAsRead,
    refetch,
  };
}
