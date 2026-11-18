"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api, errorMessage } from "@/lib/api";
import { ErrorNotice } from "@/components/workshop/ui";

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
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
    <div className="min-h-screen w-full flex flex-col md:flex-row">
      {/* Sisi Kiri (Putih - Logo & Title) */}
      <div className="w-full md:w-1/2 bg-white flex flex-col items-center justify-center p-8 min-h-[300px] md:min-h-screen">
        <div className="flex flex-col items-center text-center max-w-sm">
          {/* Logo Bengkel */}
          <div className="relative mb-6 flex items-center justify-center">
            <div className="w-40 h-40 md:w-52 md:h-52 text-tallero-amber flex items-center justify-center relative">
              <i className="fa-solid fa-gear text-[140px] md:text-[180px] absolute animate-[spin_10s_linear_infinite]"></i>
              <i className="fa-solid fa-car text-tallero-navy text-6xl md:text-7xl z-10"></i>
            </div>
          </div>

          {/* Title Logo */}
          <h1 className="text-3xl md:text-4xl font-extrabold text-tallero-navy tracking-tight">
            TALLERO SERVICE
          </h1>
          <p className="text-sm font-semibold text-gray-600 tracking-widest mt-1">
            - BENGKEL TERPERCAYA -
          </p>
        </div>
      </div>

      {/* Sisi Kanan (Gradient Tallero Navy - Form) */}
      <div className="w-full md:w-1/2 bg-gradient-to-b from-tallero-navy via-[#01324a] to-tallero-teal flex flex-col justify-between p-8 md:p-16 min-h-[500px] md:min-h-screen">
        {/* Spacer Top */}
        <div className="hidden md:block"></div>

        {/* Form Container */}
        <div className="w-full max-w-md mx-auto">
          <ErrorNotice message={error} />
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Field Nama */}
            <div>
              <label className="block text-xs font-medium text-gray-200 mb-2">
                Nama
              </label>
              <input
                type="text"
                placeholder="Masukkan nama lengkap"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className="w-full bg-white/10 text-white placeholder-gray-400 rounded-2xl px-5 py-3.5 border border-white/10 focus:outline-none focus:border-tallero-amber focus:ring-1 focus:ring-tallero-amber transition-all text-sm"
                required
              />
            </div>

            <label className="block text-sm text-white">
              Nomor telepon
              <input
                aria-label="Nomor telepon"
                type="tel"
                required
                value={formData.phone}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
                className="mt-2 w-full rounded-2xl border border-white/10 bg-white/10 px-5 py-3.5 text-white"
                placeholder="081234567890"
              />
            </label>
            {/* Field Email */}
            <div>
              <label className="block text-xs font-medium text-gray-200 mb-2">
                Email
              </label>
              <input
                type="email"
                placeholder="xxxx.08@gmail.com"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                className="w-full bg-white/10 text-white placeholder-gray-400 rounded-2xl px-5 py-3.5 border border-white/10 focus:outline-none focus:border-tallero-amber focus:ring-1 focus:ring-tallero-amber transition-all text-sm"
                required
              />
            </div>

            {/* Grid 2 Kolom Password & Ulangi Password */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Password */}
              <div>
                <label className="block text-xs font-medium text-gray-200 mb-2">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••"
                    value={formData.password}
                    onChange={(e) =>
                      setFormData({ ...formData, password: e.target.value })
                    }
                    className="w-full bg-white/10 text-white placeholder-gray-400 rounded-2xl px-4 py-3.5 pr-10 border border-white/10 focus:outline-none focus:border-tallero-amber focus:ring-1 focus:ring-tallero-amber transition-all text-sm"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-300 hover:text-white transition-colors"
                  >
                    <i
                      className={`fa-solid ${showPassword ? "fa-eye-slash" : "fa-eye"}`}
                    ></i>
                  </button>
                </div>
              </div>

              {/* Ulangi Password */}
              <div>
                <label className="block text-xs font-medium text-gray-200 mb-2">
                  Ulangi Password
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="••••••"
                    value={formData.confirmPassword}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        confirmPassword: e.target.value,
                      })
                    }
                    className="w-full bg-white/10 text-white placeholder-gray-400 rounded-2xl px-4 py-3.5 pr-10 border border-white/10 focus:outline-none focus:border-tallero-amber focus:ring-1 focus:ring-tallero-amber transition-all text-sm"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-300 hover:text-white transition-colors"
                  >
                    <i
                      className={`fa-solid ${showConfirmPassword ? "fa-eye-slash" : "fa-eye"}`}
                    ></i>
                  </button>
                </div>
              </div>
            </div>

            {/* Tombol Daftar */}
            <button
              type="submit"
              disabled={busy}
              className="w-full bg-tallero-amber hover:bg-tallero-orange text-tallero-navy font-bold rounded-2xl py-3.5 text-sm transition-all shadow-lg active:scale-[0.99] mt-4"
            >
              {busy ? "Memproses…" : "Daftar"}
            </button>
          </form>

          {/* Link Ke Login */}
          <div className="text-center mt-6">
            <p className="text-xs text-gray-300">
              Sudah punya akun?{" "}
              <Link
                href="/login"
                className="text-tallero-sky font-semibold hover:underline"
              >
                Masuk di sini
              </Link>
            </p>
          </div>
        </div>

        {/* Footer Copyright */}
        <div className="text-center pt-8">
          <p className="text-xs text-gray-400">© 2026 Tallero Services.</p>
        </div>
      </div>
    </div>
  );
}
