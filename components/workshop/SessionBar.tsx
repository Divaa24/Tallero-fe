"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { errorMessage } from "@/lib/api";
import { ErrorNotice } from "./ui";
export default function SessionBar() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <header className="border-b border-slate-200 bg-white px-6 py-4">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
        <Link href="/" className="text-xl font-extrabold text-tallero-navy">
          TALLERO<span className="text-tallero-amber">.</span>
        </Link>
        <div className="flex items-center gap-4 text-sm">
          <span>{user?.name}</span>
          <Link href="/change-password">Ganti password</Link>
          <button
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              try {
                await logout();
                router.replace("/login");
              } catch (e) {
                setError(errorMessage(e));
              } finally {
                setBusy(false);
              }
            }}
          >
            Keluar
          </button>
        </div>
      </div>
      <ErrorNotice message={error} />
    </header>
  );
}
