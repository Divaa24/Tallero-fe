'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { adminMenuGroups, dashboardNavItem } from './menuConfig';

interface SidebarNavProps {
  isCollapsed: boolean;
  onNavigate?: () => void;
}

export default function SidebarNav({
  isCollapsed,
  onNavigate,
}: SidebarNavProps) {
  const pathname = usePathname();
  const isDashboardActive = pathname === dashboardNavItem.href;

  return (
    <nav className="px-3.5 pt-3 pb-4 space-y-5">
      {/* Menu Utama: Dashboard */}
      <Link
        href={dashboardNavItem.href}
        onClick={onNavigate}
        className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-semibold transition-all ${
          isDashboardActive
            ? 'bg-[#013C58] text-white shadow-md shadow-[#013C58]/20'
            : 'text-slate-600 hover:bg-slate-50 hover:text-[#013C58]'
        } ${isCollapsed ? 'justify-center px-0' : ''}`}
      >
        {isDashboardActive && !isCollapsed && (
          <span className="w-1 h-4 rounded-full bg-[#F5A201] -ml-1 shrink-0"></span>
        )}
        <i
          className={`fa-solid ${dashboardNavItem.icon} text-sm ${
            isDashboardActive ? 'text-white' : 'text-[#00537A]'
          }`}
        ></i>
        {!isCollapsed && <span>{dashboardNavItem.title}</span>}
      </Link>

      {/* Grup Kategori */}
      {adminMenuGroups.map((group) => (
        <div key={group.label} className="space-y-1.5">
          {!isCollapsed ? (
            <p className="text-center text-[10px] font-bold uppercase tracking-[0.14em] text-[#00537A]/70 pb-1">
              {group.label}
            </p>
          ) : (
            <div className="border-t border-slate-100 my-2"></div>
          )}

          {group.items.map((item) => {
            const isActive = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-[#013C58] text-white font-semibold shadow-md shadow-[#013C58]/20'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-[#013C58]'
                } ${isCollapsed ? 'justify-center px-0' : ''}`}
              >
                {isActive && !isCollapsed && (
                  <span className="w-1 h-4 rounded-full bg-[#F5A201] -ml-1 shrink-0"></span>
                )}
                <i
                  className={`fa-solid ${item.icon} w-4 text-center text-sm ${
                    isActive ? 'text-white' : 'text-[#00537A]'
                  }`}
                ></i>
                {!isCollapsed && <span>{item.title}</span>}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}