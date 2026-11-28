"use client";
import { useEffect, useState } from "react";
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
  const [decisionTarget, setDecisionTarget] = useState<{ itemId: number; name: string; decision: "APPROVE" | "REJECT" } | null>(null);
  const [otherDecisions, setOtherDecisions] = useState<Record<number, "APPROVE" | "REJECT">>({});
  const [approvalNote, setApprovalNote] = useState("");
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
  async function submitDecision() {
    if (!decisionTarget || busy) return;
    const pendingItems = b?.items.filter((item) => item.approvalStatus === "PENDING_APPROVAL") ?? [];
    if (pendingItems.some((item) => item.id !== decisionTarget.itemId && !otherDecisions[item.id])) {
      setError("Pilih Setujui atau Tolak untuk semua pekerjaan tambahan.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await api.post(`/bookings/${id}/approvals`, {
        decisions: pendingItems.map((item) => ({
          itemId: item.id,
          decision: item.id === decisionTarget.itemId ? decisionTarget.decision : otherDecisions[item.id],
        })),
        ...(user?.role === "ADMIN" ? { note: approvalNote.trim() } : {}),
      });
      setDecisionTarget(null);
      setOtherDecisions({});
      setApprovalNote("");
      refresh();
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }
  if (resource.loading) return <p className="p-4">Memuat booking…</p>;
  if (!b) return <ErrorNotice message={resource.error} />;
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
          <div><span className="ws-eyebrow">BUKTI KUNJUNGAN</span><h3>Tunjukkan kode ini saat tiba</h3><p>Staf mencari booking Anda lalu menekan tombol check-in. Simpan kode ini agar mudah ditemukan.</p><strong>{b.code}</strong></div>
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
              (user?.role === "CUSTOMER" || user?.role === "ADMIN") && <div className="ws-approval-actions"><button type="button" onClick={() => { setDecisionTarget({ itemId: i.id, name: i.nameSnapshot, decision: "APPROVE" }); setOtherDecisions({}); setError(""); }}>Setujui</button><button type="button" onClick={() => { setDecisionTarget({ itemId: i.id, name: i.nameSnapshot, decision: "REJECT" }); setOtherDecisions({}); setError(""); }}>Tolak</button></div>}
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
        {b.status === "READY_FOR_PICKUP" &&
          b.paymentStatus === "UNPAID" &&
          user?.role === "CUSTOMER" && (
            <button
              disabled={busy}
              className={buttonClass}
              onClick={() => online()}
            >
              {payments.data?.some((payment) => payment.type === "INVOICE" && payment.orderId.includes("-INV2-") && payment.status === "PENDING" && payment.expiresAt && new Date(payment.expiresAt).getTime() > now + 120000) ? "Lanjutkan pembayaran online" : "Bayar online"}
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
      {decisionTarget && <div className="ws-modal-backdrop" onClick={() => setDecisionTarget(null)}><section className="ws-modal-card" role="dialog" aria-modal="true" aria-label={`Konfirmasi ${decisionTarget.decision === "APPROVE" ? "persetujuan" : "penolakan"} sparepart`} onClick={(event) => event.stopPropagation()}><span className="ws-eyebrow">PEKERJAAN TAMBAHAN</span><h3>{pending.length > 1 ? "Periksa semua pekerjaan tambahan" : decisionTarget.decision === "APPROVE" ? "Setujui pekerjaan ini?" : "Tolak pekerjaan ini?"}</h3><p>{pending.length > 1 ? "Pilih keputusan untuk setiap item agar mekanik bisa melanjutkan." : decisionTarget.name}</p><div className="ws-approval-list">{pending.map((item) => { const selected = item.id === decisionTarget.itemId ? decisionTarget.decision : otherDecisions[item.id]; return <div className="ws-approval-row" key={item.id}><div><strong>{item.nameSnapshot}</strong><span>{rupiah(item.subtotal)}</span></div><div className="ws-approval-actions"><button type="button" className={selected === "APPROVE" ? "is-selected" : ""} onClick={() => item.id === decisionTarget.itemId ? setDecisionTarget({ ...decisionTarget, decision: "APPROVE" }) : setOtherDecisions({ ...otherDecisions, [item.id]: "APPROVE" })}>Setujui</button><button type="button" className={selected === "REJECT" ? "is-selected" : ""} onClick={() => item.id === decisionTarget.itemId ? setDecisionTarget({ ...decisionTarget, decision: "REJECT" }) : setOtherDecisions({ ...otherDecisions, [item.id]: "REJECT" })}>Tolak</button></div></div>; })}</div><ErrorNotice message={error} />{user?.role === "ADMIN" && <Field label="Alasan keputusan atas nama pelanggan"><textarea className={inputClass} minLength={10} value={approvalNote} onChange={(event) => setApprovalNote(event.target.value)} placeholder="Catat alasan dan persetujuan pelanggan" /></Field>}<div className="ws-modal-actions"><button type="button" onClick={() => setDecisionTarget(null)}>Kembali</button><button type="button" disabled={busy || pending.some((item) => item.id !== decisionTarget.itemId && !otherDecisions[item.id]) || (user?.role === "ADMIN" && approvalNote.trim().length < 10)} onClick={submitDecision}>{busy ? "Menyimpan…" : pending.length > 1 ? "Simpan semua keputusan" : decisionTarget.decision === "APPROVE" ? "Ya, setujui" : "Ya, tolak"}</button></div></section></div>}
      {user?.role === "CUSTOMER" && b.status === "PENDING" && <details className="ws-booking-cancel"><summary>Perlu membatalkan kunjungan?</summary><p>Booking yang dibatalkan tidak dapat dipulihkan. Anda dapat membuat jadwal baru kapan saja.</p><Field label="Alasan pembatalan"><textarea className={inputClass} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Ceritakan alasan singkat" /></Field><button disabled={busy || !note.trim()} className={buttonClass} onClick={() => run(`/bookings/${id}/cancel`, { reason: note })}>Batalkan booking</button></details>}
      {(user?.role === "ADMIN" || user?.role === "MECHANIC") &&
        b.status === "PENDING" && (
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-sky-100 bg-sky-50/50 p-3">
            <span className="text-sm font-medium text-tallero-navy">
              Pelanggan sudah tiba di bengkel?
            </span>
            <button
              disabled={busy}
              className={buttonClass}
              onClick={() => run("/bookings/check-in", { bookingId: id })}
            >
              Check-in booking ini ({b.code})
            </button>
            <span className="text-sm text-slate-600">Lakukan check-in saat pelanggan benar-benar datang. Jadwal semula: {dateTime(b.scheduledAt)}.</span>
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
              {p.method === "MIDTRANS" && p.status === "PENDING" && (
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
              {payments.data?.some((payment) => payment.type === "TIP" && payment.orderId.includes("-TIP2-") && payment.status === "PENDING" && payment.expiresAt && new Date(payment.expiresAt).getTime() > now + 120000) ? "Lanjutkan pembayaran tip Rp10.000" : "Beri tip Rp10.000"}
            </button>
          </div>
        )}
    </Panel>
  );
}
