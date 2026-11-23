import Link from "next/link";

export function Brand({ light = false }: { light?: boolean }) {
  return (
    <Link
      href="/"
      aria-label="Tallero — beranda"
      className={`t-brand ${light ? "t-brand-light" : ""}`}
    >
      <svg viewBox="0 0 44 44" fill="none" aria-hidden="true">
        <rect
          width="44"
          height="44"
          rx="12"
          fill={light ? "#F4B43C" : "#083D50"}
        />
        <path
          d="M10 11h24v7h-8v16h-8V18h-8z"
          fill={light ? "#083D50" : "#F4B43C"}
        />
        <path
          d="M21.2 23h1.6v4h-1.6zm0 7h1.6v4h-1.6z"
          fill={light ? "#F4B43C" : "#083D50"}
        />
      </svg>
      <span className="t-brand-text">
        TALLERO<span>AUTO SERVICE</span>
      </span>
    </Link>
  );
}
