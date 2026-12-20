import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight, Database } from 'lucide-react';
import { OrderStatusText, PaymentStatusText } from '../../components/StatusText';
import { useStore } from '../../context/StoreContext';
import { seedInitialStoreData } from '../../lib/firebase';
import { formatDateID, formatIDR, formatShortDate, Order, toJsDate } from '../../types';

interface AdminOverviewProps {
  orders: Order[];
  loadingOrders: boolean;
  onSelectTab: (tab: 'overview' | 'orders' | 'products' | 'chats' | 'customers' | 'content') => void;
  onOpenOrder: (order: Order) => void;
}

type Period = '7d' | '30d' | 'all';

export const AdminOverview: React.FC<AdminOverviewProps> = ({
  orders,
  loadingOrders,
  onSelectTab,
  onOpenOrder,
}) => {
  const { isUsingSeedFallback, reloadStore, showToast } = useStore();
  const [period, setPeriod] = useState<Period>('30d');
  const [seeding, setSeeding] = useState(false);

  const stats = useMemo(() => {
    const totalOrders = orders.length;
    const newOrders = orders.filter(
      (o) => o.status === 'Menunggu Pembayaran' || o.status === 'Menunggu Verifikasi'
    ).length;
    const awaitingPayment = orders.filter((o) => o.status === 'Menunggu Pembayaran').length;
    const completedOrders = orders.filter((o) => o.status === 'Selesai').length;
    const verifiedRevenue = orders
      .filter((o) => o.paymentStatus === 'Terverifikasi')
      .reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0);

    return { totalOrders, newOrders, awaitingPayment, completedOrders, verifiedRevenue };
  }, [orders]);

  const chartData = useMemo(() => {
    const now = Date.now();
    const dayMs = 86400000;
    const cutoff = period === '7d' ? now - 7 * dayMs : period === '30d' ? now - 30 * dayMs : 0;

    const buckets = new Map<string, { label: string; revenue: number; count: number; sortKey: number }>();

    // Seed empty days for 7d view so chart always has smooth axis
    if (period === '7d') {
      for (let i = 6; i >= 0; i--) {
        const d = new Date(now - i * dayMs);
        const key = d.toISOString().slice(0, 10);
        buckets.set(key, {
          label: formatShortDate(d),
          revenue: 0,
          count: 0,
          sortKey: d.getTime(),
        });
      }
    }

    for (const order of orders) {
      const date = toJsDate(order.createdAt);
      if (!date) continue;
      if (cutoff && date.getTime() < cutoff) continue;
      if (order.status === 'Dibatalkan') continue;

      const key = date.toISOString().slice(0, 10);
      const existing = buckets.get(key) || {
        label: formatShortDate(date),
        revenue: 0,
        count: 0,
        sortKey: new Date(key).getTime(),
      };
      existing.count += 1;
      if (order.paymentStatus === 'Terverifikasi') {
        existing.revenue += Number(order.totalAmount) || 0;
      }
      buckets.set(key, existing);
    }

    return Array.from(buckets.values()).sort((a, b) => a.sortKey - b.sortKey);
  }, [orders, period]);

  const handleSeed = async () => {
    setSeeding(true);
    try {
      const res = await seedInitialStoreData();
      await reloadStore();
      showToast(
        `Berhasil menyimpan ${res.productsAdded} produk${res.contentSeeded ? ' & konten awal' : ''} ke Firestore.`,
        'success'
      );
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Gagal mengisi data awal.', 'error');
    } finally {
      setSeeding(false);
    }
  };

  const recentOrders = orders.slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Seed Database Banner when Firestore catalog is empty */}
      {isUsingSeedFallback && (
        <div className="bg-[#F3EFFB] border border-[#DDD4EE] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Database className="w-5 h-5 text-[#6D4AFF] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-[#1F192E]">
                Sinkronkan Katalog &amp; Konten Awal ke Database
              </p>
              <p className="text-xs text-[#5B526E] mt-0.5">
                Etalase saat ini menampilkan data pratinjau. Klik tombol di samping untuk menyimpan 9 produk contoh dan informasi toko secara permanen ke Firestore.
              </p>
            </div>
          </div>
          <button
            onClick={handleSeed}
            disabled={seeding}
            className="px-4 py-2 rounded-lg bg-[#6D4AFF] text-white text-xs font-medium hover:bg-[#5835EC] disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            {seeding ? 'Menyimpan...' : 'Isi Data Awal ke Firestore'}
          </button>
        </div>
      )}

      {/* 5 KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        <div className="bg-white border-2 border-[#392B58] rounded-2xl p-5 shadow-[4px_4px_0_#C9BFEB]">
          <p className="text-xs font-medium text-[#594780]">Total Pesanan</p>
          <p className="font-mono text-2xl font-semibold text-[#392B58] mt-2 tabular-nums">
            {stats.totalOrders}
          </p>
        </div>
        <div className="bg-[#F3EEFC] border-2 border-[#392B58] rounded-2xl p-5 shadow-[4px_4px_0_#C9BFEB]">
          <p className="text-xs font-medium text-[#594780]">Pesanan Baru</p>
          <p className="font-mono text-2xl font-semibold text-[#6D4AFF] mt-2 tabular-nums">
            {stats.newOrders}
          </p>
        </div>
        <div className="bg-[#FAF4FA] border-2 border-[#392B58] rounded-2xl p-5 shadow-[4px_4px_0_#E5B9D8]">
          <p className="text-xs font-medium text-[#594780]">Menunggu Pembayaran</p>
          <p className="font-mono text-2xl font-semibold text-[#92400E] mt-2 tabular-nums">
            {stats.awaitingPayment}
          </p>
        </div>
        <div className="bg-white border-2 border-[#392B58] rounded-2xl p-5 shadow-[4px_4px_0_#C9BFEB]">
          <p className="text-xs font-medium text-[#594780]">Pesanan Selesai</p>
          <p className="font-mono text-2xl font-semibold text-[#166534] mt-2 tabular-nums">
            {stats.completedOrders}
          </p>
        </div>
        <div className="bg-[#F1D8EA] border-2 border-[#392B58] rounded-2xl p-5 shadow-[4px_4px_0_#392B58] sm:col-span-2 xl:col-span-1">
          <p className="text-xs font-semibold text-[#392B58]">Pendapatan Terverifikasi</p>
          <p className="font-mono text-xl font-semibold text-[#392B58] mt-2 tabular-nums truncate">
            {formatIDR(stats.verifiedRevenue)}
          </p>
        </div>
      </div>

      {/* Revenue Chart */}
      <div className="bg-white border border-[#E4DCF2] rounded-xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div>
            <h2 className="text-base font-semibold text-[#1F192E]">Grafik Pendapatan Terverifikasi</h2>
            <p className="text-xs text-[#7E7591] mt-0.5">
              Akumulasi pembayaran yang telah dikonfirmasi admin berdasarkan tanggal pesanan.
            </p>
          </div>
          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#FAF8F5] border border-[#EFEAF7] self-start sm:self-auto">
            {([
              { id: '7d', label: '7 Hari' },
              { id: '30d', label: '30 Hari' },
              { id: 'all', label: 'Semua' },
            ] as const).map((opt) => (
              <button
                key={opt.id}
                onClick={() => setPeriod(opt.id)}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  period === opt.id
                    ? 'bg-white text-[#1F192E] shadow-xs border border-[#E4DCF2]'
                    : 'text-[#5B526E] hover:text-[#1F192E]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="h-[260px] w-full">
          {chartData.length === 0 ? (
            <div className="h-full flex items-center justify-center text-sm text-[#7E7591] border border-dashed border-[#E4DCF2] rounded-xl">
              Belum ada data pendapatan terverifikasi pada periode ini.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 8, right: 12, left: 8, bottom: 0 }}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6D4AFF" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#6D4AFF" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#EFEAF7" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: '#7E7591' }}
                  axisLine={{ stroke: '#E4DCF2' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#7E7591' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `${Math.round(Number(v) / 1000)}rb`}
                  width={48}
                />
                <Tooltip
                  formatter={(value) => [formatIDR(Number(value)), 'Pendapatan']}
                  contentStyle={{
                    borderRadius: 10,
                    border: '1px solid #E4DCF2',
                    fontSize: 12,
                    color: '#1F192E',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#6D4AFF"
                  strokeWidth={2}
                  fill="url(#revGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Recent Orders */}
      <div className="bg-white border border-[#E4DCF2] rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#EFEAF7] flex items-center justify-between">
          <h2 className="text-base font-semibold text-[#1F192E]">Pesanan Terbaru</h2>
          <button
            onClick={() => onSelectTab('orders')}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#6D4AFF] hover:underline"
          >
            <span>Lihat semua</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {loadingOrders ? (
          <div className="p-6 space-y-3 animate-pulse">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-10 bg-[#F3EFFB] rounded" />
            ))}
          </div>
        ) : recentOrders.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#7E7591]">
            Belum ada pesanan pelanggan masuk. Saat pelanggan melakukan checkout, pesanan akan muncul langsung di sini secara real-time.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#FAF8F5] border-b border-[#EFEAF7] text-[11px] font-semibold text-[#5B526E]">
                  <th className="py-3 px-5">Nomor Pesanan</th>
                  <th className="py-3 px-5">Tanggal</th>
                  <th className="py-3 px-5">Pelanggan</th>
                  <th className="py-3 px-5 text-right">Total</th>
                  <th className="py-3 px-5">Pembayaran</th>
                  <th className="py-3 px-5">Status</th>
                  <th className="py-3 px-5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEAF7] text-xs">
                {recentOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-[#FAF8F5]">
                    <td className="py-3 px-5 font-mono font-semibold text-[#1F192E] whitespace-nowrap tabular-nums">
                      {order.orderNumber}
                    </td>
                    <td className="py-3 px-5 text-[#5B526E] whitespace-nowrap">
                      {formatDateID(order.createdAt)}
                    </td>
                    <td className="py-3 px-5 text-[#1F192E] font-medium whitespace-nowrap">
                      {order.customerName}
                    </td>
                    <td className="py-3 px-5 font-mono font-semibold text-[#1F192E] text-right whitespace-nowrap tabular-nums">
                      {formatIDR(order.totalAmount)}
                    </td>
                    <td className="py-3 px-5 whitespace-nowrap">
                      <PaymentStatusText status={order.paymentStatus} />
                    </td>
                    <td className="py-3 px-5 whitespace-nowrap">
                      <OrderStatusText status={order.status} />
                    </td>
                    <td className="py-3 px-5 text-right whitespace-nowrap">
                      <button
                        onClick={() => onOpenOrder(order)}
                        className="text-xs font-medium text-[#6D4AFF] hover:underline"
                      >
                        Detail
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
