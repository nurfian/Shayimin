import React, { useState } from 'react';
import { Pencil, Plus, RefreshCw, Trash2, Upload, X } from 'lucide-react';
import { ProductVisual } from '../../components/ProductVisual';
import { useStore } from '../../context/StoreContext';
import {
  compressImageToDataUrl,
  deleteProductFromDB,
  saveProductToDB,
  syncCatalogDefaultsToDB,
} from '../../lib/firebase';
import {
  formatIDR,
  Product,
  PRODUCT_CATEGORIES,
  ProductCategory,
  slugify,
} from '../../types';

interface ProductFormState {
  id: string;
  name: string;
  category: ProductCategory;
  price: string;
  originalPrice: string;
  shortDescription: string;
  description: string;
  benefitsText: string;
  fileFormat: string;
  howToUse: string;
  digitalFileUrl: string;
  imageUrl: string;
  mockupVariant: string;
  isCustomOrder: boolean;
  isBestSeller: boolean;
  isNewest: boolean;
  isFeatured: boolean;
  active: boolean;
}

const EMPTY_FORM: ProductFormState = {
  id: '',
  name: '',
  category: 'Template PPT',
  price: '35000',
  originalPrice: '55000',
  shortDescription: '',
  description: '',
  benefitsText: '',
  fileFormat: 'PPTX, Google Slides & Canva',
  howToUse: 'Unduh tautan dari halaman Riwayat Pesanan lalu duplikat untuk mulai mengedit.',
  digitalFileUrl: 'https://drive.google.com/drive/folders/studykit-file',
  imageUrl: '',
  mockupVariant: '',
  isCustomOrder: false,
  isBestSeller: false,
  isNewest: true,
  isFeatured: false,
  active: true,
};

export const AdminProducts: React.FC = () => {
  const { allProducts, isUsingSeedFallback, reloadStore, showToast } = useStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [isNew, setIsNew] = useState(true);
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const openCreate = () => {
    setIsNew(true);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (p: Product) => {
    setIsNew(false);
    setForm({
      id: p.id,
      name: p.name,
      category: p.category,
      price: String(p.price),
      originalPrice: p.originalPrice ? String(p.originalPrice) : '',
      shortDescription: p.shortDescription,
      description: p.description,
      benefitsText: (p.benefits || []).join('\n'),
      fileFormat: p.fileFormat,
      howToUse: p.howToUse,
      digitalFileUrl: p.digitalFileUrl,
      imageUrl: p.imageUrl,
      mockupVariant: p.mockupVariant || '',
      isCustomOrder: Boolean(p.isCustomOrder || p.category === 'Layanan Custom'),
      isBestSeller: p.isBestSeller,
      isNewest: p.isNewest,
      isFeatured: p.isFeatured,
      active: p.active !== false,
    });
    setModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const dataUrl = await compressImageToDataUrl(file);
      setForm((prev) => ({ ...prev, imageUrl: dataUrl }));
      showToast('Gambar berhasil diunggah dan dikompres.', 'success');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Gagal mengunggah gambar.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.name.trim().length < 2) {
      showToast('Nama produk minimal 2 karakter.', 'error');
      return;
    }
    const price = Number(form.price);
    if (Number.isNaN(price) || price < 0) {
      showToast('Harga produk tidak valid.', 'error');
      return;
    }

    setSaving(true);
    try {
      const id = isNew ? `sk-${slugify(form.name).slice(0, 32)}-${Date.now().toString(36)}` : form.id;
      await saveProductToDB(
        {
          id,
          name: form.name.trim(),
          slug: slugify(form.name),
          category: form.category,
          price,
          originalPrice: form.originalPrice ? Number(form.originalPrice) : undefined,
          shortDescription: form.shortDescription.trim() || form.name.trim(),
          description: form.description.trim() || form.shortDescription.trim() || form.name.trim(),
          benefits: form.benefitsText
            .split('\n')
            .map((line) => line.trim())
            .filter(Boolean),
          fileFormat: form.fileFormat.trim() || 'Digital File',
          howToUse: form.howToUse.trim() || 'Akses tautan di halaman Riwayat Pesanan.',
          digitalFileUrl: form.digitalFileUrl.trim(),
          imageUrl: form.imageUrl.trim(),
          mockupVariant: form.mockupVariant.trim() || undefined,
          isCustomOrder: form.isCustomOrder || form.category === 'Layanan Custom',
          isBestSeller: form.isBestSeller,
          isNewest: form.isNewest,
          isFeatured: form.isFeatured,
          active: form.active,
        },
        isNew
      );
      await reloadStore();
      setModalOpen(false);
      showToast(
        isNew ? 'Produk baru berhasil ditambahkan.' : 'Produk berhasil diperbarui.',
        'success'
      );
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Gagal menyimpan produk.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (p: Product) => {
    if (isUsingSeedFallback) {
      showToast('Sinkronkan data awal ke Firestore terlebih dahulu sebelum menghapus.', 'info');
      return;
    }
    if (!window.confirm(`Hapus produk "${p.name}" secara permanen?`)) return;
    try {
      await deleteProductFromDB(p.id);
      await reloadStore();
      showToast('Produk berhasil dihapus.', 'info');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Gagal menghapus produk.', 'error');
    }
  };

  const handleSyncCatalog = async () => {
    if (
      !window.confirm(
        'Perbarui harga produk bawaan, hapus Thesis & Deadline, dan tambahkan 3 layanan custom terbaru ke database Firestore?'
      )
    ) {
      return;
    }
    setSyncing(true);
    try {
      const res = await syncCatalogDefaultsToDB();
      await reloadStore();
      showToast(
        `Katalog tersinkron: ${res.updated} diperbarui, ${res.added} ditambahkan, ${res.deleted} dihapus.`,
        'success'
      );
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Gagal menyinkronkan katalog.', 'error');
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-[#1F192E]">
            Daftar Produk Digital &amp; Layanan Custom ({allProducts.length})
          </h2>
          <p className="text-xs text-[#7E7591] mt-0.5">
            Tambah, ubah harga, deskripsi, gambar produk, kategori, maupun sinkronkan pembaruan katalog terbaru.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            onClick={handleSyncCatalog}
            disabled={syncing}
            className="px-3.5 py-2.5 rounded-lg border border-[#D8CEEA] bg-[#F3EFFB] text-[#3A2298] text-xs font-medium hover:bg-[#EAE2FA] inline-flex items-center gap-1.5 whitespace-nowrap disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
            <span>{syncing ? 'Menyinkronkan...' : 'Sinkronkan Katalog Terbaru'}</span>
          </button>
          <button
            onClick={openCreate}
            className="px-4 py-2.5 rounded-lg bg-[#6D4AFF] text-white text-xs font-medium hover:bg-[#5835EC] inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Produk</span>
          </button>
        </div>
      </div>

      {isUsingSeedFallback && (
        <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E4DCF2] text-xs text-[#5B526E]">
          Produk di bawah ini masih berasal dari data pratinjau lokal. Kamu dapat mengedit &amp; menyimpan produk langsung ke Firestore (atau klik <strong className="text-[#1F192E]">Isi Data Awal</strong> di tab Ringkasan).
        </div>
      )}

      <div className="bg-white border border-[#E4DCF2] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#FAF8F5] border-b border-[#E4DCF2] text-[11px] font-semibold text-[#5B526E]">
                <th className="py-3 px-4">Produk</th>
                <th className="py-3 px-4 whitespace-nowrap">Kategori</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Harga</th>
                <th className="py-3 px-4 whitespace-nowrap">Format</th>
                <th className="py-3 px-4 whitespace-nowrap">Status</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEAF7] text-xs">
              {allProducts.map((p) => (
                <tr key={p.id} className="hover:bg-[#FAF8F5]">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-9 rounded-md overflow-hidden border border-[#EFEAF7] shrink-0">
                        <ProductVisual
                          src={p.imageUrl}
                          alt={p.name}
                          title={p.name}
                          category={p.category}
                          mockupVariant={p.mockupVariant}
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-[#1F192E] truncate max-w-[260px]">
                          {p.name}
                        </p>
                        <p className="text-[#7E7591] truncate max-w-[260px]">
                          {p.isBestSeller ? 'Terlaris' : p.isNewest ? 'Terbaru' : 'Reguler'}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-[#5B526E] whitespace-nowrap">{p.category}</td>
                  <td className="py-3 px-4 text-right font-mono font-semibold text-[#1F192E] whitespace-nowrap tabular-nums">
                    {p.isCustomOrder || p.category === 'Layanan Custom' ? (
                      <span className="font-sans text-[11px] font-semibold text-[#6D4AFF]">
                        Via Chat Admin
                      </span>
                    ) : (
                      formatIDR(p.price)
                    )}
                  </td>
                  <td className="py-3 px-4 text-[#5B526E] max-w-[160px] truncate">{p.fileFormat}</td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span className={p.active !== false ? 'text-[#166534] font-medium' : 'text-[#991B1B] font-medium'}>
                      {p.active !== false ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        onClick={() => openEdit(p)}
                        className="p-2 rounded-lg text-[#5B526E] hover:text-[#6D4AFF] hover:bg-[#F3EFFB]"
                        aria-label={`Edit ${p.name}`}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(p)}
                        className="p-2 rounded-lg text-[#5B526E] hover:text-[#991B1B] hover:bg-[#FEF2F2]"
                        aria-label={`Hapus ${p.name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-[#1F192E]/40 backdrop-blur-[2px] animate-fade-in"
            onClick={() => setModalOpen(false)}
          />
          <form
            onSubmit={handleSave}
            className="relative z-10 w-full max-w-2xl max-h-[92vh] overflow-y-auto bg-white border border-[#E4DCF2] rounded-2xl p-6 sm:p-8 shadow-xl animate-scale-up space-y-5"
          >
            <div className="flex items-center justify-between border-b border-[#EFEAF7] pb-4">
              <h2 className="font-display text-2xl font-semibold text-[#1F192E]">
                {isNew ? 'Tambah Produk Baru' : 'Edit Produk'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#7E7591] hover:bg-[#F3EFFB]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#1F192E] mb-1">Nama Produk *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-[#E4DCF2] bg-[#FAF8F5]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1F192E] mb-1">Kategori *</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value as ProductCategory })}
                  className="w-full h-10 px-3 rounded-lg border border-[#E4DCF2] bg-[#FAF8F5]"
                >
                  {PRODUCT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1F192E] mb-1">Format File *</label>
                <input
                  type="text"
                  required
                  value={form.fileFormat}
                  onChange={(e) => setForm({ ...form, fileFormat: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-[#E4DCF2] bg-[#FAF8F5]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1F192E] mb-1">Harga (IDR) *</label>
                <input
                  type="number"
                  required
                  min={0}
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-[#E4DCF2] bg-[#FAF8F5] font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1F192E] mb-1">Harga Coret (Opsional)</label>
                <input
                  type="number"
                  min={0}
                  value={form.originalPrice}
                  onChange={(e) => setForm({ ...form, originalPrice: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-[#E4DCF2] bg-[#FAF8F5] font-mono"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#1F192E] mb-1">Deskripsi Singkat *</label>
                <input
                  type="text"
                  required
                  maxLength={280}
                  value={form.shortDescription}
                  onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-[#E4DCF2] bg-[#FAF8F5]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#1F192E] mb-1">Deskripsi Lengkap</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full p-3 rounded-lg border border-[#E4DCF2] bg-[#FAF8F5]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#1F192E] mb-1">
                  Manfaat Produk (pisahkan per baris)
                </label>
                <textarea
                  rows={3}
                  value={form.benefitsText}
                  onChange={(e) => setForm({ ...form, benefitsText: e.target.value })}
                  placeholder="45 slide siap edit&#10;Kompatibel PowerPoint & Canva"
                  className="w-full p-3 rounded-lg border border-[#E4DCF2] bg-[#FAF8F5]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#1F192E] mb-1">Cara Penggunaan</label>
                <textarea
                  rows={2}
                  value={form.howToUse}
                  onChange={(e) => setForm({ ...form, howToUse: e.target.value })}
                  className="w-full p-3 rounded-lg border border-[#E4DCF2] bg-[#FAF8F5]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#1F192E] mb-1">
                  Tautan File Digital (diberikan ke pembeli setelah verifikasi)
                </label>
                <input
                  type="url"
                  value={form.digitalFileUrl}
                  onChange={(e) => setForm({ ...form, digitalFileUrl: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-[#E4DCF2] bg-[#FAF8F5] font-mono text-xs"
                />
              </div>

              <div className="sm:col-span-2 space-y-2">
                <label className="block text-xs font-medium text-[#1F192E]">
                  Gambar Produk (Upload atau URL)
                </label>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="text"
                    value={form.imageUrl}
                    onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                    placeholder="/src/assets/... atau https://..."
                    className="flex-1 h-10 px-3 rounded-lg border border-[#E4DCF2] bg-[#FAF8F5] text-xs font-mono"
                  />
                  <label className="h-10 px-4 rounded-lg border border-[#D8CEEA] bg-[#F3EFFB] text-[#3A2298] text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer hover:bg-[#EAE2FA] whitespace-nowrap">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploading ? 'Memproses...' : 'Upload Gambar'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="sm:col-span-2 flex flex-wrap gap-5 pt-2 text-xs">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isBestSeller}
                    onChange={(e) => setForm({ ...form, isBestSeller: e.target.checked })}
                    className="accent-[#6D4AFF]"
                  />
                  <span>Produk Terlaris</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isNewest}
                    onChange={(e) => setForm({ ...form, isNewest: e.target.checked })}
                    className="accent-[#6D4AFF]"
                  />
                  <span>Produk Terbaru</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                    className="accent-[#6D4AFF]"
                  />
                  <span>Unggulan</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isCustomOrder}
                    onChange={(e) => setForm({ ...form, isCustomOrder: e.target.checked })}
                    className="accent-[#6D4AFF]"
                  />
                  <span>Pesanan Custom (via Chat Admin / WA)</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.active}
                    onChange={(e) => setForm({ ...form, active: e.target.checked })}
                    className="accent-[#6D4AFF]"
                  />
                  <span>Tampilkan di Toko</span>
                </label>
              </div>
            </div>

            <div className="pt-4 border-t border-[#EFEAF7] flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-lg border border-[#E4DCF2] text-xs font-medium text-[#5B526E]"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-lg bg-[#6D4AFF] text-white text-xs font-medium hover:bg-[#5835EC] disabled:opacity-60"
              >
                {saving ? 'Menyimpan...' : isNew ? 'Simpan Produk' : 'Perbarui Produk'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
