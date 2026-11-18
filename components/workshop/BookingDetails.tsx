"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import QRCode from "qrcode";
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
  const qr = useApi<{ qrPayload: string }>(
    user?.role === "CUSTOMER" && b?.status === "PENDING"
      ? `/bookings/${id}/qr`
      : null,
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
  const [qrImage, setQrImage] = useState("");
  const [note, setNote] = useState("");
  const [mechanicId, setMechanicId] = useState("");
  const [payload, setPayload] = useState("");
  const [odometer, setOdometer] = useState("");
  const [itemType, setItemType] = useState<"SERVICE" | "SPAREPART">("SERVICE");
  const [itemId, setItemId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [decisions, setDecisions] = useState<
    Record<number, "APPROVE" | "REJECT">
  >({});
  useEffect(() => {
    let alive = true;
    if (qr.data?.qrPayload)
      QRCode.toDataURL(qr.data.qrPayload, { width: 220 }).then((url) => {
        if (alive) setQrImage(url);
      });
    return () => {
      alive = false;
    };
  }, [qr.data]);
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
  return (
    <Panel title={`${b.code} · ${statusLabels[b.status]}`}>
      <ErrorNotice message={error || resource.error} />
      <div className="grid gap-3 text-sm md:grid-cols-2">
        <p>
          {b.vehicle.brand} {b.vehicle.model} · {b.vehicle.plateNumber}
        </p>
        <p>
          {b.outlet.name} · {dateTime(b.scheduledAt)}
        </p>
        <p>Mekanik: {b.mechanic?.name || "Belum ditugaskan"}</p>
        <p>
          Total: <strong>{rupiah(b.total)}</strong> ·{" "}
          {b.paymentStatus === "PAID" ? "Lunas" : "Belum lunas"}
        </p>
        {b.queueNumber && <p>Nomor antrean: {b.queueNumber}</p>}
      </div>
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
      {qr.data && (
        <div className="rounded-xl bg-slate-50 p-4">
          <p className="text-sm">Tunjukkan QR ini saat tiba di bengkel.</p>
          {qrImage && (
            <Image
              src={qrImage}
              alt="QR check-in booking"
              width={220}
              height={220}
              unoptimized
            />
          )}
          <p className="break-all font-mono text-xs">{qr.data.qrPayload}</p>
        </div>
      )}
      <Field label="Catatan / alasan">
        <textarea
          className={inputClass}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Isi alasan untuk pembatalan atau persetujuan admin"
        />
      </Field>
      <div className="flex flex-wrap gap-2">
        {b.status === "PENDING" && user?.role === "CUSTOMER" && (
          <button
            disabled={busy || !note.trim()}
            className={buttonClass}
            onClick={() => run(`/bookings/${id}/cancel`, { reason: note })}
          >
            Batalkan booking
          </button>
        )}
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
      {user?.role === "ADMIN" && b.status === "PENDING" && (
        <div className="flex flex-wrap gap-2">
          <input
            className={inputClass}
            placeholder="Tempel payload QR pelanggan"
            value={payload}
            onChange={(e) => setPayload(e.target.value)}
          />
          <button
            disabled={busy || !payload.trim()}
            className={buttonClass}
            onClick={() => run("/bookings/check-in", { qrPayload: payload })}
          >
            Check-in pelanggan
          </button>
        </div>
      )}
      {b.status === "CHECKED_IN" && user?.role === "ADMIN" && (
        <div className="flex flex-wrap gap-2">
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
              <button
                disabled={busy}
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
              Foto {p.type} #{p.id}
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
                {p.method} · {p.status} · {rupiah(p.amount)}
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
      {b.status === "COMPLETED" && user?.role === "CUSTOMER" && (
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
          <button
            type="button"
            disabled={busy}
            className={`${buttonClass} ml-2`}
            onClick={() => online(true)}
          >
            Beri tip Rp10.000
          </button>
        </form>
      )}
    </Panel>
  );
}
