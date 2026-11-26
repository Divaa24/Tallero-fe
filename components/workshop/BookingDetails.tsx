"use client";
import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { api, API_BASE_URL, downloadFile, errorMessage } from "@/lib/api";
import { useAuth } from "@/components/AuthProvider";
import { useApi } from "@/hooks/use-api";
import { useWorkshopEvents } from "@/hooks/use-workshop-events";
import {
  Booking,
  Payment,
  Service,
  User,
  dateTime,
  rupiah,
  statusLabels,
} from "@/lib/types";
import { buttonClass, inputClass, ErrorNotice, Field, Panel } from "./ui";

interface Photo {
  id: number;
  type: string;
  signedUrl: string;
}
export default function BookingDetails({
  id,
  onChanged,
}: {
  id: number;
  onChanged: () => void;
}) {
  const { user } = useAuth();
  const resource = useApi<Booking>(`/bookings/${id}`);
  const b = resource.data;
  const qr = useApi<{ code: string; qrPayload: string }>(user?.role === "CUSTOMER" && b?.status === "PENDING" ? `/bookings/${id}/qr` : null);
  const photos = useApi<Photo[]>(`/bookings/${id}/photos`);
  const payments = useApi<Payment[]>(
    user?.role === "MECHANIC" ? null : `/bookings/${id}/payments`,
  );
  const mechanics = useApi<User[]>(
    user?.role === "ADMIN" && b
      ? `/admin/users?role=MECHANIC&isActive=true&outletId=${b.outletId}&limit=100`
      : null,
  );
  const services = useApi<Service[]>(
    user?.role !== "CUSTOMER" ? "/services?limit=100" : null,
  );
  const parts = useApi<{ id: number; name: string }[]>(
    user?.role !== "CUSTOMER" ? "/spareparts?limit=100" : null,
  );
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [mechanicId, setMechanicId] = useState("");
  const [odometer, setOdometer] = useState("");
  const [itemType, setItemType] = useState<"SERVICE" | "SPAREPART">("SERVICE");
  const [itemId, setItemId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(timer);
  }, []);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [decisions, setDecisions] = useState<
    Record<number, "APPROVE" | "REJECT">
  >({});
  const refresh = () => {
    resource.reload();
    photos.reload();
    payments.reload();
    onChanged();
  };
  useWorkshopEvents(refresh);
  async function run(
    path: string,
    body: unknown = {},
    method: "post" | "patch" | "delete" = "post",
  ) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await api.request({ url: path, method, data: body });
      refresh();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }
  async function online(tip = false) {
    setBusy(true);
    setError("");
    try {
      const result = await api.post(
        `/bookings/${id}/${tip ? "tips" : "payments/midtrans"}`,
        tip ? { amount: 10000 } : {},
      );
      const url = new URL(result.data.data.redirectUrl);
      if (url.protocol !== "https:")
        throw new Error("Tautan pembayaran tidak valid");
      window.location.assign(url.href);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }
  if (resource.loading) return <p className="p-4">Memuat booking…</p>;
  if (!b) return <ErrorNotice message={resource.error} />;
  const bookingDay = new Intl.DateTimeFormat("en-CA", { timeZone: b.outlet.timezone || "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(b.scheduledAt));
  const currentDay = new Intl.DateTimeFormat("en-CA", { timeZone: b.outlet.timezone || "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(now));
  const checkInOpens = new Date(b.scheduledAt).getTime() - 60 * 60 * 1000;
  const canCheckIn = bookingDay === currentDay && now >= checkInOpens;
  const staff =
    user?.role === "ADMIN" ||
    (user?.role === "MECHANIC" && b.mechanicId === user.id);
  const working = ["CHECKED_IN", "IN_PROGRESS", "WAITING_APPROVAL"].includes(
    b.status,
  );
  const pending = b.items.filter(
    (i) => i.approvalStatus === "PENDING_APPROVAL",
  );
  const imageOrigin = API_BASE_URL.replace(/\/api\/v1$/, "");
  const progressStep = b.status === "PENDING" ? 0 : b.status === "CHECKED_IN" ? 1 : ["IN_PROGRESS", "WAITING_APPROVAL"].includes(b.status) ? 2 : b.status === "READY_FOR_PICKUP" ? 3 : b.status === "COMPLETED" ? 4 : -1;
  const nextAction = user?.role === "CUSTOMER"
    ? b.status === "PENDING" ? "Simpan bukti booking dan datang sesuai jadwal. Staf akan melakukan check-in saat Anda tiba."
      : b.status === "WAITING_APPROVAL" ? "Periksa pekerjaan tambahan di bawah, lalu setujui atau tolak sebelum mekanik melanjutkan."
      : b.status === "READY_FOR_PICKUP" && b.paymentStatus === "UNPAID" ? "Selesaikan pembayaran agar kendaraan dapat diserahkan."
      : b.status === "COMPLETED" ? "Lihat invoice dan beri ulasan untuk kunjungan ini."
      : "Pantau perkembangan servis di halaman ini. Kami akan memberi kabar jika perlu keputusan Anda."
    : b.status === "PENDING" ? "Saat pelanggan tiba, lakukan check-in. Admin dapat menyiapkan penugasan mekanik sekarang."
      : b.status === "CHECKED_IN" ? "Tugaskan mekanik, lalu mulai pengerjaan kendaraan."
      : b.status === "WAITING_APPROVAL" ? "Tunggu keputusan pelanggan atas pekerjaan tambahan sebelum menyelesaikan servis."
      : b.status === "IN_PROGRESS" ? "Catat inspeksi dan foto sebelum serta sesudah servis, lalu tandai siap diambil."
      : b.status === "READY_FOR_PICKUP" ? "Pastikan pembayaran lunas, kemudian serahkan kendaraan."
      : "Pekerjaan pada booking ini sudah berakhir.";
  return (
    <Panel title={`${b.code} · ${statusLabels[b.status]}`}>
      <ErrorNotice message={error || resource.error} />
      <div className="ws-booking-next">
        <div><span className="ws-eyebrow">LANGKAH BERIKUTNYA</span><strong>{nextAction}</strong></div>
        <span className="ws-booking-state">{statusLabels[b.status]}</span>
      </div>

      {progressStep >= 0 && <ol className="ws-booking-progress" aria-label="Tahap servis">
        {["Terjadwal", "Check-in", "Dikerjakan", "Siap diambil", "Selesai"].map((label, index) => <li key={label} className={index < progressStep ? "is-done" : index === progressStep ? "is-current" : ""}><span>{index < progressStep ? "✓" : String(index + 1).padStart(2, "0")}</span><strong>{label}</strong></li>)}
      </ol>}

      {user?.role === "CUSTOMER" && b.status === "PENDING" && (
        <section className="ws-checkin-ticket" aria-label="Bukti booking untuk check-in">
          <div><span className="ws-eyebrow">BUKTI KUNJUNGAN</span><h3>Tunjukkan saat tiba di bengkel</h3><p>Staf memindai QR untuk membuka halaman check-in admin, atau mencari kode booking berikut. Check-in tersedia pada hari kunjungan.</p><strong>{b.code}</strong></div>
          {qr.data?.qrPayload ? <div className="ws-qr" role="img" aria-label="QR check-in booking"><QRCodeSVG value={`${typeof window !== "undefined" ? window.location.origin : ""}/admin/bookings?qr=${encodeURIComponent(qr.data.qrPayload)}`} size={144} marginSize={1} /></div> : <span>{qr.loading ? "Menyiapkan QR…" : qr.error || "QR belum tersedia"}</span>}
        </section>
      )}

      <div className="ws-booking-facts">
        <div><span>Kendaraan</span><strong>{b.vehicle.brand} {b.vehicle.model}</strong><small>{b.vehicle.plateNumber}</small></div>
        <div><span>Tempat & waktu</span><strong>{b.outlet.name}</strong><small>{dateTime(b.scheduledAt)}</small></div>
        <div><span>Mekanik</span><strong>{b.mechanic?.name || "Belum ditugaskan"}</strong><small>{b.queueNumber ? `Antrean nomor ${b.queueNumber}` : "Penugasan oleh bengkel"}</small></div>
        <div><span>Estimasi tagihan</span><strong>{rupiah(b.total)}</strong><small>{b.paymentStatus === "PAID" ? "Sudah dibayar" : "Belum dibayar"}</small></div>
      </div>
      <div className="ws-booking-section-title"><div><span className="ws-eyebrow">RINCIAN PEKERJAAN</span><h3>Layanan & barang</h3></div><span>{b.items.length} item</span></div>
      <ul className="divide-y divide-slate-100">
        {b.items.map((i) => (
          <li
            className="flex flex-wrap justify-between gap-2 py-2 text-sm"
            key={i.id}
          >
            <span>
              {i.nameSnapshot} × {i.quantity} ·{" "}
              {i.approvalStatus === "APPROVED"
                ? "Disetujui"
                : i.approvalStatus === "REJECTED"
                  ? "Ditolak"
                  : "Menunggu persetujuan"}
            </span>
            <span>{rupiah(i.subtotal)}</span>
            {i.approvalStatus === "PENDING_APPROVAL" &&
              (user?.role === "CUSTOMER" || user?.role === "ADMIN") && (
                <select
                  aria-label={`Keputusan ${i.nameSnapshot}`}
                  className={inputClass}
                  value={decisions[i.id] || ""}
                  onChange={(e) =>
                    setDecisions({
                      ...decisions,
                      [i.id]: e.target.value as "APPROVE" | "REJECT",
                    })
                  }
                >
                  <option value="">Pilih keputusan</option>
                  <option value="APPROVE">Setujui</option>
                  <option value="REJECT">Tolak</option>
                </select>
              )}
          </li>
        ))}
      </ul>
      {!["COMPLETED", "CANCELLED", "NO_SHOW"].includes(b.status) && !(user?.role === "CUSTOMER" && b.status === "PENDING") && (
        <Field label="Catatan / alasan">
          <textarea
            className={inputClass}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Isi alasan untuk pembatalan atau persetujuan admin"
          />
        </Field>
      )}

      <div className="flex flex-wrap gap-2">
        {user?.role === "ADMIN" &&
          ["PENDING", "CHECKED_IN", "IN_PROGRESS", "WAITING_APPROVAL"].includes(
            b.status,
          ) && (
            <button
              disabled={busy || note.trim().length < 3}
              className={buttonClass}
              onClick={() => run(`/bookings/${id}/cancel`, { reason: note })}
            >
              Batalkan booking
            </button>
          )}
        {!!pending.length &&
          (user?.role === "CUSTOMER" || user?.role === "ADMIN") && (
            <button
              disabled={
                busy ||
                pending.some((i) => !decisions[i.id]) ||
                (user?.role === "ADMIN" && note.trim().length < 10)
              }
              className={buttonClass}
              onClick={() =>
                run(`/bookings/${id}/approvals`, {
                  decisions: pending.map((i) => ({
                    itemId: i.id,
                    decision: decisions[i.id],
                  })),
                  ...(user?.role === "ADMIN" ? { note } : {}),
                })
              }
            >
              Kirim keputusan item
            </button>
          )}
        {b.status === "READY_FOR_PICKUP" &&
          b.paymentStatus === "UNPAID" &&
          user?.role === "CUSTOMER" && (
            <button
              disabled={busy}
              className={buttonClass}
              onClick={() => online()}
            >
              Bayar online
            </button>
          )}
        {b.status === "READY_FOR_PICKUP" &&
          b.paymentStatus === "UNPAID" &&
          user?.role === "ADMIN" && (
            <button
              disabled={busy}
              className={buttonClass}
              onClick={() => run(`/bookings/${id}/payments/cash`)}
            >
              Catat pembayaran tunai
            </button>
          )}
        {b.status === "READY_FOR_PICKUP" &&
          b.paymentStatus === "PAID" &&
          user?.role === "ADMIN" && (
            <button
              disabled={busy}
              className={buttonClass}
              onClick={() => run(`/bookings/${id}/complete`, { note })}
            >
              Serahkan kendaraan & selesaikan
            </button>
          )}
        {b.paymentStatus === "PAID" && user?.role !== "MECHANIC" && (
          <button
            className={buttonClass}
            onClick={() =>
              downloadFile(
                `/bookings/${id}/invoice.pdf`,
                `${b.code}.pdf`,
              ).catch((e) => setError(errorMessage(e)))
            }
          >
            Unduh invoice
          </button>
        )}
      </div>
      {user?.role === "CUSTOMER" && b.status === "PENDING" && <details className="ws-booking-cancel"><summary>Perlu membatalkan kunjungan?</summary><p>Booking yang dibatalkan tidak dapat dipulihkan. Anda dapat membuat jadwal baru kapan saja.</p><Field label="Alasan pembatalan"><textarea className={inputClass} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Ceritakan alasan singkat" /></Field><button disabled={busy || !note.trim()} className={buttonClass} onClick={() => run(`/bookings/${id}/cancel`, { reason: note })}>Batalkan booking</button></details>}
      {(user?.role === "ADMIN" || user?.role === "MECHANIC") &&
        b.status === "PENDING" && (
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-sky-100 bg-sky-50/50 p-3">
            <span className="text-sm font-medium text-tallero-navy">
              Pelanggan sudah tiba di bengkel?
            </span>
            <button
              disabled={busy || !canCheckIn}
              className={buttonClass}
              onClick={() => run("/bookings/check-in", { bookingId: id })}
            >
              Check-in booking ini ({b.code})
            </button>
            {!canCheckIn && <span className="text-sm text-slate-600">Check-in dibuka pada hari jadwal, mulai 60 menit sebelumnya. Jadwal: {dateTime(b.scheduledAt)}.</span>}
          </div>
        )}
      {["PENDING", "CHECKED_IN"].includes(b.status) && user?.role === "ADMIN" && (
        <div className="flex flex-wrap gap-2">
          <p className="w-full text-sm text-slate-600">Pilih mekanik yang bertugas di {b.outlet.name}. Penugasan boleh disiapkan sebelum pelanggan tiba.</p>
          <select
            aria-label="Mekanik penangan"
            className={inputClass}
            value={mechanicId}
            onChange={(e) => setMechanicId(e.target.value)}
          >
            <option value="">Pilih mekanik</option>
            {mechanics.data?.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
          <button
            disabled={busy || !mechanicId}
            className={buttonClass}
            onClick={() =>
              run(`/bookings/${id}/assign`, { mechanicId: Number(mechanicId) })
            }
          >
            Tugaskan mekanik
          </button>
          {!mechanics.loading && !mechanics.data?.length && <p className="w-full text-sm text-amber-800">Belum ada mekanik aktif di outlet ini. Buat atau pindahkan mekanik dari menu Staf & pengguna.</p>}
          {b.status === "CHECKED_IN" && <>
          <button
            disabled={busy || !(mechanicId || b.mechanicId)}
            className={buttonClass}
            onClick={() =>
              run(`/bookings/${id}/start`, {
                mechanicId: Number(mechanicId || b.mechanicId),
              })
            }
          >
            Mulai pengerjaan
          </button>
          </>}
        </div>
      )}
      {b.status === "CHECKED_IN" &&
        user?.role === "MECHANIC" &&
        (!b.mechanicId || b.mechanicId === user.id) && (
          <button
            disabled={busy}
            className={buttonClass}
            onClick={() => run(`/bookings/${id}/start`)}
          >
            Mulai sesuai antrean
          </button>
        )}
      {staff && working && (
        <div className="space-y-3 border-t border-slate-100 pt-4">
          <Field label="Odometer (km)">
            <input
              className={inputClass}
              type="number"
              min={1}
              value={odometer}
              onChange={(e) => setOdometer(e.target.value)}
            />
          </Field>
          <button
            disabled={busy || !odometer}
            className={buttonClass}
            onClick={() =>
              run(
                `/bookings/${id}/inspection`,
                {
                  odometerKm: Number(odometer),
                  ...(note ? { staffNotes: note } : {}),
                },
                "patch",
              )
            }
          >
            Simpan inspeksi
          </button>
          <div className="grid gap-3 sm:grid-cols-2">
            {["BEFORE", "AFTER"].map((type) => (
              <Field
                key={type}
                label={`Foto ${type === "BEFORE" ? "sebelum" : "sesudah"} servis`}
              >
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  disabled={busy}
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setBusy(true);
                    setError("");
                    try {
                      const form = new FormData();
                      form.append("photo", file);
                      form.append("type", type);
                      await api.post(`/bookings/${id}/photos`, form);
                      photos.reload();
                    } catch (e) {
                      setError(errorMessage(e));
                    } finally {
                      setBusy(false);
                    }
                  }}
                />
              </Field>
            ))}
          </div>
          {b.status === "IN_PROGRESS" && (
            <>
              <div className="grid gap-3 sm:grid-cols-3">
                <select
                  aria-label="Jenis item tambahan"
                  className={inputClass}
                  value={itemType}
                  onChange={(e) => {
                    setItemType(e.target.value as typeof itemType);
                    setItemId("");
                  }}
                >
                  <option value="SERVICE">Layanan</option>
                  <option value="SPAREPART">Sparepart</option>
                </select>
                <select
                  aria-label="Item tambahan"
                  className={inputClass}
                  value={itemId}
                  onChange={(e) => setItemId(e.target.value)}
                >
                  <option value="">Pilih item</option>
                  {(itemType === "SERVICE" ? services.data : parts.data)?.map(
                    (i) => (
                      <option key={i.id} value={i.id}>
                        {i.name}
                      </option>
                    ),
                  )}
                </select>
                <input
                  aria-label="Jumlah item"
                  className={inputClass}
                  type="number"
                  min={1}
                  max={99}
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                />
              </div>
              <button
                disabled={busy || !itemId || note.trim().length < 3}
                className={buttonClass}
                onClick={() =>
                  run(`/bookings/${id}/items`, {
                    type: itemType,
                    [itemType === "SERVICE" ? "serviceId" : "sparepartId"]:
                      Number(itemId),
                    quantity,
                    note,
                  })
                }
              >
                Ajukan item tambahan
              </button>
              <p className="ws-muted">
                Sebelum menandai siap diambil, lengkapi foto sebelum dan sesudah
                servis. Semua pekerjaan tambahan harus sudah diputuskan.
              </p>
              <button
                disabled={
                  busy ||
                  !photos.data?.some((p) => p.type === "BEFORE") ||
                  !photos.data?.some((p) => p.type === "AFTER") ||
                  pending.length > 0
                }
                className={`${buttonClass} ml-2`}
                onClick={() => run(`/bookings/${id}/ready`)}
              >
                Tandai siap diambil
              </button>
            </>
          )}
        </div>
      )}
      {!!photos.data?.length && (
        <div className="flex flex-wrap gap-3">
          {photos.data.map((p) => (
            <a
              key={p.id}
              href={`${imageOrigin}${p.signedUrl}`}
              target="_blank"
              rel="noreferrer"
              className="rounded-lg bg-slate-100 px-3 py-2 text-sm"
            >
              Foto {p.type === "BEFORE" ? "sebelum servis" : "sesudah servis"} #
              {p.id}
            </a>
          ))}
        </div>
      )}
      {!!payments.data?.length && (
        <div className="space-y-2">
          <h3 className="font-semibold">Riwayat pembayaran</h3>
          {payments.data.map((p) => (
            <div
              className="flex flex-wrap items-center gap-3 text-sm"
              key={p.id}
            >
              <span>
                {p.method === "CASH" ? "Tunai" : "Online"} ·{" "}
                {(
                  {
                    PENDING: "Menunggu pembayaran",
                    PAID: "Lunas",
                    CANCELLED: "Dibatalkan",
                    EXPIRED: "Kedaluwarsa",
                    FAILED: "Gagal",
                    REFUNDED: "Dikembalikan",
                    DUPLICATE: "Pembayaran ganda",
                  } as Record<string, string>
                )[p.status] || p.status}{" "}
                · {rupiah(p.amount)}
              </span>
              {p.method === "MIDTRANS" && (
                <button
                  disabled={busy}
                  className="text-tallero-teal"
                  onClick={() =>
                    run(`/payments/${encodeURIComponent(p.orderId)}/sync`)
                  }
                >
                  Periksa status
                </button>
              )}
            </div>
          ))}
        </div>
      )}
      {b.status === "COMPLETED" && user?.role === "CUSTOMER" && b.review && (
        <div className="ws-service-guide">
          <strong>Ulasan Anda · {b.review.rating}/5</strong>
          <p>{b.review.comment || "Terima kasih sudah memberi penilaian."}</p>
        </div>
      )}
      {b.status === "COMPLETED" &&
        user?.role === "CUSTOMER" &&
        !b.review &&
        (!b.completedAt ||
          now - new Date(b.completedAt).getTime() <= 30 * 86400000) && (
          <form
            className="space-y-3 border-t pt-4"
            onSubmit={(e) => {
              e.preventDefault();
              run(`/bookings/${id}/review`, { rating, comment });
            }}
          >
            <Field label="Rating servis">
              <select
                className={inputClass}
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
              >
                {[5, 4, 3, 2, 1].map((v) => (
                  <option key={v} value={v}>
                    {v} bintang
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Ulasan">
              <textarea
                className={inputClass}
                value={comment}
                maxLength={1000}
                onChange={(e) => setComment(e.target.value)}
              />
            </Field>
            <button disabled={busy} className={buttonClass}>
              Kirim ulasan
            </button>
          </form>
        )}
      {user?.role === "CUSTOMER" &&
        b.mechanicId &&
        ["READY_FOR_PICKUP", "COMPLETED"].includes(b.status) &&
        now - new Date(b.completedAt || b.readyAt || b.scheduledAt).getTime() <=
          7 * 86400000 && (
          <div className="border-t pt-4">
            <p className="ws-muted">
              Ingin mengapresiasi mekanik? Tip bersifat sukarela dan terpisah
              dari tagihan servis.
            </p>
            <button
              disabled={busy}
              type="button"
              className={buttonClass}
              onClick={() => online(true)}
            >
              Beri tip Rp10.000
            </button>
          </div>
        )}
    </Panel>
  );
}
