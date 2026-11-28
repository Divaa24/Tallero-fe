"use client";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { Package, ArrowUpRight } from "lucide-react";
import { useApi } from "@/hooks/use-api";
import { type Sparepart, rupiah } from "@/lib/types";
import { ErrorNotice } from "@/components/workshop/ui";
import { partImage } from "@/lib/part-images";

export default function SparepartsPage() {
  const parts = useApi<Sparepart[]>("/spareparts?limit=100");
  const [search, setSearch] = useState("");
  const [visible, setVisible] = useState(8);
  const filtered = (parts.data ?? []).filter((part) => `${part.name} ${part.sku}`.toLowerCase().includes(search.toLowerCase()));
  return <div>
    <div className="ws-page-heading"><div><p className="ws-eyebrow">KATALOG BENGKEL</p><h1>Sparepart untuk kendaraan Anda.</h1><p>Pilih barang yang diperlukan, lalu tentukan kendaraan, layanan pemasangan, dan jadwal kedatangan.</p></div></div>
    <ErrorNotice message={parts.error} />
    <label className="ws-parts-search">Cari sparepart<input value={search} onChange={(event) => { setSearch(event.target.value); setVisible(8); }} placeholder="Contoh: oli, filter, ban" /></label>
    {parts.loading && <p>Memuat suku cadang…</p>}
    {!parts.loading && !parts.data?.length && <div className="ws-empty"><Package size={32}/><h2>Suku cadang belum tersedia</h2><p>Admin dapat menambahkan produk dari menu Suku cadang.</p></div>}
    {!parts.loading && parts.data?.length && !filtered.length && <p className="ws-empty">Barang yang dicari belum tersedia.</p>}
    <div className="ws-parts-grid">{filtered.slice(0, visible).map((part) => <article className="ws-part-card" key={part.id}>
      <div className="ws-part-art">{partImage(part.sku, part.name) ? <Image src={partImage(part.sku, part.name)!} alt={`Ilustrasi ${part.name}`} fill sizes="(max-width: 640px) 100vw, 280px" /> : <Package size={35} strokeWidth={1.3}/>}</div>
      <div className="ws-part-body"><small>{part.sku} · {part.unit}</small><h2>{part.name}</h2><strong>{rupiah(part.price)}</strong><p>{part.inStock ? "Tersedia untuk servis" : "Stok sedang habis"}</p>
      {part.inStock && <Link className="ws-button" href={`/user/booking?part=${part.id}`}>Pilih dan jadwalkan <ArrowUpRight size={16}/></Link>}</div>
    </article>)}</div>
    {filtered.length > visible && <button className="ws-button-secondary ws-parts-more" onClick={() => setVisible(visible + 8)}>Lihat barang lainnya ({filtered.length - visible})</button>}
  </div>;
}
