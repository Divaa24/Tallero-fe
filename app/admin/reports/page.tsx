"use client";
import { useState } from "react";
import { useApi } from "@/hooks/use-api";
import { downloadFile, errorMessage } from "@/lib/api";
import { Outlet, localDate, rupiah, dateTime } from "@/lib/types";
import { Banknote, CreditCard, Receipt, TrendingUp } from "lucide-react";
import {
  Panel,
  Field,
  ErrorNotice,
  inputClass,
  buttonClass,
} from "@/components/workshop/ui";
export default function Reports() {
  const [outlet, setOutlet] = useState("");
  const [from, setFrom] = useState(`${localDate().slice(0, 7)}-01`);
  const [to, setTo] = useState(localDate());
  const [format, setFormat] = useState("xlsx");
  const [type, setType] = useState("revenue");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const outlets = useApi<Outlet[]>("/admin/outlets?limit=100");
  const query = new URLSearchParams({ from, to, ...(outlet ? { outletId: outlet } : {}) });
  const summary = useApi<{ revenue: { gross: number; refunds: number; net: number; tips: number }; bookings: { total: number; completed: number } }>(`/admin/reports/summary?${query}`);
  const transactions = useApi<{ id: number; type: string; method: string; status: string; amount: number; createdAt: string; paidAt: string | null; bookingCode: string; outletName: string }[]>(`/admin/reports/transactions?${query}`);
  return (
    <>
      <div className="ws-page-heading">
        <div>
          <p className="ws-eyebrow">KINERJA BENGKEL</p>
          <h1>Laporan keuangan</h1>
          <p>
            Pilih periode, outlet, dan jenis laporan untuk melihat hasil
            operasional.
          </p>
        </div>
      </div>
      <ErrorNotice message={error || outlets.error || summary.error || transactions.error} />
      <div className="grid gap-3 md:grid-cols-3">
      <Field label="Dari tanggal"><input className={inputClass} type="date" value={from} max={to} onChange={(event) => setFrom(event.target.value)} /></Field>
      <Field label="Sampai tanggal"><input className={inputClass} type="date" value={to} min={from} onChange={(event) => setTo(event.target.value)} /></Field>
      <Field label="Outlet laporan">
        <select
          className={inputClass}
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
      </Field>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Ringkasan keuangan">
        {[
          { label: "Pemasukan bersih", value: summary.data?.revenue.net, icon: TrendingUp },
          { label: "Pembayaran diterima", value: summary.data?.revenue.gross, icon: CreditCard },
          { label: "Pengembalian dana", value: summary.data?.revenue.refunds, icon: Receipt },
          { label: "Tip mekanik", value: summary.data?.revenue.tips, icon: Banknote },
        ].map((metric) => <div className="ws-metric" key={metric.label}><metric.icon size={20}/><span>{metric.label}</span><strong>{summary.loading ? "…" : rupiah(metric.value ?? 0)}</strong></div>)}
      </div>
      <p className="my-4 text-sm text-slate-500">Pemasukan dihitung saat pembayaran berhasil, terpisah dari tanggal booking. {summary.data?.bookings.completed ?? 0} dari {summary.data?.bookings.total ?? 0} booking pada periode jadwal ini selesai.</p>
      <Panel title="Riwayat transaksi">
        <p className="mb-4 text-sm text-slate-500">Menampilkan hingga 100 transaksi yang dibuat pada periode ini. Status tertunda atau kedaluwarsa tidak dihitung sebagai pemasukan.</p>
        {transactions.loading ? <p>Memuat transaksi…</p> : !transactions.data?.length ? <p className="ws-muted">Belum ada transaksi pada periode ini.</p> : <div className="ws-finance-list">{transactions.data.map((payment) => <div className="ws-finance-row" key={payment.id}><div><strong>{payment.bookingCode}</strong><span>{payment.outletName} · {dateTime(payment.createdAt)}</span></div><div><strong>{rupiah(payment.amount)}</strong><span>{payment.type === "TIP" ? "Tip mekanik" : "Tagihan servis"} · {payment.method === "CASH" ? "Tunai" : "Online"}</span></div><span className="ws-finance-status" data-status={payment.status}>{payment.status === "PAID" ? "Lunas" : payment.status === "PENDING" ? "Menunggu" : payment.status === "REFUNDED" ? "Dikembalikan" : payment.status === "EXPIRED" ? "Kedaluwarsa" : "Dibatalkan"}</span></div>)}</div>}
      </Panel>
      <Panel title="Ekspor laporan">
        <form
          className="grid gap-3 md:grid-cols-3"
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
    </>
  );
}
