import Link from 'next/link';

interface SidebarFooterProps {
  isCollapsed: boolean;
}

export default function SidebarFooter({ isCollapsed }: SidebarFooterProps) {
  return (
    <div className="p-3.5 border-t border-slate-100 space-y-2.5">
      {!isCollapsed && (
        <div className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-100">
          <span className="block text-[10px] text-slate-400">
            Login sebagai:
          </span>
          <span className="text-xs font-bold text-[#013C58]">Super Admin</span>
        </div>
      )}

      <Link
        href="/login"
        className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors ${
          isCollapsed ? 'justify-center' : ''
        }`}
      >
        <div className="w-7 h-7 rounded-full bg-[#013C58] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
          A
        </div>
        {!isCollapsed && <span>Keluar</span>}
      </Link>
    </div>
  );
}