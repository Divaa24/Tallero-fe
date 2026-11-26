"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, CalendarDays, Search } from "lucide-react";
import { useApi } from "@/hooks/use-api";
import { useWorkshopEvents } from "@/hooks/use-workshop-events";
import { Booking, Outlet, dateTime, rupiah, statusLabels } from "@/lib/types";
import { ErrorNotice } from "@/components/workshop/ui";
import { api, errorMessage } from "@/lib/api";
export function BookingRows({
  items,
  root,
}: {
  items: Booking[];
  root: string;
}) {
  return (
    <div className="ws-table-scroll ws-booking-table">
      <table className="ws-table">
        <thead>
          <tr>
            <th>Booking / kendaraan</th>
            <th>Jadwal & outlet</th>
            <th>Status servis</th>
            <th>Tagihan</th>
            <th aria-label="Detail booking" />
          </tr>
        </thead>
        <tbody>
          {items.map((b) => (
            <tr key={b.id}>
              <td data-label="Booking / kendaraan">
                <strong>{b.code}</strong>
                <small>
                  {b.vehicle.plateNumber} · {b.vehicle.brand} {b.vehicle.model}
                </small>
              </td>
              <td data-label="Jadwal & outlet">
                {dateTime(b.scheduledAt)}
                <small>{b.outlet.name}</small>
              </td>
              <td data-label="Status servis">
                <span className="ws-status" data-status={b.status}>
                  {statusLabels[b.status]}
                </span>
              </td>
              <td data-label="Tagihan">
                <strong>{rupiah(b.total)}</strong>
                <small>
                  {b.paymentStatus === "PAID" ? "Lunas" : "Belum lunas"}
                </small>
              </td>
              <td data-label="Detail">
                <Link
                  className="ws-detail-link"
                  href={`${root}/bookings/${b.id}`}
                >
                  Detail <ArrowUpRight size={14} />
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export default function BookingList({
  admin = false,
  mechanic = false,
  root,
  initialQr = "",
}: {
  admin?: boolean;
  mechanic?: boolean;
  root?: string;
  initialQr?: string;
}) {
  const actualRoot =
    root || (admin ? "/admin" : mechanic ? "/mechanic" : "/user");
  const router = useRouter();
  const [checkInProof, setCheckInProof] = useState(initialQr);
  const [checkInError, setCheckInError] = useState("");
  const [checkInBusy, setCheckInBusy] = useState(false);
  async function checkInFromProof(event: React.FormEvent) {
    event.preventDefault();
    if (checkInBusy || !checkInProof.trim()) return;
    setCheckInBusy(true);
    setCheckInError("");
    try {
      const proof = checkInProof.trim();
      const result = await api.post<{ data: Booking }>("/bookings/check-in", proof.includes(".") ? { qrPayload: proof } : { code: proof });
      router.push(`/admin/bookings/${result.data.data.id}`);
    } catch (error) {
      setCheckInError(errorMessage(error));
    } finally {
      setCheckInBusy(false);
    }
  }
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [applied, setApplied] = useState("");
  const [date, setDate] = useState("");
  const [outlet, setOutlet] = useState("");
  const outlets = useApi<Outlet[]>(admin ? "/admin/outlets?limit=100" : null);
  const query = new URLSearchParams({
    page: String(page),
    limit: "10",
    ...(status ? { status } : {}),
    ...(applied ? { search: applied } : {}),
    ...(date ? { date } : {}),
    ...(outlet ? { outletId: outlet } : {}),
  });
  const resource = useApi<Booking[]>(`/bookings?${query}`);
  useWorkshopEvents(resource.reload);
  return (
    <>
      <div className="ws-page-heading">
        <div>
          <p className="ws-eyebrow">
            {admin
              ? "OPERASIONAL"
              : mechanic
                ? "BENGKEL TALLERO"
                : "PERAWATAN KENDARAAN"}
          </p>
          <h1>
            {admin
              ? "Booking & servis"
              : mechanic
                ? "Booking & jadwal outlet"
                : "Booking saya"}
          </h1>
          <p>
            {admin
              ? "Pantau kedatangan, pekerjaan bengkel, hingga pembayaran dan serah terima."
              : mechanic
                ? "Daftar seluruh booking yang tercatat di outlet tempat Anda bertugas."
                : "Jadwal, progres, persetujuan, dan invoice berada dalam detail booking Anda."}
          </p>
        </div>
        {!admin && !mechanic && (
          <Link className="ws-button" href="/user/booking">
            Booking baru <ArrowUpRight size={16} />
          </Link>
        )}
      </div>
      {admin && <form className="ws-scan-card" onSubmit={checkInFromProof}>
        <div><span className="ws-eyebrow">KEDATANGAN PELANGGAN</span><h2>Check-in dari bukti booking</h2><p>Pindai QR pelanggan dengan kamera ponsel staf, atau masukkan kode booking. Check-in hanya dibuka pada hari jadwal, mulai 60 menit sebelumnya.</p></div>
        <div><label htmlFor="check-in-proof">Kode booking / hasil pindai QR</label><div className="ws-scan-controls"><input id="check-in-proof" value={checkInProof} onChange={(event) => setCheckInProof(event.target.value)} placeholder="TLR-..." /><button disabled={checkInBusy || !checkInProof.trim()}>{checkInBusy ? "Memproses…" : "Check-in"}</button></div><ErrorNotice message={checkInError} /></div>
      </form>}
      <div className="ws-panel">
        <form
          className="ws-filters"
          onSubmit={(e) => {
            e.preventDefault();
            setApplied(search.trim());
            setPage(1);
          }}
        >
          <div className="ws-search">
            <Search size={16} />
            <input
              aria-label="Cari booking"
              placeholder="Kode booking atau kendaraan…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button className="ws-button-secondary">Cari</button>
          <select
            aria-label="Filter status"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="">Semua status</option>
            {Object.entries(statusLabels).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
          <input
            aria-label="Filter tanggal"
            type="date"
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              setPage(1);
            }}
          />
          {admin && (
            <select
              aria-label="Filter outlet"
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
          )}
        </form>
        <ErrorNotice message={resource.error || outlets.error} />
        {resource.loading ? (
          <p className="ws-loading">Memuat booking…</p>
        ) : resource.data?.length ? (
          <BookingRows items={resource.data} root={actualRoot} />
        ) : (
          <div className="ws-empty">
            <CalendarDays size={30} />
            <h2>Belum ada booking yang sesuai</h2>
            <p>
              {admin || mechanic
                ? "Booking pelanggan akan tampil di sini. Coba ubah filter jika daftar tidak sesuai."
                : "Mulai dari menambahkan kendaraan, lalu tentukan jadwal perawatan Anda."}
            </p>
            {!admin && !mechanic && (
              <Link href="/user/booking" className="ws-button">
                Rencanakan servis
              </Link>
            )}
          </div>
        )}
        <div className="ws-pagination">
          <span>{resource.meta?.total ?? 0} booking</span>
          <button disabled={page === 1} onClick={() => setPage(page - 1)}>
            Sebelumnya
          </button>
          <span>Halaman {page}</span>
          <button
            disabled={!resource.meta || page >= resource.meta.totalPages}
            onClick={() => setPage(page + 1)}
          >
            Berikutnya
          </button>
        </div>
      </div>
    </>
  );
}
