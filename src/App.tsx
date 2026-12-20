import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Info, MessageCircle, X, XCircle } from 'lucide-react';
import { AuthModal } from './components/AuthModal';
import { CartDrawer } from './components/CartDrawer';
import { ChatModal } from './components/ChatModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { ChatProvider } from './context/ChatContext';
import { StoreProvider, useStore } from './context/StoreContext';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { CatalogPage } from './pages/CatalogPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { HomePage } from './pages/HomePage';
import {
  AboutPage,
  ContactPage,
  FaqPage,
  HelpPage,
  PrivacyPage,
  TermsPage,
} from './pages/InfoPages';
import { OrdersPage } from './pages/OrdersPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { AppRoute, PRODUCT_CATEGORIES, ProductCategory, sanitizeWhatsapp } from './types';

function routeToHash(route: AppRoute): string {
  switch (route.page) {
    case 'home':
      return '#/';
    case 'catalog':
      return route.category && route.category !== 'Semua'
        ? `#/produk?kategori=${encodeURIComponent(route.category)}`
        : '#/produk';
    case 'product':
      return `#/produk/${encodeURIComponent(route.productId)}`;
    case 'checkout':
      return '#/checkout';
    case 'orders':
      return route.highlightOrderId
        ? `#/pesanan?order=${encodeURIComponent(route.highlightOrderId)}`
        : '#/pesanan';
    case 'about':
      return '#/tentang';
    case 'contact':
      return '#/kontak';
    case 'faq':
      return '#/faq';
    case 'help':
      return '#/bantuan';
    case 'privacy':
      return '#/privasi';
    case 'terms':
      return '#/syarat';
    case 'admin':
      return route.tab && route.tab !== 'overview' ? `#/admin/${route.tab}` : '#/admin';
  }
}

function parseHashToRoute(hash: string): AppRoute {
  const clean = hash.replace(/^#/, '') || '/';
  const [pathPart, queryPart] = clean.split('?');
  const params = new URLSearchParams(queryPart || '');

  if (pathPart === '/' || pathPart === '') return { page: 'home' };
  if (pathPart === '/produk') {
    const cat = params.get('kategori');
    if (cat && (PRODUCT_CATEGORIES as readonly string[]).includes(cat)) {
      return { page: 'catalog', category: cat as ProductCategory };
    }
    return { page: 'catalog', category: 'Semua' };
  }
  if (pathPart.startsWith('/produk/')) {
    const id = decodeURIComponent(pathPart.slice('/produk/'.length));
    if (id) return { page: 'product', productId: id };
  }
  if (pathPart === '/checkout') return { page: 'checkout' };
  if (pathPart === '/pesanan') {
    return { page: 'orders', highlightOrderId: params.get('order') || undefined };
  }
  if (pathPart === '/tentang') return { page: 'about' };
  if (pathPart === '/kontak') return { page: 'contact' };
  if (pathPart === '/faq') return { page: 'faq' };
  if (pathPart === '/bantuan') return { page: 'help' };
  if (pathPart === '/privasi') return { page: 'privacy' };
  if (pathPart === '/syarat') return { page: 'terms' };
  if (pathPart === '/admin' || pathPart.startsWith('/admin/')) {
    const sub = pathPart.slice('/admin/'.length);
    if (
      sub === 'orders' ||
      sub === 'products' ||
      sub === 'chats' ||
      sub === 'customers' ||
      sub === 'content'
    ) {
      return { page: 'admin', tab: sub };
    }
    return { page: 'admin', tab: 'overview' };
  }
  return { page: 'home' };
}

const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useStore();
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-5 left-1/2 -translate-x-1/2 sm:left-auto sm:right-6 sm:translate-x-0 z-[70] flex flex-col gap-2 w-[calc(100%-2rem)] max-w-sm"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="bg-[#1F192E] text-white rounded-xl px-4 py-3 shadow-xl border border-white/10 flex items-start gap-2.5 text-sm animate-scale-up"
        >
          {toast.type === 'success' && (
            <CheckCircle2 className="w-4 h-4 text-[#86EFAC] shrink-0 mt-0.5" />
          )}
          {toast.type === 'error' && (
            <XCircle className="w-4 h-4 text-[#FCA5A5] shrink-0 mt-0.5" />
          )}
          {toast.type === 'info' && (
            <Info className="w-4 h-4 text-[#C4B5FD] shrink-0 mt-0.5" />
          )}
          <p className="flex-1 text-xs leading-relaxed">{toast.message}</p>
          <button
            onClick={() => dismissToast(toast.id)}
            className="text-white/60 hover:text-white shrink-0"
            aria-label="Tutup notifikasi"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
};

const StudyKitShell: React.FC = () => {
  const { siteContent } = useStore();
  const [route, setRoute] = useState<AppRoute>(() => {
    if (window.location.hash && window.location.hash !== '#') {
      return parseHashToRoute(window.location.hash);
    }
    if (window.location.pathname === '/admin' || window.location.pathname.startsWith('/admin/')) {
      return parseHashToRoute('#' + window.location.pathname);
    }
    return { page: 'home' };
  });

  const navigate = useCallback((next: AppRoute) => {
    setRoute(next);
    const targetHash = routeToHash(next);
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashToRoute(window.location.hash));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  if (route.page === 'admin') {
    return (
      <>
        <AdminDashboard initialTab={route.tab} navigate={navigate} />
        <ToastContainer />
      </>
    );
  }

  const waHref = `https://wa.me/${sanitizeWhatsapp(siteContent.contactWhatsapp)}?text=${encodeURIComponent(
    'Halo StudyKit, saya ingin bertanya tentang produk digital Anda.'
  )}`;

  return (
    <div className="min-h-screen flex flex-col bg-[#E6DEF7] text-[#392B58]">
      <Navbar route={route} navigate={navigate} />

      <main className="flex-1">
        {route.page === 'home' && <HomePage navigate={navigate} />}
        {route.page === 'catalog' && (
          <CatalogPage initialCategory={route.category || 'Semua'} navigate={navigate} />
        )}
        {route.page === 'product' && (
          <ProductDetailPage productId={route.productId} navigate={navigate} />
        )}
        {route.page === 'checkout' && <CheckoutPage navigate={navigate} />}
        {route.page === 'orders' && (
          <OrdersPage highlightOrderId={route.highlightOrderId} navigate={navigate} />
        )}
        {route.page === 'about' && <AboutPage navigate={navigate} />}
        {route.page === 'contact' && <ContactPage />}
        {route.page === 'faq' && <FaqPage navigate={navigate} />}
        {route.page === 'help' && <HelpPage navigate={navigate} />}
        {route.page === 'privacy' && <PrivacyPage />}
        {route.page === 'terms' && <TermsPage />}
      </main>

      <Footer navigate={navigate} />

      <CartDrawer navigate={navigate} />
      <ChatModal />
      <AuthModal />
      <ToastContainer />

      {/* Compact WhatsApp Floating Action Button */}
      <a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Hubungi StudyKit via WhatsApp"
        className="fixed bottom-5 right-5 z-30 w-12 h-12 rounded-full bg-[#166534] text-white shadow-lg hover:bg-[#14532D] hover:-translate-y-0.5 active:scale-95 transition-all flex items-center justify-center"
      >
        <MessageCircle className="w-5 h-5" />
      </a>
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <StoreProvider>
          <CartProvider>
            <ChatProvider>
              <StudyKitShell />
            </ChatProvider>
          </CartProvider>
        </StoreProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
