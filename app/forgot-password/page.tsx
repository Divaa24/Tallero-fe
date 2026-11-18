import { Suspense } from "react";
import AuthForm from "@/components/AuthForm";
export default function Page() {
  return (
    <Suspense fallback={<p className="p-8">Memuat…</p>}>
      <AuthForm kind="forgot-password" />
    </Suspense>
  );
}
