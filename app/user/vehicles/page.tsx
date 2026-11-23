"use client";
import VehicleManager from "@/components/workshop/VehicleManager";
export default function Page() {
  return (
    <>
      <div className="ws-page-heading">
        <div>
          <p className="ws-eyebrow">GARASI ANDA</p>
          <h1>Kendaraan saya</h1>
          <p>
            Kelola kendaraan, lihat riwayat perawatan, dan periksa pengingat
            servis.
          </p>
        </div>
      </div>
      <VehicleManager onChanged={() => {}} />
    </>
  );
}
