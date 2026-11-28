export type Role = "CUSTOMER" | "MECHANIC" | "ADMIN";
export interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: Role;
  outletId?: number;
  mustChangePassword: boolean;
  avatarUrl?: string;
  address?: string | null;
}
export interface Envelope<T> {
  success: true;
  data: T;
  meta?: { page: number; limit: number; total: number; totalPages: number };
}
export interface Category {
  id: number;
  name: string;
}
export interface Service {
  id: number;
  name: string;
  categoryId: number;
  category: Category;
  description?: string;
  price: number;
  estimatedMinutes: number;
  vehicleType?: "CAR" | "MOTORCYCLE" | null;
  badge?: string;
  imageUrl?: string;
  checklist?: string[];
  isActive: boolean;
}
export interface Outlet {
  id: number;
  name: string;
  address: string;
  phone?: string;
  managerName?: string;
  latitude: number;
  longitude: number;
  openTime: string;
  closeTime: string;
  openDays: number[];
  slotMinutes: number;
  slotCapacity: number;
  timezone: string;
  isActive: boolean;
}
export interface Sparepart {
  id: number;
  sku: string;
  name: string;
  price: number;
  unit: string;
  inStock: boolean;
}
export interface Vehicle {
  id: number;
  plateNumber: string;
  brand: string;
  model: string;
  type: "CAR" | "MOTORCYCLE";
  year: number;
  lastOdometerKm?: number;
}
export type BookingStatus =
  | "PENDING"
  | "CHECKED_IN"
  | "IN_PROGRESS"
  | "WAITING_APPROVAL"
  | "READY_FOR_PICKUP"
  | "COMPLETED"
  | "CANCELLED"
  | "NO_SHOW";
export interface BookingItem {
  id: number;
  type: "SERVICE" | "SPAREPART";
  nameSnapshot: string;
  quantity: number;
  subtotal: number;
  approvalStatus: "APPROVED" | "PENDING_APPROVAL" | "REJECTED";
}
export interface Booking {
  id: number;
  code: string;
  status: BookingStatus;
  customerId: number;
  customer?: { id: number; name: string; phone?: string };
  vehicle: Vehicle;
  outlet: Outlet;
  outletId: number;
  mechanicId?: number;
  mechanic?: { id: number; name: string };
  items: BookingItem[];
  scheduledAt: string;
  queueNumber?: number;
  total: number;
  paymentStatus: "PAID" | "UNPAID";
  invoiceNumber?: string;
  completedAt?: string;
  readyAt?: string;
  review?: { id: number; rating: number; comment?: string } | null;
  odometerKm?: number;
  staffNotes?: string;
  customerNotes?: string;
}
export interface Slot {
  start: string;
  end: string;
  time: string;
  status: "AVAILABLE" | "LIMITED" | "FULL" | "CLOSED" | "PAST";
  remaining: number;
}
export interface Notification {
  id: number;
  title: string;
  body: string;
  readAt?: string;
}
export interface Payment {
  id: number;
  orderId: string;
  amount: number;
  status: string;
  type: "INVOICE" | "TIP";
  method: string;
  redirectUrl?: string;
    expiresAt?: string | null;
}
export const statusLabels: Record<BookingStatus, string> = {
  PENDING: "Terjadwal",
  CHECKED_IN: "Sudah check-in",
  IN_PROGRESS: "Dikerjakan",
  WAITING_APPROVAL: "Menunggu persetujuan",
  READY_FOR_PICKUP: "Siap diambil",
  COMPLETED: "Selesai",
  CANCELLED: "Dibatalkan",
  NO_SHOW: "Tidak hadir",
};
export const rupiah = (value: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
export const dateTime = (value: string) =>
  new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Jakarta",
  }).format(new Date(value));
export const localDate = (value = new Date()) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(value);
