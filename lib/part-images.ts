export function partImage(sku: string): string | null {
  const key = sku.toUpperCase();
  if (key === "DEMO-OLI-MOBIL") return "/images/oil-car.png";
  if (key === "DEMO-OLI-MOTOR") return "/images/oil-motorcycle.png";
  if (key === "DEMO-FILTER-OLI") return "/images/oil-filter.png";
  if (key.startsWith("OLI-")) return /MOT|AHM|GRD/.test(key) ? "/images/oil-motorcycle.png" : "/images/oil-car.png";
  if (key.startsWith("FLT-OLI")) return "/images/oil-filter.png";
  if (key.startsWith("FLT-")) return "/images/air-filter.png";
  if (key.startsWith("BUS-")) return "/images/spark-plug.png";
  if (key.startsWith("KMP-")) return "/images/brake-pad.png";
  if (key.startsWith("AKI-")) return "/images/battery.png";
  if (key.startsWith("BAN-")) return "/images/tire.png";
  if (key.startsWith("WIP-")) return "/images/wiper.png";
  if (key.startsWith("BEL-")) return "/images/belt.png";
  if (key.startsWith("ROL-")) return "/images/roller.png";
  if (/^(RAD|BRK|MIN|CLN)-/.test(key)) return "/images/fluid.png";
  return null;
}
