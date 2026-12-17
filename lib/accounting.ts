import { Account, BudgetItem, Invoice, JournalEntry } from './types';

export function formatRupiah(value: number): string {
  const abs = Math.abs(Math.round(value));
  const formatted = new Intl.NumberFormat('id-ID').format(abs);
  return value < 0 ? `-Rp ${formatted}` : `Rp ${formatted}`;
}

export function formatCompactRupiah(value: number): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  if (abs >= 1_000_000_000) return `${sign}Rp ${(abs / 1_000_000_000).toFixed(1)}M`;
  if (abs >= 1_000_000) return `${sign}Rp ${(abs / 1_000_000).toFixed(1)} Jt`;
  if (abs >= 1_000) return `${sign}Rp ${(abs / 1_000).toFixed(0)} Rb`;
  return `${sign}Rp ${abs}`;
}

export function formatDateID(isoDate: string): string {
  if (!isoDate) return '-';
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export interface AccountBalanceRow {
  code: string;
  name: string;
  type: Account['type'];
  normalBalance: Account['normalBalance'];
  debitTotal: number;
  creditTotal: number;
  netBalance: number;
}

export interface MonthlyCashFlow {
  monthKey: string;
  label: string;
  inflow: number;
  outflow: number;
  net: number;
}

export interface BudgetComparisonRow {
  category: string;
  accountCode: string;
  budget: number;
  actual: number;
  percent: number;
}

export interface AgingBucket {
  label: string;
  arAmount: number;
  apAmount: number;
  count: number;
}

export interface FinancialSummary {
  totalKasBank: number;
  totalPendapatan: number;
  totalBeban: number;
  labaBersih: number;
  profitMarginPct: number;
  totalPiutangAktif: number;
  totalUtangAktif: number;
  totalAset: number;
  totalLiabilitas: number;
  totalEkuitas: number;
  currentRatio: number;
  debtToEquityRatio: number;
  monthlyBurnRate: number;
  runwayMonths: number;
  trialBalance: AccountBalanceRow[];
  revenueRows: AccountBalanceRow[];
  expenseRows: AccountBalanceRow[];
  monthlyCashFlows: MonthlyCashFlow[];
  budgetComparison: BudgetComparisonRow[];
  agingBuckets: AgingBucket[];
  cashFlowOperating: number;
  cashFlowInvesting: number;
  cashFlowFinancing: number;
  cashFlowNet: number;
}

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

export function computeFinancials(
  accounts: Account[],
  journals: JournalEntry[],
  invoices: Invoice[],
  budgets: BudgetItem[],
  referenceDateISO = '2026-12-17'
): FinancialSummary {
  const approvedJournals = journals.filter((j) => j.status === 'Disetujui');

  // 1. Account balances from approved journals
  const accMap = new Map<string, { debit: number; credit: number }>();
  for (const acc of accounts) {
    accMap.set(acc.code, { debit: 0, credit: 0 });
  }

  for (const j of approvedJournals) {
    for (const line of j.lines) {
      const current = accMap.get(line.accountCode) ?? { debit: 0, credit: 0 };
      current.debit += Number(line.debit) || 0;
      current.credit += Number(line.credit) || 0;
      accMap.set(line.accountCode, current);
    }
  }

  const trialBalance: AccountBalanceRow[] = accounts.map((acc) => {
    const totals = accMap.get(acc.code) ?? { debit: 0, credit: 0 };
    const netBalance =
      acc.normalBalance === 'Debit'
        ? totals.debit - totals.credit
        : totals.credit - totals.debit;
    return {
      code: acc.code,
      name: acc.name,
      type: acc.type,
      normalBalance: acc.normalBalance,
      debitTotal: totals.debit,
      creditTotal: totals.credit,
      netBalance,
    };
  });

  const sumByCodes = (codes: string[]) =>
    trialBalance
      .filter((r) => codes.includes(r.code))
      .reduce((sum, r) => sum + r.netBalance, 0);

  const totalKasBank = sumByCodes(['1101', '1102']);
  const revenueRows = trialBalance.filter((r) => r.type === 'Pendapatan' && r.netBalance !== 0);
  const expenseRows = trialBalance.filter((r) => r.type === 'Beban' && r.netBalance !== 0);

  const totalPendapatan = trialBalance
    .filter((r) => r.type === 'Pendapatan')
    .reduce((sum, r) => sum + r.netBalance, 0);
  const totalBeban = trialBalance
    .filter((r) => r.type === 'Beban')
    .reduce((sum, r) => sum + r.netBalance, 0);
  const labaBersih = totalPendapatan - totalBeban;
  const profitMarginPct = totalPendapatan > 0 ? (labaBersih / totalPendapatan) * 100 : 0;

  const totalPiutangAktif = invoices
    .filter((inv) => inv.type === 'AR' && inv.status !== 'Lunas')
    .reduce((sum, inv) => sum + inv.amount, 0);
  const totalUtangAktif = invoices
    .filter((inv) => inv.type === 'AP' && inv.status !== 'Lunas')
    .reduce((sum, inv) => sum + inv.amount, 0);

  const asetLancar = sumByCodes(['1101', '1102', '1103']);
  const totalAset = trialBalance
    .filter((r) => r.type === 'Aset')
    .reduce((sum, r) => sum + r.netBalance, 0);
  const totalLiabilitas = trialBalance
    .filter((r) => r.type === 'Liabilitas')
    .reduce((sum, r) => sum + r.netBalance, 0);
  const baseEkuitas = trialBalance
    .filter((r) => r.type === 'Ekuitas')
    .reduce((sum, r) => sum + r.netBalance, 0);
  const totalEkuitas = baseEkuitas + labaBersih;

  const effectiveLiabilitas = Math.max(totalLiabilitas, totalUtangAktif, 1);
  const currentRatio = asetLancar / effectiveLiabilitas;
  const debtToEquityRatio = totalEkuitas > 0 ? totalLiabilitas / totalEkuitas : 0;

  // 2. Monthly Cash Flow (last 6 months sorted chronologically)
  const monthBuckets = new Map<string, { inflow: number; outflow: number }>();
  for (const j of approvedJournals) {
    const monthKey = j.date.slice(0, 7);
    if (!monthKey || monthKey.length !== 7) continue;
    const entry = monthBuckets.get(monthKey) ?? { inflow: 0, outflow: 0 };
    for (const line of j.lines) {
      if (line.accountCode === '1101' || line.accountCode === '1102') {
        entry.inflow += Number(line.debit) || 0;
        entry.outflow += Number(line.credit) || 0;
      }
    }
    monthBuckets.set(monthKey, entry);
  }

  const sortedMonthKeys = Array.from(monthBuckets.keys()).sort();
  const monthlyCashFlows: MonthlyCashFlow[] = sortedMonthKeys.map((k) => {
    const [, mStr] = k.split('-');
    const mIdx = Math.max(0, Math.min(11, Number(mStr) - 1));
    const bucket = monthBuckets.get(k)!;
    return {
      monthKey: k,
      label: `${MONTH_NAMES[mIdx]} ${k.slice(2, 4)}`,
      inflow: bucket.inflow,
      outflow: bucket.outflow,
      net: bucket.inflow - bucket.outflow,
    };
  });

  // Burn rate (average monthly expense across active expense months)
  const activeMonthsCount = Math.max(sortedMonthKeys.length, 1);
  const monthlyBurnRate = totalBeban / activeMonthsCount;
  const runwayMonths = monthlyBurnRate > 0 ? Math.min(99, totalKasBank / monthlyBurnRate) : 99;

  // 3. Budget vs Actual (compare against cumulative or latest active period scaled cleanly)
  // Compute latest month actuals or average/total vs budget period
  const latestMonthKey = sortedMonthKeys[sortedMonthKeys.length - 1] ?? '2026-12';
  const latestMonthExpenses = new Map<string, number>();
  for (const j of approvedJournals) {
    if (j.date.startsWith(latestMonthKey)) {
      for (const l of j.lines) {
        latestMonthExpenses.set(
          l.accountCode,
          (latestMonthExpenses.get(l.accountCode) ?? 0) + (l.debit - l.credit)
        );
      }
    }
  }

  const budgetComparison: BudgetComparisonRow[] = budgets.map((b) => {
    // Use total account expense divided by active expense months or latest month if present, whichever gives realistic monthly tracking
    const totalAccExp = trialBalance.find((r) => r.code === b.accountCode)?.netBalance ?? 0;
    const latestExp = latestMonthExpenses.get(b.accountCode) ?? 0;
    const actual = latestExp > 0 ? latestExp : Math.round(totalAccExp / Math.max(activeMonthsCount - 1, 1));
    const percent = b.monthlyBudget > 0 ? (actual / b.monthlyBudget) * 100 : 0;
    return {
      category: b.category,
      accountCode: b.accountCode,
      budget: b.monthlyBudget,
      actual,
      percent,
    };
  });

  // 4. AR/AP Aging
  const refTime = new Date(referenceDateISO).getTime();
  const buckets: AgingBucket[] = [
    { label: '0–30 hari', arAmount: 0, apAmount: 0, count: 0 },
    { label: '31–60 hari', arAmount: 0, apAmount: 0, count: 0 },
    { label: '> 60 hari', arAmount: 0, apAmount: 0, count: 0 },
  ];

  for (const inv of invoices) {
    if (inv.status === 'Lunas') continue;
    const dueTime = new Date(inv.dueDate).getTime();
    const diffDays = Number.isNaN(dueTime)
      ? 0
      : Math.max(0, Math.floor((refTime - dueTime) / (1000 * 60 * 60 * 24)));
    let idx = 0;
    if (diffDays > 60) idx = 2;
    else if (diffDays > 30) idx = 1;
    else idx = 0;

    if (inv.type === 'AR') buckets[idx].arAmount += inv.amount;
    else buckets[idx].apAmount += inv.amount;
    buckets[idx].count += 1;
  }

  // 5. Cash flow statement breakdown (Operating, Investing, Financing)
  let cashFlowOperating = 0;
  let cashFlowInvesting = 0;
  let cashFlowFinancing = 0;

  for (const j of approvedJournals) {
    let cashDelta = 0;
    let hasAssetInvest = false;
    let hasFinancing = false;
    for (const l of j.lines) {
      if (l.accountCode === '1101' || l.accountCode === '1102') {
        cashDelta += l.debit - l.credit;
      }
      if (l.accountCode.startsWith('12')) hasAssetInvest = true;
      if (l.accountCode.startsWith('3')) hasFinancing = true;
    }
    if (cashDelta === 0) continue;
    if (hasFinancing) cashFlowFinancing += cashDelta;
    else if (hasAssetInvest) cashFlowInvesting += cashDelta;
    else cashFlowOperating += cashDelta;
  }

  return {
    totalKasBank,
    totalPendapatan,
    totalBeban,
    labaBersih,
    profitMarginPct,
    totalPiutangAktif,
    totalUtangAktif,
    totalAset,
    totalLiabilitas,
    totalEkuitas,
    currentRatio,
    debtToEquityRatio,
    monthlyBurnRate,
    runwayMonths,
    trialBalance,
    revenueRows,
    expenseRows,
    monthlyCashFlows,
    budgetComparison,
    agingBuckets: buckets,
    cashFlowOperating,
    cashFlowInvesting,
    cashFlowFinancing,
    cashFlowNet: cashFlowOperating + cashFlowInvesting + cashFlowFinancing,
  };
}
