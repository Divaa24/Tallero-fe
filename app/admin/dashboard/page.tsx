"use client";
import Link from "next/link";
import { useState } from "react";
import { useApi } from "@/hooks/use-api";
import { useWorkshopEvents } from "@/hooks/use-workshop-events";
import { downloadFile, errorMessage } from "@/lib/api";
import { Outlet, rupiah, localDate } from "@/lib/types";
import Notifications from "@/components/workshop/Notifications";
import {
  Panel,
  Field,
  ErrorNotice,
  inputClass,
  buttonClass,
} from "@/components/workshop/ui";
interface Metrics {
  revenue: {
    today: {
      netRevenue: number;
      grossRevenue: number;
      refunds: number;
      tips: number;
    };
    month: { netRevenue: number };
  };
  bookings: { todayTotal: number; activeQueue: number };
  performance: { avgWaitMinutes: number; avgServiceMinutes: number };
  lowStockSpareparts: { id: number; name: string; stock: number }[];
}
export default function DashboardPage() {
  const [outlet, setOutlet] = useState("");
  const [from, setFrom] = useState(localDate());
  const [to, setTo] = useState(localDate());
  const [format, setFormat] = useState("xlsx");
  const [type, setType] = useState("revenue");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const outlets = useApi<Outlet[]>("/admin/outlets?limit=100");
  const metrics = useApi<Metrics>(
    `/admin/dashboard${outlet ? `?outletId=${outlet}` : ""}`,
  );
  useWorkshopEvents(metrics.reload);
  const data = metrics.data;
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-tallero-navy">
          Ringkasan operasional
        </h1>
        <select
          aria-label="Outlet dashboard"
          className={`${inputClass} max-w-xs`}
          value={outlet}
          onChange={(e) => setOutlet(e.target.value)}
        >
          <option value="">Semua outlet</option>
          {outlets.data?.map((o) => (
            <option key={o.id} value={o.id}>
              {o.name}
            </option>
          ))}
        </select>
      </div>
      <ErrorNotice message={metrics.error || error} />
      <div className="grid gap-4 md:grid-cols-4">
        {[
          ["Booking hari ini", data?.bookings.todayTotal],
          ["Antrean aktif", data?.bookings.activeQueue],
          [
            "Pendapatan bersih hari ini",
            data ? rupiah(data.revenue.today.netRevenue) : undefined,
          ],
          [
            "Pendapatan bersih bulan ini",
            data ? rupiah(data.revenue.month.netRevenue) : undefined,
          ],
        ].map(([label, value]) => (
          <Panel key={String(label)} title={String(label)}>
            <p className="text-2xl font-extrabold text-tallero-teal">
              {metrics.loading ? "…" : (value ?? "—")}
            </p>
          </Panel>
        ))}
      </div>
      <Panel title="Kegiatan bengkel">
        <div className="flex flex-wrap gap-4 text-sm text-tallero-teal">
          <Link href="/admin/bookings">Kelola booking & pembayaran</Link>
          <Link href="/admin/services">Kelola layanan</Link>
          <Link href="/admin/outlets">Kelola outlet</Link>
          <Link href="/admin/staff">Kelola staf</Link>
          <Link href="/admin/spareparts">Kelola sparepart</Link>
        </div>
        <p className="text-sm text-slate-500">
          Perkiraan rata-rata waktu tunggu:{" "}
          {data?.performance.avgWaitMinutes ?? "—"} menit. Rata-rata pengerjaan:{" "}
          {data?.performance.avgServiceMinutes ?? "—"} menit.
        </p>
      </Panel>
      <Panel title="Ekspor laporan">
        <form
          className="grid gap-3 md:grid-cols-5"
          onSubmit={async (e) => {
            e.preventDefault();
            if (busy) return;
            setBusy(true);
            setError("");
            try {
              const params = new URLSearchParams({
                from,
                to,
                type,
                format,
                ...(outlet ? { outletId: outlet } : {}),
              });
              await downloadFile(
                `/admin/reports/export?${params}`,
                `laporan.${format}`,
              );
            } catch (e) {
              setError(errorMessage(e));
            } finally {
              setBusy(false);
            }
          }}
        >
          <Field label="Dari tanggal">
            <input
              className={inputClass}
              type="date"
              required
              value={from}
              onChange={(e) => setFrom(e.target.value)}
            />
          </Field>
          <Field label="Sampai tanggal">
            <input
              className={inputClass}
              type="date"
              required
              min={from}
              value={to}
              onChange={(e) => setTo(e.target.value)}
            />
          </Field>
          <Field label="Jenis laporan">
            <select
              className={inputClass}
              value={type}
              onChange={(e) => setType(e.target.value)}
            >
              {[
                ["revenue", "Pendapatan"],
                ["bookings", "Booking"],
                ["mechanics", "Mekanik"],
                ["services", "Layanan"],
                ["stock", "Stok"],
              ].map(([v, l]) => (
                <option value={v} key={v}>
                  {l}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Format">
            <select
              className={inputClass}
              value={format}
              onChange={(e) => setFormat(e.target.value)}
            >
              {["xlsx", "csv", "pdf"].map((f) => (
                <option key={f}>{f}</option>
              ))}
            </select>
          </Field>
          <button className={`${buttonClass} self-end`} disabled={busy}>
            {busy ? "Menyiapkan…" : "Unduh laporan"}
          </button>
        </form>
      </Panel>
      <Panel title="Stok menipis">
        {data?.lowStockSpareparts.length ? (
          data.lowStockSpareparts.map((p) => (
            <p className="text-sm" key={p.id}>
              {p.name} · sisa {p.stock}
            </p>
          ))
        ) : (
          <p className="text-sm text-slate-500">Tidak ada peringatan stok.</p>
        )}
      </Panel>
      <Notifications />
    </div>
  );
}
