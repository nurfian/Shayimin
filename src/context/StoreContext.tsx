import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { DEFAULT_SITE_CONTENT, INITIAL_PRODUCTS } from '../data/seedData';
import { fetchProductsFromDB, fetchSiteContentFromDB } from '../lib/firebase';
import { Product, SiteContent } from '../types';

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'info' | 'error';
}

interface StoreContextValue {
  products: Product[];
  allProducts: Product[];
  isUsingSeedFallback: boolean;
  siteContent: SiteContent;
  loadingStore: boolean;
  reloadStore: () => Promise<void>;
  toasts: ToastMessage[];
  showToast: (message: string, type?: 'success' | 'info' | 'error') => void;
  dismissToast: (id: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [dbProducts, setDbProducts] = useState<Product[]>([]);
  const [isUsingSeedFallback, setIsUsingSeedFallback] = useState(true);
  const [siteContent, setSiteContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [loadingStore, setLoadingStore] = useState(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const reloadStore = useCallback(async () => {
    setLoadingStore(true);
    try {
      const [fetchedProducts, fetchedContent] = await Promise.all([
        fetchProductsFromDB(),
        fetchSiteContentFromDB(),
      ]);

      if (fetchedProducts.length > 0) {
        setDbProducts(fetchedProducts);
        setIsUsingSeedFallback(false);
      } else {
        setDbProducts([]);
        setIsUsingSeedFallback(true);
      }

      if (fetchedContent) {
        const waDigits = (fetchedContent.contactWhatsapp || '').replace(/\D/g, '');
        setSiteContent(
          !waDigits || waDigits === '6281234567890' || waDigits === '081234567890'
            ? { ...fetchedContent, contactWhatsapp: DEFAULT_SITE_CONTENT.contactWhatsapp }
            : fetchedContent
        );
      } else {
        setSiteContent(DEFAULT_SITE_CONTENT);
      }
    } catch {
      // Keep storefront navigable even if network hiccups
      if (dbProducts.length === 0) {
        setIsUsingSeedFallback(true);
      }
    } finally {
      setLoadingStore(false);
    }
  }, [dbProducts.length]);

  useEffect(() => {
    void reloadStore();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const showToast = useCallback((message: string, type: 'success' | 'info' | 'error' = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const allProducts = isUsingSeedFallback ? INITIAL_PRODUCTS : dbProducts;
  const products = allProducts.filter((p) => p.active !== false);

  return (
    <StoreContext.Provider
      value={{
        products,
        allProducts,
        isUsingSeedFallback,
        siteContent,
        loadingStore,
        reloadStore,
        toasts,
        showToast,
        dismissToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
