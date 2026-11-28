"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { RequireRole } from "./AuthProvider";
import { api, postSession, clearSession, errorMessage } from "@/lib/api";
import type { Envelope } from "@/lib/types";
import { buttonClass, inputClass, ErrorNotice, Field } from "./workshop/ui";

type Kind = "forgot-password" | "reset-password" | "change-password";
const titles: Record<Kind, string> = {
  "forgot-password": "Lupa password",
  "reset-password": "Atur ulang password",
  "change-password": "Ganti password",
};
export default function AuthForm({ kind }: { kind: Kind }) {
  const params = useSearchParams();
  const router = useRouter();
  const [email, setEmail] = useState(params.get("email") || "");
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
      if (kind === "forgot-password") {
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
        {kind === "forgot-password" && (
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
