"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth, homeForRole } from "@/components/AuthProvider";
import { postSession, errorMessage } from "@/lib/api";
import { AuthShell } from "@/components/public/AuthShell";
import { PasswordField } from "@/components/public/AuthFields";
import { ShieldCheck } from "lucide-react";
import type { Envelope, User } from "@/lib/types";

function LoginForm() {
  const [formData, setFormData] = useState({ email: "", password: "" });

  const router = useRouter();
  const searchParams = useSearchParams();
  const { acceptSession } = useAuth();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const response = await postSession<
        Envelope<{ accessToken: string; user: User }>
      >("/auth/login", formData);
      const session = response.data.data;
      acceptSession(session);
      const next = new URLSearchParams(window.location.search).get("next");
      const prefix =
        session.user.role === "ADMIN"
          ? "/admin/"
          : session.user.role === "MECHANIC"
            ? "/mechanic"
            : "/user/";
      router.replace(
        session.user.mustChangePassword
          ? "/change-password"
          : next?.startsWith(prefix)
            ? next
            : homeForRole(session.user.role),
      );
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell mode="login">
      <div className="t-auth-heading">
        <span className="t-eyebrow">
          <span />
          SELAMAT DATANG KEMBALI
        </span>
        <h1>Senang bertemu Anda.</h1>
        <p>
          Masuk untuk melanjutkan perawatan kendaraan
          <br className="hidden sm:block" /> dan melihat jadwal servis Anda.
        </p>
      </div>
      {error && (
        <div className="t-error" role="alert">
          {error}
        </div>
      )}
      {searchParams.has("registered") && <p role="status" className="t-auth-success">Akun berhasil dibuat. Silakan masuk dengan email dan password Anda.</p>}
      <form
        className="t-auth-form"
        onSubmit={handleSubmit}
        aria-label="Masuk ke Tallero"
      >
        <div className="t-field">
          <label htmlFor="email">Alamat email</label>
          <input
            className="t-input"
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="nama@email.com"
            required
            maxLength={255}
            value={formData.email}
            onChange={(e) =>
              setFormData({ ...formData, email: e.target.value })
            }
          />
        </div>
        <PasswordField
          id="password"
          value={formData.password}
          onChange={(password) => setFormData({ ...formData, password })}
        />
        <div className="t-forgot-row">
          <span>
            <ShieldCheck size={13} /> Sesi Anda terlindungi
          </span>
          <Link href="/forgot-password">Lupa password?</Link>
        </div>
        <button
          disabled={busy}
          className="t-button t-auth-submit"
          type="submit"
        >
          {busy ? "Sedang masuk…" : "Masuk"}
        </button>
      </form>
      <div className="t-auth-divider">BARU DI TALLERO?</div>
      <Link
        href="/register"
        className="t-button t-button-outline t-auth-secondary"
      >
        Buat akun pelanggan
      </Link>
      <p className="t-auth-note">
        <ShieldCheck size={15} /> Gunakan akun Anda untuk mengakses layanan
        sesuai peran. Admin dan mekanik masuk melalui halaman yang sama.
      </p>
    </AuthShell>
  );
}
export default function LoginPage() {
  return <Suspense fallback={<p>Menyiapkan halaman masuk…</p>}><LoginForm /></Suspense>;
}
