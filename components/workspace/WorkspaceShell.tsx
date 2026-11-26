"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  CalendarDays,
  CarFront,
  Plus,
  Users,
  Wrench,
  Package,
  MapPin,
  ChartNoAxesCombined,
  ScrollText,
  Bell,
  UserRound,
  LogOut,
  ChevronDown,
  Menu,
  X,
  ArrowUpRight,
  Wallet,
} from "lucide-react";
import { RequireRole, useAuth } from "@/components/AuthProvider";
import { Brand } from "@/components/public/Brand";
import { useApi } from "@/hooks/use-api";
import { useWorkshopEvents } from "@/hooks/use-workshop-events";
import { errorMessage, API_BASE_URL } from "@/lib/api";
import type { Notification } from "@/lib/types";
import "./workspace.css";
const adminNav = [
  { label: "Ringkasan", href: "dashboard", icon: LayoutDashboard },
  { label: "Booking & servis", href: "bookings", icon: CalendarDays },
  { label: "Layanan", href: "services", icon: Wrench },
  { label: "Jual suku cadang", href: "spareparts", icon: Package },
  { label: "Outlet", href: "outlets", icon: MapPin },
  { label: "Staf & pelanggan", href: "staff", icon: Users },
  { label: "Laporan", href: "reports", icon: ChartNoAxesCombined },
  { label: "Aktivitas sistem", href: "audit", icon: ScrollText },
];
const customerNav = [
  { label: "Ringkasan", href: "dashboard", icon: LayoutDashboard },
  { label: "Booking baru", href: "booking", icon: Plus },
  { label: "Booking saya", href: "bookings", icon: CalendarDays },
  { label: "Kendaraan saya", href: "vehicles", icon: CarFront },
  { label: "Beli suku cadang", href: "spareparts", icon: Package },
];
const mechanicNav = [
  { label: "Antrean bengkel", href: "queue", icon: LayoutDashboard },
  { label: "Pekerjaan saya", href: "jobs", icon: Wrench },
  { label: "Booking & servis", href: "bookings", icon: CalendarDays },
  { label: "Ulasan saya", href: "reviews", icon: ScrollText },
  { label: "Tip saya", href: "tips", icon: Wallet },
];
export default function WorkspaceShell({
  admin = false,
  mechanic = false,
  children,
}: {
  admin?: boolean;
  mechanic?: boolean;
  children: React.ReactNode;
}) {
  const { user, logout } = useAuth();
  const path = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [popover, setPopover] = useState<"profile" | "notifications" | null>(
    null,
  );
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const count = useApi<{ unreadCount: number }>(
    user ? "/notifications/unread-count" : null,
  );
  const notices = useApi<Notification[]>(
    popover === "notifications" ? "/notifications?limit=4" : null,
  );
  const reloadCount = count.reload;
  useEffect(() => {
    const read = () => reloadCount();
    window.addEventListener("tallero-notifications-read", read);
    return () => window.removeEventListener("tallero-notifications-read", read);
  }, [reloadCount]);
  useWorkshopEvents(() => {
    count.reload();
    notices.reload();
  });
  const root = admin ? "/admin" : mechanic ? "/mechanic" : "/user";
  const baseNav = admin ? adminNav : mechanic ? mechanicNav : customerNav;
  const links = [
    ...baseNav,
    { label: "Notifikasi", href: "notifications", icon: Bell },
    { label: "Profil saya", href: "profile", icon: UserRound },
  ];
  const active = links.find(
    (l) =>
      path === `${root}/${l.href}` || path.startsWith(`${root}/${l.href}/`),
  );
  return (
    <RequireRole roles={[admin ? "ADMIN" : mechanic ? "MECHANIC" : "CUSTOMER"]}>
      <div className={`ws ${admin ? "ws-admin" : mechanic ? "ws-mechanic" : "ws-customer"}`}>
        {open && (
          <button
            className="ws-backdrop"
            aria-label="Tutup navigasi"
            onClick={() => setOpen(false)}
          />
        )}
        <aside className={`ws-sidebar ${open ? "is-open" : ""}`}>
          <div className="ws-sidebar-brand">
            <Brand />
            <button
              className="ws-mobile-toggle"
              aria-label="Tutup menu"
              onClick={() => setOpen(false)}
            >
              <X size={20} />
            </button>
          </div>
          <p className="ws-sidebar-caption">
            {admin
              ? "RUANG KERJA BENGKEL"
              : mechanic
                ? "RUANG KERJA MEKANIK"
                : "RUANG KENDARAAN ANDA"}
          </p>
          <nav aria-label={admin ? "Navigasi admin" : mechanic ? "Navigasi mekanik" : "Navigasi pelanggan"}>
            {links.map((l, index) => (
              <Link
                key={l.href}
                href={`${root}/${l.href}`}
                aria-current={active?.href === l.href ? "page" : undefined}
                className={index === baseNav.length ? "ws-nav-separator" : ""}
                onClick={() => setOpen(false)}
              >
                <l.icon size={18} />
                <span>{l.label}</span>
                {l.href === "notifications" && !!count.data?.unreadCount && (
                  <small>{count.data.unreadCount}</small>
                )}
              </Link>
            ))}
          </nav>
          <div className="ws-sidebar-foot">
            <span className="ws-role-dot" />
            {admin ? "Panel admin" : mechanic ? "Panel mekanik" : "Akun pelanggan"}
            <Link href="/" title="Kunjungi website">
              <ArrowUpRight size={17} />
            </Link>
          </div>
        </aside>
        <div className="ws-stage">
          <header className="ws-topbar">
            <div className="ws-topbar-title">
              <button
                className="ws-mobile-toggle"
                aria-label="Buka menu"
                aria-expanded={open}
                onClick={() => setOpen(!open)}
              >
                <Menu size={21} />
              </button>
              <span>
                Tallero <span className="ws-breadcrumb">/</span>{" "}
                <strong>{active?.label || "Detail booking"}</strong>
              </span>
            </div>
            <div className="ws-topbar-actions">
              <div className="ws-popover-anchor">
                <button
                  className="ws-bell"
                  aria-label="Buka notifikasi"
                  aria-expanded={popover === "notifications"}
                  onClick={() =>
                    setPopover(
                      popover === "notifications" ? null : "notifications",
                    )
                  }
                >
                  <Bell size={20} />
                  {!!count.data?.unreadCount && (
                    <span className="ws-count">
                      {count.data.unreadCount > 9
                        ? "9+"
                        : count.data.unreadCount}
                    </span>
                  )}
                </button>
                {popover === "notifications" && (
                  <div className="ws-popover">
                    <div className="ws-popover-heading">
                      Notifikasi terbaru
                      <button
                        aria-label="Tutup notifikasi"
                        onClick={() => setPopover(null)}
                      >
                        <X size={16} />
                      </button>
                    </div>
                    {notices.loading ? (
                      <p>Memuat notifikasi…</p>
                    ) : notices.error ? (
                      <p role="alert">{notices.error}</p>
                    ) : notices.data?.length ? (
                      notices.data.map((n) => (
                        <Link
                          key={n.id}
                          href={`${root}/notifications`}
                          onClick={() => setPopover(null)}
                        >
                          <strong>{n.title}</strong>
                          <span>{n.body}</span>
                        </Link>
                      ))
                    ) : (
                      <p>Belum ada kabar baru untuk Anda.</p>
                    )}
                    <Link
                      className="ws-popover-more"
                      href={`${root}/notifications`}
                      onClick={() => setPopover(null)}
                    >
                      Lihat semua notifikasi <ArrowUpRight size={14} />
                    </Link>
                  </div>
                )}
              </div>
              <div className="ws-popover-anchor">
                <button
                  className="ws-profile-trigger"
                  aria-label="Buka menu profil"
                  aria-expanded={popover === "profile"}
                  onClick={() =>
                    setPopover(popover === "profile" ? null : "profile")
                  }
                >
                  {user?.avatarUrl ? (
                    <Image
                      unoptimized
                      width={35}
                      height={35}
                      className="ws-profile-photo-small"
                      alt="Foto profil"
                      src={
                        user.avatarUrl.startsWith("/")
                          ? `${API_BASE_URL.replace(/\/api\/v1$/, "")}${user.avatarUrl}`
                          : user.avatarUrl
                      }
                    />
                  ) : (
                    <span className="ws-avatar">
                      {user?.name?.slice(0, 1).toUpperCase()}
                    </span>
                  )}
                  <span className="ws-profile-name">
                    <strong>{user?.name}</strong>
                    <small>
                      {admin
                        ? "Administrator"
                        : mechanic
                          ? "Mekanik Bengkel"
                          : "Pelanggan Tallero"}
                    </small>
                  </span>
                  <ChevronDown size={14} />
                </button>
                {popover === "profile" && (
                  <div className="ws-popover ws-profile-popover">
                    <p>{user?.email}</p>
                    <Link
                      href={`${root}/profile`}
                      onClick={() => setPopover(null)}
                    >
                      <UserRound size={16} /> Profil saya
                    </Link>
                    <Link href="/change-password">
                      <Wrench size={16} /> Ganti password
                    </Link>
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
                      <LogOut size={16} />
                      {busy ? "Keluar…" : "Keluar"}
                    </button>
                    {error && <p role="alert">{error}</p>}
                  </div>
                )}
              </div>
            </div>
          </header>
          <main
            className="ws-content"
            onClick={() => popover && setPopover(null)}
          >
            {children}
          </main>
          <footer className="ws-footer">
            © {new Date().getFullYear()} Tallero Auto Service
            <span>
              {admin
                ? "Perawatan yang terkelola, perjalanan yang lebih baik."
                : mechanic
                  ? "Pengerjaan presisi, standar bengkel Tallero."
                  : "Teman perjalanan kendaraan Anda."}
            </span>
          </footer>
        </div>
      </div>
    </RequireRole>
  );
}
