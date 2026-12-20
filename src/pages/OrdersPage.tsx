import React, { useEffect, useState } from 'react';
import { collection, limit, onSnapshot, query, where } from 'firebase/firestore';
import { ExternalLink, Package, X } from 'lucide-react';
import { OrderStatusText, PaymentStatusText } from '../components/StatusText';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import {
  cancelCustomerOrder,
  db,
  fetchOrderItems,
  handleFirestoreError,
  OperationType,
  submitCustomerPaymentProof,
} from '../lib/firebase';
import { AppRoute, formatDateID, formatIDR, Order, OrderItem, PAYMENT_METHODS } from '../types';

interface OrdersPageProps {
  highlightOrderId?: string;
  navigate: (next: AppRoute) => void;
}

export const OrdersPage: React.FC<OrdersPageProps> = ({ highlightOrderId, navigate }) => {
  const { user, authReady, openAuthModal } = useAuth();
  const { showToast } = useStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [loadingItems, setLoadingItems] = useState(false);
  const [proofRef, setProofRef] = useState('');
  const [submittingProof, setSubmittingProof] = useState(false);

  // Real-time customer orders listener scoped to userId == uid
  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      setOrders([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const path = 'orders';
    const q = query(
      collection(db, path),
      where('userId', '==', user.uid),
      limit(50)
    );

    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs
          .map((d) => ({ ...(d.data() as Order), id: d.id }))
          .sort((a, b) => {
            const ta =
              a.createdAt && typeof a.createdAt === 'object' && 'toMillis' in a.createdAt
                ? a.createdAt.toMillis()
                : a.createdAt instanceof Date
                ? a.createdAt.getTime()
                : 0;
            const tb =
              b.createdAt && typeof b.createdAt === 'object' && 'toMillis' in b.createdAt
                ? b.createdAt.toMillis()
                : b.createdAt instanceof Date
                ? b.createdAt.getTime()
                : 0;
            return tb - ta;
          });
        setOrders(list);
        setLoading(false);
        if (highlightOrderId) {
          const found = list.find((o) => o.id === highlightOrderId);
          if (found) setSelectedOrder(found);
        }
      },
      (error) => {
        setLoading(false);
        handleFirestoreError(error, OperationType.LIST, path);
      }
    );

    return unsubscribe;
  }, [authReady, user, highlightOrderId]);

  useEffect(() => {
    if (!selectedOrder || !user) return;
    setLoadingItems(true);
    setProofRef(selectedOrder.paymentProofRef || '');
    fetchOrderItems(selectedOrder.id, user.uid)
      .then((items) => setOrderItems(items))
      .catch(() => setOrderItems([]))
      .finally(() => setLoadingItems(false));
  }, [selectedOrder, user]);

  // Keep selectedOrder synced with live snapshot updates
  useEffect(() => {
    if (!selectedOrder) return;
    const latest = orders.find((o) => o.id === selectedOrder.id);
    if (latest) setSelectedOrder(latest);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orders]);

  const handleSubmitProof = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder || !user) return;
    if (proofRef.trim().length < 3) {
      showToast('Masukkan minimal 3 karakter referensi pembayaran.', 'error');
      return;
    }
    setSubmittingProof(true);
    try {
      await submitCustomerPaymentProof(selectedOrder.id, user.uid, proofRef.trim());
      showToast('Konfirmasi pembayaran berhasil dikirim.', 'success');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Gagal mengirim bukti.', 'error');
    } finally {
      setSubmittingProof(false);
    }
  };

  const handleCancelOrder = async (orderId: string) => {
    try {
      await cancelCustomerOrder(orderId);
      showToast('Pesanan berhasil dibatalkan.', 'info');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Gagal membatalkan pesanan.', 'error');
    }
  };

  if (!user && authReady) {
    return (
      <div className="max-w-xl mx-auto px-5 sm:px-8 py-20 text-center">
        <div className="w-14 h-14 rounded-2xl bg-[#F3EFFB] flex items-center justify-center mx-auto mb-4">
          <Package className="w-7 h-7 text-[#6D4AFF]" strokeWidth={1.6} />
        </div>
        <h1 className="font-display text-3xl font-semibold text-[#1F192E] mb-2">
          Riwayat Pesanan
        </h1>
        <p className="text-sm text-[#5B526E] mb-6">
          Masuk dengan akun Google yang kamu gunakan saat checkout untuk melihat status pesanan dan mengakses file digital.
        </p>
        <button
          onClick={() => openAuthModal('login')}
          className="px-6 py-2.5 rounded-lg bg-[#6D4AFF] text-white text-sm font-medium hover:bg-[#5835EC]"
        >
          Masuk Sekarang
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-10 lg:py-14">
      <div className="mb-8">
        <p className="text-xs font-medium text-[#6D4AFF] mb-1.5">Akun Pelanggan</p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1F192E]">
          Riwayat Pesanan
        </h1>
        <p className="text-sm text-[#5B526E] mt-2">
          Status pesanan dan pembayaran diperbarui secara otomatis saat diverifikasi oleh admin StudyKit.
        </p>
      </div>

      {loading ? (
        <div className="bg-white border border-[#E4DCF2] rounded-2xl p-8 space-y-4 animate-pulse">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-14 bg-[#F3EFFB] rounded-lg" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white border border-[#E4DCF2] rounded-2xl p-12 text-center">
          <h2 className="font-display text-2xl font-semibold text-[#1F192E] mb-2">
            Belum ada pesanan
          </h2>
          <p className="text-sm text-[#5B526E] mb-6">
            Pesanan yang kamu buat akan tampil rapi di sini lengkap dengan status verifikasinya.
          </p>
          <button
            onClick={() => navigate({ page: 'catalog', category: 'Semua' })}
            className="px-6 py-2.5 rounded-lg bg-[#6D4AFF] text-white text-sm font-medium hover:bg-[#5835EC]"
          >
            Mulai Belanja
          </button>
        </div>
      ) : (
        <div className="bg-white border border-[#E4DCF2] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#FAF8F5] border-b border-[#E4DCF2] text-xs font-semibold text-[#5B526E]">
                  <th className="py-3.5 px-5 whitespace-nowrap">Nomor Pesanan</th>
                  <th className="py-3.5 px-5 whitespace-nowrap">Tanggal</th>
                  <th className="py-3.5 px-5">Produk</th>
                  <th className="py-3.5 px-5 text-right whitespace-nowrap">Total</th>
                  <th className="py-3.5 px-5 whitespace-nowrap">Pembayaran</th>
                  <th className="py-3.5 px-5 whitespace-nowrap">Status Pesanan</th>
                  <th className="py-3.5 px-5 text-right whitespace-nowrap">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEAF7] text-sm">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-[#FAF8F5] transition-colors">
                    <td className="py-4 px-5 font-mono text-xs font-semibold text-[#1F192E] whitespace-nowrap tabular-nums">
                      {order.orderNumber}
                    </td>
                    <td className="py-4 px-5 text-xs text-[#5B526E] whitespace-nowrap">
                      {formatDateID(order.createdAt)}
                    </td>
                    <td className="py-4 px-5 text-sm text-[#1F192E] max-w-[260px] truncate">
                      {order.itemsSummary}
                    </td>
                    <td className="py-4 px-5 font-mono text-sm font-semibold text-[#1F192E] text-right whitespace-nowrap tabular-nums">
                      {formatIDR(order.totalAmount)}
                    </td>
                    <td className="py-4 px-5 whitespace-nowrap">
                      <PaymentStatusText status={order.paymentStatus} />
                    </td>
                    <td className="py-4 px-5 whitespace-nowrap">
                      <OrderStatusText status={order.status} />
                    </td>
                    <td className="py-4 px-5 text-right whitespace-nowrap">
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="px-3.5 py-1.5 rounded-lg border border-[#E4DCF2] text-xs font-medium text-[#3A2298] hover:bg-[#F3EFFB] transition-colors"
                      >
                        Detail Pesanan
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-[#1F192E]/40 backdrop-blur-[2px] animate-fade-in"
            onClick={() => setSelectedOrder(null)}
          />
          <div className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white border border-[#E4DCF2] rounded-2xl p-6 sm:p-8 shadow-xl animate-scale-up space-y-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-xs text-[#6D4AFF] font-semibold">
                  {selectedOrder.orderNumber}
                </p>
                <h2 className="font-display text-2xl font-semibold text-[#1F192E] mt-0.5">
                  Detail Pesanan
                </h2>
                <p className="text-xs text-[#7E7591] mt-1">{formatDateID(selectedOrder.createdAt)}</p>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#7E7591] hover:bg-[#F3EFFB]"
                aria-label="Tutup detail pesanan"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-[#FAF8F5] border border-[#EFEAF7] text-xs">
              <div>
                <p className="text-[#7E7591]">Status Pesanan</p>
                <div className="mt-1"><OrderStatusText status={selectedOrder.status} /></div>
              </div>
              <div>
                <p className="text-[#7E7591]">Status Pembayaran</p>
                <div className="mt-1"><PaymentStatusText status={selectedOrder.paymentStatus} /></div>
              </div>
              <div>
                <p className="text-[#7E7591]">Metode Pembayaran</p>
                <p className="font-medium text-[#1F192E] mt-0.5">{selectedOrder.paymentMethod}</p>
              </div>
              <div>
                <p className="text-[#7E7591]">Total Pembayaran</p>
                <p className="font-mono font-semibold text-[#1F192E] mt-0.5 tabular-nums">
                  {formatIDR(selectedOrder.totalAmount)}
                </p>
              </div>
            </div>

            {/* Line Items */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-[#1F192E]">Produk yang Dibeli</h3>
              {loadingItems ? (
                <div className="h-16 bg-[#F3EFFB] rounded-lg animate-pulse" />
              ) : orderItems.length > 0 ? (
                <div className="divide-y divide-[#EFEAF7] border border-[#EFEAF7] rounded-xl overflow-hidden">
                  {orderItems.map((item) => {
                    const canAccessFile =
                      selectedOrder.paymentStatus === 'Terverifikasi' ||
                      selectedOrder.status === 'Selesai';
                    return (
                      <div key={item.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-[#1F192E]">{item.productName}</p>
                          <p className="text-xs text-[#7E7591] mt-0.5 tabular-nums">
                            {item.quantity} × {formatIDR(item.unitPrice)} · {item.fileFormat}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-sm font-semibold text-[#1F192E] tabular-nums">
                            {formatIDR(item.lineTotal)}
                          </span>
                          {canAccessFile && item.digitalFileUrl && (
                            <a
                              href={item.digitalFileUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#6D4AFF] text-white text-xs font-medium hover:bg-[#5835EC]"
                            >
                              <span>Unduh</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-sm text-[#5B526E]">{selectedOrder.itemsSummary}</p>
              )}
            </div>

            {selectedOrder.customerNote && (
              <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E4DCF2] text-xs space-y-1">
                <p className="font-semibold text-[#1F192E]">Detail Kebutuhan / Spesifikasi Pesananmu</p>
                <p className="text-[#5B526E] whitespace-pre-line leading-relaxed">{selectedOrder.customerNote}</p>
              </div>
            )}

            {selectedOrder.adminNote && (
              <div className="p-4 rounded-xl bg-[#F3EFFB] border border-[#E4DCF2] text-xs space-y-1">
                <p className="font-semibold text-[#3A2298]">Catatan dari Admin StudyKit</p>
                <p className="text-[#1F192E] leading-relaxed">{selectedOrder.adminNote}</p>
              </div>
            )}

            {/* Payment Proof Form when awaiting payment */}
            {selectedOrder.status === 'Menunggu Pembayaran' && (
              <div className="p-5 rounded-xl bg-[#FAF8F5] border border-[#E4DCF2] space-y-3">
                {(() => {
                  const m = PAYMENT_METHODS.find((x) => x.label === selectedOrder.paymentMethod);
                  return m ? (
                    <div className="text-xs space-y-0.5">
                      <p className="font-semibold text-[#1F192E]">{m.label} — {m.accountNumber}</p>
                      <p className="text-[#5B526E]">{m.instructions}</p>
                    </div>
                  ) : null;
                })()}
                <form onSubmit={handleSubmitProof} className="space-y-2.5 pt-2 border-t border-[#EFEAF7]">
                  <label className="block text-xs font-medium text-[#1F192E]">
                    Kirim Referensi Pembayaran (Simulasi)
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={proofRef}
                      onChange={(e) => setProofRef(e.target.value)}
                      placeholder="Contoh: SIM-TRX-88210"
                      className="flex-1 h-10 px-3 rounded-lg border border-[#D8CEEA] bg-white text-sm text-[#1F192E] focus:outline-none focus:ring-2 focus:ring-[#6D4AFF]/30"
                    />
                    <button
                      type="submit"
                      disabled={submittingProof}
                      className="px-4 h-10 rounded-lg bg-[#6D4AFF] text-white text-xs font-medium hover:bg-[#5835EC] disabled:opacity-60 whitespace-nowrap"
                    >
                      {submittingProof ? 'Mengirim...' : 'Konfirmasi Pembayaran'}
                    </button>
                  </div>
                </form>
                <div className="pt-2 flex justify-end">
                  <button
                    onClick={() => handleCancelOrder(selectedOrder.id)}
                    className="text-xs font-medium text-[#991B1B] hover:underline"
                  >
                    Batalkan Pesanan
                  </button>
                </div>
              </div>
            )}

            {selectedOrder.paymentProofRef && selectedOrder.status !== 'Menunggu Pembayaran' && (
              <div className="text-xs text-[#5B526E]">
                Referensi pembayaran terkirim:{' '}
                <span className="font-mono font-semibold text-[#1F192E]">
                  {selectedOrder.paymentProofRef}
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
