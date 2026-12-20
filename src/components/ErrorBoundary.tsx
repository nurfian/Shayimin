import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'Terjadi kendala tak terduga saat memuat halaman.',
    };
  }

  componentDidCatch(error: Error): void {
    console.error('StudyKit UI ErrorBoundary:', error);
  }

  render() {
    if (this.state.hasError) {
      let displayMessage = 'Mohon muat ulang halaman untuk melanjutkan.';
      try {
        const parsed = JSON.parse(this.state.message);
        if (parsed?.error) {
          displayMessage = parsed.error.includes('permission')
            ? 'Akses data ditolak oleh aturan keamanan. Pastikan akun Anda memiliki izin yang sesuai.'
            : parsed.error;
        }
      } catch {
        displayMessage = this.state.message;
      }

      return (
        <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#E4DCF2] rounded-2xl p-8 text-center">
            <p className="text-xs font-medium text-[#6D4AFF] tracking-wide mb-2">StudyKit</p>
            <h1 className="font-display text-2xl font-semibold text-[#1F192E] mb-3">
              Terjadi Kendala Halaman
            </h1>
            <p className="text-sm text-[#5B526E] mb-6 leading-relaxed">{displayMessage}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 rounded-lg bg-[#6D4AFF] text-white text-sm font-medium hover:bg-[#5835EC] transition-colors"
            >
              Muat Ulang Halaman
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
