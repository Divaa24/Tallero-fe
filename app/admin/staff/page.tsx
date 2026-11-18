"use client";
import { useState } from "react";
import { api, errorMessage } from "@/lib/api";
import { useApi } from "@/hooks/use-api";
import type { User, Outlet } from "@/lib/types";
import {
  Panel,
  Field,
  ErrorNotice,
  inputClass,
  buttonClass,
} from "@/components/workshop/ui";
export default function StaffPage() {
  const [page, setPage] = useState(1);
  const users = useApi<(User & { isActive: boolean; outlet?: Outlet })[]>(
    `/admin/users?limit=20&page=${page}`,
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
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-tallero-navy">Staf & pengguna</h1>
      <ErrorNotice message={error || users.error || outlets.error} />
      <Panel title="Buat akun staf">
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
        {users.data?.map((u) => (
          <div
            className="flex flex-wrap items-center justify-between gap-3 border-b py-3 text-sm"
            key={u.id}
          >
            <div>
              <strong>{u.name}</strong>
              <p className="text-slate-500">
                {u.email} · {u.role} · {u.outlet?.name || "Global"}
              </p>
            </div>
            <button
              disabled={busy}
              className="text-tallero-teal"
              onClick={async () => {
                if (
                  !window.confirm(
                    `${u.isActive ? "Nonaktifkan" : "Aktifkan"} akun ${u.name}?`,
                  )
                )
                  return;
                setBusy(true);
                try {
                  await api.patch(`/admin/users/${u.id}/status`, {
                    isActive: !u.isActive,
                  });
                  users.reload();
                } catch (e) {
                  setError(errorMessage(e));
                } finally {
                  setBusy(false);
                }
              }}
            >
              {u.isActive ? "Nonaktifkan" : "Aktifkan"}
            </button>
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
