"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Bell, Check, Upload, ShieldCheck } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { useApi } from "@/hooks/use-api";
import { useWorkshopEvents } from "@/hooks/use-workshop-events";
import { api, errorMessage, API_BASE_URL } from "@/lib/api";
import { Notification, User, dateTime } from "@/lib/types";
import { Field, ErrorNotice, inputClass } from "@/components/workshop/ui";
function ProfileForm({ user }: { user: User & { address?: string | null } }) {
  const { reloadUser } = useAuth();
  const [form, setForm] = useState({
    name: user.name,
    phone: user.phone,
    address: user.address || "",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  return (
    <>
      <div className="ws-page-heading">
        <div>
          <p className="ws-eyebrow">AKUN ANDA</p>
          <h1>Profil saya</h1>
          <p>
            Jaga informasi kontak tetap terbaru agar bengkel mudah menghubungi
            Anda.
          </p>
        </div>
      </div>
      <div className="ws-account-grid">
        <section className="ws-panel ws-profile-card">
          {user.avatarUrl ? (
            <Image
              unoptimized
              src={
                user.avatarUrl.startsWith("/")
                  ? `${API_BASE_URL.replace(/\/api\/v1$/, "")}${user.avatarUrl}`
                  : user.avatarUrl
              }
              alt="Foto profil"
              width={88}
              height={88}
              className="ws-profile-photo"
            />
          ) : (
            <span className="ws-avatar ws-avatar-large">
              {user.name.slice(0, 1).toUpperCase()}
            </span>
          )}
          <h2>{user.name}</h2>
          <p>{user.email}</p>
          <span className="ws-status">
            {user.role === "ADMIN"
              ? "Administrator"
              : user.role === "MECHANIC"
                ? "Mekanik / Staf"
                : "Pelanggan"}
          </span>
          <label className="ws-upload">
            <Upload size={15} /> Ubah foto
            <input
              disabled={busy}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                if (file.size > 5 * 1024 * 1024) {
                  setError("Foto maksimal 5 MB.");
                  return;
                }
                setBusy(true);
                setError("");
                try {
                  const data = new FormData();
                  data.append("avatar", file);
                  await api.post("/auth/me/avatar", data);
                  await reloadUser();
                  setSuccess("Foto profil diperbarui.");
                } catch (err) {
                  setError(errorMessage(err));
                } finally {
                  setBusy(false);
                  e.target.value = "";
                }
              }}
            />
          </label>
          <small>JPG, PNG, atau WebP · maksimal 5 MB</small>
          <Link className="ws-back-link" href="/change-password">
            <ShieldCheck size={15} /> Ganti password
          </Link>
        </section>
        <section className="ws-panel">
          <h2>Informasi pribadi</h2>
          <p className="ws-muted">
            Email terhubung dengan identitas akun dan tidak dapat diubah di
            sini.
          </p>
          <ErrorNotice message={error} />
          {success && (
            <p className="ws-success" role="status">
              {success}
            </p>
          )}
          <form
            className="ws-profile-form"
            onSubmit={async (e) => {
              e.preventDefault();
              if (busy) return;
              setBusy(true);
              setError("");
              setSuccess("");
              try {
                await api.patch("/auth/me", form);
                await reloadUser();
                setSuccess("Profil berhasil disimpan.");
              } catch (err) {
                setError(errorMessage(err));
              } finally {
                setBusy(false);
              }
            }}
          >
            <Field label="Nama lengkap">
              <input
                className={inputClass}
                autoComplete="name"
                required
                minLength={2}
                maxLength={100}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </Field>
            <Field label="Nomor telepon">
              <input
                type="tel"
                className={inputClass}
                autoComplete="tel"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </Field>
            <Field label="Alamat email">
              <input className={inputClass} value={user.email} readOnly />
            </Field>
            <Field label="Alamat (opsional)">
              <textarea
                className={inputClass}
                maxLength={500}
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
            </Field>
            <button disabled={busy} className="ws-button">
              {busy ? "Menyimpan…" : "Simpan perubahan"}
            </button>
          </form>
        </section>
      </div>
    </>
  );
}
export function ProfilePage() {
  const { user } = useAuth();
  return user ? (
    <ProfileForm key={user.id} user={user} />
  ) : (
    <p className="ws-loading">Memuat profil…</p>
  );
}
export function NotificationPage() {
  const [page, setPage] = useState(1);
  const resource = useApi<
    (Notification & { createdAt: string; data?: { bookingId?: number } })[]
  >(`/notifications?page=${page}&limit=15`);
  const { user } = useAuth();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [unreadOnly, setUnreadOnly] = useState(false);
  useWorkshopEvents(resource.reload);
  async function mark(id?: number) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      if (id) await api.patch(`/notifications/${id}/read`, {});
      else await api.post("/notifications/read-all", {});
      resource.reload();
      window.dispatchEvent(new Event("tallero-notifications-read"));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }
  const items = resource.data?.filter((n) => !unreadOnly || !n.readAt) || [];
  return (
    <>
      <div className="ws-page-heading">
        <div>
          <p className="ws-eyebrow">KABAR DARI TALLERO</p>
          <h1>Notifikasi</h1>
          <p>Informasi booking, persetujuan pekerjaan, dan pembayaran Anda.</p>
        </div>
        <button
          className="ws-button-secondary"
          disabled={busy}
          onClick={() => mark()}
        >
          <Check size={16} /> Tandai semua dibaca
        </button>
      </div>
      <ErrorNotice message={error || resource.error} />
      <section className="ws-panel">
        <div className="ws-tabs">
          <button
            aria-pressed={!unreadOnly}
            onClick={() => setUnreadOnly(false)}
          >
            Semua
          </button>
          <button aria-pressed={unreadOnly} onClick={() => setUnreadOnly(true)}>
            Belum dibaca di halaman ini
          </button>
        </div>
        {resource.loading ? (
          <p className="ws-loading">Memuat notifikasi…</p>
        ) : items.length ? (
          items.map((n) => (
            <article
              className={`ws-notice ${!n.readAt ? "is-unread" : ""}`}
              key={n.id}
            >
              <span className="ws-notice-icon">
                <Bell size={18} />
              </span>
              <div>
                <h2>{n.title}</h2>
                <p>{n.body}</p>
                <small>{dateTime(n.createdAt)}</small>
                <div className="ws-notice-actions">
                  {n.data?.bookingId && (
                    <Link
                      href={`/${user?.role === "ADMIN" ? "admin" : "user"}/bookings/${n.data.bookingId}`}
                    >
                      Lihat booking
                    </Link>
                  )}
                  {!n.readAt && (
                    <button disabled={busy} onClick={() => mark(n.id)}>
                      Tandai dibaca
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))
        ) : (
          <div className="ws-empty">
            <Bell size={30} />
            <h2>Tidak ada notifikasi</h2>
            <p>Kabar terbaru akan muncul di sini saat ada pembaruan.</p>
          </div>
        )}
        <div className="ws-pagination">
          <span>{resource.meta?.total ?? 0} notifikasi</span>
          <button disabled={page === 1} onClick={() => setPage(page - 1)}>
            Sebelumnya
          </button>
          <span>{page}</span>
          <button
            disabled={!resource.meta || page >= resource.meta.totalPages}
            onClick={() => setPage(page + 1)}
          >
            Berikutnya
          </button>
        </div>
      </section>
    </>
  );
}
