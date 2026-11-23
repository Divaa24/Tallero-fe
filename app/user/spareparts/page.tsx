"use client";
import Link from "next/link";
import { Package, ArrowUpRight } from "lucide-react";
import { useApi } from "@/hooks/use-api";
import { type Sparepart, rupiah } from "@/lib/types";
import { ErrorNotice } from "@/components/workshop/ui";

export default function SparepartsPage() {
  const parts = useApi<Sparepart[]>("/spareparts?limit=100");
  return <div>
    <div className="ws-page-heading"><div><p className="ws-eyebrow">KATALOG BENGKEL</p><h1>Suku cadang untuk servis.</h1><p>Pilih suku cadang saat membuat booking. Harga akhir terlihat sebelum Anda mengonfirmasi.</p></div></div>
    <ErrorNotice message={parts.error} />
    {parts.loading && <p>Memuat suku cadang…</p>}
    {!parts.loading && !parts.data?.length && <div className="ws-empty"><Package size={32}/><h2>Suku cadang belum tersedia</h2><p>Admin dapat menambahkan produk dari menu Suku cadang.</p></div>}
    <div className="ws-parts-grid">{parts.data?.map((part) => <article className="ws-part-card" key={part.id}>
      <div className="ws-part-art"><Package size={35} strokeWidth={1.3}/></div>
      <div className="ws-part-body"><small>{part.sku} · {part.unit}</small><h2>{part.name}</h2><strong>{rupiah(part.price)}</strong><p>{part.inStock ? "Tersedia untuk servis" : "Stok sedang habis"}</p>
      {part.inStock && <Link className="ws-button" href={`/user/booking?part=${part.id}`}>Pilih untuk booking <ArrowUpRight size={16}/></Link>}</div>
    </article>)}</div>
  </div>;
}
