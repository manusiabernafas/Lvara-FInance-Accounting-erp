'use client';

import React, { useState } from 'react';
import {
  UserPlus,
  Trash2,
  ShieldCheck,
  UserCheck,
  History,
  RotateCcw,
  Lock,
} from 'lucide-react';
import { AppUser, AuditLogItem, Role } from '@/lib/types';

interface AdminUsersTabProps {
  users: AppUser[];
  auditLogs: AuditLogItem[];
  currentUser: AppUser;
  onAddUser: (user: Omit<AppUser, 'id' | 'createdAt'>) => void;
  onDeleteUser: (id: string) => void;
  onResetDemoData: () => void;
}

export function AdminUsersTab({
  users,
  auditLogs,
  currentUser,
  onAddUser,
  onDeleteUser,
  onResetDemoData,
}: AdminUsersTabProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [title, setTitle] = useState('');
  const [pin, setPin] = useState('');
  const [role, setRole] = useState<Role>('admin');
  const [confirmReset, setConfirmReset] = useState(false);

  if (currentUser.role !== 'super_admin') {
    return (
      <div className="rounded-xl border border-[#EF4444]/40 bg-white p-10 text-center space-y-2">
        <Lock className="w-8 h-8 text-[#EF4444] mx-auto" />
        <h3 className="text-base font-bold text-[#0F172A]">Akses Khusus Super Admin</h3>
        <p className="text-xs text-[#475569] max-w-md mx-auto">
          Halaman Manajemen Akun, Audit Log, dan Reset Data Demo hanya tersedia untuk peran{' '}
          <strong>SUPER ADMIN</strong>. Gunakan tombol Role Switcher di Navbar untuk beralih.
        </p>
      </div>
    );
  }

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !pin.trim()) return;
    onAddUser({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      title: title.trim() || (role === 'super_admin' ? 'Manajer Keuangan' : 'Staf Akuntansi'),
      pin: pin.trim(),
      role,
    });
    setName('');
    setEmail('');
    setTitle('');
    setPin('');
  };

  return (
    <div className="space-y-6">
      {/* Manajemen Pengguna & Reset Demo */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <form
          onSubmit={handleCreateUser}
          className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5 space-y-3"
        >
          <div className="flex items-center gap-2">
            <UserPlus className="w-4 h-4 text-[#1D4ED8]" />
            <h3 className="text-base font-bold text-[#0F172A]">Tambah Akun Pengguna</h3>
          </div>
          <p className="text-xs text-[#475569]">
            Tambahkan akun Admin Keuangan atau Super Admin baru untuk masuk melalui modal Login.
          </p>

          <div className="space-y-2.5 text-xs">
            <div>
              <label className="block font-semibold text-[#475569] mb-1">Nama Lengkap</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Budi Santoso"
                required
                className="w-full rounded-lg border border-slate-200 px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#475569] mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="budi@lvaraerpfinance.id"
                required
                className="w-full rounded-lg border border-slate-200 px-3 py-2"
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block font-semibold text-[#475569] mb-1">Role Akses</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as Role)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2"
                >
                  <option value="admin">Admin Keuangan</option>
                  <option value="super_admin">Super Admin</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-[#475569] mb-1">PIN Login</label>
                <input
                  type="text"
                  maxLength={8}
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="1234"
                  required
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono"
                />
              </div>
            </div>
            <div>
              <label className="block font-semibold text-[#475569] mb-1">Jabatan</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Staf Pajak & Kas"
                className="w-full rounded-lg border border-slate-200 px-3 py-2"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-[#1D4ED8] py-2 text-xs font-bold text-white hover:bg-[#1E40AF] cursor-pointer"
          >
            Simpan Akun Baru
          </button>
        </form>

        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="border-b border-slate-200 px-5 py-3.5 flex items-center justify-between">
              <h3 className="text-base font-bold text-[#0F172A]">Daftar Akun Aktif ({users.length})</h3>
            </div>
            <div className="divide-y divide-slate-100">
              {users.map((u) => (
                <div
                  key={u.id}
                  className="px-5 py-3 flex flex-wrap items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-[#0F172A]">{u.name}</span>
                      <span
                        className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-bold ${
                          u.role === 'super_admin'
                            ? 'bg-[#1D4ED8] text-white'
                            : 'bg-slate-100 text-[#0F172A]'
                        }`}
                      >
                        {u.role === 'super_admin' ? (
                          <ShieldCheck className="w-3 h-3" />
                        ) : (
                          <UserCheck className="w-3 h-3" />
                        )}
                        {u.role === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN'}
                      </span>
                    </div>
                    <p className="text-[#475569] mt-0.5">
                      {u.email} · PIN: <span className="font-mono font-semibold">{u.pin}</span> ·{' '}
                      {u.title}
                    </p>
                  </div>

                  {u.id !== currentUser.id && (
                    <button
                      type="button"
                      onClick={() => onDeleteUser(u.id)}
                      className="rounded-lg border border-slate-200 p-1.5 text-[#EF4444] hover:bg-red-50 cursor-pointer"
                      aria-label={`Hapus akun ${u.name}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Reset Data Demo Card */}
          <div className="rounded-xl border border-[#EF4444]/30 bg-white p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h4 className="text-sm font-bold text-[#0F172A]">Reset Data Demo Awal</h4>
              <p className="text-xs text-[#475569]">
                Kembalikan jurnal, invoice, anggaran, kop surat, dan audit log ke kondisi contoh awal.
              </p>
            </div>
            {confirmReset ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#475569] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onResetDemoData();
                    setConfirmReset(false);
                  }}
                  className="rounded-lg bg-[#EF4444] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#DC2626] cursor-pointer"
                >
                  Ya, Reset Sekarang
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#EF4444] px-3.5 py-2 text-xs font-bold text-[#EF4444] hover:bg-[#EF4444] hover:text-white transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Data Demo</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Audit Log */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="border-b border-slate-200 px-5 py-3.5 flex items-center gap-2">
          <History className="w-4 h-4 text-[#1D4ED8]" />
          <h3 className="text-base font-bold text-[#0F172A]">
            Audit Log Aktivitas Sistem ({auditLogs.length})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-[#EFF6FF] border-b border-slate-200 text-left font-bold text-[#0F172A]">
              <tr>
                <th className="px-4 py-2.5">Waktu</th>
                <th className="px-4 py-2.5">Pengguna</th>
                <th className="px-4 py-2.5">Modul</th>
                <th className="px-4 py-2.5">Aksi</th>
                <th className="px-4 py-2.5">Detail Perubahan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {auditLogs.map((log) => (
                <tr key={log.id} className="hover:bg-[#F8FAFC]">
                  <td className="px-4 py-2.5 font-mono text-[#475569] whitespace-nowrap">
                    {log.timestamp}
                  </td>
                  <td className="px-4 py-2.5">
                    <span className="font-semibold text-[#0F172A]">{log.actorName}</span>{' '}
                    <span className="text-[11px] text-[#64748B]">
                      ({log.actorRole === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN'})
                    </span>
                  </td>
                  <td className="px-4 py-2.5 font-semibold text-[#1D4ED8]">{log.module}</td>
                  <td className="px-4 py-2.5 font-semibold text-[#0F172A]">{log.action}</td>
                  <td className="px-4 py-2.5 text-[#475569]">{log.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
