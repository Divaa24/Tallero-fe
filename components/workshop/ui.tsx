"use client";
import {
  Children,
  cloneElement,
  isValidElement,
  useId,
  type ReactElement,
} from "react";
import Link from "next/link";
export const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-700";
export const buttonClass =
  "rounded-xl bg-[#013C58] px-4 py-2 text-sm font-semibold text-white hover:bg-[#00537A] disabled:opacity-50 disabled:cursor-not-allowed";
export function ErrorNotice({ message }: { message: string }) {
  return message ? (
    <p
      role="alert"
      className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
    >
      {message}
    </p>
  ) : null;
}
export function Panel({
  title,
  children,
  collapsible = false,
}: {
  collapsible?: boolean;
  title: string;
  children: React.ReactNode;
}) {
  if (collapsible)
    return (
      <details
        className="ws-panel ws-disclosure"
        open={title.startsWith("Edit") || undefined}
      >
        <summary>{title}</summary>
        {children}
      </details>
    );
  return (
    <section className="ws-panel space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-bold text-[#013C58]">{title}</h2>
      {children}
    </section>
  );
}
export function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  const id = useId();
  return (
    <div className="block space-y-1 text-sm text-slate-600">
      <label htmlFor={id}>{label}</label>
      {Children.map(children, (child) =>
        isValidElement(child) &&
        typeof child.type === "string" &&
        ["input", "select", "textarea"].includes(child.type)
          ? cloneElement(child as ReactElement<{ id?: string }>, { id })
          : child,
      )}
    </div>
  );
}
export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="py-5 text-sm text-slate-500">{children}</p>;
}
export function AccountLinks() {
  return (
    <div className="flex flex-wrap gap-4 text-sm">
      <Link href="/user/dashboard">Portal pelanggan</Link>
      <Link href="/change-password">Ganti password</Link>
    </div>
  );
}
