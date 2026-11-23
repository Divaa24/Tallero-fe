"use client";

import Link from "next/link";
import { useState } from "react";
import { Wallet, Coins, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { useApi } from "@/hooks/use-api";
import { dateTime, rupiah } from "@/lib/types";
import { ErrorNotice } from "@/components/workshop/ui";

interface TipItem {
  id: number;
  orderId: string;
  amount: number;
  status: string;
  paidAt: string;
  booking: {
    id: number;
    code: string;
  };
}

interface TipsResponse {
  totalTips: number;
  tips: TipItem[];
}

export default function MechanicTipsPage() {
  const [page, setPage] = useState(1);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const query = new URLSearchParams({
    page: String(page),
    limit: "15",
    ...(from ? { from } : {}),
    ...(to ? { to } : {}),
  });

  const tipsApi = useApi<TipsResponse>(`/staff/me/tips?${query}`);

  const d = tipsApi.data;
  const meta = tipsApi.meta as
    | { total?: number; totalPages?: number }
    | undefined;

  return (
    <>
      <div className="ws-page-heading">
        <div>
          <p className="ws-eyebrow">TALLERO · APRESIASI PELANGGAN</p>
          <h1>Tip saya</h1>
          <p>
            Apresiasi sukarela dari pelanggan yang diberikan secara langsung dan
            terpisah dari invoice bengkel.
          </p>
        </div>
      </div>

      <ErrorNotice message={tipsApi.error} />

      {/* Ringkasan Metrik Tip */}
      <div className="ws-metrics ws-three">
        <div className="ws-metric">
          <Wallet size={20} className="text-emerald-600" />
          <span>Total tip terkumpul</span>
          <strong className="text-emerald-700">
            {tipsApi.loading ? "…" : rupiah(d?.totalTips ?? 0)}
          </strong>
        </div>
        <div className="ws-metric">
          <Coins size={20} />
          <span>Frekuensi apresiasi</span>
          <strong>{tipsApi.loading ? "…" : `${meta?.total ?? d?.tips.length ?? 0} kali`}</strong>
        </div>
        <div className="ws-metric">
          <CheckCircle2 size={20} />
          <span>Status pencairan</span>
          <strong className="text-tallero-navy">Otomatis / Siap Terima</strong>
        </div>
      </div>

      {/* Filter Periode Tanggal */}
      <section className="ws-panel">
        <div className="ws-panel-heading">
          <div>
            <h2>Riwayat transaksi tip</h2>
            <p>Penyaluran tip dari pelanggan melalui pembayaran digital resmi.</p>
          </div>
        </div>

        <form
          className="ws-filters"
          onSubmit={(e) => {
            e.preventDefault();
            setPage(1);
            tipsApi.reload();
          }}
        >
          <div className="flex flex-wrap items-center gap-3">
            <label className="text-xs text-slate-500 font-medium">Dari tanggal:</label>
            <input
              type="date"
              aria-label="Filter tanggal awal"
              value={from}
              onChange={(e) => {
                setFrom(e.target.value);
                setPage(1);
              }}
            />
            <label className="text-xs text-slate-500 font-medium">Sampai tanggal:</label>
            <input
              type="date"
              aria-label="Filter tanggal akhir"
              value={to}
              onChange={(e) => {
                setTo(e.target.value);
                setPage(1);
              }}
            />
            {(from || to) && (
              <button
                type="button"
                className="ws-button-secondary text-xs"
                onClick={() => {
                  setFrom("");
                  setTo("");
                  setPage(1);
                }}
              >
                Reset filter
              </button>
            )}
          </div>
        </form>

        {tipsApi.loading ? (
          <p className="ws-loading">Memuat riwayat tip…</p>
        ) : d?.tips.length ? (
          <div className="ws-table-scroll">
            <table className="ws-table">
              <thead>
                <tr>
                  <th>No. Referensi / Order ID</th>
                  <th>Kode Booking</th>
                  <th>Waktu Diterima</th>
                  <th>Nominal Tip</th>
                  <th>Status</th>
                  <th aria-label="Aksi" />
                </tr>
              </thead>
              <tbody>
                {d.tips.map((t) => (
                  <tr key={t.id}>
                    <td>
                      <strong className="font-mono text-xs">{t.orderId}</strong>
                    </td>
                    <td>
                      <strong>{t.booking?.code || "—"}</strong>
                    </td>
                    <td>{t.paidAt ? dateTime(t.paidAt) : "—"}</td>
                    <td>
                      <strong className="text-emerald-700">
                        {rupiah(t.amount)}
                      </strong>
                    </td>
                    <td>
                      <span className="inline-block rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700 border border-emerald-200">
                        Diterima
                      </span>
                    </td>
                    <td>
                      {t.booking?.id && (
                        <Link
                          className="ws-detail-link"
                          href={`/mechanic/bookings/${t.booking.id}`}
                        >
                          Detail booking <ArrowUpRight size={14} />
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Pagination Controls */}
            {meta?.totalPages && meta.totalPages > 1 && (
              <div className="flex items-center justify-between pt-4 text-sm text-slate-500 border-t border-slate-100">
                <span>
                  Halaman {page} dari {meta.totalPages}
                </span>
                <div className="flex gap-2">
                  <button
                    disabled={page <= 1}
                    className="ws-button-secondary"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    Sebelumnya
                  </button>
                  <button
                    disabled={page >= meta.totalPages}
                    className="ws-button-secondary"
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Selanjutnya
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="ws-empty">
            <Coins size={32} />
            <h2>Belum ada tip yang tercatat</h2>
            <p>
              Tip sukarela dari pelanggan yang terkesan dengan hasil servis Anda akan
              tercatat di sini.
            </p>
          </div>
        )}
      </section>
    </>
  );
}
