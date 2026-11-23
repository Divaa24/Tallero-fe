"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Panel,
  Field,
  Empty,
  ErrorNotice,
  inputClass,
  buttonClass,
} from "@/components/workshop/ui";
import { useApi } from "@/hooks/use-api";
import { api, errorMessage } from "@/lib/api";
import {
  Booking,
  Envelope,
  Outlet,
  Service,
  Sparepart,
  Slot,
  Vehicle,
  rupiah,
  localDate,
} from "@/lib/types";
function BookingForm() {
  const router = useRouter();
  const params = useSearchParams();
  const vehicles = useApi<Vehicle[]>("/vehicles?limit=100");
  const outlets = useApi<Outlet[]>("/outlets?limit=100");
  const services = useApi<Service[]>("/services?limit=100");
  const spareparts = useApi<Sparepart[]>("/spareparts?limit=100");
  const [outletId, setOutletId] = useState(() => params.get("outlet") || "");
  const [vehicleId, setVehicleId] = useState("");
  const [serviceIds, setServiceIds] = useState<number[]>(() =>
    Number(params.get("service")) > 0 ? [Number(params.get("service"))] : [],
  );
  const [partQuantities, setPartQuantities] = useState<Record<number, number>>(() => {
    const partId = Number(params.get("part"));
    return partId > 0 ? { [partId]: 1 } : {};
  });
  const [date, setDate] = useState(
    () => params.get("date") || localDate(new Date(Date.now() + 86400000)),
  );
  const [slot, setSlot] = useState("");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const available = useApi<{ slots: Slot[]; closureReason?: string }>(
    outletId && serviceIds.length
      ? `/outlets/${outletId}/availability?date=${date}&serviceIds=${serviceIds.join(",")}`
      : null,
  );
  const vehicle = vehicles.data?.find((v) => v.id === Number(vehicleId));
  const chosen = services.data?.filter((s) => serviceIds.includes(s.id)) || [];
  const [bounds] = useState(() => ({
    min: localDate(),
    max: localDate(new Date(Date.now() + 30 * 86400000)),
  }));
  async function book(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const result = await api.post<Envelope<Booking>>("/bookings", {
        outletId: Number(outletId),
        vehicleId: Number(vehicleId),
        scheduledAt: slot,
        items: [...serviceIds.map((serviceId) => ({
          type: "SERVICE",
          serviceId,
          quantity: 1,
        })), ...Object.entries(partQuantities).filter(([, quantity]) => quantity > 0).map(([partId, quantity]) => ({
          type: "SPAREPART" as const,
          sparepartId: Number(partId),
          quantity,
        }))],
        ...(notes ? { customerNotes: notes } : {}),
      });
      router.push(`/user/bookings/${result.data.data.id}`);
    } catch (e) {
      setError(errorMessage(e));
      available.reload();
      setSlot("");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <div className="ws-page-heading">
        <div>
          <p className="ws-eyebrow">KUNJUNGAN BERIKUTNYA</p>
          <h1>Jadwalkan perawatan.</h1>
          <p>
            Pilih kendaraan, layanan, dan waktu yang sesuai. Rincian pilihan
            Anda dapat ditinjau sebelum dikonfirmasi.
          </p>
        </div>
      </div>
      <div className="ws-step-bar">
        <span>01 · Kendaraan & outlet</span>
        <span>02 · Pilih layanan</span>
        <span>03 · Jadwal & konfirmasi</span>
      </div>
      {!vehicles.loading && !vehicles.data?.length && (
        <div className="ws-empty">
          <h2>Tambahkan kendaraan terlebih dahulu</h2>
          <p>Data kendaraan membantu kami menampilkan layanan yang sesuai.</p>
          <Link className="ws-button" href="/user/vehicles">
            Tambah kendaraan
          </Link>
        </div>
      )}
      <Panel title="Buat booking servis">
        <ErrorNotice
          message={
            error ||
            vehicles.error ||
            outlets.error ||
            services.error ||
            available.error
          }
        />
        <form onSubmit={book} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <Field label="Kendaraan">
              <select
                className={inputClass}
                required
                value={vehicleId}
                onChange={(e) => {
                  setVehicleId(e.target.value);
                  const selected = vehicles.data?.find(
                    (v) => v.id === Number(e.target.value),
                  );
                  setServiceIds((ids) =>
                    ids.filter((id) =>
                      services.data?.some(
                        (s) =>
                          s.id === id &&
                          (!s.vehicleType || s.vehicleType === selected?.type),
                      ),
                    ),
                  );
                  setSlot("");
                }}
              >
                <option value="">Pilih kendaraan</option>
                {vehicles.data?.map((v) => (
                  <option value={v.id} key={v.id}>
                    {v.plateNumber} · {v.brand} {v.model}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Outlet">
              <select
                className={inputClass}
                required
                value={outletId}
                onChange={(e) => {
                  setOutletId(e.target.value);
                  setSlot("");
                }}
              >
                <option value="">Pilih outlet</option>
                {outlets.data?.map((o) => (
                  <option value={o.id} key={o.id}>
                    {o.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Tanggal servis">
              <input
                className={inputClass}
                type="date"
                required
                min={bounds.min}
                max={bounds.max}
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  setSlot("");
                }}
              />
            </Field>
          </div>
          <h3 className="font-semibold text-tallero-navy">Layanan servis</h3>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {services.data
              ?.filter((s) => !s.vehicleType || s.vehicleType === vehicle?.type)
              .map((s) => (
                <label
                  key={s.id}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 ${serviceIds.includes(s.id) ? "border-tallero-teal bg-sky-50" : "border-slate-200"}`}
                >
                  <input
                    type="checkbox"
                    disabled={!vehicle}
                    checked={serviceIds.includes(s.id)}
                    onChange={(e) => {
                      setServiceIds(
                        e.target.checked
                          ? [...serviceIds, s.id]
                          : serviceIds.filter((id) => id !== s.id),
                      );
                      setSlot("");
                    }}
                  />
                  <span>
                    <strong className="text-sm">{s.name}</strong>
                    <span className="mt-1 block text-xs text-slate-500">
                      {rupiah(s.price)} · {s.estimatedMinutes} menit
                    </span>
                  </span>
                </label>
              ))}
          </div>
          {!services.loading && !services.data?.length && (
            <Empty>Belum ada layanan tersedia.</Empty>
          )}
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-semibold text-tallero-navy">Suku cadang untuk servis (opsional)</h3>
            <Link href="/user/spareparts" className="text-sm text-tallero-teal">Lihat katalog</Link>
          </div>
          <p className="text-sm text-slate-600">Suku cadang dipasang saat kunjungan servis. Stok dikonfirmasi saat kendaraan dikerjakan; pembayaran dilakukan setelah tagihan siap.</p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {spareparts.data?.map((part) => (
              <label key={part.id} className="rounded-xl border border-slate-200 p-4">
                <strong className="block text-sm">{part.name}</strong>
                <span className="block text-xs text-slate-500">{rupiah(part.price)} / {part.unit}</span>
                <span className="block text-xs text-slate-500">{part.inStock ? "Tersedia" : "Stok habis"}</span>
                <span className="mt-2 block text-xs">Jumlah</span>
                <input className={inputClass} type="number" min={0} max={10} disabled={!part.inStock} value={partQuantities[part.id] ?? 0} onChange={(event) => setPartQuantities({ ...partQuantities, [part.id]: Number(event.target.value) })} />
              </label>
            ))}
          </div>
          <ErrorNotice message={spareparts.error} />
          {available.loading && (
            <p className="text-sm">Memeriksa ketersediaan…</p>
          )}
          {!!available.data && (
            <Field label="Jam kedatangan">
              <select
                className={inputClass}
                required
                value={slot}
                onChange={(e) => setSlot(e.target.value)}
              >
                <option value="">Pilih slot tersedia</option>
                {available.data.slots.map((s) => (
                  <option
                    key={s.start}
                    value={s.start}
                    disabled={!["AVAILABLE", "LIMITED"].includes(s.status)}
                  >
                    {s.time} ·{" "}
                    {["AVAILABLE", "LIMITED"].includes(s.status)
                      ? `${s.remaining} tempat tersedia`
                      : s.status === "FULL"
                        ? "Penuh"
                        : "Tidak tersedia"}
                  </option>
                ))}
              </select>
              {available.data.closureReason && (
                <p>{available.data.closureReason}</p>
              )}
            </Field>
          )}
          <Field label="Keluhan / catatan (opsional)">
            <textarea
              className={inputClass}
              maxLength={1000}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </Field>
          <div className="flex flex-wrap items-center gap-4">
            <strong>
              Estimasi layanan:{" "}
              {rupiah(chosen.reduce((sum, s) => sum + s.price, 0) + (spareparts.data ?? []).reduce((sum, part) => sum + part.price * (partQuantities[part.id] ?? 0), 0))}
            </strong>
            <button
              className={buttonClass}
              disabled={
                busy ||
                !slot ||
                !vehicleId ||
                !serviceIds.length ||
                available.loading
              }
            >
              {busy ? "Membuat booking…" : "Konfirmasi booking"}
            </button>
          </div>
        </form>
      </Panel>
    </>
  );
}
export default function Page() {
  return (
    <Suspense fallback={<p>Menyiapkan booking…</p>}>
      <BookingForm />
    </Suspense>
  );
}
