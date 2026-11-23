"use client";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export const authInputClass = "t-input";
export function PasswordField({
  id,
  label = "Password",
  value,
  onChange,
  autoComplete = "current-password",
  minLength,
  hint,
}: {
  id: string;
  label?: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete?: string;
  minLength?: number;
  hint?: string;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="t-field">
      <label htmlFor={id}>{label}</label>
      <div className="t-password">
        <input
          id={id}
          name={id}
          className="t-input"
          type={visible ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          required
          minLength={minLength}
          maxLength={128}
          placeholder={
            label === "Konfirmasi password"
              ? "Ulangi password Anda"
              : "Masukkan password"
          }
          aria-describedby={hint ? `${id}-hint` : undefined}
        />
        <button
          type="button"
          onClick={() => setVisible(!visible)}
          aria-label={`${visible ? "Sembunyikan" : "Tampilkan"} ${label.toLowerCase()}`}
          aria-pressed={visible}
        >
          {visible ? <EyeOff size={19} /> : <Eye size={19} />}
        </button>
      </div>
      {hint && (
        <p className="t-field-hint" id={`${id}-hint`}>
          {hint}
        </p>
      )}
    </div>
  );
}
