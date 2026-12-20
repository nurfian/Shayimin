import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Download, Search, X, XCircle } from 'lucide-react';
import { OrderStatusText, PaymentStatusText } from '../../components/StatusText';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';
import { adminUpdateOrder, exportOrdersToCSV, fetchOrderItems } from '../../lib/firebase';
import {
  formatDateID,
  formatIDR,
  Order,
  ORDER_STATUSES,
  OrderItem,
  OrderStatus,
  PAYMENT_STATUSES,
  PaymentStatus,
  toJsDate,
} from '../../types';

interface AdminOrdersProps {
  orders: Order[];
  loading: boolean;
  externalSelectedOrder: Order | null;
  onClearExternalOrder: () => void;
}

export const AdminOrders: React.FC<AdminOrdersProps> = ({
  orders,
  loading,
  externalSelectedOrder,
  onClearExternalOrder,
}) => {
  const { user } = useAuth();
  const { showToast } = useStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'Semua'>('Semua');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [loadingItems, setLoadingItems] = useState(false);

  const [draftStatus, setDraftStatus] = useState<OrderStatus>('Menunggu Pembayaran');
  const [draftPaymentStatus, setDraftPaymentStatus] = useState<PaymentStatus>('Belum Dibayar');
  const [draftAdminNote, setDraftAdminNote] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (externalSelectedOrder) {
      setSelectedOrder(externalSelectedOrder);
      onClearExternalOrder();
    }
  }, [externalSelectedOrder, onClearExternalOrder]);

  useEffect(() => {
    if (!selectedOrder) return;
    setDraftStatus(selectedOrder.status);
    setDraftPaymentStatus(selectedOrder.paymentStatus);
    setDraftAdminNote(selectedOrder.adminNote || '');
    setLoadingItems(true);
    fetchOrderItems(selectedOrder.id)
      .then(setOrderItems)
      .catch(() => setOrderItems([]))
      .finally(() => setLoadingItems(false));
  }, [selectedOrder]);

  // Keep selectedOrder synced when live snapshot arrives
  useEffect(() => {
    if (!selectedOrder) return;
    const latest = orders.find((o) => o.id === selectedOrder.id);
    if (latest) {
      setSelectedOrder(latest);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const fromTime = dateFrom ? new Date(`${dateFrom}T00:00:00`).getTime() : 0;
    const toTime = dateTo ? new Date(`${dateTo}T23:59:59`).getTime() : Infinity;

    return orders.filter((o) => {
      const matchSearch =
        !q ||
        o.customerName.toLowerCase().includes(q) ||
        o.orderNumber.toLowerCase().includes(q) ||
        o.customerEmail.toLowerCase().includes(q) ||
        o.itemsSummary.toLowerCase().includes(q);
      const matchStatus = statusFilter === 'Semua' || o.status === statusFilter;
      const d = toJsDate(o.createdAt);
      const time = d ? d.getTime() : 0;
      const matchDate = (!fromTime || time >= fromTime) && (toTime === Infinity || time <= toTime);
      return matchSearch && matchStatus && matchDate;
    });
  }, [orders, searchQuery, statusFilter, dateFrom, dateTo]);

  const handleSaveUpdate = async (
    overrideStatus?: OrderStatus,
    overridePayment?: PaymentStatus
  ) => {
    if (!selectedOrder || !user) return;
    const nextStatus = overrideStatus || draftStatus;
    const nextPayment = overridePayment || draftPaymentStatus;

    setSaving(true);
    try {
      await adminUpdateOrder(
        selectedOrder.id,
        {
          status: nextStatus,
          paymentStatus: nextPayment,
          adminNote: draftAdminNote,
        },
        user.email || 'admin@studykit.id'
      );
      setDraftStatus(nextStatus);
      setDraftPaymentStatus(nextPayment);
      showToast(`Pesanan ${selectedOrder.orderNumber} berhasil diperbarui.`, 'success');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Gagal memperbarui pesanan.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="bg-white border border-[#E4DCF2] rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#7E7591] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama pelanggan atau nomor pesanan..."
              className="w-full h-10 pl-10 pr-4 rounded-lg border border-[#E4DCF2] bg-[#FAF8F5] text-sm text-[#1F192E] focus:outline-none focus:ring-2 focus:ring-[#6D4AFF]/30"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              aria-label="Dari tanggal"
              className="h-10 px-3 rounded-lg border border-[#E4DCF2] bg-[#FAF8F5] text-xs text-[#1F192E]"
            />
            <span className="text-xs text-[#7E7591]">s/d</span>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              aria-label="Sampai tanggal"
              className="h-10 px-3 rounded-lg border border-[#E4DCF2] bg-[#FAF8F5] text-xs text-[#1F192E]"
            />
            <button
              onClick={() => exportOrdersToCSV(filteredOrders)}
              disabled={filteredOrders.length === 0}
              className="h-10 px-4 rounded-lg border border-[#D8CEEA] bg-white hover:bg-[#F3EFFB] text-xs font-medium text-[#1F192E] inline-flex items-center gap-2 disabled:opacity-50 whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5 text-[#6D4AFF]" />
              <span>Unduh CSV</span>
            </button>
          </div>
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {(['Semua', ...ORDER_STATUSES] as const).map((status) => {
            const count =
              status === 'Semua'
                ? orders.length
                : orders.filter((o) => o.status === status).length;
            const active = statusFilter === status;
            return (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors tabular-nums ${
                  active
                    ? 'bg-[#6D4AFF] text-white'
                    : 'bg-[#FAF8F5] border border-[#E4DCF2] text-[#5B526E] hover:text-[#1F192E]'
                }`}
              >
                {status} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white border border-[#E4DCF2] rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-8 space-y-3 animate-pulse">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-12 bg-[#F3EFFB] rounded" />
            ))}
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#7E7591]">
            Tidak ada pesanan yang sesuai dengan filter saat ini.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#FAF8F5] border-b border-[#E4DCF2] text-[11px] font-semibold text-[#5B526E]">
                  <th className="py-3 px-4 whitespace-nowrap">Nomor Pesanan</th>
                  <th className="py-3 px-4 whitespace-nowrap">Tanggal</th>
                  <th className="py-3 px-4 whitespace-nowrap">Pelanggan</th>
                  <th className="py-3 px-4 whitespace-nowrap">Email</th>
                  <th className="py-3 px-4 whitespace-nowrap">WhatsApp</th>
                  <th className="py-3 px-4">Produk</th>
                  <th className="py-3 px-4 text-center whitespace-nowrap">Jml</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Total</th>
                  <th className="py-3 px-4 whitespace-nowrap">Metode</th>
                  <th className="py-3 px-4 whitespace-nowrap">Pembayaran</th>
                  <th className="py-3 px-4 whitespace-nowrap">Status Pesanan</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEAF7] text-xs">
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-[#FAF8F5] transition-colors">
                    <td className="py-3.5 px-4 font-mono font-semibold text-[#1F192E] whitespace-nowrap tabular-nums">
                      {order.orderNumber}
                    </td>
                    <td className="py-3.5 px-4 text-[#5B526E] whitespace-nowrap">
                      {formatDateID(order.createdAt)}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-[#1F192E] whitespace-nowrap">
                      {order.customerName}
                    </td>
                    <td className="py-3.5 px-4 text-[#5B526E] whitespace-nowrap">
                      {order.customerEmail}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[#5B526E] whitespace-nowrap tabular-nums">
                      {order.customerWhatsapp}
                    </td>
                    <td className="py-3.5 px-4 text-[#1F192E] max-w-[200px] truncate">
                      {order.itemsSummary}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-center text-[#1F192E] tabular-nums">
                      {order.itemCount}
                    </td>
                    <td className="py-3.5 px-4 font-mono font-semibold text-[#1F192E] text-right whitespace-nowrap tabular-nums">
                      {formatIDR(order.totalAmount)}
                    </td>
                    <td className="py-3.5 px-4 text-[#5B526E] whitespace-nowrap">
                      {order.paymentMethod}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <PaymentStatusText status={order.paymentStatus} />
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <OrderStatusText status={order.status} />
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="px-3 py-1.5 rounded-lg bg-[#F3EFFB] text-[#3A2298] font-medium hover:bg-[#EAE2FA] transition-colors"
                      >
                        Detail Pesanan
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Complete Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-[#1F192E]/40 backdrop-blur-[2px] animate-fade-in"
            onClick={() => setSelectedOrder(null)}
          />
          <div className="relative z-10 w-full max-w-3xl max-h-[92vh] overflow-y-auto bg-white border border-[#E4DCF2] rounded-2xl p-6 sm:p-8 shadow-xl animate-scale-up space-y-6">
            <div className="flex items-start justify-between gap-4 border-b border-[#EFEAF7] pb-4">
              <div>
                <p className="font-mono text-xs font-semibold text-[#6D4AFF]">
                  {selectedOrder.orderNumber}
                </p>
                <h2 className="font-display text-2xl font-semibold text-[#1F192E] mt-0.5">
                  Detail Pesanan Lengkap
                </h2>
                <p className="text-xs text-[#7E7591] mt-1">
                  Waktu pemesanan: {formatDateID(selectedOrder.createdAt)}
                </p>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#7E7591] hover:bg-[#F3EFFB]"
                aria-label="Tutup modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 1. Identitas Pelanggan & Pembayaran */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#EFEAF7] space-y-1">
                <p className="text-xs font-semibold text-[#7E7591]">Identitas Pelanggan</p>
                <p className="font-semibold text-[#1F192E]">{selectedOrder.customerName}</p>
                <p className="text-xs text-[#5B526E]">{selectedOrder.customerEmail}</p>
                <p className="font-mono text-xs text-[#5B526E]">{selectedOrder.customerWhatsapp}</p>
              </div>
              <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#EFEAF7] space-y-1">
                <p className="text-xs font-semibold text-[#7E7591]">Pembayaran &amp; Bukti</p>
                <p className="font-semibold text-[#1F192E]">{selectedOrder.paymentMethod}</p>
                <p className="text-xs text-[#5B526E]">
                  Bukti / Ref:{' '}
                  <span className="font-mono text-[#1F192E]">
                    {selectedOrder.paymentProofRef || 'Belum diunggah'}
                  </span>
                </p>
                <div className="pt-0.5"><PaymentStatusText status={selectedOrder.paymentStatus} /></div>
              </div>
            </div>

            {/* 2. Daftar Produk */}
            <div className="space-y-2.5">
              <h3 className="text-sm font-semibold text-[#1F192E]">Daftar Produk Dipesan</h3>
              {loadingItems ? (
                <div className="h-16 bg-[#F3EFFB] rounded-lg animate-pulse" />
              ) : orderItems.length > 0 ? (
                <div className="border border-[#EFEAF7] rounded-xl overflow-hidden">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-[#FAF8F5] border-b border-[#EFEAF7] text-[#5B526E]">
                      <tr>
                        <th className="py-2.5 px-4">Produk</th>
                        <th className="py-2.5 px-4 text-center">Jumlah</th>
                        <th className="py-2.5 px-4 text-right">Harga Satuan</th>
                        <th className="py-2.5 px-4 text-right">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFEAF7]">
                      {orderItems.map((item) => (
                        <tr key={item.id}>
                          <td className="py-3 px-4">
                            <p className="font-semibold text-[#1F192E]">{item.productName}</p>
                            <p className="text-[#7E7591]">{item.fileFormat}</p>
                          </td>
                          <td className="py-3 px-4 text-center font-mono tabular-nums">{item.quantity}</td>
                          <td className="py-3 px-4 text-right font-mono tabular-nums">
                            {formatIDR(item.unitPrice)}
                          </td>
                          <td className="py-3 px-4 text-right font-mono font-semibold tabular-nums">
                            {formatIDR(item.lineTotal)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-xs text-[#5B526E]">{selectedOrder.itemsSummary}</p>
              )}
              <div className="flex justify-end pt-2 text-sm">
                <p>
                  <span className="text-[#5B526E] mr-3">Total Harga:</span>
                  <span className="font-mono font-semibold text-[#6D4AFF] tabular-nums">
                    {formatIDR(selectedOrder.totalAmount)}
                  </span>
                </p>
              </div>
            </div>

            {selectedOrder.customerNote && (
              <div className="p-4 rounded-xl bg-[#F3EFFB] border border-[#D8CEEA] space-y-1.5">
                <p className="text-xs font-semibold text-[#3A2298]">
                  Detail Permintaan &amp; Spesifikasi Produk dari Pelanggan
                </p>
                <p className="text-xs text-[#1F192E] whitespace-pre-line leading-relaxed">
                  {selectedOrder.customerNote}
                </p>
              </div>
            )}

            {/* 3. Admin Actions */}
            <div className="pt-5 border-t border-[#EFEAF7] space-y-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSaveUpdate('Diproses', 'Terverifikasi')}
                  className="px-4 py-2 rounded-lg bg-[#166534] text-white text-xs font-medium hover:bg-[#14532D] inline-flex items-center gap-1.5 disabled:opacity-60"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Konfirmasi Pembayaran</span>
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSaveUpdate('Selesai', 'Terverifikasi')}
                  className="px-4 py-2 rounded-lg bg-[#6D4AFF] text-white text-xs font-medium hover:bg-[#5835EC] disabled:opacity-60"
                >
                  Tandai Selesai
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSaveUpdate('Dibatalkan', 'Ditolak')}
                  className="px-4 py-2 rounded-lg border border-[#FECACA] bg-[#FEF2F2] text-[#991B1B] text-xs font-medium hover:bg-[#FEE2E2] inline-flex items-center gap-1.5 disabled:opacity-60"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  <span>Batalkan Pesanan</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#1F192E] mb-1.5">
                    Ubah Status Pesanan
                  </label>
                  <select
                    value={draftStatus}
                    onChange={(e) => setDraftStatus(e.target.value as OrderStatus)}
                    className="w-full h-10 px-3 rounded-lg border border-[#E4DCF2] bg-[#FAF8F5] text-sm text-[#1F192E]"
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#1F192E] mb-1.5">
                    Ubah Status Pembayaran
                  </label>
                  <select
                    value={draftPaymentStatus}
                    onChange={(e) => setDraftPaymentStatus(e.target.value as PaymentStatus)}
                    className="w-full h-10 px-3 rounded-lg border border-[#E4DCF2] bg-[#FAF8F5] text-sm text-[#1F192E]"
                  >
                    {PAYMENT_STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1F192E] mb-1.5">
                  Catatan Admin (tampil kepada pelanggan)
                </label>
                <textarea
                  rows={2}
                  value={draftAdminNote}
                  onChange={(e) => setDraftAdminNote(e.target.value)}
                  placeholder="Contoh: Pembayaran telah terverifikasi. Silakan klik tombol Unduh untuk mengakses file."
                  className="w-full p-3 rounded-lg border border-[#E4DCF2] bg-[#FAF8F5] text-sm text-[#1F192E]"
                />
              </div>

              <div className="flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="px-4 py-2 rounded-lg border border-[#E4DCF2] text-xs font-medium text-[#5B526E] hover:bg-[#F3EFFB]"
                >
                  Tutup
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSaveUpdate()}
                  className="px-5 py-2 rounded-lg bg-[#1F192E] text-white text-xs font-medium hover:bg-[#6D4AFF] disabled:opacity-60"
                >
                  {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
