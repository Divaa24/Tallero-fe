"use client";
import { useState } from "react";
import { api, errorMessage } from "@/lib/api";
import { useApi } from "@/hooks/use-api";
import type { Vehicle, Booking } from "@/lib/types";
import { dateTime } from "@/lib/types";
import {
  Panel,
  Field,
  inputClass,
  buttonClass,
  ErrorNotice,
  Empty,
} from "./ui";
export default function VehicleManager({
  onChanged,
}: {
  onChanged: () => void;
}) {
  const resource = useApi<Vehicle[]>("/vehicles?limit=100");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState<number | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const empty = {
    plateNumber: "",
    brand: "",
    model: "",
    type: "CAR" as Vehicle["type"],
    year: new Date().getFullYear(),
    lastOdometerKm: "" as string | number,
  };
  const [form, setForm] = useState(empty);
  const history = useApi<{ items: Booking[] }>(
    selected ? `/vehicles/${selected}/history` : null,
  );
  const reminders = useApi<{
    items: {
      id: number;
      dueDate: string;
      status: string;
      service: { name: string };
    }[];
  }>(selected ? `/vehicles/${selected}/reminders` : null);
  const reload = () => {
    resource.reload();
    onChanged();
  };
  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await api.request({
        url: editing ? `/vehicles/${editing}` : "/vehicles",
        method: editing ? "patch" : "post",
        data: { ...form, lastOdometerKm: form.lastOdometerKm === "" ? 0 : Number(form.lastOdometerKm) },
      });
      setForm(empty);
      setEditing(null);
      reload();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <Panel title="Kendaraan saya">
      <ErrorNotice message={error || resource.error} />
      <div className="space-y-2">
        {resource.data?.map((v) => (
          <div
            key={v.id}
            className="flex flex-wrap items-center gap-3 rounded-xl bg-slate-50 p-3 text-sm"
          >
            <strong>{v.plateNumber}</strong>
            <span>
              {v.brand} {v.model} · {v.year}
            </span>
            <button
              onClick={() => {
                setEditing(v.id);
                setForm({
                  plateNumber: v.plateNumber,
                  brand: v.brand,
                  model: v.model,
                  type: v.type,
                  year: v.year,
                  lastOdometerKm: v.lastOdometerKm ? String(v.lastOdometerKm) : "",
                });
              }}
            >
              Edit
            </button>
            <button onClick={() => setSelected(v.id)}>
              Riwayat & reminder
            </button>
            <button
              disabled={busy}
              className="text-red-700"
              onClick={async () => {
                if (!window.confirm(`Hapus kendaraan ${v.plateNumber}?`))
                  return;
                setBusy(true);
                try {
                  await api.delete(`/vehicles/${v.id}`);
                  reload();
                } catch (e) {
                  setError(errorMessage(e));
                } finally {
                  setBusy(false);
                }
              }}
            >
              Hapus
            </button>
          </div>
        ))}
      </div>
      {!resource.loading && !resource.data?.length && (
        <Empty>Tambahkan kendaraan sebelum membuat booking.</Empty>
      )}
      <form onSubmit={save} className="grid gap-3 md:grid-cols-3">
        <Field label="Plat nomor">
          <input
            className={inputClass}
            required
            maxLength={20}
            value={form.plateNumber}
            onChange={(e) => setForm({ ...form, plateNumber: e.target.value })}
          />
        </Field>
        <Field label="Merek">
          <input
            className={inputClass}
            required
            maxLength={50}
            value={form.brand}
            onChange={(e) => setForm({ ...form, brand: e.target.value })}
          />
        </Field>
        <Field label="Model">
          <input
            className={inputClass}
            required
            maxLength={50}
            value={form.model}
            onChange={(e) => setForm({ ...form, model: e.target.value })}
          />
        </Field>
        <Field label="Jenis kendaraan">
          <select
            className={inputClass}
            value={form.type}
            onChange={(e) =>
              setForm({ ...form, type: e.target.value as Vehicle["type"] })
            }
          >
            <option value="CAR">Mobil</option>
            <option value="MOTORCYCLE">Motor</option>
          </select>
        </Field>
        <Field label="Tahun kendaraan">
          <select
            className={inputClass}
            required
            value={form.year}
            onChange={(e) => setForm({ ...form, year: Number(e.target.value) })}
          >{Array.from({ length: new Date().getFullYear() - 1948 }, (_, index) => new Date().getFullYear() + 1 - index).map((year) => <option value={year} key={year}>{year}</option>)}</select>
        </Field>
        <Field label="Odometer terakhir (km)">
          <input
            className={inputClass}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            placeholder="Contoh: 25000"
            value={form.lastOdometerKm}
            onChange={(e) =>
              setForm({ ...form, lastOdometerKm: e.target.value.replace(/\D/g, "").replace(/^0+(?=\d)/, "") })
            }
          />
        </Field>
        <button className={buttonClass} disabled={busy}>
          {busy
            ? "Menyimpan…"
            : editing
              ? "Simpan kendaraan"
              : "Tambah kendaraan"}
        </button>
        {editing && (
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setForm(empty);
            }}
          >
            Batal edit
          </button>
        )}
      </form>
      {selected && (
        <div className="space-y-2 border-t pt-3">
          <h3 className="font-semibold">Riwayat servis</h3>
          <ErrorNotice message={history.error || reminders.error} />
          {history.data?.items.map((b) => (
            <p className="text-sm" key={b.id}>
              {b.code} · {dateTime(b.scheduledAt)}
            </p>
          ))}
          <h3 className="font-semibold">Pengingat servis</h3>
          {reminders.data?.items.map((r) => (
            <p className="text-sm" key={r.id}>
              {r.service.name} · {dateTime(r.dueDate)} · {r.status}
            </p>
          ))}
        </div>
      )}
    </Panel>
  );
}
