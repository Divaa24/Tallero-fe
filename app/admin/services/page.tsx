"use client";
import { useState } from "react";
import { Pencil, Power, Trash2 } from "lucide-react";
import { api, errorMessage } from "@/lib/api";
import { useApi } from "@/hooks/use-api";
import { Category, Service, rupiah } from "@/lib/types";
import {
  Panel,
  Field,
  Empty,
  ErrorNotice,
  inputClass,
  buttonClass,
} from "@/components/workshop/ui";
export default function ServicesPage() {
  const [page, setPage] = useState(1);
  const services = useApi<Service[]>(`/admin/services?page=${page}&limit=20`);
  const categories = useApi<Category[]>("/admin/categories?limit=100");
  const [newCategory, setNewCategory] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState<number | null>(null);
  const [confirmService, setConfirmService] = useState<{ service: Service; action: "status" | "delete" } | null>(null);
  const blank = {
    name: "",
    categoryId: "",
    price: 100000,
    estimatedMinutes: 60,
    description: "",
    badge: "",
    imageUrl: "",
    checklist: "",
    vehicleType: "",
    reminderIntervalDays: "",
    reminderIntervalKm: "",
    isActive: true,
  };
  const [form, setForm] = useState(blank);
  const action = async (path: string, method: string, data?: unknown) => {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await api.request({ url: path, method, data });
      services.reload();
      categories.reload();
      return true;
    } catch (e) {
      setError(errorMessage(e));
      return false;
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-tallero-navy">Layanan servis</h1>
      <ErrorNotice message={error || services.error || categories.error} />
      <Panel title="Kategori layanan">
        <div className="flex flex-wrap gap-2">
          {categories.data?.map((c) => (
            <span
              className="rounded-lg bg-slate-100 px-3 py-1 text-sm"
              key={c.id}
            >
              {c.name}
            </span>
          ))}
        </div>
        <form
          className="flex gap-3"
          onSubmit={async (e) => {
            e.preventDefault();
            if (
              await action("/admin/categories", "post", { name: newCategory })
            )
              setNewCategory("");
          }}
        >
          <input
            aria-label="Kategori baru"
            className={inputClass}
            required
            minLength={2}
            maxLength={100}
            placeholder="Nama kategori baru"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
          />
          <button disabled={busy} className={buttonClass}>
            Tambah kategori
          </button>
        </form>
      </Panel>
      <Panel collapsible title={editing ? "Edit layanan" : "Tambah layanan"}>
        <form
          className="grid gap-3 md:grid-cols-3"
          onSubmit={async (e) => {
            e.preventDefault();
            const data = {
              name: form.name,
              categoryId: Number(form.categoryId),
              price: form.price,
              estimatedMinutes: form.estimatedMinutes,
              description: form.description || null,
              badge: form.badge || null,
              imageUrl: form.imageUrl || null,
              checklist: form.checklist
                .split("\n")
                .map((v) => v.trim())
                .filter(Boolean),
              vehicleType: form.vehicleType || null,
              reminderIntervalDays: form.reminderIntervalDays
                ? Number(form.reminderIntervalDays)
                : null,
              reminderIntervalKm: form.reminderIntervalKm
                ? Number(form.reminderIntervalKm)
                : null,
              isActive: form.isActive,
            };
            if (
              await action(
                editing ? `/admin/services/${editing}` : "/admin/services",
                editing ? "patch" : "post",
                data,
              )
            ) {
              setEditing(null);
              setForm(blank);
            }
          }}
        >
          <Field label="Nama layanan">
            <input
              className={inputClass}
              required
              minLength={2}
              maxLength={100}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </Field>
          <Field label="Kategori">
            <select
              className={inputClass}
              required
              value={form.categoryId}
              onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
            >
              <option value="">Pilih kategori</option>
              {categories.data?.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Harga (Rupiah)">
            <input
              className={inputClass}
              type="number"
              required
              min={1}
              max={2147483647}
              value={form.price}
              onChange={(e) =>
                setForm({ ...form, price: Number(e.target.value) })
              }
            />
          </Field>
          <Field label="Estimasi pengerjaan (menit)">
            <input
              className={inputClass}
              type="number"
              required
              min={1}
              max={1440}
              value={form.estimatedMinutes}
              onChange={(e) =>
                setForm({ ...form, estimatedMinutes: Number(e.target.value) })
              }
            />
          </Field>
          <Field label="Jenis kendaraan">
            <select
              className={inputClass}
              value={form.vehicleType}
              onChange={(e) =>
                setForm({ ...form, vehicleType: e.target.value })
              }
            >
              <option value="">Semua jenis</option>
              <option value="CAR">Mobil</option>
              <option value="MOTORCYCLE">Motor</option>
            </select>
          </Field>
          <Field label="Badge (opsional)">
            <input
              className={inputClass}
              maxLength={50}
              value={form.badge}
              onChange={(e) => setForm({ ...form, badge: e.target.value })}
            />
          </Field>
          <Field label="Deskripsi">
            <textarea
              className={inputClass}
              maxLength={1000}
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
            />
          </Field>
          <Field label="Checklist (satu per baris)">
            <textarea
              className={inputClass}
              value={form.checklist}
              onChange={(e) => setForm({ ...form, checklist: e.target.value })}
            />
          </Field>
          <Field label="URL gambar (opsional)">
            <input
              className={inputClass}
              type="url"
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
            />
          </Field>
          <Field label="Pengingat setelah (hari, opsional)">
            <input
              className={inputClass}
              type="number"
              min={1}
              max={3650}
              value={form.reminderIntervalDays}
              onChange={(e) =>
                setForm({ ...form, reminderIntervalDays: e.target.value })
              }
            />
          </Field>
          <Field label="Pengingat setelah (km, opsional)">
            <input
              className={inputClass}
              type="number"
              min={1}
              max={500000}
              value={form.reminderIntervalKm}
              onChange={(e) =>
                setForm({ ...form, reminderIntervalKm: e.target.value })
              }
            />
          </Field>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
            />
            Layanan aktif
          </label>
          <div className="flex gap-3">
            <button disabled={busy} className={buttonClass}>
              Simpan layanan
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
      <Panel title="Daftar layanan">
        {services.loading ? (
          <p>Memuat…</p>
        ) : services.data?.length ? (
          services.data.map((s) => (
            <div
              className="ws-user-row"
              key={s.id}
            >
              <div>
                <strong>{s.name}</strong>
                <p className="mt-1 text-slate-500">
                  {s.category.name} · {rupiah(s.price)} · {s.estimatedMinutes}{" "}
                  menit · {s.isActive ? "Aktif" : "Nonaktif"}
                </p>
              </div>
              <div className="ws-user-actions">
                <button
                  onClick={() => {
                    setEditing(s.id);
                    setForm({
                      name: s.name,
                      categoryId: String(s.categoryId),
                      price: s.price,
                      estimatedMinutes: s.estimatedMinutes,
                      description: s.description || "",
                      badge: s.badge || "",
                      imageUrl: s.imageUrl || "",
                      checklist: s.checklist?.join("\n") || "",
                      vehicleType: s.vehicleType || "",
                      reminderIntervalDays: String(
                        (s as Service & { reminderIntervalDays?: number })
                          .reminderIntervalDays || "",
                      ),
                      reminderIntervalKm: String(
                        (s as Service & { reminderIntervalKm?: number })
                          .reminderIntervalKm || "",
                      ),
                      isActive: s.isActive,
                    });
                  }}
                >
                  <Pencil size={14}/> Edit
                </button>
                <button
                  disabled={busy}
                  onClick={() => setConfirmService({ service: s, action: "status" })}
                >
                  <Power size={14}/> {s.isActive ? "Nonaktifkan" : "Aktifkan"}
                </button>
                <button
                  disabled={busy}
                  className="is-danger"
                  onClick={() => setConfirmService({ service: s, action: "delete" })}
                >
                  <Trash2 size={14}/> Hapus
                </button>
              </div>
            </div>
          ))
        ) : (
          <Empty>Belum ada layanan.</Empty>
        )}
        <div className="flex gap-4 text-sm">
          <button disabled={page === 1} onClick={() => setPage(page - 1)}>
            Sebelumnya
          </button>
          <span>Halaman {page}</span>
          <button
            disabled={!services.meta || page >= services.meta.totalPages}
            onClick={() => setPage(page + 1)}
          >
            Berikutnya
          </button>
        </div>
      </Panel>
      {confirmService && <div className="ws-modal-backdrop" onClick={() => setConfirmService(null)}><section role="dialog" aria-modal="true" aria-label="Konfirmasi layanan" className="ws-modal-card" onClick={(event) => event.stopPropagation()}><span className="ws-eyebrow">KELOLA LAYANAN</span><h3>{confirmService.action === "delete" ? "Hapus layanan?" : confirmService.service.isActive ? "Nonaktifkan layanan?" : "Aktifkan layanan?"}</h3><p>{confirmService.service.name}</p><p>{confirmService.action === "delete" ? "Layanan dihapus dari katalog. Riwayat booking tetap tersimpan." : "Perubahan langsung terlihat di katalog pelanggan."}</p><ErrorNotice message={error}/><div className="ws-modal-actions"><button type="button" onClick={() => setConfirmService(null)}>Batal</button><button type="button" disabled={busy} onClick={async () => { const { service, action: kind } = confirmService; if (await action(`/admin/services/${service.id}`, kind === "delete" ? "delete" : "patch", kind === "status" ? { isActive: !service.isActive } : undefined)) setConfirmService(null); }}>{busy ? "Menyimpan…" : "Ya, lanjutkan"}</button></div></section></div>}
    </div>
  );
}
