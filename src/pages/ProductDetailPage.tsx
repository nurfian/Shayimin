import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  FileType,
  HelpCircle,
  MessageCircle,
  MessageSquareText,
  ShoppingBag,
} from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { ProductVisual } from '../components/ProductVisual';
import { TiltCard3D, WavyDivider } from '../components/RetroDecor';
import { useCart } from '../context/CartContext';
import { useChat } from '../context/ChatContext';
import { useStore } from '../context/StoreContext';
import { AppRoute, formatIDR, sanitizeWhatsapp } from '../types';

interface ProductDetailPageProps {
  productId: string;
  navigate: (next: AppRoute) => void;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({ productId, navigate }) => {
  const { products, siteContent, showToast } = useStore();
  const { addToCart, openCart } = useCart();
  const { openChat } = useChat();
  const [quantity, setQuantity] = useState(1);

  const product = products.find((p) => p.id === productId);

  if (!product) {
    return (
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-20 text-center">
        <h1 className="font-retro text-3xl text-3d-plum mb-3">Produk Tidak Ditemukan</h1>
        <p className="text-sm text-[#594780] mb-6">
          Produk yang kamu cari mungkin sudah diperbarui atau dipindahkan.
        </p>
        <button
          onClick={() => navigate({ page: 'catalog', category: 'Semua' })}
          className="btn-3d-primary px-6 py-2.5 rounded-full text-sm font-semibold"
        >
          Kembali ke Katalog
        </button>
      </div>
    );
  }

  const related = products
    .filter((p) => p.id !== product.id && p.category === product.category)
    .slice(0, 3);
  const displayRelated =
    related.length > 0 ? related : products.filter((p) => p.id !== product.id).slice(0, 3);

  const isCustom = Boolean(product.isCustomOrder || product.category === 'Layanan Custom');
  const hasDiscount = !isCustom && Boolean(product.originalPrice && product.originalPrice > product.price);

  const waHref = `https://wa.me/${sanitizeWhatsapp(siteContent.contactWhatsapp)}?text=${encodeURIComponent(
    `Halo Admin StudyKit, saya ingin memesan layanan custom: *${product.name}*.\n\nDetail kebutuhan acara:\n- Jenis acara: \n- Tanggal acara: \n- Ukuran / Tema warna: \n- Catatan tambahan: `
  )}`;

  const handleAdd = () => {
    addToCart(product, quantity);
    showToast(`${quantity}x "${product.name}" ditambahkan ke keranjang.`, 'success');
    openCart();
  };

  const handleBuyNow = () => {
    addToCart(product, quantity);
    navigate({ page: 'checkout' });
  };

  return (
    <div>
      {/* Blush Pink PDP Showcase Band (Matches "SHOP the sale!" screen) */}
      <section className="bg-[#F1D8EA] pt-8 pb-14 lg:py-14">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <button
            onClick={() => navigate({ page: 'catalog', category: product.category })}
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#392B58] hover:underline mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke {product.category}</span>
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Gingham Framed 3D Image Left */}
            <div className="lg:col-span-6 space-y-6">
              <TiltCard3D maxTilt={7}>
                <div className="p-4 sm:p-6 bg-gingham-lilac rounded-[28px] border-[3px] border-[#392B58] shadow-[9px_11px_0_#392B58]">
                  <div className="aspect-[4/3] w-full rounded-[20px] overflow-hidden border-2 border-[#392B58] bg-[#E6DEF7]">
                    <ProductVisual
                      src={product.imageUrl}
                      alt={product.name}
                      title={product.name}
                      category={product.category}
                      mockupVariant={product.mockupVariant}
                      large
                    />
                  </div>
                </div>
              </TiltCard3D>
            </div>

            {/* Contiguous Purchase / Custom Consultation Module Right */}
            <div className="lg:col-span-6 space-y-5 lg:pt-2">
              <div>
                <p className="font-chunky text-xs font-bold uppercase tracking-wider text-[#6C4B7E] mb-1.5">
                  {product.category}
                  {isCustom
                    ? ' · Pemesanan Wajib Chat Admin'
                    : product.isBestSeller
                    ? ' · Terlaris'
                    : product.isNewest
                    ? ' · Terbaru'
                    : ''}
                </p>
                <h1 className="font-chunky text-3xl sm:text-4xl font-bold text-[#392B58] uppercase leading-tight">
                  {product.name}
                </h1>
                <div className="flex items-center gap-3 mt-3">
                  {isCustom ? (
                    <span className="font-chunky text-xl sm:text-2xl font-bold text-[#6D4AFF]">
                      Harga sesuai diskusi via Chat Admin
                    </span>
                  ) : (
                    <>
                      {hasDiscount && product.originalPrice && (
                        <span className="font-mono text-sm text-[#7B628A] line-through tabular-nums">
                          {formatIDR(product.originalPrice)}
                        </span>
                      )}
                      <span className="font-mono text-2xl font-semibold text-[#392B58] tabular-nums">
                        {formatIDR(product.price)}
                      </span>
                      {hasDiscount && (
                        <span className="px-2.5 py-0.5 rounded-full bg-[#392B58] text-[#FBF7FE] text-[10px] font-semibold">
                          Promo
                        </span>
                      )}
                    </>
                  )}
                </div>
                <p className="text-sm sm:text-base text-[#4B3A66] mt-3 leading-relaxed">
                  {product.shortDescription}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#FAF4FA] border-2 border-[#392B58] shadow-[4px_4px_0_#392B58] space-y-2 text-xs">
                <div className="flex items-start gap-2.5">
                  <FileType className="w-4 h-4 text-[#6D4AFF] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#392B58]">
                      {isCustom ? 'Hasil Akhir' : 'Format File'}
                    </p>
                    <p className="text-[#594780] mt-0.5">{product.fileFormat}</p>
                  </div>
                </div>
                <div className="pt-2 border-t border-[#E6CFE0] flex items-center justify-between text-[#594780]">
                  <span>{isCustom ? 'Alur Pemesanan' : 'Pengiriman'}</span>
                  <span className="font-semibold text-[#392B58]">
                    {isCustom ? 'Diskusi Custom via Website / WhatsApp' : 'Tautan digital setelah verifikasi'}
                  </span>
                </div>
              </div>

              {isCustom ? (
                <>
                  <div className="p-4 rounded-2xl bg-[#E6DEF7] border-2 border-[#392B58] space-y-2 text-xs text-[#392B58]">
                    <p className="font-chunky text-sm font-bold">Langkah Pemesanan Custom</p>
                    <ol className="space-y-1.5 list-decimal list-inside text-[#4B3A66] leading-relaxed">
                      <li>Mulai chat dengan admin lewat Website atau WhatsApp.</li>
                      <li>Sampaikan jenis acara, tanggal, ukuran, tema warna, &amp; materi teks/foto.</li>
                      <li>Admin mengonfirmasi estimasi harga &amp; jadwal pengerjaan.</li>
                      <li>Proses desain, revisi bersama, dan pengiriman file/link siap pakai.</li>
                    </ol>
                  </div>

                  <div className="space-y-3 max-w-md pt-1">
                    <button
                      onClick={() => openChat({ id: product.id, name: product.name })}
                      className="w-full btn-3d-primary py-3 rounded-full text-sm font-chunky font-bold inline-flex items-center justify-center gap-2"
                    >
                      <MessageSquareText className="w-4 h-4" />
                      <span>Chat Admin di Website</span>
                    </button>
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full btn-3d-lilac py-3 rounded-full text-sm font-chunky font-bold inline-flex items-center justify-center gap-2"
                    >
                      <MessageCircle className="w-4 h-4 text-[#166534]" />
                      <span>Chat via WhatsApp</span>
                    </a>
                  </div>
                </>
              ) : (
                <>
                  {/* Quantity Stepper */}
                  <div className="flex items-center gap-4 pt-1">
                    <span className="text-xs font-semibold text-[#392B58]">Jumlah</span>
                    <div className="inline-flex items-center rounded-full border-2 border-[#392B58] bg-[#FAF4FA] shadow-[0_3px_0_#392B58]">
                      <button
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        className="w-9 h-9 font-bold text-[#392B58] hover:bg-[#EBD2E4] rounded-l-full"
                        aria-label="Kurangi jumlah"
                      >
                        −
                      </button>
                      <span className="w-10 text-center font-mono text-sm font-semibold text-[#392B58] tabular-nums">
                        {quantity}
                      </span>
                      <button
                        onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                        className="w-9 h-9 font-bold text-[#392B58] hover:bg-[#EBD2E4] rounded-r-full"
                        aria-label="Tambah jumlah"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* Pill Buttons */}
                  <div className="space-y-3 max-w-md pt-1">
                    <button
                      onClick={handleAdd}
                      className="w-full btn-3d-blush py-3 rounded-full text-sm font-chunky font-bold inline-flex items-center justify-center gap-2"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      <span>Tambah ke Keranjang</span>
                    </button>
                    <button
                      onClick={handleBuyNow}
                      className="w-full btn-3d-primary py-3 rounded-full text-sm font-chunky font-bold"
                    >
                      Beli Sekarang · {formatIDR(product.price * quantity)}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      <WavyDivider topColor="#F1D8EA" bottomColor="#E6DEF7" strokeColor="#392B58" />

      {/* Description, Benefits & How-To-Use */}
      <section className="max-w-[1280px] mx-auto px-5 sm:px-8 py-12 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-[#FAF6FF] border-2 border-[#392B58] rounded-[24px] shadow-[5px_5px_0_#392B58] p-6 space-y-3">
            <h2 className="font-chunky text-lg font-bold text-[#392B58]">Deskripsi Lengkap</h2>
            <p className="text-sm text-[#4B3C70] leading-relaxed">{product.description}</p>
          </div>
          <div className="bg-[#FAF6FF] border-2 border-[#392B58] rounded-[24px] shadow-[5px_5px_0_#392B58] p-6 space-y-3">
            <h2 className="font-chunky text-lg font-bold text-[#392B58]">Manfaat Produk</h2>
            <ul className="space-y-2">
              {product.benefits.map((benefit, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-sm text-[#392B58]">
                  <Check className="w-4 h-4 text-[#6D4AFF] shrink-0 mt-0.5" strokeWidth={2.5} />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="bg-[#FAF6FF] border-2 border-[#392B58] rounded-[24px] shadow-[5px_5px_0_#392B58] p-6 space-y-3">
            <h2 className="font-chunky text-lg font-bold text-[#392B58] inline-flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-[#6D4AFF]" />
              <span>Cara Penggunaan</span>
            </h2>
            <p className="text-sm text-[#4B3C70] leading-relaxed">{product.howToUse}</p>
          </div>
        </div>

        {/* Related Products */}
        {displayRelated.length > 0 && (
          <div className="pt-4">
            <p className="font-script text-xl text-[#594780]">rekomendasi lainnya</p>
            <h2 className="font-retro text-3xl text-3d-plum uppercase mb-7">Mungkin Kamu Suka</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
              {displayRelated.map((item) => (
                <ProductCard key={item.id} product={item} navigate={navigate} />
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
