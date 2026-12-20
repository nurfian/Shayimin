import React, { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Info, Lock, ShoppingBag } from 'lucide-react';
import { ProductVisual } from '../components/ProductVisual';
import { OrderStatusText, PaymentStatusText } from '../components/StatusText';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { createCustomerOrder, submitCustomerPaymentProof } from '../lib/firebase';
import {
  AppRoute,
  EMAIL_REGEX,
  formatDateID,
  formatIDR,
  Order,
  PAYMENT_METHODS,
  ProductCategory,
} from '../types';

interface SpecFieldDef {
  key: string;
  label: string;
  placeholder: string;
  required: boolean;
  multiline?: boolean;
}

function getSpecFieldsForCategory(category: ProductCategory): SpecFieldDef[] {
  switch (category) {
    case 'Template PPT':
      return [
        {
          key: 'slide1',
          label: 'Slide 1 tentang apa / Judul presentasi *',
          placeholder: 'Contoh: Seminar Proposal "Analisis Pemasaran Digital" — Nama & NIM',
          required: true,
        },
        {
          key: 'pptStyle',
          label: 'PPT seperti apa yang diinginkan (tema / warna / gaya) *',
          placeholder: 'Contoh: Minimalis pastel lavender, formal sidang, modern edukasi, nuansa biru',
          required: true,
        },
        {
          key: 'pptDetail',
          label: 'Jumlah slide / poin isi penting (opsional)',
          placeholder: 'Contoh: Sekitar 15 slide, butuh tabel perbandingan & grafik data',
          required: false,
          multiline: true,
        },
      ];
    case 'Template CV':
      return [
        {
          key: 'cvTarget',
          label: 'Target posisi / keperluan CV *',
          placeholder: 'Contoh: Magang Marketing / Fresh Graduate IT / Beasiswa',
          required: true,
        },
        {
          key: 'cvStyle',
          label: 'Model CV & warna yang diinginkan *',
          placeholder: 'Contoh: ATS-friendly bersih / Kreatif minimalis aksen ungu lembut',
          required: true,
        },
      ];
    case 'Planner Mahasiswa':
      return [
        {
          key: 'plannerApp',
          label: 'Aplikasi yang dipakai & jurusan / semester *',
          placeholder: 'Contoh: GoodNotes di iPad, Manajemen Semester 4',
          required: true,
        },
        {
          key: 'plannerTheme',
          label: 'Nuansa warna / fitur yang diinginkan (opsional)',
          placeholder: 'Contoh: Soft lilac, wajib ada tracker tugas & target IPK',
          required: false,
        },
      ];
    case 'Catatan Digital':
      return [
        {
          key: 'notesFormat',
          label: 'Format kertas & aplikasi / cetak *',
          placeholder: 'Contoh: Metode Cornell + Grid ukuran A4 untuk GoodNotes / dicetak',
          required: true,
        },
        {
          key: 'notesColor',
          label: 'Pilihan warna kertas (opsional)',
          placeholder: 'Contoh: Warm Cream atau Soft Lilac',
          required: false,
        },
      ];
    case 'Template Laporan':
      return [
        {
          key: 'reportTopic',
          label: 'Jenis laporan / judul tugas *',
          placeholder: 'Contoh: Skripsi Bab 1–5 / Laporan Praktikum Kimia / Makalah',
          required: true,
        },
        {
          key: 'reportApp',
          label: 'Aplikasi & format margin *',
          placeholder: 'Contoh: Microsoft Word, margin 4-3-3-3 spasi 1.5',
          required: true,
        },
      ];
    case 'Paket Bundling Mahasiswa':
      return [
        {
          key: 'bundleMajor',
          label: 'Jurusan / keperluan utama *',
          placeholder: 'Contoh: Teknik Informatika — persiapan tugas kuliah & sidang',
          required: true,
        },
        {
          key: 'bundleDetail',
          label: 'Keinginan untuk PPT, CV, Planner & Laporan *',
          placeholder: 'Contoh: PPT slide 1 judul "Sistem Kasir", CV ATS, Planner GoodNotes, Laporan Word',
          required: true,
          multiline: true,
        },
      ];
    default:
      return [
        {
          key: 'generalSpec',
          label: 'Detail produk yang diinginkan *',
          placeholder: 'Tuliskan judul, tema warna, ukuran, atau keperluan agar kami tidak salah kirim.',
          required: true,
          multiline: true,
        },
      ];
  }
}

interface CheckoutPageProps {
  navigate: (next: AppRoute) => void;
}

export const CheckoutPage: React.FC<CheckoutPageProps> = ({ navigate }) => {
  const { user, profile, openAuthModal, loginWithGoogle, authLoading } = useAuth();
  const { items, subtotal, total, clearCart } = useCart();
  const { showToast } = useStore();

  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerWhatsapp, setCustomerWhatsapp] = useState('');
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0].label);
  const [itemSpecs, setItemSpecs] = useState<Record<string, Record<string, string>>>({});
  const [customerNote, setCustomerNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const updateItemSpec = (productId: string, fieldKey: string, value: string) => {
    setItemSpecs((prev) => ({
      ...prev,
      [productId]: {
        ...(prev[productId] || {}),
        [fieldKey]: value,
      },
    }));
  };

  // Post-order receipt state
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);
  const [proofRef, setProofRef] = useState('');
  const [submittingProof, setSubmittingProof] = useState(false);

  useEffect(() => {
    if (profile || user) {
      setCustomerName((prev) => prev || profile?.name || user?.displayName || '');
      setCustomerEmail((prev) => prev || profile?.email || user?.email || '');
      setCustomerWhatsapp((prev) => prev || profile?.whatsapp || '');
    }
  }, [profile, user]);

  const selectedMethodObj = PAYMENT_METHODS.find((m) => m.label === paymentMethod) || PAYMENT_METHODS[0];

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!user) {
      openAuthModal('login');
      return;
    }
    if (items.length === 0) {
      setFormError('Keranjang belanjamu masih kosong.');
      return;
    }
    if (customerName.trim().length < 2) {
      setFormError('Mohon masukkan nama lengkap (minimal 2 karakter).');
      return;
    }
    if (!EMAIL_REGEX.test(customerEmail.trim())) {
      setFormError('Mohon masukkan alamat email yang valid.');
      return;
    }
    if (customerWhatsapp.replace(/\D/g, '').length < 8) {
      setFormError('Mohon masukkan nomor WhatsApp yang valid (minimal 8 digit).');
      return;
    }

    // Validate mandatory product brief fields so sellers send the exact right template/file
    const specBlocks: string[] = [];
    for (const { product, quantity } of items) {
      const fields = getSpecFieldsForCategory(product.category);
      const values = itemSpecs[product.id] || {};
      const lines: string[] = [];
      for (const field of fields) {
        const val = (values[field.key] || '').trim();
        if (field.required && !val) {
          const cleanLabel = field.label.replace(/\s*\*$/, '');
          setFormError(`Mohon isi "${cleanLabel}" untuk produk "${product.name}" agar kami tidak salah mengirim template.`);
          return;
        }
        if (val) {
          const cleanLabel = field.label.replace(/\s*\*$/, '');
          lines.push(`- ${cleanLabel}: ${val}`);
        }
      }
      if (lines.length > 0) {
        specBlocks.push(`[${product.name} (${quantity}x)]\n${lines.join('\n')}`);
      }
    }
    if (customerNote.trim()) {
      specBlocks.push(`[Catatan Tambahan]\n${customerNote.trim()}`);
    }
    const combinedCustomerNote = specBlocks.join('\n\n').slice(0, 2000);

    setSubmitting(true);
    try {
      const order = await createCustomerOrder({
        userId: user.uid,
        customerName: customerName.trim(),
        customerEmail: customerEmail.trim(),
        customerWhatsapp: customerWhatsapp.trim(),
        paymentMethod,
        customerNote: combinedCustomerNote,
        items,
      });
      setCreatedOrder(order);
      clearCart();
      showToast(`Pesanan ${order.orderNumber} berhasil dibuat!`, 'success');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Gagal membuat pesanan.';
      setFormError(
        msg.includes('permission')
          ? 'Gagal menyimpan pesanan karena izin akun. Pastikan akun Google Anda terverifikasi.'
          : msg
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickProofSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createdOrder || !user) return;
    if (proofRef.trim().length < 3) {
      showToast('Masukkan nomor referensi simulasi (minimal 3 karakter).', 'error');
      return;
    }
    setSubmittingProof(true);
    try {
      await submitCustomerPaymentProof(createdOrder.id, user.uid, proofRef.trim());
      setCreatedOrder({
        ...createdOrder,
        status: 'Menunggu Verifikasi',
        paymentStatus: 'Menunggu Verifikasi',
        paymentProofRef: proofRef.trim(),
      });
      showToast('Referensi pembayaran dikirim. Menunggu verifikasi admin.', 'success');
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : 'Gagal mengirim bukti pembayaran.',
        'error'
      );
    } finally {
      setSubmittingProof(false);
    }
  };

  // Post-Order Summary Receipt
  if (createdOrder) {
    const methodInfo = PAYMENT_METHODS.find((m) => m.label === createdOrder.paymentMethod) || PAYMENT_METHODS[0];
    return (
      <div className="max-w-3xl mx-auto px-5 sm:px-8 py-12 lg:py-16">
        <div className="bg-white border border-[#E4DCF2] rounded-2xl p-6 sm:p-10 space-y-8 animate-scale-up">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 text-[#166534] text-sm font-medium">
              <CheckCircle2 className="w-5 h-5" />
              <span>Pesanan Berhasil Dibuat</span>
            </div>
            <h1 className="font-display text-3xl font-semibold text-[#1F192E]">
              Terima kasih, {createdOrder.customerName}!
            </h1>
            <p className="text-sm text-[#5B526E] leading-relaxed">
              Pesananmu telah tercatat di sistem StudyKit. Pembayaran belum otomatis terverifikasi hingga admin selesai memeriksa konfirmasi pembayaranmu.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-5 rounded-xl bg-[#FAF8F5] border border-[#EFEAF7] text-sm">
            <div>
              <p className="text-xs text-[#7E7591]">Nomor Pesanan</p>
              <p className="font-mono font-semibold text-[#1F192E] mt-0.5 tabular-nums">
                {createdOrder.orderNumber}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#7E7591]">Waktu Pemesanan</p>
              <p className="font-medium text-[#1F192E] mt-0.5">{formatDateID(createdOrder.createdAt)}</p>
            </div>
            <div>
              <p className="text-xs text-[#7E7591]">Status Pesanan</p>
              <div className="mt-1"><OrderStatusText status={createdOrder.status} /></div>
            </div>
            <div>
              <p className="text-xs text-[#7E7591]">Status Pembayaran</p>
              <div className="mt-1"><PaymentStatusText status={createdOrder.paymentStatus} /></div>
            </div>
            <div className="sm:col-span-2 pt-3 border-t border-[#EFEAF7]">
              <p className="text-xs text-[#7E7591]">Produk Dipesan</p>
              <p className="text-[#1F192E] mt-0.5">{createdOrder.itemsSummary}</p>
            </div>
            {createdOrder.customerNote && (
              <div className="sm:col-span-2 pt-3 border-t border-[#EFEAF7]">
                <p className="text-xs text-[#7E7591]">Detail / Spesifikasi yang Kamu Minta</p>
                <p className="text-xs text-[#1F192E] mt-1 whitespace-pre-line leading-relaxed bg-white border border-[#EFEAF7] rounded-lg p-3">
                  {createdOrder.customerNote}
                </p>
              </div>
            )}
            <div>
              <p className="text-xs text-[#7E7591]">Metode Pembayaran</p>
              <p className="font-medium text-[#1F192E] mt-0.5">{createdOrder.paymentMethod}</p>
            </div>
            <div>
              <p className="text-xs text-[#7E7591]">Total Pembayaran</p>
              <p className="font-mono font-semibold text-[#6D4AFF] mt-0.5 tabular-nums">
                {formatIDR(createdOrder.totalAmount)}
              </p>
            </div>
          </div>

          {createdOrder.status === 'Menunggu Pembayaran' && (
            <div className="p-5 rounded-xl bg-[#F3EFFB] border border-[#E4DCF2] space-y-4">
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[#1F192E]">
                  Instruksi {methodInfo.label}
                </p>
                <p className="text-xs text-[#5B526E] leading-relaxed">{methodInfo.instructions}</p>
                <p className="font-mono text-sm font-semibold text-[#3A2298] pt-1">
                  {methodInfo.accountNumber} · {methodInfo.accountName}
                </p>
              </div>
              <form onSubmit={handleQuickProofSubmit} className="space-y-3 pt-2 border-t border-[#DDD4EE]">
                <label className="block text-xs font-medium text-[#1F192E]">
                  Konfirmasi Referensi Pembayaran (Simulasi)
                </label>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="text"
                    value={proofRef}
                    onChange={(e) => setProofRef(e.target.value)}
                    placeholder="Contoh: SIM-BCA-99210 atau Nama Pengirim"
                    className="flex-1 h-10 px-3.5 rounded-lg border border-[#D8CEEA] bg-white text-sm text-[#1F192E] focus:outline-none focus:ring-2 focus:ring-[#6D4AFF]/30"
                  />
                  <button
                    type="submit"
                    disabled={submittingProof}
                    className="px-5 h-10 rounded-lg bg-[#6D4AFF] text-white text-sm font-medium hover:bg-[#5835EC] disabled:opacity-60 whitespace-nowrap"
                  >
                    {submittingProof ? 'Mengirim...' : 'Kirim Konfirmasi'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {createdOrder.status === 'Menunggu Verifikasi' && (
            <div className="p-4 rounded-xl bg-[#F3EFFB] border border-[#E4DCF2] text-sm text-[#3A2298]">
              Referensi pembayaran <span className="font-mono font-semibold">{createdOrder.paymentProofRef}</span> telah diterima dan sedang menunggu verifikasi admin StudyKit.
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={() => navigate({ page: 'orders', highlightOrderId: createdOrder.id })}
              className="px-6 py-2.5 rounded-lg bg-[#6D4AFF] text-white text-sm font-medium hover:bg-[#5835EC] inline-flex items-center gap-2"
            >
              <span>Lihat Riwayat Pesanan</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => navigate({ page: 'catalog', category: 'Semua' })}
              className="px-6 py-2.5 rounded-lg border border-[#E4DCF2] text-sm font-medium text-[#1F192E] hover:bg-[#F3EFFB]"
            >
              Kembali Belanja
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Empty cart guard
  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-5 sm:px-8 py-20 text-center">
        <div className="w-14 h-14 rounded-2xl bg-[#F3EFFB] flex items-center justify-center mx-auto mb-4">
          <ShoppingBag className="w-7 h-7 text-[#6D4AFF]" strokeWidth={1.6} />
        </div>
        <h1 className="font-display text-3xl font-semibold text-[#1F192E] mb-2">
          Keranjang masih kosong
        </h1>
        <p className="text-sm text-[#5B526E] mb-6">
          Tambahkan minimal satu produk digital sebelum melanjutkan ke halaman checkout.
        </p>
        <button
          onClick={() => navigate({ page: 'catalog', category: 'Semua' })}
          className="px-6 py-2.5 rounded-lg bg-[#6D4AFF] text-white text-sm font-medium hover:bg-[#5835EC]"
        >
          Jelajahi Produk
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-10 lg:py-14">
      <div className="mb-8">
        <p className="text-xs font-medium text-[#6D4AFF] mb-1.5">Pemesanan</p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1F192E]">
          Checkout Pesanan
        </h1>
        <p className="text-sm text-[#5B526E] mt-2">
          Lengkapi data penerima untuk menyimpan nomor pesanan dan mendapatkan akses produk digital setelah verifikasi.
        </p>
      </div>

      {!user && (
        <div className="mb-8 p-5 rounded-2xl bg-[#F3EFFB] border border-[#DDD4EE] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Lock className="w-5 h-5 text-[#6D4AFF] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-[#1F192E]">
                Masuk dengan akun Google sebelum membuat pesanan
              </p>
              <p className="text-xs text-[#5B526E] mt-0.5">
                Diperlukan agar riwayat pesanan dan tautan produk digital tersimpan aman di akun pribadimu.
              </p>
            </div>
          </div>
          <button
            onClick={() => void loginWithGoogle()}
            disabled={authLoading}
            className="px-5 py-2.5 rounded-lg bg-[#6D4AFF] text-white text-sm font-medium hover:bg-[#5835EC] whitespace-nowrap shrink-0"
          >
            {authLoading ? 'Menghubungkan...' : 'Masuk dengan Google'}
          </button>
        </div>
      )}

      <form onSubmit={handleSubmitOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Form Left */}
        <div className="lg:col-span-7 bg-white border border-[#E4DCF2] rounded-2xl p-6 sm:p-8 space-y-6">
          <h2 className="font-display text-xl font-semibold text-[#1F192E]">Data Pelanggan</h2>

          {formError && (
            <div className="p-3.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B]">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="co-name" className="block text-xs font-medium text-[#1F192E] mb-1.5">
                Nama Lengkap *
              </label>
              <input
                id="co-name"
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Contoh: Nadia Kartika Putri"
                className="w-full h-11 px-3.5 rounded-lg border border-[#E4DCF2] bg-[#FAF8F5] text-sm text-[#1F192E] focus:outline-none focus:ring-2 focus:ring-[#6D4AFF]/30 focus:border-[#6D4AFF]"
              />
            </div>

            <div>
              <label htmlFor="co-email" className="block text-xs font-medium text-[#1F192E] mb-1.5">
                Alamat Email *
              </label>
              <input
                id="co-email"
                type="email"
                required
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="nama@kampus.ac.id"
                className="w-full h-11 px-3.5 rounded-lg border border-[#E4DCF2] bg-[#FAF8F5] text-sm text-[#1F192E] focus:outline-none focus:ring-2 focus:ring-[#6D4AFF]/30 focus:border-[#6D4AFF]"
              />
            </div>

            <div>
              <label htmlFor="co-wa" className="block text-xs font-medium text-[#1F192E] mb-1.5">
                Nomor WhatsApp *
              </label>
              <input
                id="co-wa"
                type="tel"
                required
                value={customerWhatsapp}
                onChange={(e) => setCustomerWhatsapp(e.target.value)}
                placeholder="081234567890"
                className="w-full h-11 px-3.5 rounded-lg border border-[#E4DCF2] bg-[#FAF8F5] text-sm text-[#1F192E] focus:outline-none focus:ring-2 focus:ring-[#6D4AFF]/30 focus:border-[#6D4AFF]"
              />
            </div>
          </div>

          {/* Mandatory Product Specification Brief per Cart Item */}
          <div className="pt-4 border-t border-[#EFEAF7] space-y-4">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#1F192E]">
                Detail Kebutuhan Produk <span className="text-[#991B1B]">*</span>
              </h2>
              <p className="text-xs text-[#5B526E] mt-1 leading-relaxed">
                Wajib diisi agar penjual tidak salah mengirim template atau file (misalnya judul slide pertama, tema/gaya PPT, posisi CV, atau format laporan yang diinginkan).
              </p>
            </div>

            <div className="space-y-4">
              {items.map(({ product, quantity }) => {
                const fields = getSpecFieldsForCategory(product.category);
                const values = itemSpecs[product.id] || {};
                return (
                  <div
                    key={product.id}
                    className="p-4 sm:p-5 rounded-xl bg-[#F8F5FD] border border-[#DFD6F4] space-y-3.5"
                  >
                    <div className="flex items-start justify-between gap-2 pb-2 border-b border-[#E6DEF7]">
                      <div>
                        <p className="text-sm font-semibold text-[#1F192E]">{product.name}</p>
                        <p className="text-[11px] text-[#6D4AFF] font-medium">
                          {product.category} · {quantity}x
                        </p>
                      </div>
                    </div>

                    {fields.map((field) => (
                      <div key={`${product.id}-${field.key}`}>
                        <label
                          htmlFor={`spec-${product.id}-${field.key}`}
                          className="block text-xs font-medium text-[#1F192E] mb-1.5"
                        >
                          {field.label}
                        </label>
                        {field.multiline ? (
                          <textarea
                            id={`spec-${product.id}-${field.key}`}
                            rows={2}
                            required={field.required}
                            value={values[field.key] || ''}
                            onChange={(e) => updateItemSpec(product.id, field.key, e.target.value)}
                            placeholder={field.placeholder}
                            className="w-full p-3 rounded-lg border border-[#D8CEEA] bg-white text-sm text-[#1F192E] focus:outline-none focus:ring-2 focus:ring-[#6D4AFF]/30 focus:border-[#6D4AFF]"
                          />
                        ) : (
                          <input
                            id={`spec-${product.id}-${field.key}`}
                            type="text"
                            required={field.required}
                            value={values[field.key] || ''}
                            onChange={(e) => updateItemSpec(product.id, field.key, e.target.value)}
                            placeholder={field.placeholder}
                            className="w-full h-10 px-3.5 rounded-lg border border-[#D8CEEA] bg-white text-sm text-[#1F192E] focus:outline-none focus:ring-2 focus:ring-[#6D4AFF]/30 focus:border-[#6D4AFF]"
                          />
                        )}
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Payment Method Selection */}
          <div className="pt-4 border-t border-[#EFEAF7] space-y-4">
            <div className="flex items-start justify-between gap-3">
              <h2 className="font-display text-xl font-semibold text-[#1F192E]">
                Metode Pembayaran
              </h2>
              <span className="text-xs font-medium text-[#6D4AFF]">Mode Simulasi</span>
            </div>

            <div className="p-3.5 rounded-lg bg-[#FAF8F5] border border-[#E4DCF2] flex items-start gap-2.5 text-xs text-[#5B526E]">
              <Info className="w-4 h-4 text-[#6D4AFF] shrink-0 mt-0.5" />
              <p>
                Pembayaran pada aplikasi ini bersifat simulasi dan tidak memproses transaksi keuangan sungguhan. Status pesanan dimulai dari <strong className="text-[#1F192E]">Menunggu Pembayaran</strong> hingga diverifikasi oleh admin.
              </p>
            </div>

            <div className="space-y-4">
              {(['Transfer Bank (Simulasi)', 'Pembayaran Digital (Simulasi)'] as const).map((group) => (
                <div key={group} className="space-y-2">
                  <p className="text-xs font-medium text-[#7E7591]">{group}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {PAYMENT_METHODS.filter((m) => m.group === group).map((method) => {
                      const active = paymentMethod === method.label;
                      return (
                        <label
                          key={method.id}
                          className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center gap-3 ${
                            active
                              ? 'border-[#6D4AFF] bg-[#F3EFFB]'
                              : 'border-[#E4DCF2] bg-white hover:border-[#CFC3F0]'
                          }`}
                        >
                          <input
                            type="radio"
                            name="paymentMethod"
                            value={method.label}
                            checked={active}
                            onChange={() => setPaymentMethod(method.label)}
                            className="accent-[#6D4AFF]"
                          />
                          <span className="text-sm font-medium text-[#1F192E]">{method.label}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#EFEAF7] text-xs space-y-1">
              <p className="font-semibold text-[#1F192E]">{selectedMethodObj.label}</p>
              <p className="font-mono text-[#3A2298]">{selectedMethodObj.accountNumber} · {selectedMethodObj.accountName}</p>
              <p className="text-[#5B526E] leading-relaxed">{selectedMethodObj.instructions}</p>
            </div>
          </div>

          <div className="pt-4 border-t border-[#EFEAF7]">
            <label htmlFor="co-note" className="block text-xs font-medium text-[#1F192E] mb-1.5">
              Catatan Tambahan (Opsional)
            </label>
            <textarea
              id="co-note"
              rows={2}
              value={customerNote}
              onChange={(e) => setCustomerNote(e.target.value)}
              placeholder="Contoh: Mohon info jika file sudah terverifikasi..."
              className="w-full p-3.5 rounded-lg border border-[#E4DCF2] bg-[#FAF8F5] text-sm text-[#1F192E] focus:outline-none focus:ring-2 focus:ring-[#6D4AFF]/30 focus:border-[#6D4AFF]"
            />
          </div>
        </div>

        {/* Summary Right */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 bg-white border border-[#E4DCF2] rounded-2xl p-6 sm:p-8 space-y-6">
          <h2 className="font-display text-xl font-semibold text-[#1F192E]">Ringkasan Pesanan</h2>

          <div className="space-y-4 max-h-[340px] overflow-y-auto pr-1">
            {items.map(({ product, quantity }) => (
              <div key={product.id} className="flex gap-3">
                <div className="w-16 h-16 rounded-lg overflow-hidden border border-[#EFEAF7] shrink-0">
                  <ProductVisual
                    src={product.imageUrl}
                    alt={product.name}
                    title={product.name}
                    category={product.category}
                    mockupVariant={product.mockupVariant}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-[#1F192E] truncate">{product.name}</p>
                  <p className="text-xs text-[#7E7591] mt-0.5 tabular-nums">
                    {quantity} × {formatIDR(product.price)}
                  </p>
                  <p className="font-mono text-xs font-semibold text-[#1F192E] mt-1 tabular-nums">
                    {formatIDR(product.price * quantity)}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-[#EFEAF7] space-y-2.5 text-sm">
            <div className="flex justify-between text-[#5B526E]">
              <span>Subtotal</span>
              <span className="font-mono tabular-nums text-[#1F192E]">{formatIDR(subtotal)}</span>
            </div>
            <div className="flex justify-between text-[#5B526E]">
              <span>Biaya Layanan</span>
              <span className="text-xs font-medium text-[#166534]">Gratis</span>
            </div>
            <div className="pt-3 border-t border-[#EFEAF7] flex justify-between items-baseline">
              <span className="font-semibold text-[#1F192E]">Total Pembayaran</span>
              <span className="font-mono text-xl font-semibold text-[#6D4AFF] tabular-nums">
                {formatIDR(total)}
              </span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full btn-3d-primary py-3.5 rounded-full text-sm font-chunky font-bold disabled:opacity-60"
          >
            {submitting ? 'Menyimpan Pesanan...' : user ? 'Buat Pesanan' : 'Masuk & Buat Pesanan'}
          </button>
          <p className="text-[11px] text-[#7E7591] text-center leading-relaxed">
            Nomor pesanan otomatis dibuat setelah tombol ditekan. Pembayaran baru terverifikasi setelah dicek admin.
          </p>
        </div>
      </form>
    </div>
  );
};
