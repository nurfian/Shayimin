import React from 'react';
import { Mail, MessageCircle, ShieldCheck } from 'lucide-react';
import { WavyDivider } from './RetroDecor';
import { useStore } from '../context/StoreContext';
import { BRAND_LOGO } from '../data/seedData';
import { AppRoute, PRODUCT_CATEGORIES, sanitizeWhatsapp } from '../types';

interface FooterProps {
  navigate: (next: AppRoute) => void;
}

export const Footer: React.FC<FooterProps> = ({ navigate }) => {
  const { siteContent } = useStore();
  const waHref = `https://wa.me/${sanitizeWhatsapp(siteContent.contactWhatsapp)}?text=${encodeURIComponent(
    'Halo StudyKit, saya ingin bertanya mengenai produk digitalnya.'
  )}`;

  return (
    <div className="mt-10">
      <WavyDivider topColor="transparent" bottomColor="#392B58" strokeColor="#281D42" />
      <footer className="bg-[#392B58] text-[#EFE9FD]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
            {/* Brand */}
            <div className="lg:col-span-4 space-y-4">
              <button
                onClick={() => navigate({ page: 'home' })}
                className="font-chunky text-3xl font-bold text-white uppercase tracking-tight inline-flex items-center gap-3 hover:opacity-95 transition-opacity"
              >
                <span className="w-11 h-11 rounded-xl border-2 border-[#F3C7E4] bg-[#FBF7FE] shadow-[3px_3px_0_#24193D] overflow-hidden shrink-0 inline-flex items-center justify-center">
                  <img
                    src={BRAND_LOGO}
                    alt="Logo StudyKit"
                    className="w-full h-full object-cover scale-[1.95]"
                  />
                </span>
                <span className="inline-flex items-center">
                  <span>{siteContent.storeName || 'StudyKit'}</span>
                  <span className="text-[#F3C7E4]">.</span>
                </span>
              </button>
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[#F3C7E4]">{siteContent.storeTagline}</p>
                <p className="text-sm text-[#D8CDF2] max-w-xs leading-relaxed">
                  {siteContent.storeSlogan}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#EFE9FD] hover:text-[#F3C7E4] transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  WhatsApp
                </a>
                <span className="text-[#7B62A8]" aria-hidden="true">·</span>
                <a
                  href={`mailto:${siteContent.contactEmail}`}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#EFE9FD] hover:text-[#F3C7E4] transition-colors"
                >
                  <Mail className="w-4 h-4" />
                  Email
                </a>
              </div>
            </div>

            {/* Categories */}
            <div className="lg:col-span-3 space-y-3">
              <h3 className="font-chunky text-xs font-bold text-[#F3C7E4] tracking-wider uppercase">
                Kategori Produk
              </h3>
              <ul className="space-y-2">
                {PRODUCT_CATEGORIES.map((category) => (
                  <li key={category}>
                    <button
                      onClick={() => navigate({ page: 'catalog', category })}
                      className="text-sm text-[#E2D9F5] hover:text-[#F3C7E4] transition-colors text-left"
                    >
                      {category}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Info & Help */}
            <div className="lg:col-span-3 space-y-3">
              <h3 className="font-chunky text-xs font-bold text-[#F3C7E4] tracking-wider uppercase">
                Informasi &amp; Bantuan
              </h3>
              <ul className="space-y-2">
                <li>
                  <button onClick={() => navigate({ page: 'about' })} className="text-sm text-[#E2D9F5] hover:text-[#F3C7E4] transition-colors">
                    Tentang Kami
                  </button>
                </li>
                <li>
                  <button onClick={() => navigate({ page: 'orders' })} className="text-sm text-[#E2D9F5] hover:text-[#F3C7E4] transition-colors">
                    Riwayat Pesanan
                  </button>
                </li>
                <li>
                  <button onClick={() => navigate({ page: 'faq' })} className="text-sm text-[#E2D9F5] hover:text-[#F3C7E4] transition-colors">
                    FAQ
                  </button>
                </li>
                <li>
                  <button onClick={() => navigate({ page: 'help' })} className="text-sm text-[#E2D9F5] hover:text-[#F3C7E4] transition-colors">
                    Pusat Bantuan
                  </button>
                </li>
                <li>
                  <button onClick={() => navigate({ page: 'contact' })} className="text-sm text-[#E2D9F5] hover:text-[#F3C7E4] transition-colors">
                    Kontak
                  </button>
                </li>
              </ul>
            </div>

            {/* Legal & Admin */}
            <div className="lg:col-span-2 space-y-3">
              <h3 className="font-chunky text-xs font-bold text-[#F3C7E4] tracking-wider uppercase">
                Ketentuan
              </h3>
              <ul className="space-y-2">
                <li>
                  <button onClick={() => navigate({ page: 'privacy' })} className="text-sm text-[#E2D9F5] hover:text-[#F3C7E4] transition-colors">
                    Kebijakan Privasi
                  </button>
                </li>
                <li>
                  <button onClick={() => navigate({ page: 'terms' })} className="text-sm text-[#E2D9F5] hover:text-[#F3C7E4] transition-colors">
                    Syarat &amp; Ketentuan
                  </button>
                </li>
                <li className="pt-3">
                  <button
                    onClick={() => navigate({ page: 'admin', tab: 'overview' })}
                    className="btn-3d-blush px-4 py-2 rounded-full text-xs font-chunky font-bold inline-flex items-center gap-1.5"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Portal Admin</span>
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-white/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#C9BFEB]">
            <p>&copy; {new Date().getFullYear()} {siteContent.storeName}. Seluruh hak cipta dilindungi.</p>
            <p>Mode simulasi pembayaran aktif.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};
