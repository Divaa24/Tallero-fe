interface SidebarHeaderProps {
  isCollapsed: boolean;
}

export default function SidebarHeader({ isCollapsed }: SidebarHeaderProps) {
  return (
    <div className="relative">
      {/* Blok Gradient Utama */}
      <div
        style={{
          background: 'linear-gradient(135deg, #013C58 0%, #00537A 100%)',
        }}
        className={`pt-5 pb-4 text-white flex items-center ${
          isCollapsed ? 'justify-center px-2' : 'px-5 gap-3'
        }`}
      >
        <div className="w-11 h-11 rounded-full bg-white shadow-md flex items-center justify-center shrink-0">
          <i className="fa-solid fa-gear text-[#013C58] text-lg"></i>
        </div>

        {!isCollapsed && (
          <div className="min-w-0">
            <span className="block text-base font-extrabold tracking-tight text-white leading-none">
              TALLERO
            </span>
            <span className="block text-[10px] font-semibold uppercase tracking-widest text-[#A8E8F9] mt-1">
              ADMIN PANEL
            </span>
          </div>
        )}
      </div>

      {/* Lengkungan Bawah Header */}
      <svg
        viewBox="0 0 260 22"
        preserveAspectRatio="none"
        className="w-full h-4 block -mt-px"
      >
        <path d="M0,0 L260,0 L260,4 Q130,24 0,4 Z" fill="#00537A" />
      </svg>
    </div>
  );
}