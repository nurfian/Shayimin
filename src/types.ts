import { Timestamp } from 'firebase/firestore';

export const PRODUCT_CATEGORIES = [
  'Template PPT',
  'Template CV',
  'Planner Mahasiswa',
  'Catatan Digital',
  'Template Laporan',
  'Paket Bundling Mahasiswa',
  'Layanan Custom',
] as const;

export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];

export const ORDER_STATUSES = [
  'Menunggu Pembayaran',
  'Menunggu Verifikasi',
  'Diproses',
  'Selesai',
  'Dibatalkan',
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_STATUSES = [
  'Belum Dibayar',
  'Menunggu Verifikasi',
  'Terverifikasi',
  'Ditolak',
] as const;

export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export interface PaymentMethodOption {
  id: string;
  label: string;
  group: 'Transfer Bank (Simulasi)' | 'Pembayaran Digital (Simulasi)';
  accountName: string;
  accountNumber: string;
  instructions: string;
}

export const PAYMENT_METHODS: PaymentMethodOption[] = [
  {
    id: 'bca',
    label: 'Transfer Bank BCA',
    group: 'Transfer Bank (Simulasi)',
    accountName: 'StudyKit Digital (Simulasi)',
    accountNumber: '8820 1945 2201',
    instructions: 'Simulasi transfer ke rekening BCA di atas sesuai total pesanan, lalu kirim referensi bukti pembayaran di halaman Riwayat Pesanan.',
  },
  {
    id: 'mandiri',
    label: 'Transfer Bank Mandiri',
    group: 'Transfer Bank (Simulasi)',
    accountName: 'StudyKit Digital (Simulasi)',
    accountNumber: '1320 0984 5510 2',
    instructions: 'Simulasi transfer ke rekening Mandiri di atas. Pesanan tidak langsung terverifikasi sampai dikonfirmasi admin.',
  },
  {
    id: 'bni',
    label: 'Transfer Bank BNI',
    group: 'Transfer Bank (Simulasi)',
    accountName: 'StudyKit Digital (Simulasi)',
    accountNumber: '0944 2180 77',
    instructions: 'Simulasi transfer ke rekening BNI di atas, kemudian masukkan nomor referensi transfer untuk verifikasi admin.',
  },
  {
    id: 'qris',
    label: 'QRIS (Simulasi)',
    group: 'Pembayaran Digital (Simulasi)',
    accountName: 'StudyKit Store — QRIS Simulasi',
    accountNumber: 'NMID: ID102938475601',
    instructions: 'Mode simulasi pembayaran QRIS. Tidak ada penagihan sungguhan. Masukkan kode referensi simulasi setelah membuat pesanan.',
  },
  {
    id: 'gopay',
    label: 'GoPay (Simulasi)',
    group: 'Pembayaran Digital (Simulasi)',
    accountName: 'StudyKit Digital (Simulasi)',
    accountNumber: '0812-3456-7890',
    instructions: 'Mode simulasi dompet digital GoPay. Tidak memproses saldo sungguhan.',
  },
  {
    id: 'ovo',
    label: 'OVO (Simulasi)',
    group: 'Pembayaran Digital (Simulasi)',
    accountName: 'StudyKit Digital (Simulasi)',
    accountNumber: '0812-3456-7890',
    instructions: 'Mode simulasi dompet digital OVO. Tidak memproses saldo sungguhan.',
  },
  {
    id: 'dana',
    label: 'DANA (Simulasi)',
    group: 'Pembayaran Digital (Simulasi)',
    accountName: 'StudyKit Digital (Simulasi)',
    accountNumber: '0812-3456-7890',
    instructions: 'Mode simulasi dompet digital DANA. Tidak memproses saldo sungguhan.',
  },
];

export const ADMIN_EMAIL = 'shayiminnurfian@gmail.com';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  whatsapp: string;
  role: 'customer';
  createdAt?: Timestamp | Date | null;
  updatedAt?: Timestamp | Date | null;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  category: ProductCategory;
  price: number;
  originalPrice?: number;
  shortDescription: string;
  description: string;
  benefits: string[];
  fileFormat: string;
  howToUse: string;
  digitalFileUrl: string;
  imageUrl: string;
  mockupVariant?: string;
  isCustomOrder?: boolean;
  isBestSeller: boolean;
  isNewest: boolean;
  isFeatured: boolean;
  active: boolean;
  createdAt?: Timestamp | Date | null;
  updatedAt?: Timestamp | Date | null;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerWhatsapp: string;
  itemsSummary: string;
  itemCount: number;
  subtotal: number;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  paymentProofRef: string;
  customerNote: string;
  adminNote: string;
  createdAt?: Timestamp | Date | null;
  updatedAt?: Timestamp | Date | null;
}

export interface OrderItem {
  id: string;
  orderId: string;
  userId: string;
  productId: string;
  productName: string;
  category: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  fileFormat: string;
  digitalFileUrl: string;
  imageUrl: string;
  createdAt?: Timestamp | Date | null;
}

export interface PaymentRecord {
  id: string;
  orderId: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  amount: number;
  method: string;
  status: PaymentStatus;
  proofRef: string;
  verifiedBy: string;
  createdAt?: Timestamp | Date | null;
  updatedAt?: Timestamp | Date | null;
}

export interface SiteContent {
  bannerTitle: string;
  bannerSubtitle: string;
  promoNotice: string;
  promoEnabled: boolean;
  storeName: string;
  storeTagline: string;
  storeSlogan: string;
  aboutTitle: string;
  aboutBody: string;
  contactEmail: string;
  contactWhatsapp: string;
  instagramHandle: string;
  tiktokHandle: string;
  updatedAt?: Timestamp | Date | null;
}

export interface FeedbackItem {
  id: string;
  userId: string;
  name: string;
  role: string;
  rating: number;
  message: string;
  createdAt?: Timestamp | Date | null;
}

export interface ChatThread {
  id: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  productId: string;
  productName: string;
  lastMessage: string;
  lastSender: 'customer' | 'admin';
  unreadByAdmin: boolean;
  unreadByCustomer: boolean;
  createdAt?: Timestamp | Date | null;
  updatedAt?: Timestamp | Date | null;
}

export interface ChatMessage {
  id: string;
  chatId: string;
  senderId: string;
  senderName: string;
  senderRole: 'customer' | 'admin';
  text: string;
  createdAt?: Timestamp | Date | null;
}

export type AppRoute =
  | { page: 'home' }
  | { page: 'catalog'; category?: ProductCategory | 'Semua' }
  | { page: 'product'; productId: string }
  | { page: 'checkout' }
  | { page: 'orders'; highlightOrderId?: string }
  | { page: 'about' }
  | { page: 'contact' }
  | { page: 'faq' }
  | { page: 'help' }
  | { page: 'privacy' }
  | { page: 'terms' }
  | { page: 'admin'; tab?: 'overview' | 'orders' | 'products' | 'chats' | 'customers' | 'content' };

export const EMAIL_REGEX = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
export const ID_REGEX = /^[a-zA-Z0-9_\-]+$/;

export function formatIDR(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Number.isFinite(amount) ? amount : 0);
}

export function formatDateID(value: Timestamp | Date | string | null | undefined): string {
  if (!value) return 'Baru saja';
  const date =
    value instanceof Date
      ? value
      : typeof value === 'object' && 'toDate' in value && typeof value.toDate === 'function'
      ? value.toDate()
      : new Date(value as string);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatShortDate(value: Timestamp | Date | string | null | undefined): string {
  if (!value) return '—';
  const date =
    value instanceof Date
      ? value
      : typeof value === 'object' && 'toDate' in value && typeof value.toDate === 'function'
      ? value.toDate()
      : new Date(value as string);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
  }).format(date);
}

export function toJsDate(value: Timestamp | Date | string | null | undefined): Date | null {
  if (!value) return null;
  if (value instanceof Date) return value;
  if (typeof value === 'object' && 'toDate' in value && typeof value.toDate === 'function') {
    return value.toDate();
  }
  const d = new Date(value as string);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function generateOrderNumber(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `SK-${y}${m}${d}-${rand}`;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 120);
}

export function sanitizeWhatsapp(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (!digits || digits === '6281234567890' || digits === '081234567890') {
    return '628134867135';
  }
  if (digits.startsWith('0')) return '62' + digits.slice(1);
  if (digits.startsWith('62')) return digits;
  return '62' + digits;
}
