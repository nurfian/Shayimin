import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  LogOut,
  Menu,
  MessageSquareText,
  Package,
  Search,
  ShieldCheck,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useChat } from '../context/ChatContext';
import { useStore } from '../context/StoreContext';
import { BRAND_LOGO } from '../data/seedData';
import { AppRoute, PRODUCT_CATEGORIES } from '../types';

interface NavbarProps {
  route: AppRoute;
  navigate: (next: AppRoute) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ route, navigate }) => {
  const { user, profile, isAdmin, openAuthModal, logout } = useAuth();
  const { itemCount, openCart } = useCart();
  const { openChat } = useChat();
  const { siteContent, showToast } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const catRef = useRef<HTMLDivElement>(null);
  const accRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (catRef.current && !catRef.current.contains(e.target as Node)) setCatOpen(false);
      if (accRef.current && !accRef.current.contains(e.target as Node)) setAccountOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const go = (next: AppRoute) => {
    navigate(next);
    setMobileOpen(false);
    setCatOpen(false);
    setAccountOpen(false);
  };

  const handleLogout = async () => {
    await logout();
    setAccountOpen(false);
    showToast('Anda telah keluar dari akun StudyKit.', 'info');
    if (route.page === 'admin' || route.page === 'orders') {
      navigate({ page: 'home' });
    }
  };

  const navLinkClass = (active: boolean) =>
    `text-sm font-medium whitespace-nowrap shrink-0 transition-colors py-1 border-b-2 ${
      active
        ? 'text-[#392B58] border-[#392B58] font-semibold'
        : 'text-[#594780] border-transparent hover:text-[#392B58] hover:border-[#392B58]/40'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-[#E6DEF7]/95 backdrop-blur-md border-b-2 border-[#392B58]">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Chunky Brand Wordmark */}
        <button
          onClick={() => go({ page: 'home' })}
          className="font-chunky text-2xl font-bold tracking-tight text-[#392B58] whitespace-nowrap shrink-0 uppercase flex items-center gap-2.5 hover:scale-[1.03] active:scale-[0.98] transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#392B58] rounded-xl"
          aria-label="StudyKit Beranda"
        >
          <span className="w-9 h-9 rounded-xl border-2 border-[#392B58] bg-[#FBF7FE] shadow-[2px_2px_0_#392B58] overflow-hidden shrink-0 inline-flex items-center justify-center">
            <img
              src={BRAND_LOGO}
              alt="Logo StudyKit"
              className="w-full h-full object-cover scale-[1.95]"
            />
          </span>
          <span className="inline-flex items-center">
            <span>{siteContent.storeName || 'StudyKit'}</span>
            <span className="text-[#D473B1]">.</span>
          </span>
        </button>

        {/* Zone 2: Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-7" aria-label="Navigasi Utama">
          <button onClick={() => go({ page: 'home' })} className={navLinkClass(route.page === 'home')}>
            Beranda
          </button>
          <button onClick={() => go({ page: 'catalog', category: 'Semua' })} className={navLinkClass(route.page === 'catalog')}>
            Produk
          </button>
          <div className="relative" ref={catRef}>
            <button
              onClick={() => setCatOpen((v) => !v)}
              className={`inline-flex items-center gap-1 ${navLinkClass(false)}`}
              aria-expanded={catOpen}
            >
              <span>Kategori</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${catOpen ? 'rotate-180' : ''}`} />
            </button>
            {catOpen && (
              <div className="absolute left-0 top-full mt-2.5 w-60 bg-[#FAF7FF] border-2 border-[#392B58] rounded-2xl shadow-[5px_5px_0_#392B58] py-2 animate-scale-up z-50">
                <button
                  onClick={() => go({ page: 'catalog', category: 'Semua' })}
                  className="w-full text-left px-4 py-2 text-sm text-[#392B58] font-semibold hover:bg-[#DFD6F4] transition-colors"
                >
                  Semua Kategori
                </button>
                <div className="my-1 border-t border-[#D8CDF2]" />
                {PRODUCT_CATEGORIES.map((category) => (
                  <button
                    key={category}
                    onClick={() => go({ page: 'catalog', category })}
                    className="w-full text-left px-4 py-2 text-sm text-[#594780] hover:text-[#392B58] hover:bg-[#EAE3FA] transition-colors"
                  >
                    {category}
                  </button>
                ))}
              </div>
            )}
          </div>
          <button onClick={() => go({ page: 'about' })} className={navLinkClass(route.page === 'about')}>
            Tentang Kami
          </button>
          <button onClick={() => go({ page: 'contact' })} className={navLinkClass(route.page === 'contact')}>
            Kontak
          </button>
        </nav>

        {/* Zone 3: Search, Cart & Auth */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <button
            onClick={() => go({ page: 'catalog', category: 'Semua' })}
            className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-full text-[#392B58] hover:bg-[#D8CDF2] transition-colors"
            aria-label="Cari produk"
          >
            <Search className="w-[18px] h-[18px]" strokeWidth={2.2} />
          </button>

          <button
            onClick={openCart}
            className="relative inline-flex items-center justify-center w-9 h-9 rounded-full text-[#392B58] hover:bg-[#D8CDF2] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#392B58]"
            aria-label={`Keranjang belanja, ${itemCount} item`}
          >
            <ShoppingBag className="w-[19px] h-[19px]" strokeWidth={2.1} />
            {itemCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[19px] h-[19px] px-1 rounded-full bg-[#392B58] text-[#FBF7FE] border border-[#E6DEF7] font-mono text-[10px] font-semibold flex items-center justify-center tabular-nums">
                {itemCount}
              </span>
            )}
          </button>

          {user ? (
            <div className="relative" ref={accRef}>
              <button
                onClick={() => setAccountOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-full border-2 border-[#392B58] bg-[#FBF7FE] shadow-[0_3px_0_#392B58] active:translate-y-[2px] active:shadow-[0_1px_0_#392B58] text-xs font-semibold text-[#392B58] transition-all whitespace-nowrap shrink-0"
              >
                <User className="w-3.5 h-3.5" strokeWidth={2.2} />
                <span className="hidden sm:inline max-w-[100px] truncate">
                  {profile?.name?.split(' ')[0] || user.displayName?.split(' ')[0] || 'Akun'}
                </span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              {accountOpen && (
                <div className="absolute right-0 top-full mt-2.5 w-60 bg-[#FAF7FF] border-2 border-[#392B58] rounded-2xl shadow-[5px_5px_0_#392B58] py-2 animate-scale-up z-50">
                  <div className="px-4 py-2 border-b border-[#D8CDF2]">
                    <p className="text-sm font-semibold text-[#392B58] truncate">
                      {profile?.name || user.displayName || 'Pelanggan'}
                    </p>
                    <p className="text-xs text-[#594780] truncate">{user.email}</p>
                  </div>
                  <button
                    onClick={() => go({ page: 'orders' })}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#392B58] hover:bg-[#EAE3FA] transition-colors"
                  >
                    <Package className="w-4 h-4 text-[#6D4AFF]" />
                    Riwayat Pesanan
                  </button>
                  <button
                    onClick={() => {
                      setAccountOpen(false);
                      openChat();
                    }}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#392B58] hover:bg-[#EAE3FA] transition-colors"
                  >
                    <MessageSquareText className="w-4 h-4 text-[#6D4AFF]" />
                    Chat Admin (Custom)
                  </button>
                  {isAdmin && (
                    <button
                      onClick={() => go({ page: 'admin', tab: 'overview' })}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#392B58] font-semibold bg-[#F3E2EE]/70 hover:bg-[#F3E2EE] transition-colors"
                    >
                      <ShieldCheck className="w-4 h-4 text-[#392B58]" />
                      Dashboard Admin
                    </button>
                  )}
                  <div className="my-1 border-t border-[#D8CDF2]" />
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#991B1B] hover:bg-[#FEF2F2] transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    Keluar
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2 shrink-0">
              <button
                onClick={() => openAuthModal('login')}
                className="px-3.5 py-1.5 text-xs font-semibold text-[#392B58] hover:underline whitespace-nowrap shrink-0"
              >
                Masuk
              </button>
              <button
                onClick={() => openAuthModal('register')}
                className="btn-3d-primary px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0"
              >
                Daftar
              </button>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-full text-[#392B58] hover:bg-[#D8CDF2] transition-colors"
            aria-label="Menu navigasi"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t-2 border-[#392B58] bg-[#EFE9FA] px-5 py-4 space-y-1 animate-fade-in">
          <button
            onClick={() => go({ page: 'home' })}
            className="block w-full text-left py-2.5 text-sm font-semibold text-[#392B58] border-b border-[#D8CDF2]"
          >
            Beranda
          </button>
          <button
            onClick={() => go({ page: 'catalog', category: 'Semua' })}
            className="block w-full text-left py-2.5 text-sm font-semibold text-[#392B58] border-b border-[#D8CDF2]"
          >
            Produk
          </button>
          <div className="py-2 border-b border-[#D8CDF2]">
            <p className="text-xs font-semibold text-[#594780] mb-2">Kategori</p>
            <div className="grid grid-cols-2 gap-1.5">
              {PRODUCT_CATEGORIES.map((category) => (
                <button
                  key={category}
                  onClick={() => go({ page: 'catalog', category })}
                  className="text-left py-1.5 text-xs text-[#392B58] hover:underline"
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
          <button
            onClick={() => go({ page: 'about' })}
            className="block w-full text-left py-2.5 text-sm font-semibold text-[#392B58] border-b border-[#D8CDF2]"
          >
            Tentang Kami
          </button>
          <button
            onClick={() => go({ page: 'contact' })}
            className="block w-full text-left py-2.5 text-sm font-semibold text-[#392B58] border-b border-[#D8CDF2]"
          >
            Kontak
          </button>
          {user && (
            <button
              onClick={() => go({ page: 'orders' })}
              className="block w-full text-left py-2.5 text-sm font-semibold text-[#6D4AFF] border-b border-[#D8CDF2]"
            >
              Riwayat Pesanan
            </button>
          )}
          {!user && (
            <div className="pt-3 flex items-center gap-3">
              <button
                onClick={() => {
                  setMobileOpen(false);
                  openAuthModal('login');
                }}
                className="flex-1 btn-3d-lilac py-2.5 rounded-full text-xs font-semibold"
              >
                Masuk
              </button>
              <button
                onClick={() => {
                  setMobileOpen(false);
                  openAuthModal('register');
                }}
                className="flex-1 btn-3d-primary py-2.5 rounded-full text-xs font-semibold"
              >
                Daftar
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
};
