import React, { useEffect, useRef, useState } from 'react';
import { collection, limit, onSnapshot, orderBy, query } from 'firebase/firestore';
import { MessageCircle, Send } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';
import { db, markChatReadByAdmin, sendAdminChatMessage } from '../../lib/firebase';
import { ChatMessage, ChatThread, formatDateID } from '../../types';

interface AdminChatsProps {
  threads: ChatThread[];
  loading: boolean;
}

export const AdminChats: React.FC<AdminChatsProps> = ({ threads, loading }) => {
  const { user } = useAuth();
  const { showToast } = useStore();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [reply, setReply] = useState('');
  const [sending, setSending] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  const selectedThread = threads.find((t) => t.id === selectedId) || threads[0] || null;

  useEffect(() => {
    if (!selectedThread) {
      setMessages([]);
      return;
    }

    if (selectedThread.unreadByAdmin) {
      void markChatReadByAdmin(selectedThread.id);
    }

    setLoadingMsgs(true);
    const q = query(
      collection(db, 'chats', selectedThread.id, 'messages'),
      orderBy('createdAt', 'asc'),
      limit(150)
    );

    return onSnapshot(
      q,
      (snap) => {
        setMessages(snap.docs.map((d) => ({ ...(d.data() as ChatMessage), id: d.id })));
        setLoadingMsgs(false);
      },
      () => {
        setLoadingMsgs(false);
      }
    );
  }, [selectedThread?.id]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !selectedThread || !reply.trim()) return;

    setSending(true);
    try {
      await sendAdminChatMessage({
        thread: selectedThread,
        adminUid: user.uid,
        adminName: user.displayName || 'Admin StudyKit',
        text: reply.trim(),
      });
      setReply('');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Gagal mengirim balasan.', 'error');
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white border border-[#E4DCF2] rounded-xl p-8 text-sm text-[#5B526E]">
        Memuat percakapan pelanggan...
      </div>
    );
  }

  if (threads.length === 0) {
    return (
      <div className="bg-white border border-[#E4DCF2] rounded-xl p-12 text-center space-y-3">
        <div className="w-12 h-12 rounded-xl bg-[#F3EFFB] flex items-center justify-center mx-auto">
          <MessageCircle className="w-6 h-6 text-[#6D4AFF]" />
        </div>
        <h2 className="text-base font-semibold text-[#1F192E]">Belum Ada Chat Custom Masuk</h2>
        <p className="text-xs text-[#7E7591] max-w-sm mx-auto leading-relaxed">
          Saat pelanggan menekan tombol Chat Admin pada produk Undangan Website, Poster, atau Banner &amp; Spanduk Custom, percakapan akan langsung muncul di sini secara real-time.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-[#E4DCF2] rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[580px]">
      {/* Left: Thread list */}
      <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-[#E4DCF2] flex flex-col max-h-[300px] lg:max-h-[680px] overflow-y-auto">
        <div className="px-4 py-3 bg-[#FAF8F5] border-b border-[#EFEAF7]">
          <p className="text-xs font-semibold text-[#1F192E]">
            Pesan Pelanggan ({threads.length})
          </p>
        </div>
        <div className="divide-y divide-[#EFEAF7]">
          {threads.map((t) => {
            const active = selectedThread?.id === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setSelectedId(t.id)}
                className={`w-full text-left px-4 py-3.5 transition-colors ${
                  active ? 'bg-[#F3EFFB]' : 'hover:bg-[#FAF8F5]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-semibold text-[#1F192E] truncate">{t.customerName}</p>
                  {t.unreadByAdmin && (
                    <span className="px-1.5 py-0.5 rounded bg-[#6D4AFF] text-white text-[9px] font-semibold shrink-0">
                      Baru
                    </span>
                  )}
                </div>
                <p className="text-[11px] font-medium text-[#6D4AFF] truncate mt-0.5">
                  {t.productName}
                </p>
                <p className="text-[11px] text-[#7E7591] truncate mt-1">{t.lastMessage}</p>
                <p className="text-[10px] text-[#A49BB5] mt-1 tabular-nums">
                  {formatDateID(t.updatedAt)}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right: Active conversation */}
      <div className="lg:col-span-8 flex flex-col max-h-[680px]">
        {selectedThread && (
          <>
            <div className="px-5 py-4 border-b border-[#EFEAF7] bg-[#FAF8F5] flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#1F192E] truncate">
                  {selectedThread.customerName}
                </p>
                <p className="text-xs text-[#5B526E] truncate">
                  {selectedThread.productName} · {selectedThread.customerEmail}
                </p>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-white">
              {loadingMsgs ? (
                <p className="text-xs text-[#7E7591]">Memuat pesan...</p>
              ) : (
                messages.map((msg) => {
                  const isAdmin = msg.senderRole === 'admin';
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isAdmin ? 'items-end' : 'items-start'}`}
                    >
                      <span className="text-[10px] text-[#7E7591] mb-1 px-1">
                        {isAdmin ? 'Admin StudyKit' : selectedThread.customerName}
                      </span>
                      <div
                        className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                          isAdmin
                            ? 'bg-[#6D4AFF] text-white rounded-br-sm'
                            : 'bg-[#F3EFFB] text-[#1F192E] rounded-bl-sm border border-[#E4DCF2]'
                        }`}
                      >
                        {msg.text}
                      </div>
                      <span className="text-[10px] text-[#A49BB5] mt-1 px-1 tabular-nums">
                        {formatDateID(msg.createdAt)}
                      </span>
                    </div>
                  );
                })
              )}
              <div ref={endRef} />
            </div>

            <form
              onSubmit={handleSendReply}
              className="p-4 border-t border-[#EFEAF7] bg-[#FAF8F5] flex items-end gap-2.5"
            >
              <textarea
                rows={2}
                maxLength={1500}
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    void handleSendReply(e);
                  }
                }}
                placeholder="Tulis balasan untuk pelanggan (estimasi harga, waktu pengerjaan, dll)..."
                className="flex-1 p-3 rounded-xl border border-[#E4DCF2] bg-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#6D4AFF]/30 resize-none"
              />
              <button
                type="submit"
                disabled={sending || !reply.trim()}
                className="h-10 px-4 rounded-xl bg-[#6D4AFF] text-white text-xs font-medium hover:bg-[#5835EC] inline-flex items-center gap-1.5 disabled:opacity-50 shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Kirim</span>
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};
