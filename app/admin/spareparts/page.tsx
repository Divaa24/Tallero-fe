"use client";
import { useState } from "react";
import { api, errorMessage } from "@/lib/api";
import { useApi } from "@/hooks/use-api";
import { rupiah } from "@/lib/types";
import {
  Panel,
  Field,
  ErrorNotice,
  inputClass,
  buttonClass,
} from "@/components/workshop/ui";
interface Part {
  id: number;
  name: string;
  sku: string;
  price: number;
  stock: number;
  unit: string;
  isActive: boolean;
}
export default function SparepartsPage() {
  const [page, setPage] = useState(1);
  const parts = useApi<Part[]>(`/admin/spareparts?page=${page}&limit=20`);
  const [editing, setEditing] = useState<number | null>(null);
  const blank = { name: "", sku: "", price: 10000, stock: 0, unit: "pcs" };
  const [form, setForm] = useState(blank);
  const [target, setTarget] = useState("");
  const [delta, setDelta] = useState(1);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function action(path: string, method: string, data?: unknown) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await api.request({ url: path, method, data });
      parts.reload();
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
      <h1 className="text-2xl font-bold text-tallero-navy">Sparepart & stok</h1>
      <ErrorNotice message={error || parts.error} />
      <Panel
        collapsible
        title={editing ? "Edit sparepart" : "Tambah sparepart"}
      >
        <form
          className="grid gap-3 md:grid-cols-3"
          onSubmit={async (e) => {
            e.preventDefault();
            const { stock, ...data } = form;
            if (
              await action(
                editing ? `/admin/spareparts/${editing}` : "/admin/spareparts",
                editing ? "patch" : "post",
                editing ? data : { ...data, stock },
              )
            ) {
              setEditing(null);
              setForm(blank);
            }
          }}
        >
          <Field label="Nama sparepart">
            <input
              className={inputClass}
              required
              minLength={2}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </Field>
          <Field label="SKU">
            <input
              className={inputClass}
              required
              value={form.sku}
              onChange={(e) => setForm({ ...form, sku: e.target.value })}
            />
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
          <Field label="Satuan">
            <input
              className={inputClass}
              required
              value={form.unit}
              onChange={(e) => setForm({ ...form, unit: e.target.value })}
            />
          </Field>
          {!editing && (
            <Field label="Stok awal">
              <input
                className={inputClass}
                type="number"
                required
                min={0}
                value={form.stock}
                onChange={(e) =>
                  setForm({ ...form, stock: Number(e.target.value) })
                }
              />
            </Field>
          )}
          <button disabled={busy} className={`${buttonClass} self-end`}>
            Simpan sparepart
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
        </form>
      </Panel>
      <Panel collapsible title="Penyesuaian stok">
        <form
          className="grid gap-3 md:grid-cols-4"
          onSubmit={async (e) => {
            e.preventDefault();
            await action(`/admin/spareparts/${target}/adjust-stock`, "post", {
              delta,
              reason,
            });
          }}
        >
          <Field label="Sparepart">
            <select
              className={inputClass}
              required
              value={target}
              onChange={(e) => setTarget(e.target.value)}
            >
              <option value="">Pilih sparepart</option>
              {parts.data?.map((p) => (
                <option value={p.id} key={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Perubahan (+ masuk, − keluar)">
            <input
              className={inputClass}
              type="number"
              required
              value={delta}
              onChange={(e) => setDelta(Number(e.target.value))}
            />
          </Field>
          <Field label="Alasan penyesuaian">
            <input
              className={inputClass}
              required
              minLength={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </Field>
          <button
            disabled={busy || delta === 0}
            className={`${buttonClass} self-end`}
          >
            Sesuaikan stok
          </button>
        </form>
      </Panel>
      <Panel title="Daftar sparepart">
        {parts.data?.map((p) => (
          <div
            className="flex flex-wrap justify-between gap-3 border-b py-3 text-sm"
            key={p.id}
          >
            <p>
              <strong>{p.name}</strong> · {p.sku} · {rupiah(p.price)} · Stok{" "}
              {p.stock} {p.unit}
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setEditing(p.id);
                  setForm({
                    name: p.name,
                    sku: p.sku,
                    price: p.price,
                    stock: p.stock,
                    unit: p.unit,
                  });
                }}
              >
                Edit
              </button>
              <button
                disabled={busy}
                onClick={() =>
                  action(`/admin/spareparts/${p.id}`, "patch", {
                    isActive: !p.isActive,
                  })
                }
              >
                {p.isActive ? "Nonaktifkan" : "Aktifkan"}
              </button>
              <button
                disabled={busy}
                className="text-red-700"
                onClick={() => {
                  if (window.confirm(`Hapus ${p.name}?`))
                    action(`/admin/spareparts/${p.id}`, "delete");
                }}
              >
                Hapus
              </button>
            </div>
          </div>
        ))}
        <div className="mt-4 flex gap-4 text-sm">
          <button disabled={page === 1} onClick={() => setPage(page - 1)}>
            Sebelumnya
          </button>
          <span>Halaman {page}</span>
          <button
            disabled={!parts.meta || page >= parts.meta.totalPages}
            onClick={() => setPage(page + 1)}
          >
            Berikutnya
          </button>
        </div>
      </Panel>
    </div>
  );
}
