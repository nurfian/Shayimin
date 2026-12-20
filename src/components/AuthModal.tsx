import React, { useState } from 'react';
import { ShieldCheck, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';

export const AuthModal: React.FC = () => {
  const { authModalOpen, authModalMode, closeAuthModal, loginWithGoogle, authLoading } = useAuth();
  const { showToast } = useStore();
  const [errorMsg, setErrorMsg] = useState('');

  if (!authModalOpen) return null;

  const isRegister = authModalMode === 'register';

  const handleGoogleSignIn = async () => {
    setErrorMsg('');
    try {
      const signedIn = await loginWithGoogle();
      if (signedIn) {
        showToast(
          isRegister
            ? `Selamat datang di StudyKit, ${signedIn.displayName || 'Mahasiswa'}!`
            : `Berhasil masuk sebagai ${signedIn.displayName || signedIn.email}.`,
          'success'
        );
      }
    } catch (error) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code: unknown }).code)
          : '';
      const rawMsg = error instanceof Error ? error.message : String(error);
      if (code === 'auth/unauthorized-domain' || rawMsg.includes('unauthorized-domain')) {
        const host = typeof window !== 'undefined' ? window.location.hostname : '';
        setErrorMsg(
          `Domain "${host}" belum diizinkan di Firebase Authentication. Tambahkan domain ini di Firebase Console → Authentication → Settings → Authorized domains.`
        );
      } else if (code === 'auth/popup-blocked' || rawMsg.includes('popup-blocked')) {
        setErrorMsg('Pop-up login diblokir browser. Izinkan pop-up untuk situs ini lalu coba kembali.');
      } else if (code === 'auth/network-request-failed' || rawMsg.includes('network-request-failed')) {
        setErrorMsg('Koneksi jaringan terputus saat login Google. Silakan periksa internet Anda.');
      } else {
        setErrorMsg(rawMsg || 'Gagal masuk dengan Google.');
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div
        className="fixed inset-0 bg-[#1F192E]/40 backdrop-blur-[2px] animate-fade-in"
        onClick={closeAuthModal}
      />
      <div className="relative z-10 w-full max-w-md bg-[#FAF6FF] border-[3px] border-[#392B58] rounded-[24px] p-8 shadow-[8px_10px_0_#392B58] animate-scale-up">
        <button
          onClick={closeAuthModal}
          className="absolute right-5 top-5 w-8 h-8 rounded-full border-2 border-[#392B58] bg-[#F1D8EA] inline-flex items-center justify-center text-[#392B58] hover:bg-[#F5E4EF]"
          aria-label="Tutup"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="mb-6">
          <p className="font-script text-base text-[#594780] mb-0.5">akun pelanggan</p>
          <h2 className="font-chunky text-2xl font-bold text-[#392B58]">
            {isRegister ? 'Daftar Akun Pelanggan' : 'Masuk ke StudyKit'}
          </h2>
          <p className="text-sm text-[#594780] mt-2 leading-relaxed">
            {isRegister
              ? 'Buat akun dengan Google untuk menyimpan riwayat pesanan, konfirmasi pembayaran, dan akses file digital kapan saja.'
              : 'Masuk untuk melacak status pesanan secara real-time dan mengunduh produk digital yang telah terverifikasi.'}
          </p>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3 rounded-xl bg-[#FEF2F2] border-2 border-[#FECACA] text-xs text-[#991B1B]">
            {errorMsg}
          </div>
        )}

        <button
          onClick={handleGoogleSignIn}
          disabled={authLoading}
          className="w-full btn-3d-lilac py-3 px-4 rounded-full flex items-center justify-center gap-3 text-sm font-semibold disabled:opacity-60"
        >
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
            />
          </svg>
          <span>{authLoading ? 'Menghubungkan...' : isRegister ? 'Daftar dengan Google' : 'Masuk dengan Google'}</span>
        </button>

        <div className="mt-6 pt-5 border-t border-[#EFEAF7] flex items-start gap-2.5 text-xs text-[#5B526E]">
          <ShieldCheck className="w-4 h-4 text-[#6D4AFF] shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            Autentikasi dilindungi oleh Firebase Google Sign-In. StudyKit tidak pernah menyimpan password dalam bentuk teks biasa.
          </p>
        </div>
      </div>
    </div>
  );
};
