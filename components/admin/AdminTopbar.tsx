"use client";
import { useEffect } from "react";
import Link from "next/link";
import { useApi } from "@/hooks/use-api";
export default function AdminTopbar({
  onToggleSidebar,
}: {
  onToggleSidebar: () => void;
}) {
  const status = useApi<{ status: string }>("/ready");
  const reload = status.reload;
  useEffect(() => {
    const timer = setInterval(reload, 30000);
    return () => clearInterval(timer);
  }, [reload]);
  return (
    <header className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-6 py-4">
      <div className="flex items-center gap-4">
        <button
          type="button"
          aria-label="Buka atau tutup sidebar"
          className="rounded-xl border border-slate-200 p-2 text-tallero-navy"
          onClick={onToggleSidebar}
        >
          <i className="fa-solid fa-bars" />
        </button>
        <h2 className="font-bold text-tallero-navy">
          Sistem Manajemen Bengkel
        </h2>
      </div>
      <div className="flex flex-wrap gap-4 text-xs">
        <Link href="/change-password">Ganti password</Link>
        <span className={status.error ? "text-red-700" : "text-emerald-700"}>
          {status.loading
            ? "Memeriksa koneksi…"
            : status.error
              ? "Server belum siap"
              : "API terhubung"}
        </span>
      </div>
    </header>
  );
}
