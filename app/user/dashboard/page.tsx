"use client";
import { Suspense, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowUpRight,
  CalendarDays,
  CarFront,
  ClipboardCheck,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { useApi } from "@/hooks/use-api";
import { useWorkshopEvents } from "@/hooks/use-workshop-events";
import { Booking, Vehicle } from "@/lib/types";
import { BookingRows } from "@/components/workspace/BookingList";
import { ErrorNotice } from "@/components/workshop/ui";
function Dashboard() {
  const { user } = useAuth();
  const params = useSearchParams();
  const router = useRouter();
  useEffect(() => {
    if (params.has("outlet") || params.has("service") || params.has("date"))
      router.replace(`/user/booking?${params}`);
  }, [params, router]);
  const bookings = useApi<Booking[]>("/bookings?limit=100");
  const vehicles = useApi<Vehicle[]>("/vehicles?limit=100");
  const pending = useApi<Booking[]>("/bookings?status=PENDING&limit=5");
  const checked = useApi<Booking[]>("/bookings?status=CHECKED_IN&limit=5");
  const working = useApi<Booking[]>("/bookings?status=IN_PROGRESS&limit=5");
  const approval = useApi<Booking[]>(
    "/bookings?status=WAITING_APPROVAL&limit=5",
  );
  const ready = useApi<Booking[]>("/bookings?status=READY_FOR_PICKUP&limit=5");
  useWorkshopEvents(() => {
    bookings.reload();
    pending.reload();
    checked.reload();
    working.reload();
    approval.reload();
    ready.reload();
  });
  const active = [
    ...(pending.data || []),
    ...(checked.data || []),
    ...(working.data || []),
    ...(approval.data || []),
    ...(ready.data || []),
  ].sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt));
  const isLoading = [
    pending,
    checked,
    working,
    approval,
    ready,
    bookings,
    vehicles,
  ].some((r) => r.loading);
  const activeTotal = [pending, checked, working, approval, ready].reduce(
    (sum, r) => sum + (r.meta?.total || 0),
    0,
  );
  return (
    <>
      <div className="ws-page-heading">
        <div>
          <p className="ws-eyebrow">SELAMAT DATANG KEMBALI</p>
          <h1>Halo, {user?.name.split(" ")[0]}.</h1>
          <p>
            Apa pun perjalanan berikutnya, mulai dari kendaraan yang terawat.
          </p>
        </div>
        <Link className="ws-button" href="/user/booking">
          Booking servis <ArrowUpRight size={17} />
        </Link>
      </div>
      <div className="ws-welcome">
        <div>
          <span className="ws-eyebrow">PERAWATAN LEBIH TERENCANA</span>
          <h2>
            Satu tempat untuk
            <br />
            kebutuhan kendaraan Anda.
          </h2>
          <p>
            Atur kunjungan, pantau progres, dan lihat kembali catatan servis.
          </p>
          <Link href="/user/vehicles">
            Kelola kendaraan <ArrowUpRight size={16} />
          </Link>
        </div>
        <div className="ws-welcome-photo"><Image src="/images/tallero-car.jpg" alt="Mobil yang sedang melaju" fill sizes="(max-width: 760px) 100vw, 360px" priority /></div>
      </div>
      <ErrorNotice
        message={
          bookings.error ||
          vehicles.error ||
          pending.error ||
          checked.error ||
          working.error ||
          approval.error ||
          ready.error
        }
      />
      <div className="ws-metrics">
        {[
          {
            label: "Kendaraan terdaftar",
            value: vehicles.meta?.total ?? vehicles.data?.length,
            icon: CarFront,
          },
          { label: "Servis aktif", value: activeTotal, icon: CalendarDays },
          {
            label: "Total kunjungan",
            value: bookings.meta?.total,
            icon: ClipboardCheck,
          },
        ].map((m) => (
          <div className="ws-metric" key={m.label}>
            <m.icon size={20} />
            <span>{m.label}</span>
            <strong>{isLoading ? "…" : (m.value ?? "—")}</strong>
          </div>
        ))}
      </div>
      <section className="ws-panel">
        <div className="ws-panel-heading">
          <div>
            <h2>Servis yang sedang berjalan</h2>
            <p>
              Persetujuan pekerjaan, check-in manual, dan pembayaran tersedia pada
              detail servis.
            </p>
          </div>
          <Link href="/user/bookings">
            Semua booking <ArrowUpRight size={15} />
          </Link>
        </div>
        {isLoading ? (
          <p className="ws-loading">Memuat jadwal…</p>
        ) : active.length ? (
          <BookingRows items={active.slice(0, 5)} root="/user" />
        ) : (
          <div className="ws-empty">
            <CalendarDays size={29} />
            <h2>Belum ada jadwal servis aktif</h2>
            <p>
              Tambahkan kendaraan Anda dan pilih jadwal yang sesuai saat ingin
              berkunjung.
            </p>
            <Link className="ws-button-secondary" href="/user/booking">
              Buat booking pertama
            </Link>
          </div>
        )}
      </section>
    </>
  );
}
export default function Page() {
  return (
    <Suspense fallback={<p>Memuat ringkasan…</p>}>
      <Dashboard />
    </Suspense>
  );
}
