'use client';

import React from 'react';
import { Wifi, WifiOff, ShieldCheck, UserCheck, LogIn } from 'lucide-react';
import { ActiveTab, AppUser } from '@/lib/types';
import { useOnlineStatus } from '@/hooks/usePWA';
import { PWAInstallButton } from './PWAInstallButton';

interface NavbarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  currentUser: AppUser;
  onQuickSwitchRole: () => void;
  onOpenLogin: () => void;
}

export function Navbar({
  activeTab,
  onSelectTab,
  currentUser,
  onQuickSwitchRole,
  onOpenLogin,
}: NavbarProps) {
  const isOnline = useOnlineStatus();

  const navItems: { id: ActiveTab; label: string; superOnly?: boolean }[] = [
    { id: 'analitik', label: 'Analitik' },
    { id: 'jurnal', label: 'Jurnal & COA' },
    { id: 'invoice', label: 'Invoice AP/AR' },
    { id: 'laporan', label: 'Laporan' },
    { id: 'kop', label: 'Kop & Logo' },
    { id: 'admin', label: 'Admin & Audit', superOnly: true },
  ];

  const handleNavClick = (tab: ActiveTab) => {
    onSelectTab(tab);
    const el = document.getElementById('erp-workspace');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1380px] items-center justify-between gap-4 px-4 py-3 sm:px-6">
        {/* Brand Zone */}
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="font-pixel text-xl sm:text-2xl font-bold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-2"
        >
          <span className="inline-block h-3.5 w-3.5 border-2 border-[#0B1120] bg-[#1D4ED8]" />
          <span>
            Lvara<span className="text-[#1D4ED8]">ERP</span>Finance
          </span>
        </button>

        {/* Center Navigation Links */}
        <nav
          aria-label="Navigasi Modul ERP"
          className="hidden xl:flex items-center gap-5 text-sm font-medium text-[#475569]"
        >
          {navItems
            .filter((item) => !item.superOnly || currentUser.role === 'super_admin')
            .map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`whitespace-nowrap shrink-0 py-1 text-sm transition-colors cursor-pointer border-b-2 ${
                    active
                      ? 'border-[#1D4ED8] text-[#1D4ED8] font-semibold'
                      : 'border-transparent hover:text-[#0F172A]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
        </nav>

        {/* Right Controls: PWA Status, Install PWA, Role Switcher & Login */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <span
            title={
              isOnline
                ? 'Terhubung ke jaringan — AI Gemini & Sinkronisasi aktif'
                : 'Offline — Data tersimpan aman di localStorage'
            }
            className={`hidden md:inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-bold tracking-wide whitespace-nowrap shrink-0 ${
              isOnline
                ? 'border-[#10B981]/30 bg-[#10B981]/10 text-[#047857]'
                : 'border-[#F59E0B]/40 bg-[#F59E0B]/15 text-[#B45309]'
            }`}
          >
            {isOnline ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
            <span>{isOnline ? 'ONLINE' : 'OFFLINE READY'}</span>
          </span>

          <PWAInstallButton />

          <button
            type="button"
            onClick={onQuickSwitchRole}
            title="Klik untuk beralih cepat antara Admin dan Super Admin"
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer border ${
              currentUser.role === 'super_admin'
                ? 'border-[#0B1120] bg-[#1D4ED8] text-white hover:bg-[#1E40AF]'
                : 'border-slate-300 bg-slate-100 text-[#0F172A] hover:bg-slate-200'
            }`}
          >
            {currentUser.role === 'super_admin' ? (
              <ShieldCheck className="w-3.5 h-3.5 text-[#38BDF8]" />
            ) : (
              <UserCheck className="w-3.5 h-3.5 text-[#1D4ED8]" />
            )}
            <span>{currentUser.role === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenLogin}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0F172A] hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <LogIn className="w-3.5 h-3.5 text-[#1D4ED8]" />
            <span className="hidden sm:inline">Login</span>
          </button>
        </div>
      </div>
    </header>
  );
}
