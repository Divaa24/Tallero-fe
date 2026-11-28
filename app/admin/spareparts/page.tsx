"use client";
import { useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Package, Pencil, Power, Trash2 } from "lucide-react";
import { api, errorMessage } from "@/lib/api";
import { useApi } from "@/hooks/use-api";
import { rupiah } from "@/lib/types";
import { partImage } from "@/lib/part-images";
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
  const [confirmPart, setConfirmPart] = useState<{ part: Part; action: "status" | "delete" } | null>(null);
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
      <div className="ws-page-heading"><div><p className="ws-eyebrow">KATALOG & PERSEDIAAN</p><h1>Sparepart & stok</h1><p>Kelola barang yang dilihat pelanggan dan catat perubahan stok bengkel.</p></div><Package size={30} className="text-tallero-teal" /></div>
      <ErrorNotice message={error || parts.error} />
      <Panel
        collapsible
        title="Tambah sparepart"
      >
        <form
          className="grid gap-3 md:grid-cols-3"
          onSubmit={async (e) => {
            e.preventDefault();
            if (await action("/admin/spareparts", "post", form)) setForm(blank);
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
          <button disabled={busy} className={`${buttonClass} self-end`}>
            Simpan sparepart
          </button>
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
        {!parts.loading && !parts.data?.length && <p className="ws-muted">Belum ada sparepart. Tambahkan barang pertama dari formulir di atas.</p>}
        <div className="ws-parts-grid">{parts.data?.map((p, index) => (
          <article className="ws-part-card" key={p.id}>
            <div className="ws-part-art">{partImage(p.sku, p.name) ? <Image src={partImage(p.sku, p.name)!} alt={`Ilustrasi ${p.name}`} fill sizes="(max-width: 640px) 100vw, 280px" priority={index < 4} /> : <Package size={35} strokeWidth={1.3}/>}</div>
            <div className="ws-part-body"><small>{p.sku} · {p.unit}</small><h2>{p.name}</h2><strong>{rupiah(p.price)}</strong><p>Stok {p.stock} {p.unit} · {p.isActive ? "Tampil di katalog" : "Disembunyikan"}</p>
              <div className="ws-user-actions"><button type="button" onClick={() => { setEditing(p.id); setForm({ name:p.name, sku:p.sku, price:p.price, stock:p.stock, unit:p.unit }); setError(""); }}><Pencil size={14}/> Edit</button><button type="button" onClick={() => setConfirmPart({ part:p, action:"status" })}><Power size={14}/> {p.isActive ? "Nonaktifkan" : "Aktifkan"}</button><button type="button" className="is-danger" onClick={() => setConfirmPart({ part:p, action:"delete" })}><Trash2 size={14}/> Hapus</button></div>
            </div>
          </article>
        ))}</div>
        <div className="ws-pagination" aria-label="Navigasi halaman sparepart">
          <button type="button" disabled={page === 1 || parts.loading} onClick={() => setPage(page - 1)} aria-label="Halaman sebelumnya"><ChevronLeft size={17}/> Sebelumnya</button>
          <span>Halaman <strong>{page}</strong> dari <strong>{parts.meta?.totalPages || 1}</strong></span>
          <button type="button" disabled={!parts.meta || page >= parts.meta.totalPages || parts.loading} onClick={() => setPage(page + 1)} aria-label="Halaman berikutnya">Berikutnya <ChevronRight size={17}/></button>
        </div>
      </Panel>
      {editing && <div className="ws-modal-backdrop" onClick={() => setEditing(null)}><form role="dialog" aria-modal="true" aria-label="Edit sparepart" className="ws-staff-dialog grid gap-3 md:grid-cols-2" onClick={(event) => event.stopPropagation()} onSubmit={async (event) => { event.preventDefault(); const data = { name: form.name, sku: form.sku, price: form.price, unit: form.unit }; if (await action(`/admin/spareparts/${editing}`, "patch", data)) { setEditing(null); setForm(blank); } }}><div className="md:col-span-2"><span className="ws-eyebrow">KATALOG BENGKEL</span><h2 className="text-xl font-bold text-tallero-navy">Edit sparepart</h2></div><div className="md:col-span-2"><ErrorNotice message={error}/></div><Field label="Nama sparepart"><input className={inputClass} required minLength={2} value={form.name} onChange={(event) => setForm({ ...form, name:event.target.value })}/></Field><Field label="SKU"><input className={inputClass} required value={form.sku} onChange={(event) => setForm({ ...form, sku:event.target.value })}/></Field><Field label="Harga (Rupiah)"><input className={inputClass} type="number" min={1} required value={form.price} onChange={(event) => setForm({ ...form, price:Number(event.target.value) })}/></Field><Field label="Satuan"><input className={inputClass} required value={form.unit} onChange={(event) => setForm({ ...form, unit:event.target.value })}/></Field><div className="flex gap-3 md:col-span-2"><button className={buttonClass} disabled={busy}>Simpan perubahan</button><button type="button" onClick={() => setEditing(null)}>Batal</button></div></form></div>}
      {confirmPart && <div className="ws-modal-backdrop" onClick={() => setConfirmPart(null)}><section className="ws-modal-card" role="dialog" aria-modal="true" aria-label="Konfirmasi sparepart" onClick={(event) => event.stopPropagation()}><span className="ws-eyebrow">KELOLA SPAREPART</span><h3>{confirmPart.action === "delete" ? "Hapus sparepart?" : confirmPart.part.isActive ? "Nonaktifkan sparepart?" : "Aktifkan sparepart?"}</h3><p>{confirmPart.part.name} · {confirmPart.part.sku}</p><p>{confirmPart.action === "delete" ? "Barang akan dihapus dari katalog dan riwayat transaksi tetap tersimpan." : "Perubahan akan langsung terlihat di katalog pelanggan."}</p><ErrorNotice message={error}/><div className="ws-modal-actions"><button type="button" onClick={() => setConfirmPart(null)}>Batal</button><button type="button" disabled={busy} onClick={async () => { const { part, action: kind } = confirmPart; if (await action(`/admin/spareparts/${part.id}`, kind === "delete" ? "delete" : "patch", kind === "status" ? { isActive: !part.isActive } : undefined)) setConfirmPart(null); }}>{busy ? "Menyimpan…" : "Ya, lanjutkan"}</button></div></section></div>}
    </div>
  );
}
