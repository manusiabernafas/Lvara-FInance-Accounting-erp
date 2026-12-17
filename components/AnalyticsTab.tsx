'use client';

import React, { useState } from 'react';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  Landmark,
  Percent,
  FileSpreadsheet,
  Activity,
  Clock,
} from 'lucide-react';
import { FinancialSummary, formatCompactRupiah, formatRupiah } from '@/lib/accounting';
import { BudgetItem, Role } from '@/lib/types';

interface AnalyticsTabProps {
  financials: FinancialSummary;
  budgets: BudgetItem[];
  userRole: Role;
  onUpdateBudget: (id: string, newBudget: number) => void;
}

export function AnalyticsTab({
  financials,
  budgets,
  userRole,
  onUpdateBudget,
}: AnalyticsTabProps) {
  const [hoveredMonth, setHoveredMonth] = useState<number | null>(null);
  const [editingBudgetId, setEditingBudgetId] = useState<string | null>(null);
  const [budgetDraft, setBudgetDraft] = useState<string>('');

  const flows = financials.monthlyCashFlows;
  const maxFlow = Math.max(
    1,
    ...flows.flatMap((m) => [m.inflow, m.outflow])
  );

  const maxRev = Math.max(1, ...financials.revenueRows.map((r) => r.netBalance));
  const maxExp = Math.max(1, ...financials.expenseRows.map((e) => e.netBalance));
  const maxAging = Math.max(
    1,
    ...financials.agingBuckets.flatMap((b) => [b.arAmount, b.apAmount])
  );

  const ratioStatus = (val: number, goodMin: number, warnMin: number, inverse = false) => {
    if (!inverse) {
      if (val >= goodMin) return { label: 'Sehat', color: 'text-[#10B981] bg-[#10B981]/10' };
      if (val >= warnMin) return { label: 'Waspada', color: 'text-[#F59E0B] bg-[#F59E0B]/15' };
      return { label: 'Kritis', color: 'text-[#EF4444] bg-[#EF4444]/10' };
    }
    if (val <= goodMin) return { label: 'Sehat', color: 'text-[#10B981] bg-[#10B981]/10' };
    if (val <= warnMin) return { label: 'Waspada', color: 'text-[#F59E0B] bg-[#F59E0B]/15' };
    return { label: 'Tinggi', color: 'text-[#EF4444] bg-[#EF4444]/10' };
  };

  const crStatus = ratioStatus(financials.currentRatio, 1.5, 1.0);
  const derStatus = ratioStatus(financials.debtToEquityRatio, 0.8, 1.5, true);
  const runwayStatus = ratioStatus(financials.runwayMonths, 6, 3);

  return (
    <div className="space-y-6">
      {/* 1. 6 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#475569]">
            <span>Total Kas & Bank</span>
            <Wallet className="w-4 h-4 text-[#1D4ED8]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#0F172A] tabular-nums">
            {formatRupiah(financials.totalKasBank)}
          </p>
          <p className="mt-1 text-xs text-[#475569]">Saldo likuid siap pakai (Kas & BCA)</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#475569]">
            <span>Total Pendapatan</span>
            <TrendingUp className="w-4 h-4 text-[#10B981]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#10B981] tabular-nums">
            {formatRupiah(financials.totalPendapatan)}
          </p>
          <p className="mt-1 text-xs text-[#475569]">Akumulasi seluruh jurnal disetujui</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#475569]">
            <span>Total Beban</span>
            <TrendingDown className="w-4 h-4 text-[#EF4444]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#EF4444] tabular-nums">
            {formatRupiah(financials.totalBeban)}
          </p>
          <p className="mt-1 text-xs text-[#475569]">Beban gaji, operasional, marketing, sewa</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#475569]">
            <span>Laba Bersih</span>
            <Landmark className="w-4 h-4 text-[#1D4ED8]" />
          </div>
          <p
            className={`mt-2 text-2xl font-bold tabular-nums ${
              financials.labaBersih >= 0 ? 'text-[#0F172A]' : 'text-[#EF4444]'
            }`}
          >
            {formatRupiah(financials.labaBersih)}
          </p>
          <p className="mt-1 text-xs text-[#475569]">
            Status: {financials.labaBersih >= 0 ? 'Surplus Operasional' : 'Defisit Operasional'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#475569]">
            <span>Net Profit Margin</span>
            <Percent className="w-4 h-4 text-[#1D4ED8]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#1D4ED8] tabular-nums">
            {financials.profitMarginPct.toFixed(1)}%
          </p>
          <p className="mt-1 text-xs text-[#475569]">
            Rasio laba bersih terhadap total pendapatan
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#475569]">
            <span>Piutang / Utang Aktif</span>
            <FileSpreadsheet className="w-4 h-4 text-[#F59E0B]" />
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <div>
              <span className="text-[11px] text-[#475569]">Piutang (AR)</span>
              <p className="text-base font-bold text-[#10B981] tabular-nums">
                {formatCompactRupiah(financials.totalPiutangAktif)}
              </p>
            </div>
            <div className="text-right">
              <span className="text-[11px] text-[#475569]">Utang (AP)</span>
              <p className="text-base font-bold text-[#EF4444] tabular-nums">
                {formatCompactRupiah(financials.totalUtangAktif)}
              </p>
            </div>
          </div>
          <p className="mt-1 text-xs text-[#475569]">Tagihan berjalan belum lunas</p>
        </div>
      </div>

      {/* 2. Grafik Arus Kas & 3. Realisasi Anggaran */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Grafik Arus Kas (Cash Flow Trend) */}
        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-[#0F172A]">
                Grafik Arus Kas Bulanan (Cash Flow Trend)
              </h3>
              <p className="text-xs text-[#475569]">
                Perbandingan Kas Masuk (Inflow) vs Kas Keluar (Outflow) per bulan
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-medium">
              <span className="inline-flex items-center gap-1.5 text-[#0F172A]">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#10B981]" />
                Kas Masuk
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#0F172A]">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#EF4444]" />
                Kas Keluar
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#0F172A]">
                <span className="h-0.5 w-4 bg-[#1D4ED8]" />
                Arus Bersih
              </span>
            </div>
          </div>

          {flows.length === 0 ? (
            <div className="py-16 text-center text-sm text-[#475569]">
              Belum ada transaksi kas yang disetujui.
            </div>
          ) : (
            <div className="mt-5">
              <div className="w-full overflow-x-auto">
                <svg
                  viewBox="0 0 640 240"
                  className="w-full min-w-[460px] h-60"
                  role="img"
                  aria-label="Grafik Arus Kas Bulanan"
                >
                  {/* Grid lines */}
                  {[0, 0.25, 0.5, 0.75, 1].map((t) => {
                    const y = 200 - t * 170;
                    return (
                      <g key={t}>
                        <line
                          x1={56}
                          y1={y}
                          x2={620}
                          y2={y}
                          stroke="#E2E8F0"
                          strokeDasharray="3 3"
                        />
                        <text
                          x={50}
                          y={y + 4}
                          textAnchor="end"
                          className="fill-[#64748B] text-[10px] font-mono"
                        >
                          {formatCompactRupiah(maxFlow * t).replace('Rp ', '')}
                        </text>
                      </g>
                    );
                  })}

                  {/* Bars */}
                  {flows.map((m, i) => {
                    const groupW = 550 / flows.length;
                    const cx = 66 + i * groupW + groupW / 2;
                    const barW = Math.min(22, groupW * 0.28);
                    const inH = (m.inflow / maxFlow) * 170;
                    const outH = (m.outflow / maxFlow) * 170;
                    const isHovered = hoveredMonth === i;

                    return (
                      <g
                        key={m.monthKey}
                        onMouseEnter={() => setHoveredMonth(i)}
                        onMouseLeave={() => setHoveredMonth(null)}
                        className="cursor-pointer"
                      >
                        {isHovered && (
                          <rect
                            x={cx - barW - 8}
                            y={20}
                            width={barW * 2 + 20}
                            height={180}
                            rx={6}
                            fill="#EFF6FF"
                          />
                        )}
                        <rect
                          x={cx - barW - 2}
                          y={200 - inH}
                          width={barW}
                          height={Math.max(2, inH)}
                          rx={3}
                          fill="#10B981"
                        />
                        <rect
                          x={cx + 2}
                          y={200 - outH}
                          width={barW}
                          height={Math.max(2, outH)}
                          rx={3}
                          fill="#EF4444"
                        />
                        <text
                          x={cx}
                          y={222}
                          textAnchor="middle"
                          className="fill-[#475569] text-[11px] font-semibold"
                        >
                          {m.label}
                        </text>
                      </g>
                    );
                  })}

                  {/* Net Trend Line */}
                  {flows.length > 1 && (
                    <polyline
                      fill="none"
                      stroke="#1D4ED8"
                      strokeWidth={2.5}
                      points={flows
                        .map((m, i) => {
                          const groupW = 550 / flows.length;
                          const cx = 66 + i * groupW + groupW / 2;
                          const clamped = Math.max(0, m.net);
                          const y = 200 - (clamped / maxFlow) * 170;
                          return `${cx},${y}`;
                        })
                        .join(' ')}
                    />
                  )}
                </svg>
              </div>

              {/* Interactive Month Detail Strip */}
              <div className="mt-2 rounded-lg border border-slate-200 bg-[#F8FAFC] px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                {hoveredMonth !== null && flows[hoveredMonth] ? (
                  <>
                    <span className="font-bold text-[#0F172A]">
                      Periode {flows[hoveredMonth].label}:
                    </span>
                    <span className="tabular-nums text-[#10B981] font-semibold">
                      Masuk: {formatRupiah(flows[hoveredMonth].inflow)}
                    </span>
                    <span className="tabular-nums text-[#EF4444] font-semibold">
                      Keluar: {formatRupiah(flows[hoveredMonth].outflow)}
                    </span>
                    <span className="tabular-nums text-[#1D4ED8] font-bold">
                      Bersih: {formatRupiah(flows[hoveredMonth].net)}
                    </span>
                  </>
                ) : (
                  <span className="text-[#475569]">
                    Arahkan kursor pada batang bulan di atas untuk melihat detail nominal arus kas.
                  </span>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Realisasi Anggaran vs Aktual */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5">
          <h3 className="text-base font-bold text-[#0F172A]">
            Realisasi Anggaran vs Aktual
          </h3>
          <p className="text-xs text-[#475569]">
            Pemakaian pos beban periode berjalan terhadap pagu anggaran bulanan
          </p>

          <div className="mt-5 space-y-4">
            {financials.budgetComparison.map((row) => {
              const bItem = budgets.find((b) => b.accountCode === row.accountCode);
              const pct = Math.min(100, Math.round(row.percent));
              const isOver = row.percent > 100;
              const barColor = isOver
                ? 'bg-[#EF4444]'
                : row.percent > 80
                ? 'bg-[#F59E0B]'
                : 'bg-[#1D4ED8]';

              return (
                <div key={row.accountCode} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#0F172A]">
                      {row.category}{' '}
                      <span className="font-mono font-normal text-[#64748B]">
                        ({row.accountCode})
                      </span>
                    </span>
                    <div className="flex items-center gap-2 tabular-nums">
                      <span className="font-semibold text-[#0F172A]">
                        {formatCompactRupiah(row.actual)}
                      </span>
                      <span className="text-[#64748B]">/</span>
                      {userRole === 'super_admin' && bItem && editingBudgetId === bItem.id ? (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            const val = Number(budgetDraft);
                            if (val > 0) onUpdateBudget(bItem.id, val);
                            setEditingBudgetId(null);
                          }}
                          className="inline-flex items-center gap-1"
                        >
                          <input
                            type="number"
                            value={budgetDraft}
                            onChange={(e) => setBudgetDraft(e.target.value)}
                            className="w-24 rounded border border-[#1D4ED8] px-1.5 py-0.5 text-xs"
                          />
                          <button
                            type="submit"
                            className="rounded bg-[#1D4ED8] px-2 py-0.5 text-[10px] font-semibold text-white cursor-pointer"
                          >
                            Simpan
                          </button>
                        </form>
                      ) : (
                        <button
                          type="button"
                          disabled={userRole !== 'super_admin' || !bItem}
                          onClick={() => {
                            if (userRole === 'super_admin' && bItem) {
                              setEditingBudgetId(bItem.id);
                              setBudgetDraft(String(bItem.monthlyBudget));
                            }
                          }}
                          title={
                            userRole === 'super_admin'
                              ? 'Klik untuk ubah pagu anggaran'
                              : 'Pagu anggaran diatur Super Admin'
                          }
                          className={`text-[#475569] ${
                            userRole === 'super_admin' ? 'hover:text-[#1D4ED8] underline decoration-dotted cursor-pointer' : ''
                          }`}
                        >
                          {formatCompactRupiah(row.budget)}
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all ${barColor}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[11px] text-[#475569] tabular-nums">
                    <span>Realisasi: {row.percent.toFixed(1)}%</span>
                    <span>
                      {isOver
                        ? `Melebihi pagu ${formatCompactRupiah(row.actual - row.budget)}`
                        : `Sisa pagu ${formatCompactRupiah(row.budget - row.actual)}`}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 4. Rasio Kesehatan Keuangan & 5. Aging AR/AP */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Rasio Kesehatan Keuangan */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#1D4ED8]" />
            <h3 className="text-base font-bold text-[#0F172A]">
              Rasio Kesehatan Keuangan
            </h3>
          </div>
          <p className="mt-0.5 text-xs text-[#475569]">
            Indikator likuiditas, solvabilitas, dan ketahanan kas
          </p>

          <div className="mt-4 divide-y divide-slate-100">
            <div className="py-3 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-[#0F172A]">Current Ratio</p>
                <p className="text-xs text-[#475569]">Aset Lancar / Liabilitas Jangka Pendek</p>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-[#0F172A] tabular-nums">
                  {financials.currentRatio.toFixed(2)}x
                </p>
                <span className={`inline-block rounded px-2 py-0.5 text-[11px] font-bold ${crStatus.color}`}>
                  {crStatus.label}
                </span>
              </div>
            </div>

            <div className="py-3 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-[#0F172A]">Debt to Equity Ratio</p>
                <p className="text-xs text-[#475569]">Total Kewajiban / Total Ekuitas</p>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-[#0F172A] tabular-nums">
                  {financials.debtToEquityRatio.toFixed(2)}x
                </p>
                <span className={`inline-block rounded px-2 py-0.5 text-[11px] font-bold ${derStatus.color}`}>
                  {derStatus.label}
                </span>
              </div>
            </div>

            <div className="py-3 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-[#0F172A]">Burn Rate & Runway Kas</p>
                <p className="text-xs text-[#475569]">
                  Rata-rata beban {formatCompactRupiah(financials.monthlyBurnRate)}/bln
                </p>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-[#1D4ED8] tabular-nums">
                  {financials.runwayMonths.toFixed(1)} Bulan
                </p>
                <span className={`inline-block rounded px-2 py-0.5 text-[11px] font-bold ${runwayStatus.color}`}>
                  {runwayStatus.label}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Aging Piutang & Utang */}
        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#1D4ED8]" />
            <h3 className="text-base font-bold text-[#0F172A]">
              Aging Piutang & Utang (AR / AP Aging)
            </h3>
          </div>
          <p className="mt-0.5 text-xs text-[#475569]">
            Pengelompokan tagihan belum lunas berdasarkan umur jatuh tempo
          </p>

          <div className="mt-4 space-y-4">
            {financials.agingBuckets.map((bucket) => (
              <div key={bucket.label} className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-3.5">
                <div className="flex items-center justify-between text-xs font-bold text-[#0F172A]">
                  <span>Umur Tagihan: {bucket.label}</span>
                  <span className="text-[#475569] font-medium">{bucket.count} Dokumen</span>
                </div>
                <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-[#475569]">Piutang (AR)</span>
                      <span className="font-bold text-[#10B981] tabular-nums">
                        {formatRupiah(bucket.arAmount)}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className="h-full bg-[#10B981] rounded-full"
                        style={{ width: `${Math.min(100, (bucket.arAmount / maxAging) * 100)}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-[#475569]">Utang (AP)</span>
                      <span className="font-bold text-[#EF4444] tabular-nums">
                        {formatRupiah(bucket.apAmount)}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className="h-full bg-[#EF4444] rounded-full"
                        style={{ width: `${Math.min(100, (bucket.apAmount / maxAging) * 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 6. Top Kategori Pendapatan & Beban */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h3 className="text-base font-bold text-[#0F172A]">
            Top Kategori Pendapatan
          </h3>
          <p className="text-xs text-[#475569]">Kontribusi sumber pendapatan terbesar</p>
          <div className="mt-4 space-y-3">
            {financials.revenueRows
              .slice()
              .sort((a, b) => b.netBalance - a.netBalance)
              .map((row) => {
                const share =
                  financials.totalPendapatan > 0
                    ? (row.netBalance / financials.totalPendapatan) * 100
                    : 0;
                return (
                  <div key={row.code} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold text-[#0F172A]">{row.name}</span>
                      <span className="font-bold text-[#10B981] tabular-nums">
                        {formatRupiah(row.netBalance)} ({share.toFixed(1)}%)
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#10B981]"
                        style={{ width: `${(row.netBalance / maxRev) * 100}%` }}
                      />
                    </div>
                  </div>
                );
              })}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h3 className="text-base font-bold text-[#0F172A]">
            Top Kategori Beban
          </h3>
          <p className="text-xs text-[#475569]">Pos pengeluaran paling dominan</p>
          <div className="mt-4 space-y-3">
            {financials.expenseRows
              .slice()
              .sort((a, b) => b.netBalance - a.netBalance)
              .map((row) => {
                const share =
                  financials.totalBeban > 0 ? (row.netBalance / financials.totalBeban) * 100 : 0;
                return (
                  <div key={row.code} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold text-[#0F172A]">{row.name}</span>
                      <span className="font-bold text-[#EF4444] tabular-nums">
                        {formatRupiah(row.netBalance)} ({share.toFixed(1)}%)
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#EF4444]"
                        style={{ width: `${(row.netBalance / maxExp) * 100}%` }}
                      />
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      </div>
    </div>
  );
}
