"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Wrench,
  Users,
  AlertCircle,
  Wallet,
  ArrowUpRight,
  Play,
  CheckCircle2,
  CarFront,
} from "lucide-react";
import { useApi } from "@/hooks/use-api";
import { useWorkshopEvents } from "@/hooks/use-workshop-events";
import { api, errorMessage } from "@/lib/api";
import { Booking, dateTime, rupiah, statusLabels } from "@/lib/types";
import { ErrorNotice } from "@/components/workshop/ui";

interface QueueData {
  outletName: string;
  waiting: Booking[];
  inProgress: Booking[];
  waitingApproval: Booking[];
  readyForPickup: Booking[];
  expectedToday: Booking[];
}

export default function MechanicQueuePage() {
  const queue = useApi<QueueData>("/staff/queue");
  const tips = useApi<{ totalTips: number }>("/staff/me/tips");

  const [tab, setTab] = useState<
    "waiting" | "inProgress" | "waitingApproval" | "readyForPickup" | "expectedToday"
  >("waiting");
  const [checkInCode, setCheckInCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const refresh = () => {
    queue.reload();
    tips.reload();
  };

  useWorkshopEvents(refresh);

  const d = queue.data;

  const handleClaimNext = async () => {
    if (busy) return;
    setBusy(true);
    setError("");
    setSuccess("");
    try {
      const res = await api.post("/staff/queue/claim-next", {});
      const claimed = res.data.data;
      setSuccess(`Berhasil mengambil pekerjaan untuk booking ${claimed.code}!`);
      refresh();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const handleCheckIn = async (codeOrId: { code?: string; bookingId?: number }) => {
    if (busy) return;
    setBusy(true);
    setError("");
    setSuccess("");
    try {
      const res = await api.post("/bookings/check-in", codeOrId);
      const checkedIn = res.data.data;
      setSuccess(
        `Check-in berhasil! Nomor antrean: #${checkedIn.queueNumber}. Kendaraan kini masuk daftar tunggu pengerjaan.`
      );
      setCheckInCode("");
      refresh();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const handleStart = async (bookingId: number) => {
    if (busy) return;
    setBusy(true);
    setError("");
    setSuccess("");
    try {
      await api.post(`/bookings/${bookingId}/start`, {});
      setSuccess("Pengerjaan servis resmi dimulai!");
      refresh();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const currentList = d ? d[tab] : [];

  return (
    <>
      <div className="ws-page-heading">
        <div>
          <p className="ws-eyebrow">TALLERO · OPERASIONAL BENGKEL</p>
          <h1>Antrean {d?.outletName ? `· ${d.outletName}` : "bengkel"}</h1>
          <p>
            Pantau alur kendaraan, ambil pekerjaan berikutnya, dan proses check-in
            kedatangan pelanggan.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            className="ws-button"
            disabled={busy || !d?.waiting.length}
            onClick={handleClaimNext}
          >
            <Play size={16} /> Ambil pekerjaan berikutnya
          </button>
        </div>
      </div>

      <ErrorNotice message={error || queue.error || tips.error} />

      {success && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"
        >
          {success}
        </div>
      )}

      {/* Baris Ringkasan Metrik Antrean */}
      <div className="ws-metrics ws-four">
        <div className="ws-metric">
          <Users size={20} />
          <span>Menunggu pengerjaan</span>
          <strong>{queue.loading ? "…" : (d?.waiting.length ?? 0)}</strong>
        </div>
        <div className="ws-metric">
          <Wrench size={20} />
          <span>Sedang dikerjakan</span>
          <strong>{queue.loading ? "…" : (d?.inProgress.length ?? 0)}</strong>
        </div>
        <div className="ws-metric">
          <AlertCircle size={20} />
          <span>Menunggu persetujuan</span>
          <strong>{queue.loading ? "…" : (d?.waitingApproval.length ?? 0)}</strong>
        </div>
        <div className="ws-metric">
          <Wallet size={20} />
          <span>Total tip saya</span>
          <strong>{tips.loading ? "…" : (tips.data ? rupiah(tips.data.totalTips) : "—")}</strong>
        </div>
      </div>

      {/* Form Check-in Cepat */}
      <section className="ws-panel">
        <div className="ws-panel-heading">
          <div>
            <h2>Check-in kedatangan pelanggan</h2>
            <p>
              Masukkan kode booking untuk mencatat kedatangan dan menerbitkan nomor
              antrean hari-H.
            </p>
          </div>
        </div>
        <form
          className="ws-filters"
          onSubmit={(e) => {
            e.preventDefault();
            if (checkInCode.trim()) {
              handleCheckIn({ code: checkInCode.trim().toUpperCase() });
            }
          }}
        >
          <div className="ws-search">
            <CarFront size={16} />
            <input
              aria-label="Kode booking untuk check-in"
              placeholder="Contoh: TLR-20261120-ABC123"
              value={checkInCode}
              onChange={(e) => setCheckInCode(e.target.value)}
            />
          </div>
          <button
            type="submit"
            className="ws-button"
            disabled={busy || !checkInCode.trim()}
          >
            Proses check-in
          </button>
        </form>
      </section>

      {/* Tab Tahapan Antrean Workshop */}
      <div className="ws-panel">
        <div className="ws-tabs">
          <button
            type="button"
            aria-pressed={tab === "waiting"}
            onClick={() => setTab("waiting")}
          >
            Menunggu ({d?.waiting.length ?? 0})
          </button>
          <button
            type="button"
            aria-pressed={tab === "inProgress"}
            onClick={() => setTab("inProgress")}
          >
            Sedang dikerjakan ({d?.inProgress.length ?? 0})
          </button>
          <button
            type="button"
            aria-pressed={tab === "waitingApproval"}
            onClick={() => setTab("waitingApproval")}
          >
            Menunggu persetujuan ({d?.waitingApproval.length ?? 0})
          </button>
          <button
            type="button"
            aria-pressed={tab === "readyForPickup"}
            onClick={() => setTab("readyForPickup")}
          >
            Siap diambil ({d?.readyForPickup.length ?? 0})
          </button>
          <button
            type="button"
            aria-pressed={tab === "expectedToday"}
            onClick={() => setTab("expectedToday")}
          >
            Jadwal hari ini ({d?.expectedToday.length ?? 0})
          </button>
        </div>

        {queue.loading ? (
          <p className="ws-loading">Memuat antrean outlet…</p>
        ) : currentList.length ? (
          <div className="ws-table-scroll">
            <table className="ws-table">
              <thead>
                <tr>
                  <th>No. Antrean / Booking</th>
                  <th>Kendaraan & Pelanggan</th>
                  <th>Jadwal / Check-in</th>
                  <th>Status & Mekanik</th>
                  <th>Aksi Pengerjaan</th>
                </tr>
              </thead>
              <tbody>
                {currentList.map((b) => (
                  <tr key={b.id}>
                    <td>
                      {b.queueNumber ? (
                        <span className="inline-block rounded-md bg-tallero-navy px-2 py-0.5 text-xs font-bold text-white mr-2">
                          #{b.queueNumber}
                        </span>
                      ) : null}
                      <strong>{b.code}</strong>
                    </td>
                    <td>
                      <strong>{b.vehicle?.plateNumber}</strong>
                      <small>
                        {b.vehicle?.brand} {b.vehicle?.model} · {b.customer?.name}
                      </small>
                    </td>
                    <td>
                      {dateTime(b.scheduledAt)}
                      <small>Outlet {b.outlet?.name}</small>
                    </td>
                    <td>
                      <span className="ws-status" data-status={b.status}>
                        {statusLabels[b.status]}
                      </span>
                      <small>
                        Mekanik: {b.mechanic?.name || "Belum ditugaskan"}
                      </small>
                    </td>
                    <td>
                      <div className="flex flex-wrap items-center gap-2">
                        {tab === "expectedToday" && (
                          <button
                            type="button"
                            disabled={busy}
                            className="ws-button"
                            onClick={() => handleCheckIn({ bookingId: b.id })}
                          >
                            Check-in
                          </button>
                        )}
                        {tab === "waiting" && (
                          <button
                            type="button"
                            disabled={busy}
                            className="ws-button"
                            onClick={() => handleStart(b.id)}
                          >
                            Mulai servis
                          </button>
                        )}
                        <Link
                          className="ws-detail-link"
                          href={`/mechanic/bookings/${b.id}`}
                        >
                          Lembar kerja <ArrowUpRight size={14} />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="ws-empty">
            <CheckCircle2 size={32} />
            <h2>Tidak ada kendaraan pada tahap ini</h2>
            <p>
              {tab === "waiting"
                ? "Tidak ada kendaraan di antrean tunggu saat ini. Pelanggan baru akan muncul setelah proses check-in."
                : tab === "inProgress"
                  ? "Tidak ada pengerjaan servis yang sedang berjalan."
                  : tab === "waitingApproval"
                    ? "Tidak ada pengerjaan tambahan yang menunggu konfirmasi customer."
                    : tab === "readyForPickup"
                      ? "Tidak ada kendaraan yang menunggu pembayaran atau serah terima."
                      : "Semua booking hari ini sudah diproses check-in."}
            </p>
          </div>
        )}
      </div>
    </>
  );
}
