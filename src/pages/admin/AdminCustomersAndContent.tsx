import React, { useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { OrderStatusText } from '../../components/StatusText';
import { useStore } from '../../context/StoreContext';
import { fetchAllCustomersFromDB, saveSiteContentToDB } from '../../lib/firebase';
import { formatDateID, formatIDR, Order, SiteContent, UserProfile } from '../../types';

interface AdminCustomersProps {
  orders: Order[];
}

export const AdminCustomers: React.FC<AdminCustomersProps> = ({ orders }) => {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEmail, setSelectedEmail] = useState<string | null>(null);

  useEffect(() => {
    fetchAllCustomersFromDB()
      .then(setUsers)
      .catch(() => setUsers([]))
      .finally(() => setLoading(false));
  }, []);

  const customers = useMemo(() => {
    const map = new Map<
      string,
      {
        name: string;
        email: string;
        whatsapp: string;
        orders: Order[];
        totalSpent: number;
      }
    >();

    for (const u of users) {
      map.set(u.email.toLowerCase(), {
        name: u.name,
        email: u.email,
        whatsapp: u.whatsapp || '—',
        orders: [],
        totalSpent: 0,
      });
    }

    for (const order of orders) {
      const key = order.customerEmail.toLowerCase();
      const existing = map.get(key) || {
        name: order.customerName,
        email: order.customerEmail,
        whatsapp: order.customerWhatsapp,
        orders: [],
        totalSpent: 0,
      };
      existing.orders.push(order);
      if (order.customerWhatsapp && existing.whatsapp === '—') {
        existing.whatsapp = order.customerWhatsapp;
      }
      if (order.paymentStatus === 'Terverifikasi') {
        existing.totalSpent += Number(order.totalAmount) || 0;
      }
      map.set(key, existing);
    }

    return Array.from(map.values()).sort((a, b) => b.orders.length - a.orders.length);
  }, [users, orders]);

  const activeCustomer = selectedEmail
    ? customers.find((c) => c.email.toLowerCase() === selectedEmail.toLowerCase())
    : null;

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-base font-semibold text-[#1F192E]">
          Manajemen Pelanggan ({customers.length})
        </h2>
        <p className="text-xs text-[#7E7591] mt-0.5">
          Data pelanggan dilindungi dan hanya dapat dilihat oleh administrator berwenang.
        </p>
      </div>

      <div className="bg-white border border-[#E4DCF2] rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-8 space-y-3 animate-pulse">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-10 bg-[#F3EFFB] rounded" />
            ))}
          </div>
        ) : customers.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#7E7591]">
            Belum ada data pelanggan yang terdaftar atau melakukan pemesanan.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#FAF8F5] border-b border-[#E4DCF2] text-[11px] font-semibold text-[#5B526E]">
                  <th className="py-3 px-5">Nama Pelanggan</th>
                  <th className="py-3 px-5">Email</th>
                  <th className="py-3 px-5">WhatsApp</th>
                  <th className="py-3 px-5 text-center">Jumlah Pesanan</th>
                  <th className="py-3 px-5 text-right">Total Terverifikasi</th>
                  <th className="py-3 px-5 text-right">Riwayat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEAF7] text-xs">
                {customers.map((c) => (
                  <tr key={c.email} className="hover:bg-[#FAF8F5]">
                    <td className="py-3.5 px-5 font-semibold text-[#1F192E] whitespace-nowrap">
                      {c.name}
                    </td>
                    <td className="py-3.5 px-5 text-[#5B526E] whitespace-nowrap">{c.email}</td>
                    <td className="py-3.5 px-5 font-mono text-[#5B526E] whitespace-nowrap">
                      {c.whatsapp}
                    </td>
                    <td className="py-3.5 px-5 text-center font-mono tabular-nums">
                      {c.orders.length}
                    </td>
                    <td className="py-3.5 px-5 text-right font-mono font-semibold tabular-nums">
                      {formatIDR(c.totalSpent)}
                    </td>
                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      <button
                        onClick={() => setSelectedEmail(c.email)}
                        className="text-xs font-medium text-[#6D4AFF] hover:underline"
                      >
                        Lihat Riwayat
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {activeCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-[#1F192E]/40 backdrop-blur-[2px]"
            onClick={() => setSelectedEmail(null)}
          />
          <div className="relative z-10 w-full max-w-xl max-h-[85vh] overflow-y-auto bg-white border border-[#E4DCF2] rounded-2xl p-6 shadow-xl space-y-5">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-display text-xl font-semibold text-[#1F192E]">
                  {activeCustomer.name}
                </h3>
                <p className="text-xs text-[#5B526E] mt-0.5">
                  {activeCustomer.email} · {activeCustomer.whatsapp}
                </p>
              </div>
              <button
                onClick={() => setSelectedEmail(null)}
                className="p-1.5 rounded-lg text-[#7E7591] hover:bg-[#F3EFFB]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {activeCustomer.orders.length === 0 ? (
              <p className="text-sm text-[#7E7591]">Pelanggan ini belum memiliki pesanan.</p>
            ) : (
              <div className="divide-y divide-[#EFEAF7] border border-[#EFEAF7] rounded-xl">
                {activeCustomer.orders.map((o) => (
                  <div key={o.id} className="p-4 text-xs space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-semibold text-[#1F192E]">{o.orderNumber}</span>
                      <OrderStatusText status={o.status} />
                    </div>
                    <p className="text-[#5B526E]">{o.itemsSummary}</p>
                    <div className="flex items-center justify-between text-[#7E7591]">
                      <span>{formatDateID(o.createdAt)}</span>
                      <span className="font-mono font-semibold text-[#1F192E] tabular-nums">
                        {formatIDR(o.totalAmount)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export const AdminContent: React.FC = () => {
  const { siteContent, reloadStore, showToast } = useStore();
  const [form, setForm] = useState<SiteContent>(siteContent);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(siteContent);
  }, [siteContent]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveSiteContentToDB(form);
      await reloadStore();
      showToast('Konten toko berhasil diperbarui dan langsung tampil di halaman pelanggan.', 'success');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Gagal menyimpan konten.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="max-w-3xl space-y-6">
      <div>
        <h2 className="text-base font-semibold text-[#1F192E]">Manajemen Konten Toko</h2>
        <p className="text-xs text-[#7E7591] mt-0.5">
          Perubahan pada banner promosi, teks beranda, informasi toko, dan kontak langsung tersinkron ke halaman pelanggan.
        </p>
      </div>

      <div className="bg-white border border-[#E4DCF2] rounded-xl p-6 space-y-4 text-sm">
        <h3 className="font-semibold text-[#1F192E]">Banner Promosi &amp; Hero</h3>
        <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
          <input
            type="checkbox"
            checked={form.promoEnabled}
            onChange={(e) => setForm({ ...form, promoEnabled: e.target.checked })}
            className="accent-[#6D4AFF]"
          />
          <span>Tampilkan pita banner promo di bagian atas homepage</span>
        </label>
        <div>
          <label className="block text-xs font-medium text-[#1F192E] mb-1">Teks Banner Promo</label>
          <input
            type="text"
            value={form.promoNotice}
            onChange={(e) => setForm({ ...form, promoNotice: e.target.value })}
            className="w-full h-10 px-3 rounded-lg border border-[#E4DCF2] bg-[#FAF8F5]"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#1F192E] mb-1">Judul Utama Hero</label>
          <input
            type="text"
            required
            value={form.bannerTitle}
            onChange={(e) => setForm({ ...form, bannerTitle: e.target.value })}
            className="w-full h-10 px-3 rounded-lg border border-[#E4DCF2] bg-[#FAF8F5]"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#1F192E] mb-1">Subjudul Hero</label>
          <textarea
            rows={2}
            required
            value={form.bannerSubtitle}
            onChange={(e) => setForm({ ...form, bannerSubtitle: e.target.value })}
            className="w-full p-3 rounded-lg border border-[#E4DCF2] bg-[#FAF8F5]"
          />
        </div>
      </div>

      <div className="bg-white border border-[#E4DCF2] rounded-xl p-6 space-y-4 text-sm">
        <h3 className="font-semibold text-[#1F192E]">Informasi Toko &amp; Tentang StudyKit</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#1F192E] mb-1">Nama Brand</label>
            <input
              type="text"
              required
              value={form.storeName}
              onChange={(e) => setForm({ ...form, storeName: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-[#E4DCF2] bg-[#FAF8F5]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#1F192E] mb-1">Tagline</label>
            <input
              type="text"
              value={form.storeTagline}
              onChange={(e) => setForm({ ...form, storeTagline: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-[#E4DCF2] bg-[#FAF8F5]"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-[#1F192E] mb-1">Slogan</label>
          <input
            type="text"
            value={form.storeSlogan}
            onChange={(e) => setForm({ ...form, storeSlogan: e.target.value })}
            className="w-full h-10 px-3 rounded-lg border border-[#E4DCF2] bg-[#FAF8F5]"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#1F192E] mb-1">Judul Halaman Tentang Kami</label>
          <input
            type="text"
            value={form.aboutTitle}
            onChange={(e) => setForm({ ...form, aboutTitle: e.target.value })}
            className="w-full h-10 px-3 rounded-lg border border-[#E4DCF2] bg-[#FAF8F5]"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#1F192E] mb-1">Isi Tentang StudyKit</label>
          <textarea
            rows={4}
            value={form.aboutBody}
            onChange={(e) => setForm({ ...form, aboutBody: e.target.value })}
            className="w-full p-3 rounded-lg border border-[#E4DCF2] bg-[#FAF8F5]"
          />
        </div>
      </div>

      <div className="bg-white border border-[#E4DCF2] rounded-xl p-6 space-y-4 text-sm">
        <h3 className="font-semibold text-[#1F192E]">Kontak &amp; Media Sosial</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#1F192E] mb-1">Email Resmi</label>
            <input
              type="email"
              value={form.contactEmail}
              onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-[#E4DCF2] bg-[#FAF8F5]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#1F192E] mb-1">WhatsApp Toko (628...)</label>
            <input
              type="text"
              value={form.contactWhatsapp}
              onChange={(e) => setForm({ ...form, contactWhatsapp: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-[#E4DCF2] bg-[#FAF8F5] font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#1F192E] mb-1">TikTok</label>
            <input
              type="text"
              value={form.tiktokHandle}
              onChange={(e) => setForm({ ...form, tiktokHandle: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-[#E4DCF2] bg-[#FAF8F5]"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="px-6 py-2.5 rounded-lg bg-[#6D4AFF] text-white text-sm font-medium hover:bg-[#5835EC] disabled:opacity-60"
        >
          {saving ? 'Menyimpan...' : 'Simpan Konten Toko'}
        </button>
      </div>
    </form>
  );
};
