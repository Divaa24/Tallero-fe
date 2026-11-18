"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth, homeForRole, RequireRole } from "./AuthProvider";
import { api, postSession, clearSession, errorMessage } from "@/lib/api";
import type { Envelope, User } from "@/lib/types";
import { buttonClass, inputClass, ErrorNotice, Field } from "./workshop/ui";

type Kind =
  "verify-otp" | "forgot-password" | "reset-password" | "change-password";
const titles: Record<Kind, string> = {
  "verify-otp": "Verifikasi email",
  "forgot-password": "Lupa password",
  "reset-password": "Atur ulang password",
  "change-password": "Ganti password",
};
export default function AuthForm({ kind }: { kind: Kind }) {
  const params = useSearchParams();
  const router = useRouter();
  const { acceptSession } = useAuth();
  const [email, setEmail] = useState(params.get("email") || "");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [current, setCurrent] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setError("");
    if (
      (kind === "reset-password" || kind === "change-password") &&
      password !== confirm
    ) {
      setError("Konfirmasi password tidak cocok");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      if (kind === "verify-otp") {
        const response = await postSession<
          Envelope<{ accessToken: string; user: User }>
        >("/auth/verify-otp", { email, code });
        acceptSession(response.data.data);
        router.replace(homeForRole(response.data.data.user.role));
      } else if (kind === "forgot-password") {
        const response = await api.post<Envelope<{ message: string }>>(
          "/auth/forgot-password",
          { email },
        );
        setMessage(response.data.data.message);
      } else {
        if (kind === "reset-password" && !params.get("token"))
          throw new Error("Tautan reset tidak lengkap. Minta tautan baru.");
        await postSession(
          `/auth/${kind}`,
          kind === "reset-password"
            ? { token: params.get("token"), newPassword: password }
            : { currentPassword: current, newPassword: password },
        );
        clearSession();
        window.dispatchEvent(new Event("tallero-session-expired"));
        router.replace("/login");
      }
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }
  const content = (
    <main className="mx-auto my-14 w-full max-w-md space-y-5 rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
      <Link href="/" className="font-bold text-tallero-teal">
        TALLERO.
      </Link>
      <h1 className="text-2xl font-bold text-tallero-navy">{titles[kind]}</h1>
      <ErrorNotice message={error} />
      {message && (
        <p role="status" className="text-sm text-emerald-700">
          {message}
        </p>
      )}
      <form onSubmit={submit} className="space-y-4">
        {(kind === "verify-otp" || kind === "forgot-password") && (
          <Field label="Email">
            <input
              className={inputClass}
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </Field>
        )}
        {kind === "verify-otp" && (
          <>
            <p className="text-sm text-slate-500">
              Masukkan kode enam digit yang dikirim ke email Anda.
            </p>
            <Field label="Kode OTP">
              <input
                className={inputClass}
                required
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
            </Field>
          </>
        )}
        {kind === "change-password" && (
          <Field label="Password saat ini">
            <input
              className={inputClass}
              type="password"
              required
              autoComplete="current-password"
              value={current}
              onChange={(e) => setCurrent(e.target.value)}
            />
          </Field>
        )}
        {(kind === "reset-password" || kind === "change-password") && (
          <>
            <Field label="Password baru">
              <input
                className={inputClass}
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </Field>
            <Field label="Ulangi password baru">
              <input
                className={inputClass}
                type="password"
                autoComplete="new-password"
                required
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
              />
            </Field>
          </>
        )}
        <button className={buttonClass} disabled={busy}>
          {busy ? "Memproses…" : "Kirim"}
        </button>
        {kind === "verify-otp" && (
          <button
            type="button"
            disabled={busy}
            className="ml-3 text-sm text-tallero-teal"
            onClick={async () => {
              setBusy(true);
              setError("");
              try {
                const r = await api.post<Envelope<{ message: string }>>(
                  "/auth/resend-otp",
                  { email },
                );
                setMessage(r.data.data.message);
              } catch (e) {
                setError(errorMessage(e));
              } finally {
                setBusy(false);
              }
            }}
          >
            Kirim ulang OTP
          </button>
        )}
      </form>
      <Link href="/login" className="block text-sm text-tallero-teal">
        Kembali ke login
      </Link>
    </main>
  );
  return kind === "change-password" ? (
    <RequireRole roles={["ADMIN", "MECHANIC", "CUSTOMER"]}>
      {content}
    </RequireRole>
  ) : (
    content
  );
}
