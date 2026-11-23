"use client";
import { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  CalendarDays,
  Users,
  Wallet,
  TrendingUp,
  PackageCheck,
} from "lucide-react";
import { useApi } from "@/hooks/use-api";
import { useWorkshopEvents } from "@/hooks/use-workshop-events";
import { Booking, Outlet, rupiah, localDate } from "@/lib/types";
import { BookingRows } from "@/components/workspace/BookingList";
import { ErrorNotice } from "@/components/workshop/ui";
interface Metrics {
  revenue: { today: { netRevenue: number }; month: { netRevenue: number } };
  bookings: { todayTotal: number; activeQueue: number };
  performance: { avgWaitMinutes: number; avgServiceMinutes: number };
  lowStockSpareparts: { id: number; name: string; stock: number }[];
}
export default function Page() {
  const [outlet, setOutlet] = useState("");
  const branches = useApi<Outlet[]>("/admin/outlets?limit=100");
  const metrics = useApi<Metrics>(
    `/admin/dashboard${outlet ? `?outletId=${outlet}` : ""}`,
  );
  const today = useApi<Booking[]>(
    `/bookings?limit=5&date=${localDate()}${outlet ? `&outletId=${outlet}` : ""}`,
  );
  useWorkshopEvents(() => {
    metrics.reload();
    today.reload();
  });
  const d = metrics.data;
  return (
    <>
      <div className="ws-page-heading">
        <div>
          <p className="ws-eyebrow">TALLERO · OPERASIONAL HARI INI</p>
          <h1>Ringkasan operasional</h1>
          <p>
            Pantau kunjungan, antrean, dan penerimaan bengkel dalam satu
            pandangan.
          </p>
        </div>
        <select
          aria-label="Outlet dashboard"
          value={outlet}
          onChange={(e) => setOutlet(e.target.value)}
        >
          <option value="">Semua outlet</option>
          {branches.data?.map((o) => (
            <option key={o.id} value={o.id}>
              {o.name}
            </option>
          ))}
        </select>
      </div>
      <ErrorNotice message={metrics.error || branches.error || today.error} />
      <div className="ws-metrics ws-four">
        {[
          {
            title: "Booking hari ini",
            value: d?.bookings.todayTotal,
            icon: CalendarDays,
          },
          {
            title: "Antrean aktif",
            value: d?.bookings.activeQueue,
            icon: Users,
          },
          {
            title: "Pendapatan hari ini",
            value: d ? rupiah(d.revenue.today.netRevenue) : undefined,
            icon: Wallet,
          },
          {
            title: "Pendapatan bulan ini",
            value: d ? rupiah(d.revenue.month.netRevenue) : undefined,
            icon: TrendingUp,
          },
        ].map((m) => (
          <div className="ws-metric" key={m.title}>
            <m.icon size={20} />
            <span>{m.title}</span>
            <strong>{metrics.loading ? "…" : (m.value ?? "—")}</strong>
          </div>
        ))}
      </div>
      <div className="ws-overview-grid">
        <section className="ws-panel">
          <div className="ws-panel-heading">
            <div>
              <h2>Jadwal hari ini</h2>
              <p>Kunjungan yang masuk pada tanggal {localDate()}.</p>
            </div>
            <Link href="/admin/bookings">
              Lihat semua <ArrowUpRight size={15} />
            </Link>
          </div>
          {today.loading ? (
            <p className="ws-loading">Memuat jadwal…</p>
          ) : today.data?.length ? (
            <BookingRows root="/admin" items={today.data} />
          ) : (
            <div className="ws-empty">
              <CalendarDays size={29} />
              <h2>Belum ada jadwal hari ini</h2>
              <p>Booking pelanggan akan tampil setelah jadwal dibuat.</p>
            </div>
          )}
        </section>
        <section className="ws-panel">
          <div className="ws-panel-heading">
            <div>
              <h2>Perlu perhatian</h2>
              <p>Ketersediaan suku cadang.</p>
            </div>
            <PackageCheck size={20} />
          </div>
          {d?.lowStockSpareparts.length ? (
            d.lowStockSpareparts.map((p) => (
              <div className="ws-stock-row" key={p.id}>
                <span>
                  {p.name}
                  <small>Stok tersisa</small>
                </span>
                <strong>{p.stock}</strong>
              </div>
            ))
          ) : (
            <p className="ws-muted">Tidak ada peringatan stok saat ini.</p>
          )}
          <Link className="ws-detail-link" href="/admin/spareparts">
            Kelola stok <ArrowUpRight size={15} />
          </Link>
        </section>
      </div>
      <div className="ws-quick-links">
        {[
          {
            href: "bookings",
            title: "Kelola pengerjaan",
            text: "Check-in, antrean, dan serah terima.",
          },
          {
            href: "services",
            title: "Siapkan layanan",
            text: "Kategori, harga, dan estimasi servis.",
          },
          {
            href: "reports",
            title: "Tinjau laporan",
            text: "Penerimaan dan hasil operasional.",
          },
        ].map((l) => (
          <Link key={l.href} href={`/admin/${l.href}`}>
            <h2>
              {l.title} <ArrowUpRight size={17} />
            </h2>
            <p>{l.text}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
