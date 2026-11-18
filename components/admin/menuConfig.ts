export interface AdminNavItem {
  title: string;
  href: string;
  icon: string;
}

export interface AdminNavGroup {
  label: string;
  items: AdminNavItem[];
}

export const dashboardNavItem: AdminNavItem = {
  title: "Dashboard",
  href: "/admin/dashboard",
  icon: "fa-table-cells-large",
};

export const adminMenuGroups: AdminNavGroup[] = [
  {
    label: "OPERASIONAL",
    items: [
      {
        title: "Kelola Booking",
        href: "/admin/bookings",
        icon: "fa-clipboard-list",
      },
      {
        title: "Layanan Servis",
        href: "/admin/services",
        icon: "fa-wrench",
      },
    ],
  },
  {
    label: "MANAJEMEN BENGKEL",
    items: [
      { title: "Staf & Pengguna", href: "/admin/staff", icon: "fa-users" },
      {
        title: "Sparepart & Stok",
        href: "/admin/spareparts",
        icon: "fa-boxes-stacked",
      },
      {
        title: "Outlet Bengkel",
        href: "/admin/outlets",
        icon: "fa-map-location-dot",
      },
    ],
  },
];
