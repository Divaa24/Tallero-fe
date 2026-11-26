import BookingList from "@/components/workspace/BookingList";
export default async function Page({ searchParams }: { searchParams: Promise<{ qr?: string }> }) {
  const { qr } = await searchParams;
  return <BookingList admin initialQr={qr || ""} />;
}
