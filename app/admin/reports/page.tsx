"use client";
import { useState } from "react";
import { useApi } from "@/hooks/use-api";
import { downloadFile, errorMessage } from "@/lib/api";
import { Outlet, localDate } from "@/lib/types";
import {
  Panel,
  Field,
  ErrorNotice,
  inputClass,
  buttonClass,
} from "@/components/workshop/ui";
export default function Reports() {
  const [outlet, setOutlet] = useState("");
  const [from, setFrom] = useState(localDate());
  const [to, setTo] = useState(localDate());
  const [format, setFormat] = useState("xlsx");
  const [type, setType] = useState("revenue");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const outlets = useApi<Outlet[]>("/admin/outlets?limit=100");
  return (
    <>
      <div className="ws-page-heading">
        <div>
          <p className="ws-eyebrow">KINERJA BENGKEL</p>
          <h1>Laporan</h1>
          <p>
            Pilih periode, outlet, dan jenis laporan untuk melihat hasil
            operasional.
          </p>
        </div>
      </div>
      <ErrorNotice message={error || outlets.error} />
      <Field label="Outlet laporan">
        <select
          className={inputClass}
          value={outlet}
          onChange={(e) => setOutlet(e.target.value)}
        >
          <option value="">Semua outlet</option>
          {outlets.data?.map((o) => (
            <option key={o.id} value={o.id}>
              {o.name}
            </option>
          ))}
        </select>
      </Field>{" "}
      <Panel title="Ekspor laporan">
        <form
          className="grid gap-3 md:grid-cols-5"
          onSubmit={async (e) => {
            e.preventDefault();
            if (busy) return;
            setBusy(true);
            setError("");
            try {
              const params = new URLSearchParams({
                from,
                to,
                type,
                format,
                ...(outlet ? { outletId: outlet } : {}),
              });
              await downloadFile(
                `/admin/reports/export?${params}`,
                `laporan.${format}`,
              );
            } catch (e) {
              setError(errorMessage(e));
            } finally {
              setBusy(false);
            }
          }}
        >
          <Field label="Dari tanggal">
            <input
              className={inputClass}
              type="date"
              required
              value={from}
              onChange={(e) => setFrom(e.target.value)}
            />
          </Field>
          <Field label="Sampai tanggal">
            <input
              className={inputClass}
              type="date"
              required
              min={from}
              value={to}
              onChange={(e) => setTo(e.target.value)}
            />
          </Field>
          <Field label="Jenis laporan">
            <select
              className={inputClass}
              value={type}
              onChange={(e) => setType(e.target.value)}
            >
              {[
                ["revenue", "Pendapatan"],
                ["bookings", "Booking"],
                ["mechanics", "Mekanik"],
                ["services", "Layanan"],
                ["stock", "Stok"],
              ].map(([v, l]) => (
                <option value={v} key={v}>
                  {l}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Format">
            <select
              className={inputClass}
              value={format}
              onChange={(e) => setFormat(e.target.value)}
            >
              {["xlsx", "csv", "pdf"].map((f) => (
                <option key={f}>{f}</option>
              ))}
            </select>
          </Field>
          <button className={`${buttonClass} self-end`} disabled={busy}>
            {busy ? "Menyiapkan…" : "Unduh laporan"}
          </button>
        </form>
      </Panel>
    </>
  );
}
