"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  ChevronRight,
  Clock3,
  MapPin,
  Menu,
  Phone,
  Plus,
  ShieldCheck,
  SlidersHorizontal,
  UserRound,
  Wrench,
  X,
} from "lucide-react";
import { Brand } from "@/components/public/Brand";
import { useApi } from "@/hooks/use-api";
import { useAuth, homeForRole } from "@/components/AuthProvider";
import { type Service, type Outlet, rupiah, localDate } from "@/lib/types";
import "@/components/public/public.css";

const OutletMap = dynamic(() => import("@/components/public/OutletMap"), { ssr: false });

const steps = [
  {
    title: "Pilih layanan & jadwal",
    text: "Temukan layanan yang sesuai, pilih outlet, lalu tentukan waktu kedatangan Anda.",
  },
  {
    title: "Datang, kami tangani",
    text: "Tunjukkan kode booking saat datang. Pantau progres dan tinjau persetujuan pekerjaan tambahan dari akun Anda.",
  },
  {
    title: "Kembali nyaman di jalan",
    text: "Selesaikan pembayaran saat kendaraan siap. Riwayat servis dan invoice tersimpan di akun Anda.",
  },
];
const faqs = [
  [
    "Bagaimana cara membuat booking servis?",
    "Buat akun atau masuk terlebih dahulu. Pilih kendaraan, outlet, layanan, dan slot yang tersedia. Setelah booking berhasil, staf akan melakukan check-in saat Anda tiba di bengkel.",
  ],
  [
    "Apakah biaya tambahan langsung dikerjakan?",
    "Pekerjaan tambahan yang diajukan bengkel akan ditampilkan di akun Anda untuk ditinjau dan disetujui. Anda dapat melihat rincian item sebelum menyetujui.",
  ],
  [
    "Kapan saya melakukan pembayaran?",
    "Pembayaran tagihan dilakukan ketika kendaraan berstatus siap diambil. Anda dapat menggunakan pembayaran online yang tersedia atau membayar tunai melalui kasir.",
  ],
  [
    "Apakah riwayat servis saya tersimpan?",
    "Ya. Riwayat booking, pekerjaan, dan invoice dapat Anda lihat kembali melalui akun pelanggan untuk membantu perawatan berikutnya.",
  ],
];
const dayNames = ["", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
function outletDays(outlet: Outlet) {
  return outlet.openDays
    .map((day) => dayNames[day])
    .filter(Boolean)
    .join(" · ");
}
function bookingUrl(outlet = "", service = "", date = "") {
  const params = new URLSearchParams();
  if (outlet) params.set("outlet", outlet);
  if (service) params.set("service", service);
  if (date) params.set("date", date);
  return `/user/booking${params.size ? `?${params}` : ""}`;
}

export default function LandingPage() {
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [category, setCategory] = useState("Semua");
  const [visibleCount, setVisibleCount] = useState(6);
  const [outletId, setOutletId] = useState("");
  const [serviceId, setServiceId] = useState("");
  const [date, setDate] = useState(() =>
    localDate(new Date(Date.now() + 86400000)),
  );
  const catalog = useApi<Service[]>("/services?limit=100");
  const outlets = useApi<Outlet[]>("/outlets?limit=100");
  const services = catalog.data ?? [];
  const branches = outlets.data ?? [];
  const categories = [
    "Semua",
    ...new Set(services.map((service) => service.category.name)),
  ];
  const filtered = services.filter(
    (service) => category === "Semua" || service.category.name === category,
  );
  const selectedOutlet =
    branches.find((outlet) => String(outlet.id) === outletId) ?? branches[0];
  const navItems = [
    { label: "Layanan", href: "#layanan" },
    { label: "Cara booking", href: "#cara-booking" },
    { label: "Outlet", href: "#outlet" },
  ];
  return (
    <div className="t-public">
      <nav className="t-nav" aria-label="Navigasi utama">
        <div className="t-wrap t-nav-inner">
          <Brand />
          <div className="t-nav-links">
            {navItems.map((item) => (
              <a key={item.href} href={item.href}>
                {item.label}
              </a>
            ))}
          </div>
          <div className="t-nav-actions">
            {user ? (
              <Link href={homeForRole(user.role)} className="t-text-link">
                <UserRound size={16} />
                <span>Akun saya</span>
              </Link>
            ) : (
              <Link href="/login" className="t-text-link">
                Masuk
              </Link>
            )}
            <a href="#booking" className="t-button">
              Booking servis
            </a>
            <button
              type="button"
              className="t-menu-toggle"
              aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
              aria-expanded={menuOpen}
              aria-controls="public-mobile-nav"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
        {menuOpen && (
          <div id="public-mobile-nav" className="t-mobile-menu">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </a>
            ))}
            <a
              href="#booking"
              className="t-button"
              onClick={() => setMenuOpen(false)}
            >
              Booking servis <ArrowUpRight size={15} />
            </a>
          </div>
        )}
      </nav>
      <main id="main-content">
        <section className="t-hero" aria-labelledby="hero-title">
          <div className="t-wrap t-hero-grid">
            <div className="t-hero-copy">
              <span className="t-eyebrow">
                <span />
                TALLERO AUTO SERVICE
              </span>
              <h1 id="hero-title">
                Tenang di jalan.
                <br />
                Terawat <em>di Tallero.</em>
              </h1>
              <p>
                Perawatan kendaraan yang lebih terencana. Pilih jadwal, pantau
                pekerjaan, dan kembali berkendara dengan nyaman.
              </p>
              <div className="t-hero-cta">
                <a href="#booking" className="t-button t-button-amber">
                  Jadwalkan servis
                </a>
                <a href="#layanan" className="t-text-link">
                  Jelajahi layanan <ArrowRight size={16} />
                </a>
              </div>
              <div className="t-hero-note">
                <ShieldCheck size={16} />
                <span>Jadwal jelas. Rincian biaya dapat Anda tinjau.</span>
              </div>
            </div>
            <div className="t-hero-visual">
              <div className="t-hero-frame">
                <Image
                  className="t-hero-photo"
                  src="/images/tallero-car.jpg"
                  alt="Mobil yang siap kembali menemani perjalanan"
                  fill
                  sizes="(max-width: 600px) 100vw, 50vw"
                  priority
                />
                <div className="t-photo-label">
                  <div>
                    <span>UNTUK SETIAP PERJALANAN</span>
                    <p>
                      Rawat hari ini.
                      <br />
                      Nyaman esok hari.
                    </p>
                  </div>
                  <ArrowUpRight size={27} />
                </div>
              </div>
              <div className="t-hero-stamp">
                <Wrench strokeWidth={1.7} />
                <span>
                  CARE IN
                  <br />
                  EVERY DETAIL
                </span>
              </div>
            </div>
          </div>
        </section>
        <section
          className="t-wrap t-booking-section"
          id="booking"
          aria-labelledby="booking-title"
        >
          <div className="t-booking-box">
            <div className="t-booking-title">
              <h2 id="booking-title">
                <CalendarDays size={19} /> Rencanakan kunjungan Anda
              </h2>
              <span>Pilih lebih dulu, lanjutkan dari akun Anda.</span>
            </div>
            <form className="t-booking-form" action="/user/booking">
              <div className="t-field">
                <label htmlFor="booking-outlet">Outlet bengkel</label>
                <select
                  id="booking-outlet"
                  className="t-input"
                  name="outlet"
                  value={outletId}
                  onChange={(e) => setOutletId(e.target.value)}
                  disabled={outlets.loading || !branches.length}
                >
                  <option value="">
                    {outlets.loading
                      ? "Memuat outlet…"
                      : branches.length
                        ? "Pilih outlet terdekat"
                        : "Belum ada outlet tersedia"}
                  </option>
                  {branches.map((outlet) => (
                    <option key={outlet.id} value={outlet.id}>
                      {outlet.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="t-field">
                <label htmlFor="booking-service">Layanan servis</label>
                <select
                  id="booking-service"
                  className="t-input"
                  name="service"
                  value={serviceId}
                  onChange={(e) => setServiceId(e.target.value)}
                  disabled={catalog.loading || !services.length}
                >
                  <option value="">
                    {catalog.loading
                      ? "Memuat layanan…"
                      : services.length
                        ? "Pilih perawatan kendaraan"
                        : "Belum ada layanan tersedia"}
                  </option>
                  {services.map((service) => (
                    <option key={service.id} value={service.id}>
                      {service.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="t-field">
                <label htmlFor="booking-date">Tanggal kunjungan</label>
                <input
                  id="booking-date"
                  className="t-input"
                  name="date"
                  type="date"
                  required
                  min={localDate()}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </div>
              <button type="submit" className="t-button">
                Lanjut booking <ArrowRight size={17} />
              </button>
            </form>
            <p className="t-booking-info">
              Ketersediaan jam akan ditampilkan setelah Anda memilih kendaraan
              dan layanan di akun pelanggan.
            </p>
          </div>
        </section>
        <div className="t-wrap">
          <div className="t-values">
            {[
              {
                icon: CalendarDays,
                title: "Waktu Anda lebih terencana",
                text: "Pilih jadwal kunjungan yang sesuai sebelum datang ke bengkel.",
              },
              {
                icon: SlidersHorizontal,
                title: "Anda tetap memegang kendali",
                text: "Tinjau rincian dan setujui pekerjaan tambahan dari akun Anda.",
              },
              {
                icon: ShieldCheck,
                title: "Riwayat tersimpan rapi",
                text: "Lihat kembali catatan perawatan dan invoice kendaraan Anda.",
              },
            ].map((item) => (
              <div className="t-value" key={item.title}>
                <item.icon strokeWidth={1.5} />
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <section
          id="layanan"
          className="t-wrap t-section"
          aria-labelledby="services-title"
        >
          <div className="t-section-heading">
            <div>
              <span className="t-eyebrow">
                <span />
                PERAWATAN KENDARAAN
              </span>
              <h2 id="services-title">
                Perawatan tepat,
                <br />
                untuk kebutuhan Anda.
              </h2>
            </div>
            <p>
              Temukan layanan dan rincian biaya sebelum membuat jadwal.
              Perjalanan yang baik dimulai dari kendaraan yang terawat.
            </p>
          </div>
          {!catalog.loading && !catalog.error && services.length > 0 && (
            <div
              className="t-filters"
              role="group"
              aria-label="Filter kategori layanan"
            >
              {categories.map((name) => (
                <button
                  key={name}
                  type="button"
                  className="t-filter"
                  aria-pressed={category === name}
                  onClick={() => {
                    setCategory(name);
                    setVisibleCount(6);
                  }}
                >
                  {name}
                </button>
              ))}
            </div>
          )}
          {catalog.error ? (
            <div className="t-empty" role="alert">
              <Wrench size={29} />
              <h3>Layanan belum dapat dimuat</h3>
              <p>{catalog.error}</p>
              <button
                className="t-button t-button-outline"
                onClick={catalog.reload}
              >
                Muat ulang layanan
              </button>
            </div>
          ) : catalog.loading ? (
            <div
              className="t-services-grid"
              role="status"
              aria-label="Memuat layanan"
            >
              {[1, 2, 3].map((i) => (
                <div className="t-loading" key={i} />
              ))}
            </div>
          ) : !filtered.length ? (
            <div className="t-empty">
              <Wrench size={30} strokeWidth={1.4} />
              <h3>Layanan sedang disiapkan</h3>
              <p>
                Daftar layanan yang tersedia akan tampil di sini. Anda tetap
                dapat membuat akun untuk menyiapkan data kendaraan.
              </p>
              <Link
                href="/register"
                className="t-text-link"
                style={{ marginTop: 18 }}
              >
                Buat akun pelanggan <ArrowRight size={15} />
              </Link>
            </div>
          ) : (
            <>
              <div className="t-services-grid">
                {filtered.slice(0, visibleCount).map((service) => (
                  <article className="t-service-card" key={service.id}>
                    {service.imageUrl && (
                      <div className="t-service-image">
                        <Image
                          unoptimized
                          src={service.imageUrl}
                          alt={service.name}
                          fill
                          sizes="(max-width: 600px) 100vw, 33vw"
                        />
                      </div>
                    )}
                    <div className="t-service-body">
                      <div className="t-service-top">
                        <span>{service.category.name}</span>
                        <Wrench size={20} strokeWidth={1.5} />
                      </div>
                      <h3>{service.name}</h3>
                      {service.badge && (
                        <span className="t-service-badge">{service.badge}</span>
                      )}
                      <p className="t-service-desc">
                        {service.description ||
                          "Lihat pilihan jadwal untuk merencanakan perawatan kendaraan Anda."}
                      </p>
                      <div className="t-service-details">
                        <span>
                          <Clock3 size={13} />
                          {service.estimatedMinutes} menit
                        </span>
                        <span>
                          {service.vehicleType === "CAR"
                            ? "Mobil"
                            : service.vehicleType === "MOTORCYCLE"
                              ? "Sepeda motor"
                              : "Mobil & motor"}
                        </span>
                      </div>
                      <div className="t-service-bottom">
                        <div className="t-service-price">
                          <span>Biaya layanan</span>
                          <strong>{rupiah(service.price)}</strong>
                        </div>
                        <Link
                          href={bookingUrl(outletId, String(service.id), date)}
                          className="t-icon-button"
                          aria-label={`Booking ${service.name}`}
                        >
                          <ArrowUpRight size={19} />
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
              {filtered.length > visibleCount && (
                <div className="t-center-action">
                  <button
                    className="t-button t-button-outline"
                    onClick={() => setVisibleCount(visibleCount + 6)}
                  >
                    Lihat layanan lainnya <Plus size={16} />
                  </button>
                </div>
              )}
            </>
          )}
        </section>
        <section
          id="cara-booking"
          className="t-process t-section"
          aria-labelledby="process-title"
        >
          <div className="t-wrap t-process-inner">
            <div>
              <span className="t-eyebrow t-eyebrow-light">
                <span />
                DARI BOOKING SAMPAI SELESAI
              </span>
              <h2 id="process-title">
                Lebih sedikit repot.
                <br />
                Lebih banyak kepastian.
              </h2>
              <p className="t-process-intro">
                Semua langkah perawatan terhubung dalam satu akun. Anda tahu
                kapan datang dan apa yang dikerjakan.
              </p>
            </div>
            <div className="t-process-steps">
              {steps.map((step, index) => (
                <div className="t-step" key={step.title}>
                  <span className="t-step-number">0{index + 1}</span>
                  <div>
                    <h3>{step.title}</h3>
                    <p>{step.text}</p>
                  </div>
                  <ArrowUpRight size={20} />
                </div>
              ))}
            </div>
          </div>
        </section>
        <section
          id="outlet"
          className="t-section t-wrap"
          aria-labelledby="outlet-title"
        >
          <div className="t-section-heading">
            <div>
              <span className="t-eyebrow">
                <span />
                TEMUKAN BENGKEL ANDA
              </span>
              <h2 id="outlet-title">
                Lebih dekat.
                <br />
                Lebih mudah direncanakan.
              </h2>
            </div>
            <p>
              Pilih outlet untuk melihat lokasi dan jam operasional sebelum
              menjadwalkan kunjungan Anda.
            </p>
          </div>
          {outlets.error ? (
            <div className="t-empty" role="alert">
              <MapPin size={29} />
              <h3>Outlet belum dapat dimuat</h3>
              <p>{outlets.error}</p>
              <button
                className="t-button t-button-outline"
                onClick={outlets.reload}
              >
                Muat ulang outlet
              </button>
            </div>
          ) : outlets.loading ? (
            <div
              className="t-loading"
              role="status"
              aria-label="Memuat outlet"
            />
          ) : !selectedOutlet ? (
            <div className="t-empty">
              <MapPin size={30} strokeWidth={1.4} />
              <h3>Informasi outlet segera tersedia</h3>
              <p>
                Lokasi dan jam operasional akan muncul saat outlet tersedia
                untuk menerima kunjungan.
              </p>
            </div>
          ) : (
            <div className="t-outlet-layout">
              <div className="t-outlet-list" aria-label="Pilihan outlet">
                {branches.map((outlet) => (
                  <button
                    className="t-outlet-option"
                    key={outlet.id}
                    aria-pressed={selectedOutlet.id === outlet.id}
                    onClick={() => setOutletId(String(outlet.id))}
                  >
                    <MapPin size={21} strokeWidth={1.5} />
                    <span>
                      <strong>{outlet.name}</strong>
                      <small>{outlet.address}</small>
                    </span>
                    <ChevronRight size={17} />
                  </button>
                ))}
              </div>
              <article className="t-outlet-detail">
                <OutletMap outlets={branches} selected={selectedOutlet} />
                <span className="t-label">OUTLET PILIHAN ANDA</span>
                <h3>{selectedOutlet.name}</h3>
                <p>{selectedOutlet.address}</p>
                <div className="t-outlet-hours">
                  <Clock3 size={18} />
                  <div>
                    <strong>
                      {selectedOutlet.openTime}–{selectedOutlet.closeTime}
                    </strong>
                    <span>
                      {outletDays(selectedOutlet)} ·{" "}
                      {selectedOutlet.timezone.replace("Asia/", "")}
                    </span>
                  </div>
                </div>
                {selectedOutlet.phone && (
                  <a
                    href={`tel:${selectedOutlet.phone.replace(/[^+0-9]/g, "")}`}
                    className="t-outlet-contact"
                  >
                    <Phone size={14} />
                    {selectedOutlet.phone}
                  </a>
                )}
                <div className="t-outlet-actions">
                  <Link
                    href={bookingUrl(
                      String(selectedOutlet.id),
                      serviceId,
                      date,
                    )}
                    className="t-button"
                  >
                    Booking di sini <ArrowUpRight size={16} />
                  </Link>
                  <a
                    className="t-text-link"
                    target="_blank"
                    rel="noopener noreferrer"
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${selectedOutlet.latitude},${selectedOutlet.longitude}`)}`}
                  >
                    Lihat peta <ArrowUpRight size={14} />
                  </a>
                </div>
              </article>
            </div>
          )}
        </section>
        <section
          className="t-faq-section t-section"
          id="pertanyaan"
          aria-labelledby="faq-title"
        >
          <div className="t-wrap t-faq-layout">
            <div>
              <span className="t-eyebrow">
                <span />
                SEBELUM ANDA BERKUNJUNG
              </span>
              <h2 id="faq-title">
                Ada yang ingin
                <br />
                Anda ketahui?
              </h2>
            </div>
            <div className="t-faq-list">
              {faqs.map(([question, answer]) => (
                <details key={question}>
                  <summary>
                    {question}
                    <Plus size={17} />
                  </summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>
      <footer className="t-footer">
        <div className="t-wrap">
          <div className="t-footer-top">
            <Brand />
            <div className="t-footer-links">
              <a href="#layanan">Layanan</a>
              <a href="#outlet">Outlet</a>
              <a href="#pertanyaan">Pertanyaan umum</a>
              <Link href="/login">Masuk</Link>
            </div>
          </div>
          <div className="t-footer-bottom">
            <span>
              © {new Date().getFullYear()} Tallero Auto Service. Semua hak
              dilindungi.
            </span>
            <span>Dirawat dengan perhatian. Siap untuk perjalanan.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
