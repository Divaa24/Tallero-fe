"use client";
import { api, errorMessage } from "@/lib/api";
import { useApi } from "@/hooks/use-api";
import { useWorkshopEvents } from "@/hooks/use-workshop-events";
import { useState } from "react";
import type { Notification } from "@/lib/types";
import { Panel, ErrorNotice, Empty } from "./ui";
export default function Notifications() {
  const resource = useApi<Notification[]>("/notifications?limit=10");
  const [error, setError] = useState("");
  useWorkshopEvents(resource.reload);
  return (
    <Panel title="Notifikasi">
      <ErrorNotice message={error || resource.error} />
      <button
        className="text-sm text-tallero-teal"
        onClick={async () => {
          try {
            await api.post("/notifications/read-all", {});
            resource.reload();
          } catch (e) {
            setError(errorMessage(e));
          }
        }}
      >
        Tandai semua dibaca
      </button>
      {resource.loading ? (
        <p>Memuat…</p>
      ) : resource.data?.length ? (
        resource.data.map((n) => (
          <button
            key={n.id}
            className={`block w-full rounded-xl p-3 text-left ${n.readAt ? "bg-slate-50" : "bg-sky-50"}`}
            onClick={async () => {
              try {
                await api.patch(`/notifications/${n.id}/read`, {});
                resource.reload();
              } catch (e) {
                setError(errorMessage(e));
              }
            }}
          >
            <strong className="text-sm">{n.title}</strong>
            <p className="mt-1 text-sm text-slate-500">{n.body}</p>
          </button>
        ))
      ) : (
        <Empty>Belum ada notifikasi.</Empty>
      )}
    </Panel>
  );
}
