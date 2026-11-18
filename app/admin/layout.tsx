"use client";

import { RequireRole } from "@/components/AuthProvider";
import { useState } from "react";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminTopbar from "@/components/admin/AdminTopbar";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const handleToggleSidebar = () => {
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setIsMobileOpen((prev) => !prev);
    } else {
      setIsCollapsed((prev) => !prev);
    }
  };

  return (
    <RequireRole roles={["ADMIN"]}>
      <div className="flex min-h-screen bg-gray-50 text-gray-800 font-sans">
        <AdminSidebar
          isCollapsed={isCollapsed}
          isMobileOpen={isMobileOpen}
          onCloseMobile={() => setIsMobileOpen(false)}
        />

        <div className="flex-1 flex flex-col min-w-0 min-h-screen">
          <AdminTopbar onToggleSidebar={handleToggleSidebar} />

          <main className="flex-1 p-6 lg:p-8 overflow-y-auto bg-gray-50">
            {children}
          </main>
        </div>
      </div>
    </RequireRole>
  );
}
