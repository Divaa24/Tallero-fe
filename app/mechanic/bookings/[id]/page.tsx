import { notFound } from "next/navigation";
import BookingScreen from "@/components/workspace/BookingScreen";

export default async function MechanicBookingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const number = Number(id);
  if (!Number.isSafeInteger(number) || number <= 0) notFound();
  return <BookingScreen id={number} />;
}

