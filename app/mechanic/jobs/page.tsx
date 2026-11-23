"use client";

import Link from "next/link";
import {
  Wrench,
  CheckCircle2,
  ArrowUpRight,
  Clock,
  Play,
} from "lucide-react";
import { useApi } from "@/hooks/use-api";
import { useWorkshopEvents } from "@/hooks/use-workshop-events";
import { Booking, dateTime, rupiah, statusLabels } from "@/lib/types";
import { ErrorNotice } from "@/components/workshop/ui";

interface MeJobsData {
  activeJob: Booking | null;
  assignedUpcoming: Booking[];
  completedToday: Booking[];
}

export default function MechanicJobsPage() {
  const jobs = useApi<MeJobsData>("/staff/me/jobs");

  useWorkshopEvents(jobs.reload);

  const d = jobs.data;
  const active = d?.activeJob;

  return (
    <>
      <div className="ws-page-heading">
        <div>
          <p className="ws-eyebrow">TALLERO · LEMBAR KERJA MEKANIK</p>
          <h1>Pekerjaan saya</h1>
          <p>
            Fokus pada pengerjaan aktif saat ini, periksa tugas berikutnya, dan pantau
            hasil kerja hari ini.
          </p>
        </div>
        <Link className="ws-button-secondary" href="/mechanic/queue">
          Lihat antrean bengkel <ArrowUpRight size={15} />
        </Link>
      </div>

      <ErrorNotice message={jobs.error} />

      {/* Pekerjaan Aktif Saat Ini */}
      {active ? (
        <section className="ws-panel border-2 border-tallero-teal/40 bg-teal-50/20">
          <div className="ws-panel-heading">
            <div>
              <span className="inline-block rounded-md bg-tallero-teal px-2 py-0.5 text-xs font-bold text-white mb-2">
                SEDANG DIKERJAKAN
              </span>
              <h2>
                {active.code} · {active.vehicle?.brand} {active.vehicle?.model}
              </h2>
              <p>
                Nomor polisi: <strong>{active.vehicle?.plateNumber}</strong> · Pemilik:{" "}
                {active.customer?.name}
              </p>
            </div>
            <Link
              className="ws-button"
              href={`/mechanic/bookings/${active.id}`}
            >
              Buka lembar kerja <ArrowUpRight size={16} />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4 pt-2">
            <div>
              <span className="block text-xs text-slate-500">Nomor Antrean</span>
              <strong className="text-lg text-tallero-navy">
                {active.queueNumber ? `#${active.queueNumber}` : "—"}
              </strong>
            </div>
            <div>
              <span className="block text-xs text-slate-500">Status Servis</span>
              <span className="ws-status" data-status={active.status}>
                {statusLabels[active.status]}
              </span>
            </div>
            <div>
              <span className="block text-xs text-slate-500">Jadwal Masuk</span>
              <span className="text-sm font-medium">
                {dateTime(active.scheduledAt)}
              </span>
            </div>
            <div>
              <span className="block text-xs text-slate-500">Total Biaya Item</span>
              <strong className="text-sm text-tallero-navy">
                {rupiah(active.total)}
              </strong>
            </div>
          </div>
        </section>
      ) : (
        <section className="ws-panel">
          <div className="ws-empty">
            <Wrench size={32} />
            <h2>Belum ada pekerjaan aktif yang sedang Anda kerjakan</h2>
            <p>
              Ambil pekerjaan berikutnya dari antrean outlet untuk memulai servis.
            </p>
            <Link className="ws-button mt-4" href="/mechanic/queue">
              <Play size={16} /> Buka antrean bengkel
            </Link>
          </div>
        </section>
      )}

      {/* Tugas Berikutnya (Assigned Upcoming) */}
      <section className="ws-panel">
        <div className="ws-panel-heading">
          <div>
            <h2>Tugas berikutnya ({d?.assignedUpcoming.length ?? 0})</h2>
            <p>Kendaraan yang sudah check-in dan siap Anda kerjakan selanjutnya.</p>
          </div>
        </div>

        {jobs.loading ? (
          <p className="ws-loading">Memuat daftar tugas…</p>
        ) : d?.assignedUpcoming.length ? (
          <div className="ws-table-scroll">
            <table className="ws-table">
              <thead>
                <tr>
                  <th>No. Antrean / Booking</th>
                  <th>Kendaraan & Pelanggan</th>
                  <th>Jadwal Masuk</th>
                  <th>Status</th>
                  <th aria-label="Aksi" />
                </tr>
              </thead>
              <tbody>
                {d.assignedUpcoming.map((b) => (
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
                    <td>{dateTime(b.scheduledAt)}</td>
                    <td>
                      <span className="ws-status" data-status={b.status}>
                        {statusLabels[b.status]}
                      </span>
                    </td>
                    <td>
                      <Link
                        className="ws-detail-link"
                        href={`/mechanic/bookings/${b.id}`}
                      >
                        Buka lembar kerja <ArrowUpRight size={14} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="ws-empty">
            <Clock size={28} />
            <h2>Tidak ada tugas berikutnya yang menunggu</h2>
            <p>
              Kendaraan baru akan masuk ke daftar ini saat ditugaskan atau diklaim.
            </p>
          </div>
        )}
      </section>

      {/* Diselesaikan Hari Ini (Completed Today) */}
      <section className="ws-panel">
        <div className="ws-panel-heading">
          <div>
            <h2>Diselesaikan hari ini ({d?.completedToday.length ?? 0})</h2>
            <p>Catatan servis yang berhasil Anda selesaikan pada hari ini.</p>
          </div>
        </div>

        {jobs.loading ? (
          <p className="ws-loading">Memuat riwayat hari ini…</p>
        ) : d?.completedToday.length ? (
          <div className="ws-table-scroll">
            <table className="ws-table">
              <thead>
                <tr>
                  <th>Booking</th>
                  <th>Kendaraan & Pelanggan</th>
                  <th>Waktu Selesai</th>
                  <th>Tagihan Servis</th>
                  <th aria-label="Detail" />
                </tr>
              </thead>
              <tbody>
                {d.completedToday.map((b) => (
                  <tr key={b.id}>
                    <td>
                      <strong>{b.code}</strong>
                    </td>
                    <td>
                      <strong>{b.vehicle?.plateNumber}</strong>
                      <small>
                        {b.vehicle?.brand} {b.vehicle?.model} · {b.customer?.name}
                      </small>
                    </td>
                    <td>{b.completedAt ? dateTime(b.completedAt) : "Hari ini"}</td>
                    <td>
                      <strong>{rupiah(b.total)}</strong>
                      <small>
                        {b.paymentStatus === "PAID" ? "Lunas" : "Belum lunas"}
                      </small>
                    </td>
                    <td>
                      <Link
                        className="ws-detail-link"
                        href={`/mechanic/bookings/${b.id}`}
                      >
                        Lihat arsip <ArrowUpRight size={14} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="ws-empty">
            <CheckCircle2 size={28} />
            <h2>Belum ada servis yang diselesaikan hari ini</h2>
            <p>
              Daftar servis yang telah selesai dikerjakan akan tercatat otomatis di
              sini.
            </p>
          </div>
        )}
      </section>
    </>
  );
}
