"use client";
import { useState } from "react";
import { RequireRole } from "@/components/AuthProvider";
import { api, errorMessage } from "@/lib/api";
import { useApi } from "@/hooks/use-api";
import { useWorkshopEvents } from "@/hooks/use-workshop-events";
import { Booking, statusLabels, rupiah } from "@/lib/types";
import SessionBar from "@/components/workshop/SessionBar";
import BookingDetails from "@/components/workshop/BookingDetails";
import Notifications from "@/components/workshop/Notifications";
import {
  Panel,
  ErrorNotice,
  Empty,
  buttonClass,
} from "@/components/workshop/ui";
interface Queue {
  outletName: string;
  waiting: Booking[];
  inProgress: Booking[];
  waitingApproval: Booking[];
  readyForPickup: Booking[];
  expectedToday: Booking[];
}
function MechanicPortal() {
  const queue = useApi<Queue>("/staff/queue");
  const tips = useApi<{ totalTips: number }>("/staff/me/tips");
  const [selected, setSelected] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useWorkshopEvents(queue.reload);
  return (
    <>
      <SessionBar />
      <main className="mx-auto max-w-6xl space-y-6 px-5 py-8">
        <h1 className="text-2xl font-bold text-tallero-navy">
          Antrean {queue.data?.outletName || "bengkel"}
        </h1>
        <ErrorNotice message={error || queue.error} />
        <div className="flex flex-wrap items-center gap-4">
          <button
            className={buttonClass}
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              setError("");
              try {
                const r = await api.post("/staff/queue/claim-next", {});
                setSelected(r.data.data.id);
                queue.reload();
              } catch (e) {
                setError(errorMessage(e));
              } finally {
                setBusy(false);
              }
            }}
          >
            Ambil pekerjaan berikutnya
          </button>
          <p className="text-sm">
            Total tip: {tips.data ? rupiah(tips.data.totalTips) : "—"}
          </p>
        </div>
        <Panel title="Antrean & pekerjaan outlet">
          {queue.loading ? (
            <p>Memuat…</p>
          ) : queue.data ? (
            [
              ...queue.data.waiting,
              ...queue.data.inProgress,
              ...queue.data.waitingApproval,
              ...queue.data.readyForPickup,
              ...queue.data.expectedToday,
            ].length ? (
              [
                ...queue.data.waiting,
                ...queue.data.inProgress,
                ...queue.data.waitingApproval,
                ...queue.data.readyForPickup,
                ...queue.data.expectedToday,
              ].map((b) => (
                <div
                  key={b.id}
                  className="flex flex-wrap items-center justify-between gap-3 border-b py-3 text-sm"
                >
                  <p>
                    <strong>{b.code}</strong> · {b.vehicle.plateNumber} ·{" "}
                    {statusLabels[b.status]}{" "}
                    {b.queueNumber ? `· Antrean ${b.queueNumber}` : ""}
                    <span className="block text-slate-500">
                      {b.customer?.name} · Mekanik:{" "}
                      {b.mechanic?.name || "Belum ditugaskan"}
                    </span>
                  </p>
                  <button
                    onClick={() => setSelected(b.id)}
                    className="text-tallero-teal"
                  >
                    Detail pengerjaan
                  </button>
                </div>
              ))
            ) : (
              <Empty>Belum ada antrean.</Empty>
            )
          ) : null}
        </Panel>
        {selected && (
          <BookingDetails
            key={selected}
            id={selected}
            onChanged={queue.reload}
          />
        )}
        <Notifications />
      </main>
    </>
  );
}
export default function Page() {
  return (
    <RequireRole roles={["MECHANIC"]}>
      <MechanicPortal />
    </RequireRole>
  );
}
