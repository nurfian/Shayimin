import React from 'react';
import { MessageCircle, MessageSquareText, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useChat } from '../context/ChatContext';
import { useStore } from '../context/StoreContext';
import { AppRoute, formatIDR, Product, sanitizeWhatsapp } from '../types';
import { ProductVisual } from './ProductVisual';
import { TiltCard3D } from './RetroDecor';

interface ProductCardProps {
  product: Product;
  navigate: (next: AppRoute) => void;
  showFullActions?: boolean;
  compact?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  navigate,
  showFullActions = true,
  compact = false,
}) => {
  const { addToCart, openCart } = useCart();
  const { openChat } = useChat();
  const { siteContent, showToast } = useStore();

  const isCustom = Boolean(product.isCustomOrder || product.category === 'Layanan Custom');
  const hasDiscount = !isCustom && Boolean(product.originalPrice && product.originalPrice > product.price);

  const waHref = `https://wa.me/${sanitizeWhatsapp(siteContent.contactWhatsapp)}?text=${encodeURIComponent(
    `Halo Admin StudyKit, saya ingin memesan layanan custom: ${product.name}. Bisa bantu info detail dan estimasi harganya?`
  )}`;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart(product, 1);
    showToast(`"${product.name}" ditambahkan ke keranjang.`, 'success');
    openCart();
  };

  const handleBuyNow = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart(product, 1);
    navigate({ page: 'checkout' });
  };

  const handleOpenChat = (e: React.MouseEvent) => {
    e.stopPropagation();
    openChat({ id: product.id, name: product.name });
  };

  return (
    <TiltCard3D maxTilt={6} className="h-full">
      <article className="group h-full bg-[#FAF6FF] border-2 border-[#392B58] rounded-[24px] shadow-[5px_6px_0_#392B58] hover:shadow-[8px_9px_0_#392B58] transition-all duration-200 overflow-hidden flex flex-col">
        {/* Gingham framed visual slot */}
        <button
          onClick={() => navigate({ page: 'product', productId: product.id })}
          className="relative p-3 bg-gingham-lilac border-b-2 border-[#392B58] block text-left w-full"
          aria-label={`Lihat detail ${product.name}`}
        >
          <div className="aspect-[4/3] w-full rounded-[16px] overflow-hidden border-2 border-[#392B58] bg-[#E6DEF7] relative">
            <ProductVisual
              src={product.imageUrl}
              alt={product.name}
              title={product.name}
              category={product.category}
              mockupVariant={product.mockupVariant}
              className="transition-transform duration-300 group-hover:scale-[1.05]"
            />
          </div>
          {isCustom ? (
            <span className="absolute bottom-5 left-5 px-2.5 py-0.5 rounded-full bg-[#6D4AFF] text-[#FBF7FE] text-[10px] font-semibold tracking-wide border border-[#281D42]">
              Custom
            </span>
          ) : hasDiscount ? (
            <span className="absolute bottom-5 left-5 px-2.5 py-0.5 rounded-full bg-[#392B58] text-[#FBF7FE] text-[10px] font-semibold tracking-wide border border-[#281D42]">
              Promo
            </span>
          ) : null}
        </button>

        <div className={`flex-1 flex flex-col ${compact ? 'p-4' : 'p-5'}`}>
          <p className="text-[11px] font-semibold text-[#6C5899] uppercase tracking-wider mb-1">
            {product.category}
            {isCustom
              ? ' · Via Chat Admin'
              : product.isBestSeller
              ? ' · Terlaris'
              : product.isNewest
              ? ' · Terbaru'
              : ''}
          </p>

          <button
            onClick={() => navigate({ page: 'product', productId: product.id })}
            className="text-left focus-visible:outline-none"
          >
            <h3 className="font-chunky text-base sm:text-[17px] font-bold text-[#392B58] group-hover:text-[#6D4AFF] transition-colors leading-snug line-clamp-1">
              {product.name}
            </h3>
          </button>

          {!compact && (
            <p className="text-xs sm:text-sm text-[#594780] mt-1.5 leading-relaxed line-clamp-2 flex-1">
              {product.shortDescription}
            </p>
          )}

          <div className="mt-3 pt-2.5 border-t border-[#DFD5F2] flex items-baseline gap-2">
            {isCustom ? (
              <span className="font-chunky text-sm font-bold text-[#6D4AFF]">
                Harga via Chat Admin
              </span>
            ) : (
              <>
                {hasDiscount && product.originalPrice && (
                  <span className="font-mono text-xs text-[#8170A8] line-through tabular-nums">
                    {formatIDR(product.originalPrice)}
                  </span>
                )}
                <span className="font-mono text-sm sm:text-base font-semibold text-[#392B58] tabular-nums">
                  {formatIDR(product.price)}
                </span>
              </>
            )}
          </div>

          {isCustom ? (
            <div className="mt-4 space-y-2">
              <button
                onClick={handleOpenChat}
                className="w-full btn-3d-primary py-2 px-3 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
              >
                <MessageSquareText className="w-3.5 h-3.5" />
                <span>Chat Admin (Website)</span>
              </button>
              <div className="flex items-center gap-2">
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="flex-1 btn-3d-lilac py-2 px-3 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1 whitespace-nowrap"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-[#166534]" />
                  <span>WhatsApp</span>
                </a>
                <button
                  onClick={() => navigate({ page: 'product', productId: product.id })}
                  className="px-3 py-2 text-xs font-semibold text-[#392B58] hover:underline whitespace-nowrap"
                >
                  Detail →
                </button>
              </div>
            </div>
          ) : showFullActions ? (
            <div className="mt-4 space-y-2">
              <button
                onClick={handleAddToCart}
                className="w-full btn-3d-lilac py-2 px-3 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Tambah ke Keranjang</span>
              </button>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleBuyNow}
                  className="flex-1 btn-3d-primary py-2 px-3 rounded-full text-xs font-semibold whitespace-nowrap"
                >
                  Beli Sekarang
                </button>
                <button
                  onClick={() => navigate({ page: 'product', productId: product.id })}
                  className="px-3 py-2 text-xs font-semibold text-[#392B58] hover:underline whitespace-nowrap"
                >
                  Detail →
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-3">
              <button
                onClick={handleAddToCart}
                className="w-full btn-3d-lilac py-2 px-3 rounded-full text-xs font-semibold whitespace-nowrap"
              >
                Tambah ke Keranjang
              </button>
            </div>
          )}
        </div>
      </article>
    </TiltCard3D>
  );
};

