import React, { useEffect, useRef, useState } from 'react';
import { collection, limit, onSnapshot, orderBy, query } from 'firebase/firestore';
import {
  ArrowLeft,
  FileEdit,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  MessageCircle,
  Package,
  ShieldAlert,
  ShoppingCart,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { ADMIN_EMAIL, AppRoute, ChatThread, Order } from '../../types';
import { AdminChats } from './AdminChats';
import { AdminContent, AdminCustomers } from './AdminCustomersAndContent';
import { AdminOrders } from './AdminOrders';
import { AdminOverview } from './AdminOverview';
import { AdminProducts } from './AdminProducts';

type AdminTab = 'overview' | 'orders' | 'products' | 'chats' | 'customers' | 'content';

interface AdminDashboardProps {
  initialTab?: AdminTab;
  navigate: (next: AppRoute) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  initialTab = 'overview',
  navigate,
}) => {
  const { user, authReady, isAdmin, loginWithGoogle, logout, authLoading } = useAuth();
  const { showToast } = useStore();
  const [activeTab, setActiveTab] = useState<AdminTab>(initialTab);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [chats, setChats] = useState<ChatThread[]>([]);
  const [loadingChats, setLoadingChats] = useState(true);
  const [liveConnected, setLiveConnected] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [ordersError, setOrdersError] = useState('');
  const [externalSelectedOrder, setExternalSelectedOrder] = useState<Order | null>(null);
  const seenOrderIdsRef = useRef<Set<string> | null>(null);
  const seenChatIdsRef = useRef<Set<string> | null>(null);

  const handleAdminGoogleLogin = async () => {
    setLoginError('');
    try {
      const signedIn = await loginWithGoogle();
      if (signedIn) {
        showToast(`Berhasil masuk sebagai ${signedIn.email}.`, 'success');
      }
    } catch (error) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code: unknown }).code)
          : '';
      const rawMsg = error instanceof Error ? error.message : String(error);
      if (code === 'auth/unauthorized-domain' || rawMsg.includes('unauthorized-domain')) {
        const host = typeof window !== 'undefined' ? window.location.hostname : '';
        setLoginError(
          `Domain publik "${host}" belum diizinkan di Firebase Authentication. Tambahkan domain ini di Firebase Console → Authentication → Settings → Authorized domains, lalu coba masuk lagi.`
        );
      } else if (code === 'auth/popup-blocked' || rawMsg.includes('popup-blocked')) {
        setLoginError(
          'Jendela login Google diblokir oleh browser. Izinkan pop-up untuk situs ini lalu klik tombol login lagi.'
        );
      } else if (code === 'auth/network-request-failed' || rawMsg.includes('network-request-failed')) {
        setLoginError('Koneksi jaringan terputus saat menghubungi Google Sign-In. Periksa internet Anda lalu coba lagi.');
      } else {
        setLoginError(`Gagal masuk dengan Google: ${rawMsg}`);
      }
    }
  };

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  // Real-time orders listener ONLY when authenticated admin
  useEffect(() => {
    if (!authReady || !user || !isAdmin) {
      setOrders([]);
      setLiveConnected(false);
      setLoadingOrders(false);
      seenOrderIdsRef.current = null;
      return;
    }

    setLoadingOrders(true);
    setOrdersError('');
    const path = 'orders';
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(200));

    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({ ...(d.data() as Order), id: d.id }));
        setOrders(list);
        setLiveConnected(true);
        setOrdersError('');
        setLoadingOrders(false);

        if (seenOrderIdsRef.current === null) {
          seenOrderIdsRef.current = new Set(list.map((o) => o.id));
        } else {
          for (const order of list) {
            if (!seenOrderIdsRef.current.has(order.id)) {
              seenOrderIdsRef.current.add(order.id);
              showToast(
                `Pesanan baru masuk: ${order.orderNumber} dari ${order.customerName}!`,
                'success'
              );
            }
          }
        }
      },
      (error) => {
        setLiveConnected(false);
        setLoadingOrders(false);
        const msg = error instanceof Error ? error.message : String(error);
        setOrdersError(
          msg.includes('permission')
            ? 'Akses data pesanan ditolak oleh aturan Firestore. Pastikan akun admin sudah terverifikasi email dan rules terbaru telah dipublikasikan.'
            : `Gagal memuat pesanan real-time: ${msg}`
        );
        try {
          handleFirestoreError(error, OperationType.LIST, path);
        } catch {
          // Already logged inside handleFirestoreError and surfaced via ordersError banner
        }
      }
    );

    return unsubscribe;
  }, [authReady, user, isAdmin, showToast]);

  // Real-time chats listener for custom orders
  useEffect(() => {
    if (!authReady || !user || !isAdmin) {
      setChats([]);
      setLoadingChats(false);
      seenChatIdsRef.current = null;
      return;
    }

    setLoadingChats(true);
    const q = query(collection(db, 'chats'), orderBy('updatedAt', 'desc'), limit(100));
    return onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({ ...(d.data() as ChatThread), id: d.id }));
        setChats(list);
        setLoadingChats(false);

        if (seenChatIdsRef.current === null) {
          seenChatIdsRef.current = new Set(list.map((c) => c.id));
        } else {
          for (const ch of list) {
            if (!seenChatIdsRef.current.has(ch.id)) {
              seenChatIdsRef.current.add(ch.id);
              showToast(`Chat custom baru dari ${ch.customerName} (${ch.productName}).`, 'info');
            }
          }
        }
      },
      () => {
        setLoadingChats(false);
      }
    );
  }, [authReady, user, isAdmin, showToast]);

  // Dedicated Admin Login Screen
  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center p-6">
        <div className="text-sm text-[#5B526E]">Memeriksa izin administrator...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-white border border-[#E4DCF2] rounded-2xl p-8 space-y-6">
          <div className="space-y-2">
            <div className="w-11 h-11 rounded-xl bg-[#F3EFFB] flex items-center justify-center mb-3">
              <Lock className="w-5 h-5 text-[#6D4AFF]" />
            </div>
            <p className="text-xs font-medium text-[#6D4AFF]">Portal Administrator</p>
            <h1 className="font-display text-3xl font-semibold text-[#1F192E]">
              Login Admin StudyKit
            </h1>
            <p className="text-sm text-[#5B526E] leading-relaxed">
              Masuk menggunakan akun Google administrator berwenang untuk mengelola pesanan, produk, pelanggan, dan konten toko.
            </p>
          </div>

          {loginError && (
            <div className="p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B] leading-relaxed break-words">
              {loginError}
            </div>
          )}

          <button
            onClick={() => void handleAdminGoogleLogin()}
            disabled={authLoading}
            className="w-full py-3 rounded-lg bg-[#6D4AFF] text-white text-sm font-medium hover:bg-[#5835EC] disabled:opacity-60 transition-colors"
          >
            {authLoading ? 'Menghubungkan...' : 'Masuk dengan Google Admin'}
          </button>

          <button
            onClick={() => navigate({ page: 'home' })}
            className="w-full py-2 text-xs font-medium text-[#5B526E] hover:text-[#1F192E] inline-flex items-center justify-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Halaman Pelanggan</span>
          </button>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-white border border-[#E4DCF2] rounded-2xl p-8 space-y-5 text-center">
          <div className="w-12 h-12 rounded-xl bg-[#FEF2F2] flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6 text-[#991B1B]" />
          </div>
          <h1 className="font-display text-2xl font-semibold text-[#1F192E]">Akses Dibatasi</h1>
          <p className="text-sm text-[#5B526E] leading-relaxed">
            Akun <span className="font-medium text-[#1F192E]">{user.email}</span> tidak memiliki izin administrator. Halaman ini hanya dapat diakses oleh admin resmi ({ADMIN_EMAIL} atau UID terdaftar di koleksi <code className="font-mono text-xs">/admins</code>).
          </p>
          <div className="flex flex-col gap-2.5 pt-2">
            <button
              onClick={() => navigate({ page: 'home' })}
              className="w-full py-2.5 rounded-lg bg-[#6D4AFF] text-white text-sm font-medium hover:bg-[#5835EC]"
            >
              Kembali ke Toko
            </button>
            <button
              onClick={async () => {
                await logout();
                await handleAdminGoogleLogin();
              }}
              className="w-full py-2.5 rounded-lg border border-[#E4DCF2] text-sm font-medium text-[#1F192E] hover:bg-[#F3EFFB]"
            >
              Ganti Akun
            </button>
          </div>
          {loginError && (
            <div className="p-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B] leading-relaxed break-words text-left">
              {loginError}
            </div>
          )}
        </div>
      </div>
    );
  }

  const navItems: { id: AdminTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'overview', label: 'Ringkasan', icon: <LayoutDashboard className="w-4 h-4" /> },
    {
      id: 'orders',
      label: 'Manajemen Pesanan',
      icon: <ShoppingCart className="w-4 h-4" />,
      badge: orders.filter(
        (o) => o.status === 'Menunggu Pembayaran' || o.status === 'Menunggu Verifikasi'
      ).length,
    },
    { id: 'products', label: 'Manajemen Produk', icon: <Package className="w-4 h-4" /> },
    {
      id: 'chats',
      label: 'Chat Pelanggan',
      icon: <MessageCircle className="w-4 h-4" />,
      badge: chats.filter((c) => c.unreadByAdmin).length,
    },
    { id: 'customers', label: 'Manajemen Pelanggan', icon: <Users className="w-4 h-4" /> },
    { id: 'content', label: 'Manajemen Konten', icon: <FileEdit className="w-4 h-4" /> },
  ];

  const tabTitles: Record<AdminTab, string> = {
    overview: 'Dashboard Utama',
    orders: 'Manajemen Pesanan',
    products: 'Manajemen Produk',
    chats: 'Chat Pesanan Custom',
    customers: 'Manajemen Pelanggan',
    content: 'Manajemen Konten',
  };

  const selectTab = (tab: AdminTab) => {
    setActiveTab(tab);
    setSidebarOpen(false);
    navigate({ page: 'admin', tab });
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 bg-white border-r border-[#E4DCF2] flex-col sticky top-0 h-screen">
        <div className="h-16 px-6 border-b border-[#EFEAF7] flex items-center gap-2.5">
          <span className="w-6 h-6 rounded-md bg-[#6D4AFF] text-white inline-flex items-center justify-center text-xs font-bold">
            S
          </span>
          <span className="font-display text-lg font-semibold text-[#1F192E]">StudyKit Admin</span>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => selectTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#F3EFFB] text-[#3A2298]'
                    : 'text-[#5B526E] hover:bg-[#FAF8F5] hover:text-[#1F192E]'
                }`}
              >
                <span className="inline-flex items-center gap-2.5">
                  {item.icon}
                  <span className="whitespace-nowrap">{item.label}</span>
                </span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="font-mono text-[11px] font-semibold text-[#6D4AFF] tabular-nums">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#EFEAF7] space-y-1">
          <button
            onClick={() => navigate({ page: 'home' })}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-lg text-xs font-medium text-[#5B526E] hover:bg-[#FAF8F5] hover:text-[#1F192E]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Lihat Toko Pelanggan</span>
          </button>
          <button
            onClick={async () => {
              await logout();
              navigate({ page: 'home' });
            }}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-lg text-xs font-medium text-[#991B1B] hover:bg-[#FEF2F2]"
          >
            <LogOut className="w-4 h-4" />
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#1F192E]/40"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-64 bg-white h-full border-r border-[#E4DCF2] flex flex-col">
            <div className="h-16 px-5 border-b border-[#EFEAF7] flex items-center justify-between">
              <span className="font-display text-lg font-semibold text-[#1F192E]">StudyKit Admin</span>
              <button onClick={() => setSidebarOpen(false)} className="p-1.5 text-[#5B526E]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-4 space-y-1">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => selectTab(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium ${
                    activeTab === item.id ? 'bg-[#F3EFFB] text-[#3A2298]' : 'text-[#5B526E]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    {item.icon}
                    <span>{item.label}</span>
                  </span>
                </button>
              ))}
            </nav>
            <div className="p-4 border-t border-[#EFEAF7] space-y-1">
              <button
                onClick={() => navigate({ page: 'home' })}
                className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-[#5B526E]"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Lihat Toko Pelanggan</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-md border-b border-[#E4DCF2] px-5 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-[#1F192E] hover:bg-[#F3EFFB]"
              aria-label="Menu admin"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-semibold text-[#1F192E] truncate">
                {tabTitles[activeTab]}
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            {liveConnected && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#166534] whitespace-nowrap">
                <span className="w-2 h-2 rounded-full bg-[#16A34A] animate-pulse" aria-hidden="true" />
                <span className="hidden sm:inline">Terhubung Real-Time</span>
              </span>
            )}
            <span className="hidden md:inline text-xs text-[#5B526E] truncate max-w-[200px]">
              {user.email}
            </span>
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-8 max-w-[1400px] w-full">
          {ordersError && (
            <div className="mb-5 p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B] leading-relaxed">
              {ordersError}
            </div>
          )}
          {activeTab === 'overview' && (
            <AdminOverview
              orders={orders}
              loadingOrders={loadingOrders}
              onSelectTab={selectTab}
              onOpenOrder={(order) => {
                setExternalSelectedOrder(order);
                setActiveTab('orders');
              }}
            />
          )}
          {activeTab === 'orders' && (
            <AdminOrders
              orders={orders}
              loading={loadingOrders}
              externalSelectedOrder={externalSelectedOrder}
              onClearExternalOrder={() => setExternalSelectedOrder(null)}
            />
          )}
          {activeTab === 'products' && <AdminProducts />}
          {activeTab === 'chats' && <AdminChats threads={chats} loading={loadingChats} />}
          {activeTab === 'customers' && <AdminCustomers orders={orders} />}
          {activeTab === 'content' && <AdminContent />}
        </main>
      </div>
    </div>
  );
};
