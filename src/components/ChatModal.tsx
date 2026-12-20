import React, { useEffect, useRef, useState } from 'react';
import {
  collection,
  limit,
  onSnapshot,
  orderBy,
  query,
  where,
} from 'firebase/firestore';
import { MessageCircle, Send, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useChat } from '../context/ChatContext';
import { useStore } from '../context/StoreContext';
import {
  buildChatId,
  db,
  markChatReadByCustomer,
  sendCustomerChatMessage,
} from '../lib/firebase';
import { ChatMessage, ChatThread, formatDateID, sanitizeWhatsapp } from '../types';

export const ChatModal: React.FC = () => {
  const { chatOpen, targetProduct, closeChat } = useChat();
  const { user, profile, loginWithGoogle, authLoading } = useAuth();
  const { siteContent, showToast } = useStore();

  const [threads, setThreads] = useState<ChatThread[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<{ id: string; name: string }>({
    id: 'custom-umum',
    name: 'Konsultasi Pesanan Custom',
  });
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatOpen && targetProduct) {
      setSelectedProduct(targetProduct);
    }
  }, [chatOpen, targetProduct]);

  // Listen to customer's own chat threads (no composite index needed: client sort)
  useEffect(() => {
    if (!chatOpen || !user) {
      setThreads([]);
      return;
    }

    const q = query(
      collection(db, 'chats'),
      where('userId', '==', user.uid),
      limit(30)
    );

    return onSnapshot(
      q,
      (snap) => {
        const list = snap.docs
          .map((d) => ({ ...(d.data() as ChatThread), id: d.id }))
          .sort((a, b) => {
            const ta = a.updatedAt && 'toDate' in a.updatedAt ? a.updatedAt.toDate().getTime() : 0;
            const tb = b.updatedAt && 'toDate' in b.updatedAt ? b.updatedAt.toDate().getTime() : 0;
            return tb - ta;
          });
        setThreads(list);
      },
      () => {
        setThreads([]);
      }
    );
  }, [chatOpen, user]);

  // Listen to messages inside active chat thread
  useEffect(() => {
    if (!chatOpen || !user || !selectedProduct.id) {
      setMessages([]);
      return;
    }

    const chatId = buildChatId(user.uid, selectedProduct.id);
    const hasExisting = threads.some((t) => t.id === chatId);
    if (!hasExisting) {
      setMessages([]);
      setLoadingMessages(false);
      return;
    }

    setLoadingMessages(true);
    const q = query(
      collection(db, 'chats', chatId, 'messages'),
      orderBy('createdAt', 'asc'),
      limit(100)
    );

    return onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({ ...(d.data() as ChatMessage), id: d.id }));
        setMessages(list);
        setLoadingMessages(false);
        const threadObj = threads.find((t) => t.id === chatId);
        if (threadObj?.unreadByCustomer) {
          void markChatReadByCustomer(chatId);
        }
      },
      () => {
        setLoadingMessages(false);
      }
    );
  }, [chatOpen, user, selectedProduct.id, threads]);

  useEffect(() => {
    if (chatOpen) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, chatOpen]);

  if (!chatOpen) return null;

  const waText = encodeURIComponent(
    `Halo Admin StudyKit, saya ingin memesan layanan custom: *${selectedProduct.name}*.\n\nDetail kebutuhan acara saya:\n- Jenis acara: \n- Tanggal acara: \n- Ukuran / Tema warna: \n- Referensi / catatan tambahan: `
  );
  const waHref = `https://wa.me/${sanitizeWhatsapp(siteContent.contactWhatsapp)}?text=${waText}`;

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      showToast('Silakan masuk dengan Google terlebih dahulu untuk mengirim chat.', 'info');
      return;
    }
    if (!draft.trim()) return;

    const textToSend = draft.trim();
    setSending(true);
    try {
      await sendCustomerChatMessage({
        userId: user.uid,
        customerName: profile?.name || user.displayName || 'Pelanggan StudyKit',
        customerEmail: user.email || '',
        productId: selectedProduct.id,
        productName: selectedProduct.name,
        text: textToSend,
      });
      setDraft('');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Gagal mengirim pesan.', 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Chat Admin StudyKit"
    >
      <div
        className="fixed inset-0 bg-[#281D42]/45 backdrop-blur-[2px] animate-fade-in"
        onClick={closeChat}
      />

      <div className="relative z-10 w-full sm:max-w-lg h-[90vh] sm:h-[620px] bg-[#FAF6FF] border-t-[3px] sm:border-[3px] border-[#392B58] rounded-t-[28px] sm:rounded-[28px] sm:shadow-[8px_10px_0_#392B58] flex flex-col overflow-hidden animate-scale-up">
        {/* Header */}
        <div className="px-5 py-4 bg-[#E6DEF7] border-b-2 border-[#392B58] flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-[#6C5899] uppercase tracking-wider">
              Chat Admin · Layanan Custom
            </p>
            <h2 className="font-chunky text-base sm:text-lg font-bold text-[#392B58] truncate">
              {selectedProduct.name}
            </h2>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-full bg-[#166534] text-white text-[11px] font-semibold inline-flex items-center gap-1 hover:bg-[#14532D] transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </a>
            <button
              onClick={closeChat}
              className="w-8 h-8 rounded-full border-2 border-[#392B58] bg-white inline-flex items-center justify-center text-[#392B58] hover:bg-[#F1D8EA] transition-colors"
              aria-label="Tutup chat"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Thread switcher if user has multiple custom chats */}
        {user && threads.length > 0 && (
          <div className="px-4 py-2 bg-[#F3EEFC] border-b border-[#D8CDF2] flex items-center gap-2 overflow-x-auto shrink-0">
            {threads.map((t) => {
              const active = t.productId === selectedProduct.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setSelectedProduct({ id: t.productId, name: t.productName })}
                  className={`px-3 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap shrink-0 border transition-colors ${
                    active
                      ? 'bg-[#392B58] text-white border-[#392B58]'
                      : 'bg-white text-[#392B58] border-[#C9BFEB] hover:bg-[#F1D8EA]'
                  }`}
                >
                  {t.productName}
                  {t.unreadByCustomer ? ' •' : ''}
                </button>
              );
            })}
          </div>
        )}

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3.5">
          {!user ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-4 space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-[#F1D8EA] border-2 border-[#392B58] shadow-[4px_4px_0_#392B58] flex items-center justify-center">
                <MessageCircle className="w-7 h-7 text-[#392B58]" />
              </div>
              <div>
                <h3 className="font-chunky text-lg font-bold text-[#392B58]">
                  Masuk untuk Mulai Chat di Website
                </h3>
                <p className="text-xs sm:text-sm text-[#594780] mt-1.5 leading-relaxed max-w-xs mx-auto">
                  Masuk menggunakan akun Google agar riwayat diskusi pesanan custom kamu tersimpan dan bisa dibalas langsung oleh admin. Atau langsung hubungi kami lewat WhatsApp.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-2.5 w-full max-w-xs">
                <button
                  onClick={() => void loginWithGoogle()}
                  disabled={authLoading}
                  className="flex-1 btn-3d-primary py-2.5 px-4 rounded-full text-xs font-chunky font-bold"
                >
                  {authLoading ? 'Menghubungkan...' : 'Masuk Google'}
                </button>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 btn-3d-blush py-2.5 px-4 rounded-full text-xs font-chunky font-bold inline-flex items-center justify-center gap-1.5"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>
          ) : loadingMessages ? (
            <div className="space-y-3 animate-pulse">
              <div className="h-12 w-3/4 bg-[#EAE2FA] rounded-2xl" />
              <div className="h-12 w-2/3 bg-[#F1D8EA] rounded-2xl ml-auto" />
            </div>
          ) : messages.length === 0 ? (
            <div className="bg-[#F3EEFC] border-2 border-dashed border-[#392B58]/35 rounded-2xl p-5 text-center space-y-2.5">
              <p className="font-chunky text-sm font-bold text-[#392B58]">
                Mulai Diskusi Pesanan Custom
              </p>
              <p className="text-xs text-[#594780] leading-relaxed">
                Tuliskan detail acaramu seperti jenis acara, tanggal, tema warna, ukuran, atau referensi desain. Admin akan membalas langsung di chat ini dengan estimasi harga &amp; pengerjaan.
              </p>
              <button
                type="button"
                onClick={() =>
                  setDraft(
                    `Halo Admin, saya ingin memesan ${selectedProduct.name} custom.\nJenis acara: \nTanggal acara: \nTema / ukuran: `
                  )
                }
                className="px-3.5 py-1.5 rounded-full bg-white border border-[#392B58] text-[11px] font-semibold text-[#392B58] hover:bg-[#F1D8EA]"
              >
                Gunakan Template Pesan
              </button>
            </div>
          ) : (
            messages.map((msg) => {
              const isCustomer = msg.senderRole === 'customer';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isCustomer ? 'items-end' : 'items-start'}`}
                >
                  <span className="text-[10px] font-medium text-[#6C5899] mb-1 px-1">
                    {isCustomer ? 'Kamu' : msg.senderName || 'Admin StudyKit'}
                  </span>
                  <div
                    className={`max-w-[82%] px-4 py-2.5 rounded-2xl text-xs sm:text-sm leading-relaxed whitespace-pre-wrap border-2 border-[#392B58] ${
                      isCustomer
                        ? 'bg-[#392B58] text-[#FBF7FE] rounded-br-sm'
                        : 'bg-[#F1D8EA] text-[#392B58] rounded-bl-sm'
                    }`}
                  >
                    {msg.text}
                  </div>
                  <span className="text-[10px] text-[#8170A8] mt-1 px-1 tabular-nums">
                    {formatDateID(msg.createdAt)}
                  </span>
                </div>
              );
            })
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input Form */}
        {user && (
          <form
            onSubmit={handleSend}
            className="p-3.5 bg-[#E6DEF7] border-t-2 border-[#392B58] flex items-end gap-2 shrink-0"
          >
            <textarea
              rows={2}
              maxLength={1500}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void handleSend(e);
                }
              }}
              placeholder="Tulis detail pesanan custommu..."
              className="flex-1 p-3 rounded-2xl border-2 border-[#392B58] bg-white text-xs sm:text-sm text-[#392B58] placeholder:text-[#8170A8] resize-none focus:outline-none focus:ring-2 focus:ring-[#6D4AFF]/30"
            />
            <button
              type="submit"
              disabled={sending || !draft.trim()}
              className="w-11 h-11 rounded-full btn-3d-primary inline-flex items-center justify-center shrink-0 disabled:opacity-50"
              aria-label="Kirim pesan"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
