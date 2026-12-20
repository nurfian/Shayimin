import React, { useEffect, useState } from 'react';
import { MessageSquarePlus, Star, Trash2, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import {
  createFeedbackInDB,
  deleteFeedbackFromDB,
  fetchFeedbacksFromDB,
} from '../lib/firebase';
import { FeedbackItem, formatShortDate } from '../types';
import { DaisyIcon, StarAccent, TiltCard3D } from './RetroDecor';

export const FeedbackSection: React.FC = () => {
  const { user, profile, isAdmin, loginWithGoogle, authLoading } = useAuth();
  const { showToast } = useStore();

  const [feedbacks, setFeedbacks] = useState<FeedbackItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);

  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [rating, setRating] = useState(5);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    fetchFeedbacksFromDB()
      .then((list) => setFeedbacks(list))
      .catch(() => setFeedbacks([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (profile?.name || user?.displayName) {
      setName((prev) => prev || profile?.name || user?.displayName || '');
    }
  }, [profile, user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!user) {
      setFormError('Silakan masuk dengan akun Google terlebih dahulu untuk mengirim ulasan.');
      return;
    }
    if (name.trim().length < 2) {
      setFormError('Masukkan nama minimal 2 karakter.');
      return;
    }
    if (message.trim().length < 5) {
      setFormError('Tuliskan ulasan minimal 5 karakter.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await createFeedbackInDB({
        userId: user.uid,
        name: name.trim(),
        role: role.trim(),
        rating,
        message: message.trim(),
      });
      setFeedbacks((prev) => [created, ...prev]);
      setMessage('');
      setRole('');
      setRating(5);
      setFormOpen(false);
      showToast('Terima kasih! Ulasan kamu sudah tampil di halaman StudyKit.', 'success');
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Gagal mengirim feedback.';
      setFormError(
        msg.includes('permission')
          ? 'Gagal mengirim feedback. Pastikan akun Google kamu sudah terverifikasi.'
          : msg
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (item: FeedbackItem) => {
    try {
      await deleteFeedbackFromDB(item.id);
      setFeedbacks((prev) => prev.filter((f) => f.id !== item.id));
      showToast('Ulasan berhasil dihapus.', 'info');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Gagal menghapus ulasan.', 'error');
    }
  };

  return (
    <section id="feedback-pelanggan" className="bg-[#DFD6F4] py-14 sm:py-20 relative">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
        {/* Heading */}
        <div className="text-center mb-10 relative">
          <StarAccent
            className="w-6 h-6 hidden sm:block absolute left-1/4 top-2 animate-float-gentle"
            fill="#F3C7E4"
          />
          <p className="font-script text-2xl sm:text-3xl text-[#392B58]">customer</p>
          <h2 className="font-retro text-[clamp(2.2rem,5vw,3.6rem)] text-3d-plum uppercase leading-none">
            FEEDBACK
          </h2>
          <StarAccent
            className="w-6 h-6 hidden sm:block absolute right-1/4 top-4 animate-float-gentle"
            fill="#EFE9FD"
          />
          <p className="text-sm text-[#4B3C70] mt-3 max-w-md mx-auto">
            Bagikan pengalamanmu setelah menggunakan produk digital dari StudyKit.
          </p>
        </div>

        {/* Toggle Write Feedback CTA */}
        <div className="flex justify-center mb-8">
          <button
            onClick={() => setFormOpen((v) => !v)}
            className="btn-3d-blush px-6 py-2.5 rounded-full text-sm font-chunky font-bold inline-flex items-center gap-2"
          >
            {formOpen ? (
              <>
                <X className="w-4 h-4" />
                <span>Tutup Formulir</span>
              </>
            ) : (
              <>
                <MessageSquarePlus className="w-4 h-4" />
                <span>Tulis Feedback</span>
              </>
            )}
          </button>
        </div>

        {/* Interactive Feedback Form */}
        {formOpen && (
          <div className="max-w-xl mx-auto mb-12 bg-[#FAF6FF] border-[2.5px] border-[#392B58] rounded-[24px] shadow-[6px_7px_0_#392B58] p-6 sm:p-8 animate-scale-up">
            <h3 className="font-chunky text-xl font-bold text-[#392B58] mb-1">
              Kirim Ulasan Pelanggan
            </h3>
            <p className="text-xs text-[#594780] mb-5">
              Ulasanmu akan langsung ditampilkan di halaman utama StudyKit tanpa menampilkan email atau nomor WhatsApp.
            </p>

            {!user && (
              <div className="mb-5 p-4 rounded-2xl bg-[#F1D8EA] border-2 border-[#392B58] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs font-medium text-[#392B58]">
                  Masuk dengan Google terlebih dahulu agar ulasanmu dapat disimpan dengan aman.
                </p>
                <button
                  type="button"
                  disabled={authLoading}
                  onClick={() => void loginWithGoogle()}
                  className="btn-3d-primary px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap shrink-0"
                >
                  {authLoading ? 'Menghubungkan...' : 'Masuk Google'}
                </button>
              </div>
            )}

            {formError && (
              <div className="mb-4 p-3 rounded-xl bg-[#FEF2F2] border-2 border-[#FECACA] text-xs text-[#991B1B]">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Rating Stars */}
              <div>
                <label className="block text-xs font-semibold text-[#392B58] mb-1.5">
                  Penilaian
                </label>
                <div className="inline-flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setRating(num)}
                      className="p-1 hover:scale-110 transition-transform"
                      aria-label={`Beri nilai ${num} bintang`}
                    >
                      <Star
                        className={`w-6 h-6 ${
                          num <= rating
                            ? 'fill-[#F5B041] text-[#392B58]'
                            : 'fill-transparent text-[#8B7AB5]'
                        }`}
                        strokeWidth={1.8}
                      />
                    </button>
                  ))}
                  <span className="ml-2 font-mono text-xs font-semibold text-[#392B58] tabular-nums">
                    {rating}/5
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="fb-name" className="block text-xs font-semibold text-[#392B58] mb-1">
                    Nama *
                  </label>
                  <input
                    id="fb-name"
                    type="text"
                    required
                    maxLength={80}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Nama kamu"
                    className="w-full h-10 px-3.5 rounded-full border-2 border-[#392B58] bg-white text-sm text-[#392B58] focus:outline-none focus:ring-2 focus:ring-[#6D4AFF]/30"
                  />
                </div>
                <div>
                  <label htmlFor="fb-role" className="block text-xs font-semibold text-[#392B58] mb-1">
                    Jurusan / Kampus (Opsional)
                  </label>
                  <input
                    id="fb-role"
                    type="text"
                    maxLength={100}
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder="Contoh: Manajemen"
                    className="w-full h-10 px-3.5 rounded-full border-2 border-[#392B58] bg-white text-sm text-[#392B58] focus:outline-none focus:ring-2 focus:ring-[#6D4AFF]/30"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="fb-msg" className="block text-xs font-semibold text-[#392B58] mb-1">
                  Ulasan Kamu *
                </label>
                <textarea
                  id="fb-msg"
                  rows={3}
                  required
                  maxLength={600}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Ceritakan pengalamanmu memakai template atau planner StudyKit..."
                  className="w-full p-3.5 rounded-2xl border-2 border-[#392B58] bg-white text-sm text-[#392B58] focus:outline-none focus:ring-2 focus:ring-[#6D4AFF]/30"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="px-4 py-2 rounded-full text-xs font-semibold text-[#594780] hover:text-[#392B58]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting || !user}
                  className="btn-3d-primary px-6 py-2.5 rounded-full text-xs font-chunky font-bold disabled:opacity-50"
                >
                  {submitting ? 'Mengirim...' : 'Kirim Feedback'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* List or Clean Empty State */}
        {loading ? (
          <div className="max-w-lg mx-auto h-36 rounded-[24px] border-2 border-[#392B58]/20 bg-[#FAF6FF]/60 animate-pulse" />
        ) : feedbacks.length === 0 ? (
          <div className="max-w-xl mx-auto bg-[#FAF6FF] border-2 border-dashed border-[#392B58]/50 rounded-[24px] p-10 text-center space-y-3">
            <DaisyIcon
              smiley
              className="w-14 h-14 mx-auto"
              petalColor="#F3C7E4"
              centerColor="#A996E6"
              strokeColor="#392B58"
            />
            <h3 className="font-chunky text-lg font-bold text-[#392B58]">
              Belum Ada Feedback Pelanggan
            </h3>
            <p className="text-sm text-[#594780] max-w-sm mx-auto leading-relaxed">
              Karena StudyKit baru saja dibuka, kolom ulasan masih kosong. Jadilah pelanggan pertama yang membagikan cerita pengalamanmu!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
            {feedbacks.map((fb, idx) => {
              const canDelete = Boolean(user && (isAdmin || user.uid === fb.userId));
              return (
                <TiltCard3D key={fb.id} maxTilt={5}>
                  <blockquote className="h-full bg-[#FAF6FF] border-2 border-[#392B58] rounded-[24px] shadow-[5px_6px_0_#392B58] p-7 flex flex-col items-center text-center gap-3.5 relative">
                    {canDelete && (
                      <button
                        onClick={() => handleDelete(fb)}
                        className="absolute top-4 right-4 p-1.5 rounded-full text-[#8170A8] hover:text-[#991B1B] hover:bg-[#FEF2F2] transition-colors"
                        aria-label={`Hapus ulasan dari ${fb.name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <DaisyIcon
                      smiley
                      className="w-13 h-13 drop-shadow-[0_3px_0_rgba(57,43,88,0.18)]"
                      petalColor={idx % 2 === 1 ? '#C7BBE8' : '#F3C7E4'}
                      centerColor={idx % 2 === 1 ? '#F3C7E4' : '#A996E6'}
                      strokeColor="#392B58"
                    />
                    <div className="inline-flex items-center gap-0.5" aria-label={`Nilai ${fb.rating} dari 5`}>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-3.5 h-3.5 ${
                            star <= fb.rating
                              ? 'fill-[#F5B041] text-[#392B58]'
                              : 'fill-transparent text-[#CFC3F0]'
                          }`}
                          strokeWidth={1.6}
                        />
                      ))}
                    </div>
                    <p className="text-sm text-[#4B3A66] leading-relaxed flex-1">
                      “{fb.message}”
                    </p>
                    <footer className="pt-3 border-t border-[#E4DCF2] w-full">
                      <p className="font-chunky text-sm font-bold uppercase text-[#392B58] tracking-wide">
                        {fb.name}
                      </p>
                      <p className="text-xs text-[#6C5899] mt-0.5">
                        {fb.role ? `${fb.role} · ` : ''}
                        {formatShortDate(fb.createdAt)}
                      </p>
                    </footer>
                  </blockquote>
                </TiltCard3D>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
