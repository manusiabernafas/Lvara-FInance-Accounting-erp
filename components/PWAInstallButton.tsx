'use client';

import React, { useState } from 'react';
import { Download, Smartphone, Share, PlusSquare, X, CheckCircle2 } from 'lucide-react';
import { usePWAInstall } from '@/hooks/usePWA';

export function PWAInstallButton() {
  const { canNativeInstall, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);

  if (isInstalled) {
    return (
      <span className="hidden lg:inline-flex items-center gap-1.5 text-xs font-semibold text-[#10B981] whitespace-nowrap shrink-0">
        <CheckCircle2 className="w-3.5 h-3.5" />
        Aplikasi Terpasang
      </span>
    );
  }

  const handleClick = async () => {
    if (canNativeInstall) {
      const outcome = await install();
      if (outcome !== 'unavailable') return;
    }
    setShowGuideModal(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="inline-flex items-center gap-1.5 rounded-lg border border-[#1D4ED8] bg-[#EFF6FF] px-3 py-1.5 text-xs font-semibold text-[#1D4ED8] hover:bg-[#1D4ED8] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Download className="w-3.5 h-3.5" />
        <span>Install Aplikasi (PWA)</span>
      </button>

      {showGuideModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1120]/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-title"
        >
          <div className="w-full max-w-md rounded-2xl border-2 border-[#0B1120] bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1D4ED8] text-white">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <h3 id="pwa-install-title" className="font-pixel text-lg font-bold text-[#0F172A]">
                    Install LvaraERPFinance
                  </h3>
                  <p className="text-xs text-[#475569]">
                    Jalankan aplikasi secara offline-first di layar utama perangkat Anda.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                className="rounded-lg p-1.5 text-[#475569] hover:bg-slate-100 cursor-pointer"
                aria-label="Tutup panduan instalasi"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-5 space-y-3 text-sm text-[#0F172A]">
              {isIOS ? (
                <div className="rounded-xl border border-slate-200 bg-[#EFF6FF] p-4 space-y-2">
                  <p className="font-semibold text-[#1D4ED8]">Panduan iPhone / iPad (Safari):</p>
                  <p className="flex items-center gap-2 text-xs text-[#475569]">
                    <Share className="w-4 h-4 text-[#1D4ED8] shrink-0" />
                    <span>1. Ketuk ikon <strong>Bagikan (Share)</strong> di bilah bawah Safari.</span>
                  </p>
                  <p className="flex items-center gap-2 text-xs text-[#475569]">
                    <PlusSquare className="w-4 h-4 text-[#1D4ED8] shrink-0" />
                    <span>2. Pilih <strong>Tambah ke Layar Utama (Add to Home Screen)</strong>.</span>
                  </p>
                </div>
              ) : (
                <div className="rounded-xl border border-slate-200 bg-[#EFF6FF] p-4 space-y-2">
                  <p className="font-semibold text-[#1D4ED8]">Panduan Android & Desktop (Chrome / Edge):</p>
                  <p className="text-xs text-[#475569]">
                    1. Klik ikon <strong>Install / Tambahkan Aplikasi</strong> pada bilah alamat browser (pojok kanan atas) atau buka menu <strong>⋮</strong>.
                  </p>
                  <p className="text-xs text-[#475569]">
                    2. Pilih <strong>Install LvaraERPFinance</strong> untuk mengaktifkan mode aplikasi mandiri & offline.
                  </p>
                </div>
              )}
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                className="rounded-xl bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF] transition-colors cursor-pointer"
              >
                Mengerti
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
