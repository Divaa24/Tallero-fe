"use client";
import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import BookingDetails from "@/components/workshop/BookingDetails";
export default function BookingScreen({ id }: { id: number }) {
  const { user } = useAuth();
  return (
    <>
      <div className="ws-page-heading">
        <div>
          <Link
            className="ws-back-link"
            href={
              user?.role === "ADMIN"
                ? "/admin/bookings"
                : user?.role === "MECHANIC"
                  ? "/mechanic/queue"
                  : "/user/bookings"
            }
          >
            ← Kembali ke daftar booking
          </Link>
          <h1>Detail servis</h1>
          <p>Periksa progres dan lakukan tindakan sesuai tahap pengerjaan.</p>
        </div>
      </div>
      <BookingDetails id={id} onChanged={() => {}} />
    </>
  );
}
