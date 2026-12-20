import React from 'react';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { AppRoute, formatIDR } from '../types';
import { ProductVisual } from './ProductVisual';

interface CartDrawerProps {
  navigate: (next: AppRoute) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ navigate }) => {
  const { items, isOpen, closeCart, updateQuantity, removeFromCart, subtotal, total, itemCount } = useCart();

  if (!isOpen) return null;

  const goCheckout = () => {
    closeCart();
    navigate({ page: 'checkout' });
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Keranjang Belanja">
      <div
        className="fixed inset-0 bg-[#1F192E]/35 backdrop-blur-[2px] animate-fade-in"
        onClick={closeCart}
      />
      <aside className="relative z-10 w-full max-w-md bg-[#EFE9FA] h-full shadow-2xl border-l-[3px] border-[#392B58] flex flex-col animate-slide-right">
        <div className="px-6 py-5 border-b-2 border-[#392B58] bg-[#FAF6FF] flex items-center justify-between">
          <div>
            <h2 className="font-chunky text-xl font-bold text-[#392B58]">Keranjang Belanja</h2>
            <p className="text-xs text-[#594780] mt-0.5 tabular-nums">{itemCount} produk dipilih</p>
          </div>
          <button
            onClick={closeCart}
            className="w-9 h-9 rounded-full border-2 border-[#392B58] bg-[#F1D8EA] inline-flex items-center justify-center text-[#392B58] hover:bg-[#F5E4EF] transition-colors"
            aria-label="Tutup keranjang"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <div className="w-16 h-16 rounded-2xl bg-[#F1D8EA] border-2 border-[#392B58] shadow-[4px_4px_0_#392B58] flex items-center justify-center mb-5">
              <ShoppingBag className="w-7 h-7 text-[#392B58]" strokeWidth={1.8} />
            </div>
            <h3 className="font-chunky text-lg font-bold text-[#392B58] mb-1.5">Keranjang masih kosong</h3>
            <p className="text-sm text-[#594780] mb-6 max-w-xs">
              Jelajahi koleksi template PPT, CV, planner mahasiswa, dan catatan digital StudyKit.
            </p>
            <button
              onClick={() => {
                closeCart();
                navigate({ page: 'catalog', category: 'Semua' });
              }}
              className="btn-3d-primary px-6 py-2.5 rounded-full text-sm font-semibold"
            >
              Jelajahi Produk
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              {items.map(({ product, quantity }) => (
                <div
                  key={product.id}
                  className="bg-[#FAF6FF] border-2 border-[#392B58] shadow-[4px_4px_0_#392B58] rounded-2xl p-3.5 flex gap-3.5"
                >
                  <button
                    onClick={() => {
                      closeCart();
                      navigate({ page: 'product', productId: product.id });
                    }}
                    className="w-20 h-20 rounded-xl overflow-hidden shrink-0 border-2 border-[#392B58]"
                  >
                    <ProductVisual
                      src={product.imageUrl}
                      alt={product.name}
                      title={product.name}
                      category={product.category}
                      mockupVariant={product.mockupVariant}
                    />
                  </button>
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-chunky text-sm font-bold text-[#392B58] leading-snug line-clamp-2">
                          {product.name}
                        </p>
                        <button
                          onClick={() => removeFromCart(product.id)}
                          className="text-[#7E7591] hover:text-[#991B1B] p-1 shrink-0 transition-colors"
                          aria-label={`Hapus ${product.name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-xs text-[#6C5899] mt-0.5">{product.category}</p>
                    </div>
                    <div className="flex items-center justify-between pt-2">
                      <div className="inline-flex items-center border-2 border-[#392B58] rounded-full bg-white">
                        <button
                          onClick={() => updateQuantity(product.id, quantity - 1)}
                          className="w-7 h-7 inline-flex items-center justify-center text-[#392B58] hover:bg-[#EFE9FA] rounded-l-full"
                          aria-label="Kurangi jumlah"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-7 text-center font-mono text-xs font-semibold text-[#392B58] tabular-nums">
                          {quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(product.id, quantity + 1)}
                          className="w-7 h-7 inline-flex items-center justify-center text-[#392B58] hover:bg-[#EFE9FA] rounded-r-full"
                          aria-label="Tambah jumlah"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="font-mono text-sm font-semibold text-[#392B58] tabular-nums">
                        {formatIDR(product.price * quantity)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-6 bg-[#FAF6FF] border-t-2 border-[#392B58] space-y-4">
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between text-[#594780]">
                  <span>Subtotal</span>
                  <span className="font-mono tabular-nums text-[#392B58]">{formatIDR(subtotal)}</span>
                </div>
                <div className="flex items-center justify-between text-[#594780]">
                  <span>Pengiriman digital</span>
                  <span className="text-xs font-semibold text-[#166534]">Gratis</span>
                </div>
                <div className="pt-2 border-t border-[#D8CDF2] flex items-center justify-between font-bold text-[#392B58]">
                  <span>Total Pembayaran</span>
                  <span className="font-mono text-base tabular-nums">{formatIDR(total)}</span>
                </div>
              </div>
              <button
                onClick={goCheckout}
                className="w-full btn-3d-primary py-3 rounded-full text-sm font-chunky font-bold inline-flex items-center justify-center gap-2"
              >
                <span>Lanjut ke Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={closeCart}
                className="w-full py-1.5 text-xs font-semibold text-[#594780] hover:text-[#392B58] transition-colors"
              >
                Lanjutkan Belanja
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
};
