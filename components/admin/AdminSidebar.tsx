'use client';

import SidebarHeader from './SidebarHeader';
import SidebarNav from './SidebarNav';
import SidebarFooter from './SidebarFooter';

interface AdminSidebarProps {
  isCollapsed: boolean;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

export default function AdminSidebar({
  isCollapsed,
  isMobileOpen,
  onCloseMobile,
}: AdminSidebarProps) {
  return (
    <>
      {isMobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-slate-900/40 z-30 lg:hidden"
        />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 bg-white border-r border-slate-200/80 min-h-screen flex flex-col justify-between transition-all duration-300 shrink-0 select-none ${
          isCollapsed ? 'w-20' : 'w-64'
        } ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div>
          <SidebarHeader isCollapsed={isCollapsed} />
          <SidebarNav isCollapsed={isCollapsed} onNavigate={onCloseMobile} />
        </div>

        <SidebarFooter isCollapsed={isCollapsed} />
      </aside>
    </>
  );
}