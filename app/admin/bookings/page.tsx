"use client";
import { useState } from "react";
import { useApi } from "@/hooks/use-api";
import { useWorkshopEvents } from "@/hooks/use-workshop-events";
import { Booking, Outlet, dateTime, rupiah, statusLabels } from "@/lib/types";
import BookingDetails from "@/components/workshop/BookingDetails";
import {
  Panel,
  Empty,
  ErrorNotice,
  inputClass,
  buttonClass,
} from "@/components/workshop/ui";
export default function BookingsPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [outlet, setOutlet] = useState("");
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<number | null>(null);
  const outlets = useApi<Outlet[]>("/admin/outlets?limit=100");
  const params = new URLSearchParams({
    page: String(page),
    limit: "20",
    ...(status ? { status } : {}),
    ...(outlet ? { outletId: outlet } : {}),
    ...(query ? { search: query } : {}),
  });
  const bookings = useApi<Booking[]>(`/bookings?${params}`);
  useWorkshopEvents(bookings.reload);
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-tallero-navy">
        Booking & antrean bengkel
      </h1>
      <Panel title="Daftar booking">
        <ErrorNotice message={bookings.error || outlets.error} />
        <div className="grid gap-3 md:grid-cols-3">
          <select
            aria-label="Filter status"
            className={inputClass}
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="">Semua status</option>
            {Object.entries(statusLabels).map(([key, label]) => (
              <option value={key} key={key}>
                {label}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter outlet"
            className={inputClass}
            value={outlet}
            onChange={(e) => {
              setOutlet(e.target.value);
              setPage(1);
            }}
          >
            <option value="">Semua outlet</option>
            {outlets.data?.map((o) => (
              <option key={o.id} value={o.id}>
                {o.name}
              </option>
            ))}
          </select>
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              setQuery(search.trim());
              setPage(1);
            }}
          >
            <input
              className={inputClass}
              aria-label="Cari booking"
              placeholder="Kode, nama, atau plat"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button className={buttonClass}>Cari</button>
          </form>
        </div>
        <button className="text-sm text-tallero-teal" onClick={bookings.reload}>
          Perbarui daftar
        </button>
        {bookings.loading ? (
          <p>Memuat…</p>
        ) : bookings.data?.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr>
                  {[
                    "Booking",
                    "Pelanggan",
                    "Kendaraan",
                    "Status",
                    "Tagihan",
                    "Aksi",
                  ].map((h) => (
                    <th key={h} className="p-3">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {bookings.data.map((b) => (
                  <tr key={b.id} className="border-t border-slate-100">
                    <td className="p-3">
                      <strong>{b.code}</strong>
                      <p className="mt-1 text-xs text-slate-500">
                        {dateTime(b.scheduledAt)} · {b.outlet.name}
                      </p>
                    </td>
                    <td className="p-3">
                      {b.customer?.name}
                      <p className="text-xs text-slate-500">
                        {b.customer?.phone}
                      </p>
                    </td>
                    <td className="p-3">
                      {b.vehicle.plateNumber}
                      <p className="text-xs">
                        {b.vehicle.brand} {b.vehicle.model}
                      </p>
                    </td>
                    <td className="p-3">
                      {statusLabels[b.status]}
                      {b.queueNumber && (
                        <p className="text-xs">Antrean #{b.queueNumber}</p>
                      )}
                    </td>
                    <td className="p-3">
                      {rupiah(b.total)}
                      <p className="text-xs">
                        {b.paymentStatus === "PAID" ? "Lunas" : "Belum lunas"}
                      </p>
                    </td>
                    <td className="p-3">
                      <button
                        className="font-semibold text-tallero-teal"
                        onClick={() => setSelected(b.id)}
                      >
                        Kelola booking
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty>Tidak ada booking yang sesuai.</Empty>
        )}
        <div className="flex gap-4 text-sm">
          <button disabled={page === 1} onClick={() => setPage(page - 1)}>
            Sebelumnya
          </button>
          <span>
            Halaman {page} · {bookings.meta?.total || 0} booking
          </span>
          <button
            disabled={!bookings.meta || page >= bookings.meta.totalPages}
            onClick={() => setPage(page + 1)}
          >
            Berikutnya
          </button>
        </div>
      </Panel>
      {selected && (
        <BookingDetails
          key={selected}
          id={selected}
          onChanged={bookings.reload}
        />
      )}
    </div>
  );
}
