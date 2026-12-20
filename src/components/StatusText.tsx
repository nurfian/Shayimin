import React from 'react';
import { CheckCircle2, Clock, Loader2, ShieldAlert, XCircle } from 'lucide-react';
import { OrderStatus, PaymentStatus } from '../types';

export const OrderStatusText: React.FC<{ status: OrderStatus }> = ({ status }) => {
  switch (status) {
    case 'Selesai':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#166534] whitespace-nowrap">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
          Selesai
        </span>
      );
    case 'Diproses':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4338CA] whitespace-nowrap">
          <Loader2 className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
          Diproses
        </span>
      );
    case 'Menunggu Verifikasi':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6D4AFF] whitespace-nowrap">
          <ShieldAlert className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
          Menunggu Verifikasi
        </span>
      );
    case 'Dibatalkan':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#991B1B] whitespace-nowrap">
          <XCircle className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
          Dibatalkan
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#92400E] whitespace-nowrap">
          <Clock className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
          Menunggu Pembayaran
        </span>
      );
  }
};

export const PaymentStatusText: React.FC<{ status: PaymentStatus }> = ({ status }) => {
  switch (status) {
    case 'Terverifikasi':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#166534] whitespace-nowrap">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
          Terverifikasi
        </span>
      );
    case 'Menunggu Verifikasi':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6D4AFF] whitespace-nowrap">
          <ShieldAlert className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
          Menunggu Verifikasi
        </span>
      );
    case 'Ditolak':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#991B1B] whitespace-nowrap">
          <XCircle className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
          Ditolak
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#92400E] whitespace-nowrap">
          <Clock className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
          Belum Dibayar
        </span>
      );
  }
};
