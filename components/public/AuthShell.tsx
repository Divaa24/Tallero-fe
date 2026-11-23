import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Check } from "lucide-react";
import { Brand } from "./Brand";
import "./public.css";

export function AuthShell({
  mode,
  children,
}: {
  mode: "login" | "register";
  children: React.ReactNode;
}) {
  const register = mode === "register";
  return (
    <div className="t-public t-auth">
      <aside className="t-auth-aside">
        <Image
          src="/images/workshop.jpg"
          alt="Detail mesin kendaraan"
          fill
          sizes="50vw"
          priority
          className="t-auth-image"
        />
        <div className="t-auth-shade" />
        <div className="t-auth-brand">
          <Brand light />
        </div>
        <div className="t-auth-story">
          <span className="t-eyebrow t-eyebrow-light">
            <span />
            PERAWATAN YANG BISA DIANDALKAN
          </span>
          <h2>
            Perjalanan nyaman,
            <br />
            dimulai dari
            <br />
            <em>perawatan yang tepat.</em>
          </h2>
          <p>
            Satu akun untuk jadwal servis, kabar dari bengkel, dan riwayat
            kendaraan Anda.
          </p>
          <div className="t-auth-points">
            <span>
              <Check size={15} /> Booking sesuai jadwal
            </span>
            <span>
              <Check size={15} /> Pantau progres servis
            </span>
          </div>
        </div>
        <div className="t-auth-caption">
          <span>TALLERO AUTO SERVICE</span>
          <span>
            Dirawat dengan perhatian. <ArrowUpRight size={15} />
          </span>
        </div>
      </aside>
      <main className="t-auth-main">
        <div className="t-auth-mobile-brand">
          <Brand />
        </div>
        <div className="t-auth-top">
          <Link href="/" className="t-back">
            <ArrowLeft size={16} /> Kembali ke beranda
          </Link>
          <span>
            {register ? "Sudah punya akun?" : "Belum punya akun?"}{" "}
            <Link href={register ? "/login" : "/register"}>
              {register ? "Masuk" : "Daftar"}
            </Link>
          </span>
        </div>
        <div className="t-auth-content">{children}</div>
        <footer className="t-auth-foot">
          © {new Date().getFullYear()} Tallero Auto Service
          <span>Teman perjalanan kendaraan Anda.</span>
        </footer>
      </main>
    </div>
  );
}
