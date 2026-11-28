"use client";
import { useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { api, errorMessage } from "@/lib/api";
import { useApi } from "@/hooks/use-api";
import type { User, Outlet } from "@/lib/types";
import { Pencil, Power, RotateCcw, Trash2, UsersRound } from "lucide-react";
import {
  Panel,
  Field,
  ErrorNotice,
  inputClass,
  buttonClass,
} from "@/components/workshop/ui";
export default function StaffPage() {
  const { user: actor } = useAuth();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<(User & { outletId?: number | null }) | null>(null);
  const [actionTarget, setActionTarget] = useState<{ user: User & { isActive: boolean; deletedAt?: string | null }; action: "status" | "delete" | "restore" } | null>(null);
  const [editForm, setEditForm] = useState({ name: "", phone: "", address: "", role: "CUSTOMER", outletId: "" });
  const users = useApi<(User & { isActive: boolean; outlet?: Outlet; deletedAt?: string | null })[]>(
    `/admin/users?limit=20&page=${page}&includeDeleted=true${search ? `&search=${encodeURIComponent(search)}` : ""}`,
  );
  const outlets = useApi<Outlet[]>("/outlets?limit=100");
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    role: "MECHANIC",
    outletId: "",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [temporary, setTemporary] = useState("");
  async function confirmUserAction() {
    if (!actionTarget || busy) return;
    setBusy(true);
    setError("");
    try {
      const { user, action } = actionTarget;
      if (action === "status") await api.patch(`/admin/users/${user.id}/status`, { isActive: !user.isActive });
      else if (action === "restore") await api.post(`/admin/users/${user.id}/restore`);
      else await api.delete(`/admin/users/${user.id}`);
      setActionTarget(null);
      users.reload();
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="space-y-6">
      <div className="ws-page-heading"><div><p className="ws-eyebrow">AKUN & AKSES</p><h1>Staf & pengguna</h1><p>Kelola data pelanggan dan staf dari satu tempat. Perubahan status akun langsung berlaku.</p></div><UsersRound size={30} className="text-tallero-teal" /></div>
      <ErrorNotice message={error || users.error || outlets.error} />
      <Panel collapsible title="Buat akun staf">
        <form
          className="grid gap-3 md:grid-cols-3"
          onSubmit={async (e) => {
            e.preventDefault();
            if (busy) return;
            setBusy(true);
            setError("");
            setTemporary("");
            try {
              const response = await api.post("/admin/users", {
                name: form.name,
                email: form.email,
                phone: form.phone,
                role: form.role,
                ...(form.role === "MECHANIC"
                  ? { outletId: Number(form.outletId) }
                  : {}),
              });
              setTemporary(response.data.data.temporaryPassword);
              users.reload();
            } catch (e) {
              setError(errorMessage(e));
            } finally {
              setBusy(false);
            }
          }}
        >
          <Field label="Nama staf">
            <input
              className={inputClass}
              required
              minLength={2}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </Field>
          <Field label="Email staf">
            <input
              className={inputClass}
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </Field>
          <Field label="Nomor telepon">
            <input
              className={inputClass}
              type="tel"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </Field>
          <Field label="Role">
            <select
              className={inputClass}
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            >
              <option value="MECHANIC">Mekanik</option>
              <option value="ADMIN">Admin</option>
            </select>
          </Field>
          {form.role === "MECHANIC" && (
            <Field label="Outlet staf">
              <select
                className={inputClass}
                required
                value={form.outletId}
                onChange={(e) => setForm({ ...form, outletId: e.target.value })}
              >
                <option value="">Pilih outlet</option>
                {outlets.data?.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name}
                  </option>
                ))}
              </select>
            </Field>
          )}
          <button disabled={busy} className={`${buttonClass} self-end`}>
            Buat akun staf
          </button>
        </form>
        {temporary && (
          <p role="status" className="rounded-xl bg-amber-50 p-3 text-sm">
            Akun dibuat. Password sementara:{" "}
            <strong className="font-mono">{temporary}</strong>. Staf wajib
            menggantinya saat login pertama.
          </p>
        )}
      </Panel>
      <Panel title="Pengguna terdaftar">
        <div className="mb-4 flex flex-wrap gap-3"><input className={inputClass} style={{ maxWidth: 350 }} placeholder="Cari nama, email, atau telepon" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} aria-label="Cari pengguna" /><span className="self-center text-sm text-slate-500">{users.meta?.total ?? 0} pengguna</span></div>
        {editing && <div className="ws-modal-backdrop" onClick={() => setEditing(null)}><form role="dialog" aria-modal="true" aria-label={`Edit pengguna ${editing.name}`} className="ws-staff-dialog grid gap-3 md:grid-cols-2" onClick={(event) => event.stopPropagation()} onSubmit={async (event) => { event.preventDefault(); setBusy(true); setError(""); try { await api.patch(`/admin/users/${editing.id}`, { name: editForm.name, phone: editForm.phone, address: editForm.address || null, ...(editing.role !== "CUSTOMER" ? { role: editForm.role, outletId: editForm.role === "MECHANIC" ? Number(editForm.outletId) : null } : {}) }); setEditing(null); users.reload(); } catch (error) { setError(errorMessage(error)); } finally { setBusy(false); } }}>
          <div className="md:col-span-2"><span className="ws-eyebrow">DATA PENGGUNA</span><h2 className="text-xl font-bold text-tallero-navy">Edit {editing.name}</h2><p className="text-sm text-slate-500">Perbarui data lalu simpan perubahan.</p></div>
          <div className="md:col-span-2"><ErrorNotice message={error} /></div>
          <Field label="Nama"><input className={inputClass} required minLength={2} value={editForm.name} onChange={(event) => setEditForm({ ...editForm, name: event.target.value })}/></Field>
          <Field label="Telepon"><input className={inputClass} required value={editForm.phone} onChange={(event) => setEditForm({ ...editForm, phone: event.target.value })}/></Field>
          <Field label="Alamat"><input className={inputClass} value={editForm.address} onChange={(event) => setEditForm({ ...editForm, address: event.target.value })}/></Field>
          {editing.role !== "CUSTOMER" && <><Field label="Role"><select className={inputClass} value={editForm.role} onChange={(event) => setEditForm({ ...editForm, role: event.target.value })}><option value="MECHANIC">Mekanik</option><option value="ADMIN">Admin</option></select></Field>{editForm.role === "MECHANIC" && <Field label="Outlet"><select className={inputClass} required value={editForm.outletId} onChange={(event) => setEditForm({ ...editForm, outletId: event.target.value })}><option value="">Pilih outlet</option>{outlets.data?.map((outlet) => <option key={outlet.id} value={outlet.id}>{outlet.name}</option>)}</select></Field>}</>}
          <div className="flex gap-3 md:col-span-2"><button className={buttonClass} disabled={busy}>Simpan perubahan</button><button type="button" onClick={() => setEditing(null)}>Batal</button></div>
        </form></div>}
        {actionTarget && <div className="ws-modal-backdrop" onClick={() => setActionTarget(null)}><section className="ws-modal-card" role="dialog" aria-modal="true" aria-label="Konfirmasi tindakan pengguna" onClick={(event) => event.stopPropagation()}><span className="ws-eyebrow">KELOLA PENGGUNA</span><h3>{actionTarget.action === "status" ? actionTarget.user.isActive ? "Nonaktifkan akun?" : "Aktifkan akun?" : actionTarget.action === "restore" ? "Pulihkan akun?" : "Hapus akun?"}</h3><p>{actionTarget.user.name} · {actionTarget.user.email}</p><p>{actionTarget.action === "status" && actionTarget.user.isActive ? "Pengguna tidak dapat masuk hingga akun diaktifkan kembali." : actionTarget.action === "delete" ? "Akun akan disembunyikan dan dapat dipulihkan nanti." : "Perubahan ini langsung berlaku."}</p><ErrorNotice message={error} /><div className="ws-modal-actions"><button type="button" onClick={() => setActionTarget(null)}>Batal</button><button type="button" disabled={busy} onClick={confirmUserAction}>{busy ? "Menyimpan…" : actionTarget.action === "status" ? actionTarget.user.isActive ? "Nonaktifkan" : "Aktifkan" : actionTarget.action === "restore" ? "Pulihkan" : "Hapus akun"}</button></div></section></div>}
        {users.data?.map((u) => (
          <div
            className="ws-user-row"
            key={u.id}
          >
            <div className="ws-user-identity"><span className="ws-user-avatar">{u.name.slice(0, 1).toUpperCase()}</span><div>
              <strong>{u.name}</strong><span className="ws-user-state" data-state={u.deletedAt ? "deleted" : u.isActive ? "active" : "inactive"}>{u.deletedAt ? "Dihapus" : u.isActive ? "Aktif" : "Nonaktif"}</span>
              <p>{u.email}</p><small>{u.role === "CUSTOMER" ? "Pelanggan" : u.role === "MECHANIC" ? "Mekanik" : "Admin"} · {u.outlet?.name || "Semua outlet"}</small>
            </div></div>
            <div className="ws-user-actions">{!u.deletedAt && <button type="button" onClick={() => { setEditing(u); setEditForm({ name: u.name, phone: u.phone, address: u.address ?? "", role: u.role, outletId: String(u.outletId ?? "") }); }}><Pencil size={14} /> Edit</button>}
            <button
              disabled={busy || u.id === actor?.id || !!u.deletedAt}
              className=""
              onClick={() => { setError(""); setActionTarget({ user: u, action: "status" }); }}
            >
              <Power size={14} /> {u.id === actor?.id
                ? "Akun Anda"
                : u.isActive
                  ? "Nonaktifkan"
                  : "Aktifkan"}
            </button>
            <button type="button" disabled={busy || u.id === actor?.id} className="is-danger" onClick={() => { setError(""); setActionTarget({ user: u, action: u.deletedAt ? "restore" : "delete" }); }}>{u.deletedAt ? <RotateCcw size={14} /> : <Trash2 size={14} />}{u.deletedAt ? "Pulihkan" : "Hapus"}</button></div>
          </div>
        ))}
        <div className="mt-4 flex gap-4 text-sm">
          <button disabled={page === 1} onClick={() => setPage(page - 1)}>
            Sebelumnya
          </button>
          <span>Halaman {page}</span>
          <button
            disabled={!users.meta || page >= users.meta.totalPages}
            onClick={() => setPage(page + 1)}
          >
            Berikutnya
          </button>
        </div>
      </Panel>
    </div>
  );
}
