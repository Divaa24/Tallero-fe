"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { errorMessage } from "@/lib/api";
export default function SidebarFooter({
  isCollapsed,
}: {
  isCollapsed: boolean;
}) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <div className="space-y-3 border-t border-slate-100 p-4">
      {!isCollapsed && (
        <p className="text-xs text-slate-500">
          Login sebagai
          <br />
          <strong className="text-tallero-navy">{user?.name}</strong>
        </p>
      )}
      <button
        disabled={busy}
        className="text-sm font-semibold text-red-700"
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
        {busy ? "Memproses…" : "Keluar"}
      </button>
      {error && (
        <p role="alert" className="text-xs text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
