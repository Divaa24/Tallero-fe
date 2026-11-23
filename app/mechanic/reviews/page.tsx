"use client";

import Link from "next/link";
import { useState } from "react";
import { Star, MessageSquare, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { useApi } from "@/hooks/use-api";
import { dateTime } from "@/lib/types";
import { ErrorNotice } from "@/components/workshop/ui";

interface ReviewItem {
  id: number;
  bookingId: number;
  rating: number;
  comment: string | null;
  createdAt: string;
  customerName: string;
}

export default function MechanicReviewsPage() {
  const [page, setPage] = useState(1);
  const reviews = useApi<ReviewItem[]>(`/staff/me/reviews?page=${page}&limit=10`);

  const meta = reviews.meta as
    | { averageRating?: number; totalReviews?: number; totalPages?: number }
    | undefined;

  return (
    <>
      <div className="ws-page-heading">
        <div>
          <p className="ws-eyebrow">TALLERO · EVALUASI PERFORMA</p>
          <h1>Ulasan & rating saya</h1>
          <p>
            Feedback dan penilaian bintang dari pelanggan setelah servis kendaraan
            selesai dikerjakan.
          </p>
        </div>
      </div>

      <ErrorNotice message={reviews.error} />

      {/* Ringkasan Skor Rating */}
      <div className="ws-metrics ws-three">
        <div className="ws-metric">
          <Star size={20} className="text-amber-500 fill-amber-500" />
          <span>Rata-rata rating</span>
          <strong>
            {reviews.loading
              ? "…"
              : meta?.averageRating
                ? `${meta.averageRating} / 5.0`
                : "Belum ada"}
          </strong>
        </div>
        <div className="ws-metric">
          <MessageSquare size={20} />
          <span>Total ulasan masuk</span>
          <strong>{reviews.loading ? "…" : (meta?.totalReviews ?? 0)}</strong>
        </div>
        <div className="ws-metric">
          <CheckCircle2 size={20} />
          <span>Standar kepuasan</span>
          <strong>
            {meta?.averageRating && meta.averageRating >= 4.5
              ? "Sangat Baik"
              : meta?.averageRating && meta.averageRating >= 4.0
                ? "Baik"
                : "Standar"}
          </strong>
        </div>
      </div>

      {/* Daftar Ulasan Pelanggan */}
      <section className="ws-panel">
        <div className="ws-panel-heading">
          <div>
            <h2>Riwayat feedback pelanggan</h2>
            <p>Ulasan nyata dari pelanggan yang telah menyelesaikan servis.</p>
          </div>
        </div>

        {reviews.loading ? (
          <p className="ws-loading">Memuat ulasan…</p>
        ) : reviews.data?.length ? (
          <div className="space-y-4">
            {reviews.data.map((r) => (
              <div
                key={r.id}
                className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-tallero-navy">
                      {r.customerName}
                    </span>
                    <span className="text-xs text-slate-400">·</span>
                    <div className="flex items-center gap-0.5 text-amber-500">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          size={14}
                          className={
                            star <= r.rating
                              ? "fill-amber-400 text-amber-400"
                              : "text-slate-200"
                          }
                        />
                      ))}
                      <span className="ml-1 text-xs font-bold text-slate-700">
                        {r.rating}.0
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-500">
                    <span>{dateTime(r.createdAt)}</span>
                    <Link
                      className="text-tallero-teal font-medium hover:underline inline-flex items-center gap-0.5"
                      href={`/mechanic/bookings/${r.bookingId}`}
                    >
                      Lihat booking <ArrowUpRight size={12} />
                    </Link>
                  </div>
                </div>

                <p className="text-sm text-slate-700 italic">
                  {r.comment ? `“${r.comment}”` : "Pelanggan memberikan rating tanpa catatan teks."}
                </p>
              </div>
            ))}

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
            <MessageSquare size={32} />
            <h2>Belum ada ulasan yang masuk</h2>
            <p>
              Ulasan akan otomatis muncul saat pelanggan memberikan penilaian setelah
              kendaraan selesai diservis.
            </p>
          </div>
        )}
      </section>
    </>
  );
}

