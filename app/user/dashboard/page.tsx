"use client";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { RequireRole } from "@/components/AuthProvider";
import SessionBar from "@/components/workshop/SessionBar";
import VehicleManager from "@/components/workshop/VehicleManager";
import BookingDetails from "@/components/workshop/BookingDetails";
import Notifications from "@/components/workshop/Notifications";
import {
  Panel,
  Field,
  Empty,
  ErrorNotice,
  inputClass,
  buttonClass,
} from "@/components/workshop/ui";
import { useApi } from "@/hooks/use-api";
import { useWorkshopEvents } from "@/hooks/use-workshop-events";
import { api, errorMessage } from "@/lib/api";
import {
  Booking,
  Envelope,
  Outlet,
  Service,
  Slot,
  Vehicle,
  rupiah,
  dateTime,
  statusLabels,
  localDate,
} from "@/lib/types";

function CustomerPortal() {
  const params = useSearchParams();
  const vehicles = useApi<Vehicle[]>("/vehicles?limit=100");
  const outlets = useApi<Outlet[]>("/outlets?limit=100");
  const services = useApi<Service[]>("/services?limit=100");
  const [page, setPage] = useState(1);
  const bookings = useApi<Booking[]>(`/bookings?page=${page}&limit=10`);
  const [outletId, setOutletId] = useState(() => params.get("outlet") || "");
  const [vehicleId, setVehicleId] = useState("");
  const [serviceIds, setServiceIds] = useState<number[]>(() =>
    Number(params.get("service")) > 0 ? [Number(params.get("service"))] : [],
  );
  const [date, setDate] = useState(
    () => params.get("date") || localDate(new Date(Date.now() + 86400000)),
  );
  const [slot, setSlot] = useState("");
  const [notes, setNotes] = useState("");
  const [selected, setSelected] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const available = useApi<{ slots: Slot[]; closureReason?: string }>(
    outletId && serviceIds.length
      ? `/outlets/${outletId}/availability?date=${date}&serviceIds=${serviceIds.join(",")}`
      : null,
  );
  const vehicle = vehicles.data?.find((v) => v.id === Number(vehicleId));
  const reload = () => bookings.reload();
  useWorkshopEvents(reload);
  async function book(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    setSuccess("");
    try {
      const result = await api.post<Envelope<Booking>>("/bookings", {
        outletId: Number(outletId),
        vehicleId: Number(vehicleId),
        scheduledAt: slot,
        items: serviceIds.map((serviceId) => ({
          type: "SERVICE",
          serviceId,
          quantity: 1,
        })),
        ...(notes ? { customerNotes: notes } : {}),
      });
      setSuccess(`Booking ${result.data.data.code} berhasil dibuat.`);
      setSelected(result.data.data.id);
      setSlot("");
      available.reload();
      bookings.reload();
    } catch (e) {
      setError(errorMessage(e));
      available.reload();
      setSlot("");
    } finally {
      setBusy(false);
    }
  }
  const [bounds] = useState(() => ({
    min: localDate(),
    max: localDate(new Date(Date.now() + 30 * 86400000)),
  }));
  const chosen = services.data?.filter((s) => serviceIds.includes(s.id)) || [];
  return (
    <>
      <SessionBar />
      <main className="mx-auto w-full max-w-6xl space-y-6 px-5 py-8">
        <div>
          <p className="text-sm text-tallero-teal">Portal pelanggan</p>
          <h1 className="text-3xl font-extrabold text-tallero-navy">
            Servis kendaraan, lebih mudah.
          </h1>
          <p className="mt-2 text-slate-500">
            Pilih layanan, atur jadwal, dan pantau pengerjaan kendaraan Anda.
          </p>
        </div>
        <VehicleManager onChanged={vehicles.reload} />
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
          {success && (
            <p
              role="status"
              className="rounded-xl bg-emerald-50 p-3 text-emerald-800"
            >
              {success}
            </p>
          )}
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
                            (!s.vehicleType ||
                              s.vehicleType === selected?.type),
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
                ?.filter(
                  (s) => !s.vehicleType || s.vehicleType === vehicle?.type,
                )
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
                {rupiah(chosen.reduce((sum, s) => sum + s.price, 0))}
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
        <Panel title="Booking & riwayat saya">
          <ErrorNotice message={bookings.error} />
          <button className="text-sm text-tallero-teal" onClick={reload}>
            Perbarui daftar
          </button>
          {bookings.loading ? (
            <p>Memuat…</p>
          ) : bookings.data?.length ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr>
                    <th className="p-3">Booking</th>
                    <th className="p-3">Jadwal</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Tagihan</th>
                    <th className="p-3">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.data.map((b) => (
                    <tr key={b.id} className="border-t border-slate-100">
                      <td className="p-3 font-semibold">
                        {b.code}
                        <span className="block text-xs text-slate-500">
                          {b.vehicle.plateNumber}
                        </span>
                      </td>
                      <td className="p-3">{dateTime(b.scheduledAt)}</td>
                      <td className="p-3">{statusLabels[b.status]}</td>
                      <td className="p-3">{rupiah(b.total)}</td>
                      <td className="p-3">
                        <button
                          className="text-tallero-teal"
                          onClick={() => setSelected(b.id)}
                        >
                          Lihat detail
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <Empty>Belum ada booking. Jadwal baru akan muncul di sini.</Empty>
          )}
          <div className="flex gap-4 text-sm">
            <button disabled={page === 1} onClick={() => setPage(page - 1)}>
              Sebelumnya
            </button>
            <span>Halaman {page}</span>
            <button
              disabled={!bookings.meta || page >= bookings.meta.totalPages}
              onClick={() => setPage(page + 1)}
            >
              Berikutnya
            </button>
          </div>
        </Panel>
        {selected && (
          <BookingDetails key={selected} id={selected} onChanged={reload} />
        )}
        <Notifications />
      </main>
    </>
  );
}
export default function Page() {
  return (
    <RequireRole roles={["CUSTOMER"]}>
      <Suspense fallback={<p>Memuat portal…</p>}>
        <CustomerPortal />
      </Suspense>
    </RequireRole>
  );
}
