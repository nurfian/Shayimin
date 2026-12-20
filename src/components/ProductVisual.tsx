import React, { useState } from 'react';
import { BookOpen, FileSpreadsheet, FileText, LayoutTemplate, Layers, Presentation } from 'lucide-react';
import { ProductCategory } from '../types';

interface ProductVisualProps {
  src?: string;
  alt: string;
  title?: string;
  category?: ProductCategory | string;
  mockupVariant?: string;
  className?: string;
  large?: boolean;
}

export const ProductVisual: React.FC<ProductVisualProps> = ({
  src,
  alt,
  title,
  category,
  mockupVariant,
  className = '',
  large = false,
}) => {
  const [imgError, setImgError] = useState(false);

  if (src && !imgError) {
    return (
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  // Bespoke editorial digital product sheet mockups for secondary catalog slots
  if (mockupVariant === 'laporan-skripsi') {
    return (
      <div className={`w-full h-full bg-[#F3EFFB] flex items-center justify-center p-6 ${className}`}>
        <div className="w-[74%] max-w-[260px] bg-white border border-[#DDD4EE] rounded-lg shadow-sm p-5 flex flex-col gap-3 -rotate-2">
          <div className="flex items-center justify-between border-b border-[#EFEAF7] pb-2">
            <span className="text-[10px] font-medium tracking-wider uppercase text-[#6D4AFF]">BAB I – V</span>
            <span className="font-mono text-[10px] text-[#7E7591]">DOCX · A4</span>
          </div>
          <div className="space-y-1.5">
            <p className={`font-display font-semibold text-[#1F192E] leading-tight ${large ? 'text-lg' : 'text-sm'}`}>
              Format Skripsi &amp; Laporan
            </p>
            <p className="text-[11px] text-[#5B526E]">Margin 4-3-3-3 · Daftar Isi Otomatis</p>
          </div>
          <div className="space-y-2 pt-1">
            <div className="h-1.5 w-full bg-[#EAE2FA] rounded" />
            <div className="h-1.5 w-5/6 bg-[#F3EFFB] rounded" />
            <div className="h-1.5 w-11/12 bg-[#F3EFFB] rounded" />
            <div className="h-1.5 w-3/4 bg-[#EFEAF7] rounded" />
          </div>
          <div className="pt-2 mt-auto flex items-center justify-between border-t border-[#EFEAF7] text-[10px] text-[#7E7591]">
            <span>Penomoran Otomatis</span>
            <span>Word &amp; GDocs</span>
          </div>
        </div>
      </div>
    );
  }

  if (mockupVariant === 'ppt-sidang') {
    return (
      <div className={`w-full h-full bg-[#F5F1EB] flex items-center justify-center p-6 ${className}`}>
        <div className="w-[86%] max-w-[300px] aspect-[16/10] bg-[#1F192E] rounded-lg shadow-sm p-4 flex flex-col justify-between text-white">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-[#CFC3F0]">Seminar Proposal</span>
            <span className="font-mono text-[10px] text-[#CFC3F0]">36 Slides</span>
          </div>
          <div>
            <p className={`font-display font-semibold leading-tight text-white ${large ? 'text-xl' : 'text-sm'}`}>
              Presentasi Sidang &amp; Metodologi
            </p>
            <div className="mt-2.5 flex gap-1.5">
              <span className="h-1.5 w-10 bg-[#A78BFA] rounded" />
              <span className="h-1.5 w-6 bg-[#EAE2FA]/50 rounded" />
              <span className="h-1.5 w-4 bg-[#FAF8F5]/30 rounded" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            <div className="h-6 bg-white/10 rounded" />
            <div className="h-6 bg-[#6D4AFF]/55 rounded" />
            <div className="h-6 bg-white/10 rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (mockupVariant === 'notion-thesis') {
    return (
      <div className={`w-full h-full bg-[#EAE2FA]/60 flex items-center justify-center p-6 ${className}`}>
        <div className="w-[86%] max-w-[300px] bg-white border border-[#DDD4EE] rounded-lg shadow-sm p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-[#EFEAF7] pb-2">
            <span className="font-medium text-xs text-[#1F192E]">Thesis Workspace</span>
            <span className="font-mono text-[10px] text-[#6D4AFF]">Notion</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div className="p-2 rounded bg-[#FAF8F5] border border-[#EFEAF7]">
              <p className="text-[9px] text-[#7E7591]">Bab 1</p>
              <p className="text-[11px] font-semibold text-[#1F192E]">Revisi</p>
            </div>
            <div className="p-2 rounded bg-[#F3EFFB] border border-[#E4DCF2]">
              <p className="text-[9px] text-[#6D4AFF]">Bab 2</p>
              <p className="text-[11px] font-semibold text-[#3A2298]">Aktif</p>
            </div>
            <div className="p-2 rounded bg-[#FAF8F5] border border-[#EFEAF7]">
              <p className="text-[9px] text-[#7E7591]">Bab 3</p>
              <p className="text-[11px] font-semibold text-[#1F192E]">Draft</p>
            </div>
          </div>
          <div className="space-y-1.5">
            <div className="flex justify-between text-[10px] text-[#5B526E]">
              <span>Bank Jurnal</span>
              <span className="font-mono">24 ref</span>
            </div>
            <div className="h-1.5 w-full bg-[#F3EFFB] rounded overflow-hidden">
              <div className="h-full w-3/4 bg-[#6D4AFF] rounded" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (mockupVariant === 'laporan-praktikum') {
    return (
      <div className={`w-full h-full bg-[#F5F1EB] flex items-center justify-center p-6 ${className}`}>
        <div className="relative w-[78%] max-w-[260px] h-[78%]">
          <div className="absolute inset-0 bg-[#EAE2FA] border border-[#D8CEEA] rounded-lg translate-x-2 translate-y-2" />
          <div className="relative h-full bg-white border border-[#E4DCF2] rounded-lg p-4 flex flex-col justify-between shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-[#6D4AFF] font-medium">4 Template</span>
              <span className="font-mono text-[10px] text-[#7E7591]">DOCX</span>
            </div>
            <div>
              <p className={`font-display font-semibold text-[#1F192E] leading-snug ${large ? 'text-lg' : 'text-sm'}`}>
                Laporan Praktikum &amp; Makalah
              </p>
              <p className="text-[11px] text-[#5B526E] mt-1">Tabel Data · Esai · Review Jurnal</p>
            </div>
            <div className="grid grid-cols-4 gap-1 pt-2 border-t border-[#EFEAF7]">
              <div className="h-4 bg-[#F3EFFB] rounded-sm" />
              <div className="h-4 bg-[#FAF8F5] rounded-sm" />
              <div className="h-4 bg-[#F3EFFB] rounded-sm" />
              <div className="h-4 bg-[#FAF8F5] rounded-sm" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Generic crisp fallback if any image fails to load
  const Icon =
    category === 'Template PPT'
      ? Presentation
      : category === 'Template CV'
      ? FileText
      : category === 'Planner Mahasiswa'
      ? LayoutTemplate
      : category === 'Catatan Digital'
      ? BookOpen
      : category === 'Template Laporan'
      ? FileSpreadsheet
      : Layers;

  return (
    <div
      className={`w-full h-full bg-gradient-to-br from-[#F3EFFB] via-[#FAF8F5] to-[#EAE2FA] flex flex-col items-center justify-center p-6 text-center ${className}`}
    >
      <Icon className="w-8 h-8 text-[#6D4AFF] mb-2" strokeWidth={1.5} />
      <p className="text-xs font-medium text-[#5B526E] max-w-[180px] line-clamp-2">{title || alt}</p>
    </div>
  );
};
