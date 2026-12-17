'use client';

import React, { useState } from 'react';
import { Plus, CheckCircle2, Trash2, Search } from 'lucide-react';
import { AppUser, Invoice, InvoiceStatus, InvoiceType } from '@/lib/types';
import { formatDateID, formatRupiah } from '@/lib/accounting';

interface InvoiceTabProps {
  invoices: Invoice[];
  currentUser: AppUser;
  onAddInvoice: (invoice: Omit<Invoice, 'id'>) => void;
  onMarkPaid: (id: string) => void;
  onDeleteInvoice: (id: string) => void;
}

export function InvoiceTab({
  invoices,
  currentUser,
  onAddInvoice,
  onMarkPaid,
  onDeleteInvoice,
}: InvoiceTabProps) {
  const [typeFilter, setTypeFilter] = useState<'ALL' | InvoiceType>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | InvoiceStatus>('ALL');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);

  const [type, setType] = useState<InvoiceType>('AR');
  const [number, setNumber] = useState(() => `INV/AR/2026/${1301 + invoices.length}`);
  const [partyName, setPartyName] = useState('');
  const [category, setCategory] = useState('Jasa Konsultasi');
  const [issueDate, setIssueDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [dueDate, setDueDate] = useState('2026-12-30');
  const [amount, setAmount] = useState('');
  const [status, setStatus] = useState<InvoiceStatus>('Menunggu');
  const [notes, setNotes] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = Number(amount);
    if (!partyName.trim() || !numAmount || numAmount <= 0) return;

    onAddInvoice({
      number: number.trim(),
      type,
      partyName: partyName.trim(),
      category: category.trim(),
      issueDate,
      dueDate,
      amount: numAmount,
      status,
      notes: notes.trim(),
    });

    setPartyName('');
    setAmount('');
    setNotes('');
    setNumber(`${type === 'AR' ? 'INV/AR' : 'BILL/AP'}/2026/${1302 + invoices.length}`);
    setShowForm(false);
  };

  const filtered = invoices.filter((inv) => {
    const matchType = typeFilter === 'ALL' || inv.type === typeFilter;
    const matchStatus = statusFilter === 'ALL' || inv.status === statusFilter;
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      inv.number.toLowerCase().includes(q) ||
      inv.partyName.toLowerCase().includes(q) ||
      inv.category.toLowerCase().includes(q);
    return matchType && matchStatus && matchSearch;
  });

  const statusBadge = (st: InvoiceStatus) => {
    if (st === 'Lunas') return 'bg-[#10B981]/10 text-[#047857]';
    if (st === 'Menunggu') return 'bg-[#F59E0B]/15 text-[#B45309]';
    return 'bg-[#EF4444]/10 text-[#B91C1C]';
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
          {(['ALL', 'AR', 'AP'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                typeFilter === t ? 'bg-white text-[#1D4ED8] shadow-xs' : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              {t === 'ALL' ? 'Semua' : t === 'AR' ? 'Piutang (AR)' : 'Utang (AP)'}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 flex-1 justify-end">
          <div className="relative min-w-[190px] max-w-xs flex-1">
            <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nomor atau nama klien/vendor..."
              className="w-full rounded-lg border border-slate-200 bg-[#F8FAFC] pl-8 pr-3 py-1.5 text-xs text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-[#0F172A]"
          >
            <option value="ALL">Semua Status</option>
            <option value="Lunas">Lunas</option>
            <option value="Menunggu">Menunggu</option>
            <option value="Jatuh Tempo">Jatuh Tempo</option>
          </select>

          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#1E40AF] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{showForm ? 'Tutup Form' : 'Buat Invoice / Tagihan'}</span>
          </button>
        </div>
      </div>

      {/* Create Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border-2 border-[#0B1120] bg-white p-5 shadow-[4px_4px_0px_#0B1120] space-y-4"
        >
          <h3 className="text-base font-bold text-[#0F172A]">Tambah Invoice Penjualan (AR) / Tagihan Vendor (AP)</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#475569] mb-1">Jenis Dokumen</label>
              <select
                value={type}
                onChange={(e) => {
                  const val = e.target.value as InvoiceType;
                  setType(val);
                  setNumber(`${val === 'AR' ? 'INV/AR' : 'BILL/AP'}/2026/${Math.floor(1300 + Math.random() * 500)}`);
                }}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              >
                <option value="AR">Piutang Penjualan (AR)</option>
                <option value="AP">Utang Vendor (AP)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#475569] mb-1">No. Dokumen</label>
              <input
                type="text"
                value={number}
                onChange={(e) => setNumber(e.target.value)}
                required
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#475569] mb-1">
                {type === 'AR' ? 'Nama Klien / Pelanggan' : 'Nama Vendor / Pemasok'}
              </label>
              <input
                type="text"
                value={partyName}
                onChange={(e) => setPartyName(e.target.value)}
                placeholder="PT Mitra Sejahtera"
                required
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#475569] mb-1">Nominal (Rp)</label>
              <input
                type="number"
                min={1}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="15000000"
                required
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#475569] mb-1">Kategori</label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#475569] mb-1">Tanggal Terbit</label>
              <input
                type="date"
                value={issueDate}
                onChange={(e) => setIssueDate(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#475569] mb-1">Jatuh Tempo</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#475569] mb-1">Status Awal</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as InvoiceStatus)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              >
                <option value="Menunggu">Menunggu</option>
                <option value="Lunas">Lunas</option>
                <option value="Jatuh Tempo">Jatuh Tempo</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Catatan tambahan (opsional)"
              className="flex-1 min-w-[220px] rounded-lg border border-slate-200 px-3 py-2 text-xs"
            />
            <button
              type="submit"
              className="rounded-lg bg-[#1D4ED8] px-5 py-2 text-xs font-bold text-white hover:bg-[#1E40AF] cursor-pointer"
            >
              Simpan Dokumen
            </button>
          </div>
        </form>
      )}

      {/* Table */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs sm:text-sm">
            <thead className="bg-[#EFF6FF] border-b border-slate-200 text-left text-xs font-bold text-[#0F172A]">
              <tr>
                <th className="px-4 py-3">No. Dokumen</th>
                <th className="px-4 py-3">Jenis</th>
                <th className="px-4 py-3">Klien / Vendor</th>
                <th className="px-4 py-3">Jatuh Tempo</th>
                <th className="px-4 py-3 text-right">Nominal</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-sm text-[#475569]">
                    Tidak ada invoice atau tagihan ditemukan.
                  </td>
                </tr>
              ) : (
                filtered.map((inv) => (
                  <tr key={inv.id} className="hover:bg-[#F8FAFC]">
                    <td className="px-4 py-3 font-mono font-bold text-[#1D4ED8]">
                      <div>{inv.number}</div>
                      <div className="font-sans text-[11px] font-normal text-[#64748B]">
                        {inv.category}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold text-[#0F172A]">
                      {inv.type === 'AR' ? 'Piutang (AR)' : 'Utang (AP)'}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-[#0F172A]">{inv.partyName}</div>
                      {inv.notes && (
                        <div className="text-[11px] text-[#64748B] truncate max-w-[240px]">
                          {inv.notes}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#475569]">
                      {formatDateID(inv.dueDate)}
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-[#0F172A]">
                      {formatRupiah(inv.amount)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block rounded-md px-2.5 py-1 text-xs font-bold ${statusBadge(
                          inv.status
                        )}`}
                      >
                        {inv.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {inv.status !== 'Lunas' && (
                          <button
                            type="button"
                            onClick={() => onMarkPaid(inv.id)}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#10B981] px-2.5 py-1 text-xs font-bold text-white hover:bg-[#059669] cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Tandai Lunas
                          </button>
                        )}
                        {currentUser.role === 'super_admin' && (
                          <button
                            type="button"
                            onClick={() => onDeleteInvoice(inv.id)}
                            className="rounded-lg border border-slate-200 p-1.5 text-[#EF4444] hover:bg-red-50 cursor-pointer"
                            title="Hapus Invoice (Super Admin)"
                            aria-label={`Hapus ${inv.number}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
