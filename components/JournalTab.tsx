'use client';

import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  CheckCircle2,
  Clock,
  Search,
  BookOpen,
  Scale,
} from 'lucide-react';
import { Account, AppUser, JournalEntry, JournalLine } from '@/lib/types';
import { FinancialSummary, formatDateID, formatRupiah } from '@/lib/accounting';

interface JournalTabProps {
  accounts: Account[];
  journals: JournalEntry[];
  financials: FinancialSummary;
  currentUser: AppUser;
  onAddJournal: (entry: Omit<JournalEntry, 'id' | 'status' | 'createdBy' | 'createdByRole'>) => void;
  onApproveJournal: (id: string) => void;
  onDeleteJournal: (id: string) => void;
}

export function JournalTab({
  accounts,
  journals,
  financials,
  currentUser,
  onAddJournal,
  onApproveJournal,
  onDeleteJournal,
}: JournalTabProps) {
  const [subView, setSubView] = useState<'jurnal' | 'coa'>('jurnal');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Semua' | 'Disetujui' | 'Menunggu Persetujuan'>('Semua');
  const [showForm, setShowForm] = useState(false);

  // Double-entry form state
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [reference, setReference] = useState(`JU-2026-${String(journals.length + 12).padStart(3, '0')}`);
  const [description, setDescription] = useState('');
  const [lines, setLines] = useState<JournalLine[]>([
    { accountCode: '1102', accountName: 'Kas Bank BCA', debit: 0, credit: 0 },
    { accountCode: '4101', accountName: 'Pendapatan Jasa Konsultasi', debit: 0, credit: 0 },
  ]);

  const totalDebit = lines.reduce((s, l) => s + (Number(l.debit) || 0), 0);
  const totalCredit = lines.reduce((s, l) => s + (Number(l.credit) || 0), 0);
  const isBalanced = totalDebit > 0 && totalDebit === totalCredit;

  const handleUpdateLine = (idx: number, field: keyof JournalLine, value: string | number) => {
    setLines((prev) =>
      prev.map((line, i) => {
        if (i !== idx) return line;
        if (field === 'accountCode') {
          const found = accounts.find((a) => a.code === value);
          return {
            ...line,
            accountCode: String(value),
            accountName: found?.name ?? line.accountName,
          };
        }
        if (field === 'debit') {
          return { ...line, debit: Math.max(0, Number(value) || 0) };
        }
        if (field === 'credit') {
          return { ...line, credit: Math.max(0, Number(value) || 0) };
        }
        return line;
      })
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isBalanced || !description.trim()) return;
    onAddJournal({
      date,
      reference: reference.trim() || `JU-2026-${String(journals.length + 12).padStart(3, '0')}`,
      description: description.trim(),
      lines: lines.filter((l) => l.debit > 0 || l.credit > 0),
      totalDebit,
      totalCredit,
      source: 'Manual',
    });
    setDescription('');
    setReference(`JU-2026-${String(journals.length + 13).padStart(3, '0')}`);
    setLines([
      { accountCode: '1102', accountName: 'Kas Bank BCA', debit: 0, credit: 0 },
      { accountCode: '4101', accountName: 'Pendapatan Jasa Konsultasi', debit: 0, credit: 0 },
    ]);
    setShowForm(false);
  };

  const filteredJournals = journals.filter((j) => {
    const matchesStatus = statusFilter === 'Semua' || j.status === statusFilter;
    const q = search.toLowerCase();
    const matchesSearch =
      !q ||
      j.reference.toLowerCase().includes(q) ||
      j.description.toLowerCase().includes(q) ||
      j.lines.some((l) => l.accountName.toLowerCase().includes(q));
    return matchesStatus && matchesSearch;
  });

  const filteredCOA = financials.trialBalance.filter((a) => {
    const q = search.toLowerCase();
    return !q || a.code.includes(q) || a.name.toLowerCase().includes(q) || a.type.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setSubView('jurnal')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              subView === 'jurnal' ? 'bg-white text-[#1D4ED8] shadow-xs' : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            <Scale className="w-3.5 h-3.5" />
            Jurnal Umum ({journals.length})
          </button>
          <button
            type="button"
            onClick={() => setSubView('coa')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              subView === 'coa' ? 'bg-white text-[#1D4ED8] shadow-xs' : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            Bagan Akun / COA ({accounts.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 flex-1 justify-end">
          <div className="relative min-w-[200px] max-w-xs flex-1">
            <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={subView === 'jurnal' ? 'Cari ref, keterangan, akun...' : 'Cari kode atau nama akun...'}
              className="w-full rounded-lg border border-slate-200 bg-[#F8FAFC] pl-8 pr-3 py-1.5 text-xs text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none"
            />
          </div>

          {subView === 'jurnal' && (
            <>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none"
              >
                <option value="Semua">Semua Status</option>
                <option value="Disetujui">Disetujui</option>
                <option value="Menunggu Persetujuan">Menunggu Persetujuan</option>
              </select>

              <button
                type="button"
                onClick={() => setShowForm((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#1E40AF] transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{showForm ? 'Tutup Form' : 'Catat Jurnal Baru'}</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Form Jurnal Baru */}
      {subView === 'jurnal' && showForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border-2 border-[#0B1120] bg-white p-5 shadow-[4px_4px_0px_#0B1120] space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
            <div>
              <h3 className="text-base font-bold text-[#0F172A]">Entri Jurnal Umum (Double-Entry)</h3>
              <p className="text-xs text-[#475569]">
                Tombol simpan hanya aktif jika Total Debit sama persis dengan Total Kredit.
              </p>
            </div>
            {currentUser.role === 'admin' && totalDebit > 50_000_000 && (
              <span className="rounded-lg bg-[#F59E0B]/15 px-3 py-1 text-xs font-bold text-[#B45309]">
                Nominal &gt; Rp 50 Jt akan berstatus Menunggu Persetujuan Super Admin
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#475569] mb-1">Tanggal</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#475569] mb-1">No. Referensi</label>
              <input
                type="text"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                required
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-mono text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#475569] mb-1">Keterangan Transaksi</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Misal: Pembayaran faktur konsultasi PT Karya Mandiri"
                required
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-left text-[#475569]">
                  <th className="py-2 pr-3">Akun COA</th>
                  <th className="py-2 pr-3 w-40">Debit (Rp)</th>
                  <th className="py-2 pr-3 w-40">Kredit (Rp)</th>
                  <th className="py-2 w-12 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {lines.map((line, idx) => (
                  <tr key={idx}>
                    <td className="py-2 pr-3">
                      <select
                        value={line.accountCode}
                        onChange={(e) => handleUpdateLine(idx, 'accountCode', e.target.value)}
                        className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-[#0F172A]"
                      >
                        {accounts.map((acc) => (
                          <option key={acc.code} value={acc.code}>
                            {acc.code} — {acc.name} ({acc.type})
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-2 pr-3">
                      <input
                        type="number"
                        min={0}
                        value={line.debit || ''}
                        onChange={(e) => handleUpdateLine(idx, 'debit', e.target.value)}
                        placeholder="0"
                        className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-right tabular-nums text-xs"
                      />
                    </td>
                    <td className="py-2 pr-3">
                      <input
                        type="number"
                        min={0}
                        value={line.credit || ''}
                        onChange={(e) => handleUpdateLine(idx, 'credit', e.target.value)}
                        placeholder="0"
                        className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-right tabular-nums text-xs"
                      />
                    </td>
                    <td className="py-2 text-center">
                      {lines.length > 2 && (
                        <button
                          type="button"
                          onClick={() => setLines((prev) => prev.filter((_, i) => i !== idx))}
                          className="rounded p-1 text-[#EF4444] hover:bg-red-50 cursor-pointer"
                          aria-label="Hapus baris"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={() =>
                setLines((prev) => [
                  ...prev,
                  { accountCode: '1102', accountName: 'Kas Bank BCA', debit: 0, credit: 0 },
                ])
              }
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#0F172A] hover:bg-slate-50 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Tambah Baris Akun
            </button>

            <div className="flex flex-wrap items-center gap-4 text-xs tabular-nums">
              <span>
                Total Debit: <strong className="text-[#0F172A]">{formatRupiah(totalDebit)}</strong>
              </span>
              <span>
                Total Kredit: <strong className="text-[#0F172A]">{formatRupiah(totalCredit)}</strong>
              </span>
              <span
                className={`font-bold ${
                  isBalanced ? 'text-[#10B981]' : 'text-[#EF4444]'
                }`}
              >
                {isBalanced
                  ? 'SEIMBANG (Valid)'
                  : `Selisih: ${formatRupiah(Math.abs(totalDebit - totalCredit))}`}
              </span>
              <button
                type="submit"
                disabled={!isBalanced || !description.trim()}
                className="rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-bold text-white hover:bg-[#1E40AF] disabled:opacity-40 transition-colors cursor-pointer"
              >
                Simpan Jurnal
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Daftar Jurnal Umum */}
      {subView === 'jurnal' ? (
        <div className="space-y-3">
          {filteredJournals.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-[#475569]">
              Tidak ada entri jurnal yang sesuai dengan filter saat ini.
            </div>
          ) : (
            filteredJournals.map((j) => {
              const isPending = j.status === 'Menunggu Persetujuan';
              return (
                <div
                  key={j.id}
                  className="rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-slate-300"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#475569]">
                        <span className="font-mono font-bold text-[#1D4ED8]">{j.reference}</span>
                        <span>·</span>
                        <span>{formatDateID(j.date)}</span>
                        <span>·</span>
                        <span>Dicatat oleh: {j.createdBy}</span>
                        {j.source && (
                          <>
                            <span>·</span>
                            <span>Sumber: {j.source}</span>
                          </>
                        )}
                      </div>
                      <h4 className="mt-1 text-sm font-bold text-[#0F172A]">{j.description}</h4>
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-bold ${
                          isPending
                            ? 'bg-[#F59E0B]/15 text-[#B45309]'
                            : 'bg-[#10B981]/10 text-[#047857]'
                        }`}
                      >
                        {isPending ? (
                          <Clock className="w-3.5 h-3.5" />
                        ) : (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        )}
                        {j.status}
                      </span>

                      {isPending && currentUser.role === 'super_admin' && (
                        <button
                          type="button"
                          onClick={() => onApproveJournal(j.id)}
                          className="rounded-lg bg-[#10B981] px-3 py-1 text-xs font-bold text-white hover:bg-[#059669] cursor-pointer"
                        >
                          Setujui Jurnal
                        </button>
                      )}

                      {currentUser.role === 'super_admin' && (
                        <button
                          type="button"
                          onClick={() => onDeleteJournal(j.id)}
                          className="rounded-lg border border-slate-200 p-1.5 text-[#EF4444] hover:bg-red-50 cursor-pointer"
                          title="Hapus Jurnal (Super Admin)"
                          aria-label={`Hapus jurnal ${j.reference}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="text-left text-[#64748B]">
                          <th className="py-1 pr-3 w-20">Kode</th>
                          <th className="py-1 pr-3">Nama Akun</th>
                          <th className="py-1 pr-3 text-right w-36">Debit</th>
                          <th className="py-1 text-right w-36">Kredit</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 tabular-nums">
                        {j.lines.map((l, idx) => (
                          <tr key={`${j.id}-${idx}`}>
                            <td className="py-1.5 pr-3 font-mono text-[#475569]">{l.accountCode}</td>
                            <td className="py-1.5 pr-3 font-medium text-[#0F172A]">
                              {l.credit > 0 && l.debit === 0 ? (
                                <span className="pl-4 inline-block">{l.accountName}</span>
                              ) : (
                                l.accountName
                              )}
                            </td>
                            <td className="py-1.5 pr-3 text-right font-medium text-[#0F172A]">
                              {l.debit > 0 ? formatRupiah(l.debit) : '-'}
                            </td>
                            <td className="py-1.5 text-right font-medium text-[#0F172A]">
                              {l.credit > 0 ? formatRupiah(l.credit) : '-'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })
          )}
        </div>
      ) : (
        /* Bagan Akun (COA) */
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm">
              <thead className="bg-[#EFF6FF] border-b border-slate-200 text-left text-xs font-bold text-[#0F172A]">
                <tr>
                  <th className="px-4 py-3">Kode</th>
                  <th className="px-4 py-3">Nama Akun</th>
                  <th className="px-4 py-3">Tipe</th>
                  <th className="px-4 py-3">Saldo Normal</th>
                  <th className="px-4 py-3 text-right">Saldo Bersih</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 tabular-nums">
                {filteredCOA.map((acc) => (
                  <tr key={acc.code} className="hover:bg-[#F8FAFC]">
                    <td className="px-4 py-2.5 font-mono font-bold text-[#1D4ED8]">{acc.code}</td>
                    <td className="px-4 py-2.5 font-semibold text-[#0F172A]">{acc.name}</td>
                    <td className="px-4 py-2.5 text-[#475569]">{acc.type}</td>
                    <td className="px-4 py-2.5 text-[#475569]">{acc.normalBalance}</td>
                    <td className="px-4 py-2.5 text-right font-bold text-[#0F172A]">
                      {formatRupiah(acc.netBalance)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
