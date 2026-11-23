"use client";
import { useState } from "react";
import { useApi } from "@/hooks/use-api";
import { dateTime } from "@/lib/types";
import { ErrorNotice } from "@/components/workshop/ui";
interface Audit {
  id: number;
  actor?: { name: string };
  action: string;
  entity: string;
  entityId: string;
  createdAt: string;
}
export default function Page() {
  const [page, setPage] = useState(1);
  const [entity, setEntity] = useState("");
  const resource = useApi<Audit[]>(
    `/admin/audit-logs?page=${page}&limit=20${entity ? `&entity=${entity}` : ""}`,
  );
  return (
    <>
      <div className="ws-page-heading">
        <div>
          <p className="ws-eyebrow">PENGAWASAN OPERASIONAL</p>
          <h1>Aktivitas sistem</h1>
          <p>
            Jejak perubahan untuk membantu penelusuran tindakan penting di
            bengkel.
          </p>
        </div>
        <select
          aria-label="Filter entitas"
          value={entity}
          onChange={(e) => {
            setEntity(e.target.value);
            setPage(1);
          }}
        >
          <option value="">Semua entitas</option>
          {["Booking", "Payment", "User", "Outlet", "Service", "Sparepart"].map(
            (e) => (
              <option key={e} value={e}>
                {e}
              </option>
            ),
          )}
        </select>
      </div>
      <ErrorNotice message={resource.error} />
      <section className="ws-panel">
        <div className="ws-table-scroll">
          <table className="ws-table">
            <thead>
              <tr>
                <th>Waktu</th>
                <th>Pengguna</th>
                <th>Tindakan</th>
                <th>Objek</th>
              </tr>
            </thead>
            <tbody>
              {resource.data?.map((a) => (
                <tr key={a.id}>
                  <td>{dateTime(a.createdAt)}</td>
                  <td>{a.actor?.name || "Sistem"}</td>
                  <td>{a.action}</td>
                  <td>
                    {a.entity} #{a.entityId}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!resource.data?.length && (
          <p className="ws-loading">
            {resource.loading
              ? "Memuat aktivitas…"
              : "Belum ada aktivitas yang sesuai filter."}
          </p>
        )}
        <div className="ws-pagination">
          <span>{resource.meta?.total ?? 0} aktivitas</span>
          <button disabled={page === 1} onClick={() => setPage(page - 1)}>
            Sebelumnya
          </button>
          <span>{page}</span>
          <button
            disabled={!resource.meta || page >= resource.meta.totalPages}
            onClick={() => setPage(page + 1)}
          >
            Berikutnya
          </button>
        </div>
      </section>
    </>
  );
}
