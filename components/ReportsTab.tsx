'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { FileDown, FileSpreadsheet, Building2 } from 'lucide-react';
import { FinancialSummary, formatDateID, formatRupiah } from '@/lib/accounting';
import { AppUser, KopSuratConfig } from '@/lib/types';

interface ReportsTabProps {
  financials: FinancialSummary;
  kop: KopSuratConfig;
  currentUser: AppUser;
  onExportExcel: () => void;
  onExportPDF: () => void;
}

export function ReportsTab({
  financials,
  kop,
  currentUser,
  onExportExcel,
  onExportPDF,
}: ReportsTabProps) {
  const [reportType, setReportType] = useState<'laba_rugi' | 'neraca_saldo' | 'arus_kas'>('laba_rugi');
  const todayISO = new Date().toISOString().slice(0, 10);

  return (
    <div className="space-y-5">
      {/* Toolbar & Export Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
          {[
            { id: 'laba_rugi', label: 'Laba Rugi' },
            { id: 'neraca_saldo', label: 'Neraca Saldo' },
            { id: 'arus_kas', label: 'Arus Kas' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setReportType(tab.id as typeof reportType)}
              className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                reportType === tab.id
                  ? 'bg-white text-[#1D4ED8] shadow-xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onExportExcel}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#10B981] bg-[#10B981]/10 px-3.5 py-2 text-xs font-bold text-[#047857] hover:bg-[#10B981] hover:text-white transition-colors cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Export Excel (.xlsx)</span>
          </button>
          <button
            type="button"
            onClick={onExportPDF}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#1E40AF] transition-colors cursor-pointer"
          >
            <FileDown className="w-4 h-4" />
            <span>Export PDF (.pdf)</span>
          </button>
        </div>
      </div>

      {/* Report Sheet Preview with Custom Kop & Logo */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
        {/* Live Kop Surat Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 pb-4">
          {kop.logoBase64 ? (
            <Image
              src={kop.logoBase64}
              alt="Logo Perusahaan"
              width={64}
              height={64}
              referrerPolicy="no-referrer"
              className="h-16 w-16 object-contain rounded-lg border border-slate-200 bg-white p-1 shrink-0"
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-lg border-2 border-[#0B1120] bg-[#EFF6FF] text-[#1D4ED8] shrink-0">
              <Building2 className="w-7 h-7" />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <h3 className="text-lg sm:text-xl font-extrabold text-[#0B1120] tracking-tight">
              {kop.companyName}
            </h3>
            <p className="text-xs font-semibold text-[#1D4ED8]">{kop.tagline}</p>
            <p className="mt-1 text-xs text-[#475569]">{kop.address}</p>
            <p className="text-[11px] text-[#64748B]">
              {[kop.phone, kop.email, kop.website, kop.npwp ? `NPWP: ${kop.npwp}` : '']
                .filter(Boolean)
                .join(' · ')}
            </p>
          </div>
        </div>

        {/* Double Divider */}
        <div className="space-y-1 mb-6">
          <div className="h-[3px] w-full bg-[#0B1120]" />
          <div className="h-[1.5px] w-full bg-[#1D4ED8]" />
        </div>

        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-base font-bold text-[#0F172A]">
              {reportType === 'laba_rugi'
                ? 'LAPORAN LABA RUGI (INCOME STATEMENT)'
                : reportType === 'neraca_saldo'
                ? 'NERACA SALDO (TRIAL BALANCE)'
                : 'LAPORAN ARUS KAS (CASH FLOW STATEMENT)'}
            </h4>
            <p className="text-xs text-[#475569]">
              Dihitung real-time dari jurnal umum berstatus Disetujui
            </p>
          </div>
          <p className="text-xs text-[#475569]">
            Pencetak: <strong>{currentUser.name}</strong> ({currentUser.role === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN'}) · {kop.autoDate ? formatDateID(todayISO) : '-'}
          </p>
        </div>

        {/* Laba Rugi */}
        {reportType === 'laba_rugi' && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[#1D4ED8] text-white text-left text-xs">
                  <th className="px-4 py-2.5">Kode</th>
                  <th className="px-4 py-2.5">Pos Akun</th>
                  <th className="px-4 py-2.5 text-right">Jumlah (Rp)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 tabular-nums">
                <tr className="bg-[#EFF6FF] font-bold text-xs text-[#1D4ED8]">
                  <td colSpan={3} className="px-4 py-2">PENDAPATAN USAHA</td>
                </tr>
                {financials.revenueRows.map((r) => (
                  <tr key={r.code}>
                    <td className="px-4 py-2.5 font-mono text-xs text-[#475569]">{r.code}</td>
                    <td className="px-4 py-2.5 text-[#0F172A]">{r.name}</td>
                    <td className="px-4 py-2.5 text-right font-semibold text-[#0F172A]">
                      {formatRupiah(r.netBalance)}
                    </td>
                  </tr>
                ))}
                <tr className="bg-slate-50 font-bold text-[#0F172A]">
                  <td colSpan={2} className="px-4 py-2.5">Total Pendapatan</td>
                  <td className="px-4 py-2.5 text-right text-[#10B981]">
                    {formatRupiah(financials.totalPendapatan)}
                  </td>
                </tr>

                <tr className="bg-[#EFF6FF] font-bold text-xs text-[#1D4ED8]">
                  <td colSpan={3} className="px-4 py-2">BEBAN OPERASIONAL</td>
                </tr>
                {financials.expenseRows.map((e) => (
                  <tr key={e.code}>
                    <td className="px-4 py-2.5 font-mono text-xs text-[#475569]">{e.code}</td>
                    <td className="px-4 py-2.5 text-[#0F172A]">{e.name}</td>
                    <td className="px-4 py-2.5 text-right font-semibold text-[#0F172A]">
                      {formatRupiah(e.netBalance)}
                    </td>
                  </tr>
                ))}
                <tr className="bg-slate-50 font-bold text-[#0F172A]">
                  <td colSpan={2} className="px-4 py-2.5">Total Beban</td>
                  <td className="px-4 py-2.5 text-right text-[#EF4444]">
                    ({formatRupiah(financials.totalBeban)})
                  </td>
                </tr>

                <tr className="border-t-2 border-[#0B1120] bg-[#EFF6FF] font-extrabold text-base text-[#0F172A]">
                  <td colSpan={2} className="px-4 py-3">
                    Laba / (Rugi) Bersih ({financials.profitMarginPct.toFixed(1)}% Margin)
                  </td>
                  <td
                    className={`px-4 py-3 text-right ${
                      financials.labaBersih >= 0 ? 'text-[#1D4ED8]' : 'text-[#EF4444]'
                    }`}
                  >
                    {formatRupiah(financials.labaBersih)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {/* Neraca Saldo */}
        {reportType === 'neraca_saldo' && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[#1D4ED8] text-white text-left text-xs">
                  <th className="px-4 py-2.5">Kode</th>
                  <th className="px-4 py-2.5">Nama Akun</th>
                  <th className="px-4 py-2.5">Tipe</th>
                  <th className="px-4 py-2.5 text-right">Debit (Rp)</th>
                  <th className="px-4 py-2.5 text-right">Kredit (Rp)</th>
                  <th className="px-4 py-2.5 text-right">Saldo Bersih</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 tabular-nums">
                {financials.trialBalance.map((r) => (
                  <tr key={r.code} className="hover:bg-[#F8FAFC]">
                    <td className="px-4 py-2 font-mono text-xs text-[#1D4ED8] font-bold">{r.code}</td>
                    <td className="px-4 py-2 font-medium text-[#0F172A]">{r.name}</td>
                    <td className="px-4 py-2 text-xs text-[#475569]">{r.type}</td>
                    <td className="px-4 py-2 text-right">{formatRupiah(r.debitTotal)}</td>
                    <td className="px-4 py-2 text-right">{formatRupiah(r.creditTotal)}</td>
                    <td className="px-4 py-2 text-right font-bold">{formatRupiah(r.netBalance)}</td>
                  </tr>
                ))}
                <tr className="border-t-2 border-[#0B1120] bg-[#EFF6FF] font-extrabold text-[#0F172A]">
                  <td colSpan={3} className="px-4 py-3">TOTAL DEBIT & KREDIT NERACA SALDO</td>
                  <td className="px-4 py-3 text-right text-[#1D4ED8]">
                    {formatRupiah(financials.trialBalance.reduce((s, r) => s + r.debitTotal, 0))}
                  </td>
                  <td className="px-4 py-3 text-right text-[#1D4ED8]">
                    {formatRupiah(financials.trialBalance.reduce((s, r) => s + r.creditTotal, 0))}
                  </td>
                  <td className="px-4 py-3 text-right">-</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {/* Arus Kas */}
        {reportType === 'arus_kas' && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[#1D4ED8] text-white text-left text-xs">
                  <th className="px-4 py-2.5">Aktivitas Arus Kas</th>
                  <th className="px-4 py-2.5">Keterangan</th>
                  <th className="px-4 py-2.5 text-right">Arus Kas Bersih (Rp)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 tabular-nums">
                <tr>
                  <td className="px-4 py-3 font-bold text-[#0F172A]">Aktivitas Operasi</td>
                  <td className="px-4 py-3 text-xs text-[#475569]">
                    Penerimaan pendapatan jasa/SaaS dikurangi beban gaji, operasional, marketing, sewa
                  </td>
                  <td className="px-4 py-3 text-right font-bold text-[#0F172A]">
                    {formatRupiah(financials.cashFlowOperating)}
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-bold text-[#0F172A]">Aktivitas Investasi</td>
                  <td className="px-4 py-3 text-xs text-[#475569]">
                    Perolehan atau pelepasan peralatan & infrastruktur aset tetap
                  </td>
                  <td className="px-4 py-3 text-right font-bold text-[#0F172A]">
                    {formatRupiah(financials.cashFlowInvesting)}
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-bold text-[#0F172A]">Aktivitas Pendanaan</td>
                  <td className="px-4 py-3 text-xs text-[#475569]">
                    Setoran modal pemilik, dividen, dan pendanaan ekuitas
                  </td>
                  <td className="px-4 py-3 text-right font-bold text-[#0F172A]">
                    {formatRupiah(financials.cashFlowFinancing)}
                  </td>
                </tr>
                <tr className="border-t-2 border-[#0B1120] bg-[#EFF6FF] font-extrabold text-[#0F172A]">
                  <td colSpan={2} className="px-4 py-3">
                    Kenaikan / (Penurunan) Kas Bersih (Saldo Akhir Kas & Bank)
                  </td>
                  <td className="px-4 py-3 text-right text-[#1D4ED8]">
                    {formatRupiah(financials.cashFlowNet)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {/* Signature Block Preview */}
        <div className="mt-8 flex justify-end">
          <div className="w-64 text-xs text-[#0F172A]">
            <p>
              {kop.signCity || 'Jakarta'}, {kop.autoDate ? formatDateID(todayISO) : '....................'}
            </p>
            <p className="mt-0.5 text-[#475569]">{kop.signTitle}</p>
            <div className="h-14" />
            <p className="font-bold border-b border-[#0B1120] pb-1">{kop.signName}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
