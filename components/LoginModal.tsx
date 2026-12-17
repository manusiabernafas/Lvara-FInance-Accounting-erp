'use client';

import React, { useState } from 'react';
import { X, ShieldCheck, UserCheck, KeyRound } from 'lucide-react';
import { AppUser } from '@/lib/types';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  users: AppUser[];
  currentUser: AppUser;
  onLoginSuccess: (user: AppUser) => void;
}

export function LoginModal({
  isOpen,
  onClose,
  users,
  currentUser,
  onLoginSuccess,
}: LoginModalProps) {
  const [email, setEmail] = useState(currentUser.email);
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const matched = users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.pin === pin.trim()
    );
    if (!matched) {
      setError('Email atau PIN tidak cocok. Silakan gunakan akun demo atau akun terdaftar.');
      return;
    }
    setError(null);
    setPin('');
    onLoginSuccess(matched);
    onClose();
  };

  const handleDemoLogin = (targetEmail: string, targetPin: string) => {
    const matched = users.find(
      (u) => u.email.toLowerCase() === targetEmail.toLowerCase() && u.pin === targetPin
    );
    if (matched) {
      setError(null);
      setPin('');
      onLoginSuccess(matched);
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1120]/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl border-2 border-[#0B1120] bg-white p-6 shadow-[8px_8px_0px_#0B1120]">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-3">
          <div>
            <h3 id="login-modal-title" className="font-pixel text-xl font-bold text-[#0F172A]">
              Masuk Akun LvaraERPFinance
            </h3>
            <p className="text-xs text-[#475569] mt-0.5">
              Pilih akun demo cepat atau masukkan Email & PIN pengguna.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#475569] hover:bg-slate-100 cursor-pointer"
            aria-label="Tutup modal login"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Demo Quick Access */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => handleDemoLogin('admin@lvaraerpfinance.id', '1111')}
            className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3 text-left hover:border-[#1D4ED8] hover:bg-[#EFF6FF] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#0F172A]">
              <UserCheck className="w-3.5 h-3.5 text-[#1D4ED8]" />
              <span>Admin Keuangan</span>
            </div>
            <p className="mt-1 text-[11px] text-[#475569] truncate">admin@lvaraerpfinance.id</p>
            <p className="text-[11px] font-mono text-[#1D4ED8]">PIN: 1111</p>
          </button>

          <button
            type="button"
            onClick={() => handleDemoLogin('superadmin@lvaraerpfinance.id', '9999')}
            className="rounded-xl border border-[#1D4ED8]/40 bg-[#EFF6FF] p-3 text-left hover:border-[#1D4ED8] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#1D4ED8]">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Super Admin</span>
            </div>
            <p className="mt-1 text-[11px] text-[#475569] truncate">superadmin@lvaraerpfinance.id</p>
            <p className="text-[11px] font-mono text-[#1D4ED8]">PIN: 9999</p>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-3 text-xs">
          <div>
            <label className="block font-semibold text-[#475569] mb-1">Email Pengguna</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-semibold text-[#475569] mb-1">PIN Akses</label>
            <div className="relative">
              <KeyRound className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="Masukkan PIN (misal 1111 atau 9999)"
                required
                className="w-full rounded-lg border border-slate-200 pl-8 pr-3 py-2 font-mono text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <p className="rounded-lg bg-[#EF4444]/10 px-3 py-2 text-[11px] font-semibold text-[#B91C1C]">
              {error}
            </p>
          )}

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-4 py-2 font-semibold text-[#475569] hover:bg-slate-50 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#1D4ED8] px-5 py-2 font-bold text-white hover:bg-[#1E40AF] cursor-pointer"
            >
              Masuk
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
