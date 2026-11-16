interface AdminTopbarProps {
  onToggleSidebar: () => void;
}

export default function AdminTopbar({ onToggleSidebar }: AdminTopbarProps) {
  return (
    <header className="bg-white border-b border-gray-200 px-6 lg:px-8 py-4 flex justify-between items-center shadow-2xs sticky top-0 z-10">
      <div className="flex items-center gap-3.5">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label="Buka atau Tutup Sidebar"
          className="w-9 h-9 rounded-xl border border-slate-200/80 bg-slate-50 hover:bg-slate-100 text-[#013C58] flex items-center justify-center transition-colors cursor-pointer"
        >
          <i className="fa-solid fa-bars-staggered text-sm"></i>
        </button>
        <h2 className="text-base lg:text-lg font-bold text-[#013C58]">
          Sistem Manajemen Bengkel
        </h2>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 bg-green-50 px-3 py-1.5 rounded-full border border-green-200">
          <span className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse"></span>
          <span className="text-xs font-bold text-green-700">API Terhubung</span>
        </div>
      </div>
    </header>
  );
}