"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import axios from "axios";
import {
  api,
  clearSession,
  refreshSession,
  setAccessToken,
  errorMessage,
  postSession,
} from "@/lib/api";
import type { Envelope, Role, User } from "@/lib/types";

export const homeForRole = (role: Role) =>
  role === "ADMIN"
    ? "/admin/dashboard"
    : role === "MECHANIC"
      ? "/mechanic/queue"
      : "/user/dashboard";
interface AuthState {
  user: User | null;
  loading: boolean;
  sessionError: string;
  acceptSession: (session: { accessToken: string; user: User }) => void;
  logout: () => Promise<void>;
  reloadUser: () => Promise<void>;
}
const AuthContext = createContext<AuthState | null>(null);
const TAB_SESSION_KEY = "tallero-active-tab";
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [sessionError, setSessionError] = useState("");
  const revision = useRef(0);
  const reloadUser = useCallback(async () => {
    const response = await api.get<Envelope<User>>("/auth/me");
    setUser(response.data.data);
  }, []);
  useEffect(() => {
    let alive = true;
    const started = revision.current;
    if (sessionStorage.getItem(TAB_SESSION_KEY) !== "1") {
      clearSession();
      postSession("/auth/logout", {}).catch(() => undefined).finally(() => {
        if (alive && started === revision.current) setLoading(false);
      });
      return () => { alive = false; };
    }
    refreshSession()
      .then(() => api.get<Envelope<User>>("/auth/me"))
      .then((r) => {
        if (alive && started === revision.current) setUser(r.data.data);
      })
      .catch((error) => {
        if (alive && started === revision.current) {
          setUser(null);
          sessionStorage.removeItem(TAB_SESSION_KEY);
          setSessionError(
            axios.isAxiosError(error) && error.response?.status === 401
              ? ""
              : errorMessage(error),
          );
        }
      })
      .finally(() => {
        if (alive && started === revision.current) setLoading(false);
      });
    const expired = () => { sessionStorage.removeItem(TAB_SESSION_KEY); setUser(null); };
    window.addEventListener("tallero-session-expired", expired);
    return () => {
      alive = false;
      window.removeEventListener("tallero-session-expired", expired);
    };
  }, []);
  const acceptSession = (session: { accessToken: string; user: User }) => {
    revision.current++;
    clearSession();
    setAccessToken(session.accessToken);
    sessionStorage.setItem(TAB_SESSION_KEY, "1");
    setUser(session.user);
    setSessionError("");
    setLoading(false);
  };
  const logout = async () => {
    await postSession("/auth/logout", {});
    revision.current++;
    clearSession();
    sessionStorage.removeItem(TAB_SESSION_KEY);
    setUser(null);
  };
  return (
    <AuthContext.Provider
      value={{ user, loading, sessionError, acceptSession, logout, reloadUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}
export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("AuthProvider diperlukan");
  return value;
}
export function RequireRole({
  roles,
  children,
}: {
  roles: Role[];
  children: React.ReactNode;
}) {
  const { user, loading, sessionError } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const allowed = !!user && roles.includes(user.role);
  useEffect(() => {
    if (loading || sessionError) return;
    if (!user)
      router.replace(
        `/login?next=${encodeURIComponent(pathname + window.location.search)}`,
      );
    else if (user.mustChangePassword && pathname !== "/change-password")
      router.replace("/change-password");
    else if (!allowed) router.replace(homeForRole(user.role));
  }, [user, loading, allowed, sessionError, pathname, router]);
  if (sessionError)
    return (
      <div className="ws-session-error" role="alert">
        <span className="ws-eyebrow">KONEKSI AKUN</span>
        <h2>Sesi belum dapat diperiksa</h2>
        <p>{sessionError}</p>
        <button onClick={() => window.location.reload()}>Coba lagi</button>
      </div>
    );
  if (
    loading ||
    !allowed ||
    (user?.mustChangePassword && pathname !== "/change-password")
  )
    return <p className="p-8 text-slate-500">Memeriksa sesi…</p>;
  return <>{children}</>;
}
