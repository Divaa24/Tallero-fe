"use client";
import { useEffect, useRef } from "react";
import { io } from "socket.io-client";
import { API_BASE_URL, getAccessToken, refreshSession } from "@/lib/api";
import { useAuth } from "@/components/AuthProvider";
export function useWorkshopEvents(onChange: () => void) {
  const { user } = useAuth();
  const callback = useRef(onChange);
  useEffect(() => {
    callback.current = onChange;
  }, [onChange]);
  useEffect(() => {
    if (!user) return;
    const socket = io(API_BASE_URL.replace(/\/api\/v1$/, ""), {
      auth: { token: getAccessToken() },
      withCredentials: true,
    });
    for (const event of [
      "booking:created",
      "booking:status_changed",
      "booking:approval_requested",
      "queue:updated",
      "payment:updated",
      "notification:new",
    ])
      socket.on(event, () => callback.current());
    socket.on(
      "connect_error",
      (error: Error & { data?: { code?: string } }) => {
        if (error.data?.code === "INVALID_TOKEN")
          refreshSession()
            .then((token) => {
              socket.auth = { token };
              socket.connect();
            })
            .catch(() =>
              window.dispatchEvent(new Event("tallero-session-expired")),
            );
      },
    );
    return () => {
      socket.disconnect();
    };
  }, [user]);
}
