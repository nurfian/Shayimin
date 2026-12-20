import React, { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import { AppRoute, PRODUCT_CATEGORIES, ProductCategory } from '../types';

interface CatalogPageProps {
  initialCategory?: ProductCategory | 'Semua';
  navigate: (next: AppRoute) => void;
}

type SortOption = 'newest' | 'price-asc' | 'price-desc' | 'bestseller';

export const CatalogPage: React.FC<CatalogPageProps> = ({ initialCategory = 'Semua', navigate }) => {
  const { products, loadingStore } = useStore();
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'Semua'>(initialCategory);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('newest');

  React.useEffect(() => {
    setSelectedCategory(initialCategory);
  }, [initialCategory]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      const matchCat = selectedCategory === 'Semua' || p.category === selectedCategory;
      const matchSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.fileFormat.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });

    const sorted = [...list];
    if (sortBy === 'price-asc') sorted.sort((a, b) => a.price - b.price);
    else if (sortBy === 'price-desc') sorted.sort((a, b) => b.price - a.price);
    else if (sortBy === 'bestseller') {
      sorted.sort((a, b) => Number(b.isBestSeller) - Number(a.isBestSeller));
    } else {
      sorted.sort((a, b) => Number(b.isNewest) - Number(a.isNewest));
    }
    return sorted;
  }, [products, selectedCategory, searchQuery, sortBy]);

  return (
    <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-10 lg:py-14">
      {/* Header */}
      <div className="text-center lg:text-left max-w-2xl mb-8">
        <p className="font-script text-xl text-[#594780] mb-0.5">jelajahi semua koleksi</p>
        <h1 className="font-retro text-3xl sm:text-5xl text-3d-plum uppercase leading-tight">
          Katalog Produk
        </h1>
        <p className="text-sm sm:text-base text-[#4B3C70] mt-2.5 leading-relaxed">
          Pilih template presentasi, CV, planner semester, catatan digital, format laporan, paket bundling hemat, atau pesan layanan custom undangan website, poster, banner &amp; spanduk acara.
        </p>
      </div>

      {/* Controls Bar */}
      <div className="bg-[#FAF6FF] border-2 border-[#392B58] rounded-[24px] shadow-[5px_6px_0_#392B58] p-4 sm:p-5 mb-8 space-y-4">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#594780] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari PPT, CV, undangan website, poster, banner..."
              className="w-full h-10 pl-10 pr-9 rounded-full border-2 border-[#392B58] bg-white text-sm text-[#392B58] placeholder:text-[#8170A8] focus:outline-none focus:ring-2 focus:ring-[#6D4AFF]/30"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#594780] hover:text-[#392B58] p-1"
                aria-label="Hapus pencarian"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Sort */}
          <div className="flex items-center gap-2.5 shrink-0">
            <SlidersHorizontal className="w-4 h-4 text-[#594780]" />
            <label htmlFor="catalog-sort" className="text-xs font-semibold text-[#392B58] whitespace-nowrap">
              Urutkan:
            </label>
            <select
              id="catalog-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="h-10 px-4 rounded-full border-2 border-[#392B58] bg-white text-sm font-medium text-[#392B58] focus:outline-none focus:ring-2 focus:ring-[#6D4AFF]/30"
            >
              <option value="newest">Produk Terbaru</option>
              <option value="bestseller">Produk Terlaris</option>
              <option value="price-asc">Harga: Terendah ke Tertinggi</option>
              <option value="price-desc">Harga: Tertinggi ke Terendah</option>
            </select>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {(['Semua', ...PRODUCT_CATEGORIES] as const).map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 border-2 border-[#392B58] transition-all ${
                  active
                    ? 'bg-[#392B58] text-[#FBF7FE] shadow-[0_2px_0_#281D42]'
                    : 'bg-[#EDE6FA] text-[#392B58] hover:bg-[#F5DFEE]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between mb-6 text-xs text-[#5B526E]">
        <p className="tabular-nums">
          Menampilkan <strong className="text-[#1F192E]">{filteredProducts.length}</strong> produk
          {selectedCategory !== 'Semua' ? ` dalam kategori ${selectedCategory}` : ''}
        </p>
        {(selectedCategory !== 'Semua' || searchQuery) && (
          <button
            onClick={() => {
              setSelectedCategory('Semua');
              setSearchQuery('');
            }}
            className="text-[#6D4AFF] hover:underline font-medium"
          >
            Reset filter
          </button>
        )}
      </div>

      {/* Grid */}
      {loadingStore && products.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="bg-white border border-[#E4DCF2] rounded-2xl overflow-hidden animate-pulse">
              <div className="aspect-[4/3] bg-[#F3EFFB]" />
              <div className="p-5 space-y-3">
                <div className="h-3 w-24 bg-[#EFEAF7] rounded" />
                <div className="h-5 w-3/4 bg-[#EFEAF7] rounded" />
                <div className="h-4 w-full bg-[#F3EFFB] rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="bg-white border border-[#E4DCF2] rounded-2xl p-12 text-center">
          <h2 className="font-display text-2xl font-semibold text-[#1F192E] mb-2">
            Produk tidak ditemukan
          </h2>
          <p className="text-sm text-[#5B526E] mb-6">
            Coba gunakan kata kunci lain atau pilih kategori berbeda untuk melihat koleksi StudyKit.
          </p>
          <button
            onClick={() => {
              setSelectedCategory('Semua');
              setSearchQuery('');
            }}
            className="px-5 py-2.5 rounded-lg bg-[#6D4AFF] text-white text-sm font-medium hover:bg-[#5835EC]"
          >
            Tampilkan Semua Produk
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} navigate={navigate} />
          ))}
        </div>
      )}
    </div>
  );
};
