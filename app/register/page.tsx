"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api, errorMessage } from "@/lib/api";
import { AuthShell } from "@/components/public/AuthShell";
import { PasswordField } from "@/components/public/AuthFields";
import { ArrowRight, ShieldCheck, Check } from "lucide-react";

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (formData.password !== formData.confirmPassword) {
      setError("Konfirmasi password tidak cocok");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const { confirmPassword, ...body } = formData;
      void confirmPassword;
      await api.post("/auth/register", body);
      router.push(`/verify-otp?email=${encodeURIComponent(formData.email)}`);
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell mode="register">
      <div className="t-auth-heading">
        <span className="t-eyebrow">
          <span />
          MULAI PERJALANAN ANDA
        </span>
        <h1>
          Kendaraan terawat.
          <br />
          Anda lebih tenang.
        </h1>
        <p>
          Buat akun pelanggan untuk memesan servis dan menyimpan riwayat
          perawatan kendaraan Anda.
        </p>
      </div>
      {error && (
        <div className="t-error" role="alert">
          {error}
        </div>
      )}
      <form
        className="t-auth-form"
        onSubmit={handleSubmit}
        aria-label="Daftar pelanggan Tallero"
      >
        <div className="t-form-row">
          <div className="t-field">
            <label htmlFor="name">Nama lengkap</label>
            <input
              className="t-input"
              id="name"
              name="name"
              autoComplete="name"
              placeholder="Nama Anda"
              required
              minLength={2}
              maxLength={100}
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
            />
          </div>
          <div className="t-field">
            <label htmlFor="phone">Nomor telepon</label>
            <input
              className="t-input"
              id="phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              inputMode="tel"
              placeholder="0812 3456 7890"
              required
              value={formData.phone}
              onChange={(e) =>
                setFormData({ ...formData, phone: e.target.value })
              }
            />
          </div>
        </div>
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
          minLength={8}
          autoComplete="new-password"
        />
        <div className="t-password-rules" aria-label="Persyaratan password">
          <span data-valid={formData.password.length >= 8}>
            <Check size={12} /> Minimal 8 karakter
          </span>
          <span
            data-valid={
              /[a-zA-Z]/.test(formData.password) && /\d/.test(formData.password)
            }
          >
            <Check size={12} /> Huruf dan angka
          </span>
        </div>
        <PasswordField
          id="confirmPassword"
          label="Konfirmasi password"
          value={formData.confirmPassword}
          onChange={(confirmPassword) =>
            setFormData({ ...formData, confirmPassword })
          }
          autoComplete="new-password"
          minLength={8}
        />
        <button
          disabled={busy}
          className="t-button t-auth-submit"
          type="submit"
        >
          {busy ? "Membuat akun…" : "Buat akun"}
          <ArrowRight size={17} />
        </button>
      </form>
      <p className="t-auth-note">
        <ShieldCheck size={16} /> Kode verifikasi akan dikirim ke email Anda.
        Pastikan alamat email dan nomor telepon sudah benar.
      </p>
      <div className="t-auth-divider">SUDAH BERGABUNG?</div>
      <Link
        href="/login"
        className="t-button t-button-outline t-auth-secondary"
      >
        Masuk ke akun Anda
      </Link>
    </AuthShell>
  );
}
