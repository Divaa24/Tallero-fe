"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, MapPin, Pencil, Trash2 } from "lucide-react";
import { api, errorMessage } from "@/lib/api";
import { useApi } from "@/hooks/use-api";
import type { Outlet } from "@/lib/types";
import {
  Panel,
  Field,
  Empty,
  ErrorNotice,
  inputClass,
  buttonClass,
} from "@/components/workshop/ui";
export default function OutletsPage() {
  const outlets = useApi<Outlet[]>("/admin/outlets?limit=100");
  const [editing, setEditing] = useState<number | null>(null);
  const [confirmOutlet, setConfirmOutlet] = useState<Outlet | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const blank = {
    name: "",
    address: "",
    phone: "",
    managerName: "",
    latitude: 0,
    longitude: 0,
    openTime: "08:00",
    closeTime: "17:00",
    openDays: [1, 2, 3, 4, 5, 6],
    slotMinutes: 60,
    slotCapacity: 2,
    timezone: "Asia/Jakarta",
    isActive: true,
  };
  const [form, setForm] = useState(blank);
  const [closureDate, setClosureDate] = useState("");
  const [reason, setReason] = useState("");
  const current = outlets.data?.find((o) => o.id === editing);
  const detail = useApi<
    Outlet & { closures: { id: number; date: string; reason: string }[] }
  >(editing && current?.isActive ? `/outlets/${editing}` : null);
  async function action(path: string, method: string, data?: unknown) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await api.request({ url: path, method, data });
      outlets.reload();
      detail.reload();
      return true;
    } catch (e) {
      setError(errorMessage(e));
      return false;
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="space-y-6">
      <div className="ws-page-heading"><div><p className="ws-eyebrow">LOKASI BENGKEL</p><h1>Outlet bengkel</h1><p>Kelola lokasi, jam buka, dan kapasitas booking setiap cabang.</p></div><MapPin size={30} className="text-tallero-teal" /></div>
      <ErrorNotice message={error || outlets.error} />
      <Panel collapsible title={editing ? "Edit outlet" : "Tambah outlet"}>
        <form
          className="grid gap-3 md:grid-cols-3"
          onSubmit={async (e) => {
            e.preventDefault();
            if (
              await action(
                editing ? `/admin/outlets/${editing}` : "/admin/outlets",
                editing ? "patch" : "post",
                {
                  ...form,
                  phone: form.phone || null,
                  managerName: form.managerName || null,
                },
              )
            ) {
              setForm(blank);
              setEditing(null);
            }
          }}
        >
          {(["name", "address", "phone", "managerName"] as const).map(
            (key, i) => (
              <Field
                key={key}
                label={
                  [
                    "Nama outlet",
                    "Alamat",
                    "Telepon (opsional)",
                    "Kepala cabang (opsional)",
                  ][i]
                }
              >
                <input
                  className={inputClass}
                  required={i < 2}
                  minLength={i === 0 ? 2 : i === 1 ? 5 : i === 2 ? 6 : 2}
                  maxLength={
                    key === "address" ? 500 : key === "phone" ? 30 : 100
                  }
                  value={form[key]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                />
              </Field>
            ),
          )}
          {(
            ["latitude", "longitude", "slotMinutes", "slotCapacity"] as const
          ).map((key, i) => (
            <Field
              key={key}
              label={
                [
                  "Latitude",
                  "Longitude",
                  "Durasi slot (menit)",
                  "Kapasitas per slot",
                ][i]
              }
            >
              <input
                className={inputClass}
                type="number"
                required
                step={i < 2 ? "any" : 1}
                min={i === 0 ? -90 : i === 1 ? -180 : i === 2 ? 15 : 1}
                max={i === 0 ? 90 : i === 1 ? 180 : i === 2 ? 480 : 100}
                value={form[key]}
                onChange={(e) =>
                  setForm({ ...form, [key]: Number(e.target.value) })
                }
              />
            </Field>
          ))}
          <Field label="Jam buka">
            <input
              className={inputClass}
              type="time"
              required
              value={form.openTime}
              onChange={(e) => setForm({ ...form, openTime: e.target.value })}
            />
          </Field>
          <Field label="Jam tutup">
            <input
              className={inputClass}
              type="time"
              required
              value={form.closeTime}
              onChange={(e) => setForm({ ...form, closeTime: e.target.value })}
            />
          </Field>
          <Field label="Zona waktu">
            <select
              className={inputClass}
              value={form.timezone}
              onChange={(e) => setForm({ ...form, timezone: e.target.value })}
            >
              {["Asia/Jakarta", "Asia/Makassar", "Asia/Jayapura"].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </Field>
          <div className="md:col-span-3">
            <p className="mb-2 text-sm">Hari buka</p>
            <div className="flex flex-wrap gap-3">
              {[
                "Senin",
                "Selasa",
                "Rabu",
                "Kamis",
                "Jumat",
                "Sabtu",
                "Minggu",
              ].map((day, i) => (
                <label key={day} className="flex gap-1 text-sm">
                  <input
                    type="checkbox"
                    checked={form.openDays.includes(i + 1)}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        openDays: e.target.checked
                          ? [...form.openDays, i + 1]
                          : form.openDays.filter((d) => d !== i + 1),
                      })
                    }
                  />
                  {day}
                </label>
              ))}
            </div>
          </div>
          <label className="flex gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
            />
            Outlet aktif
          </label>
          <div className="flex gap-3">
            <button
              className={buttonClass}
              disabled={busy || !form.openDays.length}
            >
              Simpan outlet
            </button>
            {editing && (
              <button
                type="button"
                onClick={() => {
                  setEditing(null);
                  setForm(blank);
                }}
              >
                Batal
              </button>
            )}
          </div>
        </form>
      </Panel>
      {editing && (
        <Panel collapsible title="Jadwal libur outlet">
          <form
            className="grid gap-3 md:grid-cols-3"
            onSubmit={async (e) => {
              e.preventDefault();
              if (
                await action(`/admin/outlets/${editing}/closures`, "post", {
                  date: closureDate,
                  reason,
                })
              ) {
                setClosureDate("");
                setReason("");
              }
            }}
          >
            <Field label="Tanggal libur">
              <input
                className={inputClass}
                type="date"
                required
                value={closureDate}
                onChange={(e) => setClosureDate(e.target.value)}
              />
            </Field>
            <Field label="Alasan">
              <input
                className={inputClass}
                required
                minLength={3}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
            </Field>
            <button disabled={busy} className={`${buttonClass} self-end`}>
              Tambah hari libur
            </button>
          </form>
          {detail.data?.closures.map((c) => (
            <p className="text-sm" key={c.id}>
              {c.date.slice(0, 10)} · {c.reason}
              <button
                className="ml-3 text-red-700"
                disabled={busy}
                onClick={() =>
                  action(`/admin/outlets/${editing}/closures/${c.id}`, "delete")
                }
              >
                Hapus jadwal libur
              </button>
            </p>
          ))}
        </Panel>
      )}
      <Panel title="Daftar outlet">
        {outlets.loading ? (
          <p>Memuat…</p>
        ) : outlets.data?.length ? (
          <div className="grid gap-4 md:grid-cols-3">
            {outlets.data.map((o) => (
              <div
                key={o.id}
                className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <h3 className="font-bold text-tallero-navy">{o.name}</h3>
                <p className="text-sm text-slate-500">{o.address}</p>
                <p className="text-sm">
                  {o.openTime}–{o.closeTime} · {o.timezone}
                </p>
                <p className="text-sm">
                  Kapasitas {o.slotCapacity} per slot ·{" "}
                  {o.isActive ? "Aktif" : "Nonaktif"}
                </p>
                <div className="ws-user-actions">
                  <button
                    onClick={() => {
                      setEditing(o.id);
                      setForm({
                        name: o.name,
                        address: o.address,
                        phone: o.phone || "",
                        managerName: o.managerName || "",
                        latitude: o.latitude,
                        longitude: o.longitude,
                        openTime: o.openTime,
                        closeTime: o.closeTime,
                        openDays: o.openDays,
                        slotMinutes: o.slotMinutes,
                        slotCapacity: o.slotCapacity,
                        timezone: o.timezone,
                        isActive: o.isActive,
                      });
                    }}
                  >
                    <Pencil size={14}/> Edit
                  </button>
                  <Link className="ws-action-link" href="/admin/bookings" aria-label={`Lihat booking ${o.name}`}>Lihat booking <ArrowUpRight size={14}/></Link>
                  <button
                    className="is-danger"
                    disabled={busy}
                    onClick={() => setConfirmOutlet(o)}
                  >
                    <Trash2 size={14}/> Hapus
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <Empty>Belum ada outlet.</Empty>
        )}
      </Panel>
      {confirmOutlet && <div className="ws-modal-backdrop" onClick={() => setConfirmOutlet(null)}><section role="dialog" aria-modal="true" aria-label="Konfirmasi outlet" className="ws-modal-card" onClick={(event) => event.stopPropagation()}><span className="ws-eyebrow">KELOLA OUTLET</span><h3>Hapus outlet?</h3><p>{confirmOutlet.name} · {confirmOutlet.address}</p><p>Cabang dihapus dari pilihan booking baru. Data booking lama tetap tersimpan.</p><ErrorNotice message={error}/><div className="ws-modal-actions"><button type="button" onClick={() => setConfirmOutlet(null)}>Batal</button><button type="button" disabled={busy} onClick={async () => { if (await action(`/admin/outlets/${confirmOutlet.id}`, "delete")) setConfirmOutlet(null); }}>{busy ? "Menyimpan…" : "Hapus outlet"}</button></div></section></div>}
    </div>
  );
}
