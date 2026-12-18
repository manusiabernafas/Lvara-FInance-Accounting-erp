'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  BookText,
  FileText,
  FileBarChart2,
  Stamp,
  ShieldAlert,
  FileSpreadsheet,
  FileDown,
  CheckCircle2,
  Database,
} from 'lucide-react';
import {
  Account,
  ActiveTab,
  AIDraftResponse,
  AppUser,
  AuditLogItem,
  BudgetItem,
  Invoice,
  JournalEntry,
  KopSuratConfig,
} from '@/lib/types';
import {
  INITIAL_ACCOUNTS,
  INITIAL_AUDIT_LOGS,
  INITIAL_BUDGETS,
  INITIAL_INVOICES,
  INITIAL_JOURNALS,
  INITIAL_KOP,
  INITIAL_USERS,
} from '@/lib/seed-data';
import { computeFinancials, formatRupiah } from '@/lib/accounting';
import { exportToExcel, exportToPDF } from '@/lib/export-utils';
import { Navbar } from './Navbar';
import { HeroSection } from './HeroSection';
import { AnalyticsTab } from './AnalyticsTab';
import { JournalTab } from './JournalTab';
import { InvoiceTab } from './InvoiceTab';
import { ReportsTab } from './ReportsTab';
import { KopLogoTab } from './KopLogoTab';
import { AdminUsersTab } from './AdminUsersTab';
import { LoginModal } from './LoginModal';

const STORAGE_KEYS = {
  accounts: 'lvara_erp_accounts_v1',
  journals: 'lvara_erp_journals_v1',
  invoices: 'lvara_erp_invoices_v1',
  budgets: 'lvara_erp_budgets_v1',
  kopLaporan: 'lvara_erp_kop_v1',
  auditLog: 'lvara_erp_audit_v1',
  users: 'lvara_erp_users_v1',
  currentUserId: 'lvara_erp_current_user_id_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function nowTimestamp(): string {
  const d = new Date();
  const date = d.toISOString().slice(0, 10);
  const time = d.toTimeString().slice(0, 5);
  return `${date} ${time}`;
}

export function LvaraApp() {
  const [hydrated, setHydrated] = useState(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>('analitik');
  const [accounts, setAccounts] = useState<Account[]>(INITIAL_ACCOUNTS);
  const [journals, setJournals] = useState<JournalEntry[]>(INITIAL_JOURNALS);
  const [invoices, setInvoices] = useState<Invoice[]>(INITIAL_INVOICES);
  const [budgets, setBudgets] = useState<BudgetItem[]>(INITIAL_BUDGETS);
  const [kopLaporan, setKopLaporan] = useState<KopSuratConfig>(INITIAL_KOP);
  const [auditLog, setAuditLog] = useState<AuditLogItem[]>(INITIAL_AUDIT_LOGS);
  const [users, setUsers] = useState<AppUser[]>(INITIAL_USERS);
  const [currentUserId, setCurrentUserId] = useState<string>(INITIAL_USERS[1].id);
  const [dbSynced, setDbSynced] = useState<boolean>(false);

  const [loginOpen, setLoginOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const applyServerState = useCallback(
    (data: {
      accounts?: Account[];
      journals?: JournalEntry[];
      invoices?: Invoice[];
      budgets?: BudgetItem[];
      kopLaporan?: KopSuratConfig;
      auditLog?: AuditLogItem[];
      users?: AppUser[];
    }) => {
      if (Array.isArray(data.accounts)) setAccounts(data.accounts);
      if (Array.isArray(data.journals)) setJournals(data.journals);
      if (Array.isArray(data.invoices)) setInvoices(data.invoices);
      if (Array.isArray(data.budgets)) setBudgets(data.budgets);
      if (data.kopLaporan) setKopLaporan(data.kopLaporan);
      if (Array.isArray(data.auditLog)) setAuditLog(data.auditLog);
      if (Array.isArray(data.users)) setUsers(data.users);
    },
    []
  );

  // Hydrate from localStorage first, then sync authoritative state from SQLite API
  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      setAccounts(readStorage(STORAGE_KEYS.accounts, INITIAL_ACCOUNTS));
      setJournals(readStorage(STORAGE_KEYS.journals, INITIAL_JOURNALS));
      setInvoices(readStorage(STORAGE_KEYS.invoices, INITIAL_INVOICES));
      setBudgets(readStorage(STORAGE_KEYS.budgets, INITIAL_BUDGETS));
      setKopLaporan(readStorage(STORAGE_KEYS.kopLaporan, INITIAL_KOP));
      setAuditLog(readStorage(STORAGE_KEYS.auditLog, INITIAL_AUDIT_LOGS));
      setUsers(readStorage(STORAGE_KEYS.users, INITIAL_USERS));
      setCurrentUserId(readStorage(STORAGE_KEYS.currentUserId, INITIAL_USERS[1].id));
      setHydrated(true);

      if (typeof navigator === 'undefined' || navigator.onLine) {
        fetch('/api/erp/state')
          .then((res) => (res.ok ? res.json() : null))
          .then((data) => {
            if (!active || !data) return;
            applyServerState(data);
            setDbSynced(true);
          })
          .catch(() => {});
      }
    });
    return () => {
      active = false;
    };
  }, [applyServerState]);

  // Persist to localStorage after hydration for offline-first PWA cache
  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEYS.accounts, JSON.stringify(accounts));
    localStorage.setItem(STORAGE_KEYS.journals, JSON.stringify(journals));
    localStorage.setItem(STORAGE_KEYS.invoices, JSON.stringify(invoices));
    localStorage.setItem(STORAGE_KEYS.budgets, JSON.stringify(budgets));
    localStorage.setItem(STORAGE_KEYS.kopLaporan, JSON.stringify(kopLaporan));
    localStorage.setItem(STORAGE_KEYS.auditLog, JSON.stringify(auditLog));
    localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));
    localStorage.setItem(STORAGE_KEYS.currentUserId, JSON.stringify(currentUserId));
  }, [hydrated, accounts, journals, invoices, budgets, kopLaporan, auditLog, users, currentUserId]);

  const currentUser = useMemo(
    () => users.find((u) => u.id === currentUserId) ?? users[0] ?? INITIAL_USERS[0],
    [users, currentUserId]
  );

  const financials = useMemo(
    () => computeFinancials(accounts, journals, invoices, budgets),
    [accounts, journals, invoices, budgets]
  );

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3200);
  };

  const syncWithSQLite = async (payload: Record<string, unknown>) => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) return;
    try {
      const res = await fetch('/api/erp/state', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const data = await res.json();
        applyServerState(data);
        setDbSynced(true);
      }
    } catch {
      // Offline cache retains state cleanly
    }
  };

  const pushAudit = (
    module: AuditLogItem['module'],
    action: string,
    detail: string,
    actor = currentUser
  ) => {
    const newItem: AuditLogItem = {
      id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: nowTimestamp(),
      actorName: actor.name,
      actorEmail: actor.email,
      actorRole: actor.role,
      action,
      detail,
      module,
    };
    setAuditLog((prev) => [newItem, ...prev]);
  };

  const handleQuickSwitchRole = () => {
    const targetRole = currentUser.role === 'super_admin' ? 'admin' : 'super_admin';
    const nextUser = users.find((u) => u.role === targetRole) ?? users[0];
    if (!nextUser) return;
    setCurrentUserId(nextUser.id);
    if (nextUser.role !== 'super_admin' && activeTab === 'admin') {
      setActiveTab('analitik');
    }
    const detail = `Aktif sebagai ${nextUser.name} (${nextUser.role === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN'})`;
    pushAudit('Auth', 'Beralih Role Cepat', detail, nextUser);
    syncWithSQLite({
      type: 'add_audit',
      actorId: nextUser.id,
      module: 'Auth',
      action: 'Beralih Role Cepat',
      detail,
    });
    showToast(
      `Berhasil beralih ke ${nextUser.name} (${nextUser.role === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN'})`
    );
  };

  const handleAddJournal = (
    entry: Omit<JournalEntry, 'id' | 'status' | 'createdBy' | 'createdByRole'>
  ) => {
    const needsApproval =
      currentUser.role === 'admin' && entry.totalDebit > 50_000_000;
    const status = needsApproval ? 'Menunggu Persetujuan' : 'Disetujui';
    const created: JournalEntry = {
      ...entry,
      id: `jrn-${Date.now()}`,
      status,
      createdBy: currentUser.name,
      createdByRole: currentUser.role,
      approvedBy: needsApproval ? undefined : currentUser.name,
      approvedAt: needsApproval ? undefined : new Date().toISOString().slice(0, 10),
    };
    setJournals((prev) => [created, ...prev]);
    pushAudit(
      'Jurnal',
      needsApproval ? 'Buat Jurnal (> Rp 50 Jt)' : 'Buat Jurnal Umum',
      `${created.reference} (${formatRupiah(created.totalDebit)}) — ${created.description}`
    );
    syncWithSQLite({
      type: 'add_journal',
      actorId: currentUser.id,
      journal: created,
    });
    showToast(
      needsApproval
        ? `Jurnal ${created.reference} disimpan & menunggu persetujuan Super Admin.`
        : `Jurnal ${created.reference} berhasil dibukukan.`
    );
  };

  const handleSaveAIDraft = (draft: AIDraftResponse) => {
    const totalDebit = draft.lines.reduce((s, l) => s + (Number(l.debit) || 0), 0);
    const totalCredit = draft.lines.reduce((s, l) => s + (Number(l.credit) || 0), 0);
    handleAddJournal({
      date: draft.date,
      reference: draft.reference,
      description: draft.description,
      lines: draft.lines,
      totalDebit,
      totalCredit,
      source: 'AI',
    });
  };

  const handleApproveJournal = (id: string) => {
    if (currentUser.role !== 'super_admin') return;
    const target = journals.find((j) => j.id === id);
    if (!target) return;
    setJournals((prev) =>
      prev.map((j) =>
        j.id === id
          ? {
              ...j,
              status: 'Disetujui',
              approvedBy: currentUser.name,
              approvedAt: new Date().toISOString().slice(0, 10),
            }
          : j
      )
    );
    pushAudit(
      'Jurnal',
      'Setujui Jurnal Umum',
      `Menyetujui ${target.reference} senilai ${formatRupiah(target.totalDebit)}.`
    );
    syncWithSQLite({
      type: 'approve_journal',
      actorId: currentUser.id,
      id,
    });
    showToast(`Jurnal ${target.reference} telah disetujui.`);
  };

  const handleDeleteJournal = (id: string) => {
    if (currentUser.role !== 'super_admin') return;
    const target = journals.find((j) => j.id === id);
    setJournals((prev) => prev.filter((j) => j.id !== id));
    if (target) {
      pushAudit(
        'Jurnal',
        'Hapus Jurnal',
        `Menghapus jurnal ${target.reference} (${formatRupiah(target.totalDebit)}).`
      );
      syncWithSQLite({
        type: 'delete_journal',
        actorId: currentUser.id,
        id,
      });
      showToast(`Jurnal ${target.reference} dihapus.`);
    }
  };

  const handleAddInvoice = (inv: Omit<Invoice, 'id'>) => {
    const created: Invoice = { ...inv, id: `inv-${Date.now()}` };
    setInvoices((prev) => [created, ...prev]);
    pushAudit(
      'Invoice',
      `Buat ${created.type === 'AR' ? 'Invoice Piutang' : 'Tagihan Vendor'}`,
      `${created.number} · ${created.partyName} (${formatRupiah(created.amount)})`
    );
    syncWithSQLite({
      type: 'add_invoice',
      actorId: currentUser.id,
      invoice: created,
    });
    showToast(`Dokumen ${created.number} berhasil disimpan.`);
  };

  const handleMarkInvoicePaid = (id: string) => {
    const target = invoices.find((i) => i.id === id);
    if (!target) return;
    setInvoices((prev) => prev.map((i) => (i.id === id ? { ...i, status: 'Lunas' } : i)));

    const isAR = target.type === 'AR';
    const lines = isAR
      ? [
          { accountCode: '1102', accountName: 'Kas Bank BCA', debit: target.amount, credit: 0 },
          {
            accountCode: '1103',
            accountName: 'Piutang Usaha (AR)',
            debit: 0,
            credit: target.amount,
          },
        ]
      : [
          { accountCode: '2101', accountName: 'Utang Usaha (AP)', debit: target.amount, credit: 0 },
          { accountCode: '1102', accountName: 'Kas Bank BCA', debit: 0, credit: target.amount },
        ];

    const settlementJournal: JournalEntry = {
      id: `jrn-inv-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      reference: `SET-${target.number.slice(-6)}`,
      description: `Pelunasan ${isAR ? 'Piutang' : 'Utang'} ${target.partyName} (${target.number})`,
      lines,
      totalDebit: target.amount,
      totalCredit: target.amount,
      status: 'Disetujui',
      createdBy: currentUser.name,
      createdByRole: currentUser.role,
      approvedBy: currentUser.name,
      approvedAt: new Date().toISOString().slice(0, 10),
      source: 'Invoice',
    };
    setJournals((prev) => [settlementJournal, ...prev]);

    pushAudit(
      'Invoice',
      'Pelunasan Invoice',
      `${target.number} (${target.partyName}) ditandai Lunas & jurnal pelunasan dibuat.`
    );
    syncWithSQLite({
      type: 'mark_invoice_paid',
      actorId: currentUser.id,
      id,
      settlementJournal,
    });
    showToast(`${target.number} ditandai Lunas & jurnal otomatis dicatat.`);
  };

  const handleDeleteInvoice = (id: string) => {
    if (currentUser.role !== 'super_admin') return;
    const target = invoices.find((i) => i.id === id);
    setInvoices((prev) => prev.filter((i) => i.id !== id));
    if (target) {
      pushAudit('Invoice', 'Hapus Invoice', `Menghapus dokumen ${target.number}.`);
      syncWithSQLite({
        type: 'delete_invoice',
        actorId: currentUser.id,
        id,
      });
      showToast(`Dokumen ${target.number} dihapus.`);
    }
  };

  const handleUpdateBudget = (id: string, newBudget: number) => {
    if (currentUser.role !== 'super_admin') return;
    setBudgets((prev) =>
      prev.map((b) => (b.id === id ? { ...b, monthlyBudget: newBudget } : b))
    );
    pushAudit('User & Sistem', 'Ubah Pagu Anggaran', `Pagu ${id} diperbarui ke ${formatRupiah(newBudget)}.`);
    syncWithSQLite({
      type: 'update_budget',
      actorId: currentUser.id,
      id,
      monthlyBudget: newBudget,
    });
    showToast('Pagu anggaran berhasil diperbarui.');
  };

  const handleUpdateKop = (updated: KopSuratConfig) => {
    if (currentUser.role !== 'super_admin') return;
    setKopLaporan(updated);
    pushAudit(
      'Kop & Logo',
      'Perbarui Kop Laporan',
      `Mengubah pengaturan Kop & Logo untuk ${updated.companyName}.`
    );
    syncWithSQLite({
      type: 'update_kop',
      actorId: currentUser.id,
      kop: updated,
    });
    showToast('Konfigurasi Kop & Logo laporan diperbarui.');
  };

  const handleAddUser = (user: Omit<AppUser, 'id' | 'createdAt'>) => {
    const created: AppUser = {
      ...user,
      id: `usr-${Date.now()}`,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setUsers((prev) => [...prev, created]);
    pushAudit(
      'User & Sistem',
      'Tambah Pengguna',
      `Menambahkan ${created.name} (${created.role === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN'}).`
    );
    syncWithSQLite({
      type: 'add_user',
      actorId: currentUser.id,
      user: created,
    });
    showToast(`Akun ${created.name} berhasil ditambahkan.`);
  };

  const handleDeleteUser = (id: string) => {
    const target = users.find((u) => u.id === id);
    setUsers((prev) => prev.filter((u) => u.id !== id));
    if (target) {
      pushAudit('User & Sistem', 'Hapus Pengguna', `Menghapus akun ${target.email}.`);
      syncWithSQLite({
        type: 'delete_user',
        actorId: currentUser.id,
        id,
      });
      showToast(`Akun ${target.name} dihapus.`);
    }
  };

  const handleResetDemoData = () => {
    setAccounts(INITIAL_ACCOUNTS);
    setJournals(INITIAL_JOURNALS);
    setInvoices(INITIAL_INVOICES);
    setBudgets(INITIAL_BUDGETS);
    setKopLaporan(INITIAL_KOP);
    setUsers(INITIAL_USERS);
    setAuditLog([
      {
        id: `aud-reset-${Date.now()}`,
        timestamp: nowTimestamp(),
        actorName: currentUser.name,
        actorEmail: currentUser.email,
        actorRole: currentUser.role,
        action: 'Reset Data Demo',
        detail: 'Seluruh data keuangan dan konfigurasi dikembalikan ke data demo awal.',
        module: 'User & Sistem',
      },
      ...INITIAL_AUDIT_LOGS,
    ]);
    syncWithSQLite({
      type: 'reset_demo',
      actorId: currentUser.id,
    });
    showToast('Seluruh data demo berhasil dikembalikan ke kondisi awal.');
  };

  const handleExportExcel = () => {
    exportToExcel({
      kop: kopLaporan,
      journals,
      accounts,
      invoices,
      auditLogs: auditLog,
      currentUser,
      financials,
    });
    pushAudit('Ekspor', 'Export Excel (.xlsx)', 'Mengunduh workbook laporan keuangan dengan Kop.');
    syncWithSQLite({
      type: 'add_audit',
      actorId: currentUser.id,
      module: 'Ekspor',
      action: 'Export Excel (.xlsx)',
      detail: 'Mengunduh workbook laporan keuangan dengan Kop.',
    });
    showToast('File Excel (.xlsx) dengan Kop Laporan berhasil diunduh.');
  };

  const handleExportPDF = () => {
    exportToPDF({
      kop: kopLaporan,
      journals,
      invoices,
      currentUser,
      financials,
    });
    pushAudit('Ekspor', 'Export PDF (.pdf)', 'Mengunduh laporan PDF resmi dengan Custom Kop & Logo.');
    syncWithSQLite({
      type: 'add_audit',
      actorId: currentUser.id,
      module: 'Ekspor',
      action: 'Export PDF (.pdf)',
      detail: 'Mengunduh laporan PDF resmi dengan Custom Kop & Logo.',
    });
    showToast('File PDF (.pdf) dengan Custom Kop & Logo berhasil diunduh.');
  };

  const handleJumpToTab = (tab: ActiveTab) => {
    setActiveTab(tab);
    const el = document.getElementById('erp-workspace');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const tabs: {
    id: ActiveTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    superOnly?: boolean;
  }[] = [
    { id: 'analitik', label: 'Analitik', icon: BarChart3 },
    { id: 'jurnal', label: 'Jurnal & COA', icon: BookText },
    { id: 'invoice', label: 'Invoice AP/AR', icon: FileText },
    { id: 'laporan', label: 'Laporan', icon: FileBarChart2 },
    { id: 'kop', label: 'Kop & Logo', icon: Stamp },
    { id: 'admin', label: 'Admin & Audit', icon: ShieldAlert, superOnly: true },
  ];

  const pendingCount = journals.filter((j) => j.status === 'Menunggu Persetujuan').length;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <Navbar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        currentUser={currentUser}
        onQuickSwitchRole={handleQuickSwitchRole}
        onOpenLogin={() => setLoginOpen(true)}
      />

      <main className="flex-1">
        <HeroSection
          accounts={accounts}
          onSaveDraftJournal={handleSaveAIDraft}
          onJumpToTab={handleJumpToTab}
        />

        {/* ERP Workspace Section */}
        <section id="erp-workspace" className="scroll-mt-20 mx-auto max-w-[1380px] px-4 py-10 sm:px-6">
          {/* Workspace Header & Global Export Actions */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-200">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#1D4ED8]">
                <span>
                  {kopLaporan.companyName} · Aktif sebagai {currentUser.name} (
                  {currentUser.role === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN'})
                </span>
                <span className="text-[#475569]">·</span>
                <span className="inline-flex items-center gap-1 text-[#047857]">
                  <Database className="w-3.5 h-3.5" />
                  {dbSynced ? 'SQLite Tersinkron (data/lvara-erp.db)' : 'Cache Lokal PWA'}
                </span>
              </div>
              <h2 className="font-pixel text-2xl sm:text-3xl font-bold text-[#0F172A] mt-0.5">
                Ruang Kerja Keuangan & Akuntansi
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleExportExcel}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#10B981] bg-white px-3.5 py-2 text-xs font-bold text-[#047857] hover:bg-[#10B981] hover:text-white transition-colors cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Export Excel (.xlsx)</span>
              </button>
              <button
                type="button"
                onClick={handleExportPDF}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D4ED8] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#1E40AF] transition-colors cursor-pointer"
              >
                <FileDown className="w-4 h-4" />
                <span>Export PDF (.pdf)</span>
              </button>
            </div>
          </div>

          {/* Module Tabs */}
          <div className="mt-5 flex items-center gap-1.5 overflow-x-auto pb-2">
            {tabs
              .filter((t) => !t.superOnly || currentUser.role === 'super_admin')
              .map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer border ${
                      active
                        ? 'border-[#0B1120] bg-[#1D4ED8] text-white shadow-[3px_3px_0px_#0B1120]'
                        : 'border-slate-200 bg-white text-[#475569] hover:border-slate-300 hover:text-[#0F172A]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                    {tab.id === 'jurnal' && pendingCount > 0 && (
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                          active ? 'bg-white text-[#1D4ED8]' : 'bg-[#F59E0B]/20 text-[#B45309]'
                        }`}
                      >
                        {pendingCount}
                      </span>
                    )}
                  </button>
                );
              })}
          </div>

          {/* Active Tab Content */}
          <div className="mt-6">
            {activeTab === 'analitik' && (
              <AnalyticsTab
                financials={financials}
                budgets={budgets}
                userRole={currentUser.role}
                onUpdateBudget={handleUpdateBudget}
              />
            )}
            {activeTab === 'jurnal' && (
              <JournalTab
                accounts={accounts}
                journals={journals}
                financials={financials}
                currentUser={currentUser}
                onAddJournal={handleAddJournal}
                onApproveJournal={handleApproveJournal}
                onDeleteJournal={handleDeleteJournal}
              />
            )}
            {activeTab === 'invoice' && (
              <InvoiceTab
                invoices={invoices}
                currentUser={currentUser}
                onAddInvoice={handleAddInvoice}
                onMarkPaid={handleMarkInvoicePaid}
                onDeleteInvoice={handleDeleteInvoice}
              />
            )}
            {activeTab === 'laporan' && (
              <ReportsTab
                financials={financials}
                kop={kopLaporan}
                currentUser={currentUser}
                onExportExcel={handleExportExcel}
                onExportPDF={handleExportPDF}
              />
            )}
            {activeTab === 'kop' && (
              <KopLogoTab
                key={`${kopLaporan.companyName}-${kopLaporan.logoBase64?.length ?? 0}-${kopLaporan.signName}`}
                kop={kopLaporan}
                currentUser={currentUser}
                onUpdateKop={handleUpdateKop}
                onExportExcel={handleExportExcel}
                onExportPDF={handleExportPDF}
              />
            )}
            {activeTab === 'admin' && (
              <AdminUsersTab
                users={users}
                auditLogs={auditLog}
                currentUser={currentUser}
                onAddUser={handleAddUser}
                onDeleteUser={handleDeleteUser}
                onResetDemoData={handleResetDemoData}
              />
            )}
          </div>
        </section>
      </main>

      {/* Clean Footer */}
      <footer className="border-t border-slate-200 bg-white px-4 py-6 sm:px-6">
        <div className="mx-auto max-w-[1380px] flex flex-wrap items-center justify-between gap-4 text-xs text-[#475569]">
          <div className="flex items-center gap-2">
            <span className="font-pixel text-base font-bold text-[#0F172A]">
              Lvara<span className="text-[#1D4ED8]">ERP</span>Finance
            </span>
            <span>·</span>
            <span>ERP Finance & Accounting Berbasis PWA + SQLite</span>
          </div>
          <p>
            Database SQLite & cache offline-first aktif · {kopLaporan.companyName}
          </p>
        </div>
      </footer>

      {/* Toast Notification */}
      {toastMsg && (
        <div
          role="status"
          className="fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-xl border-2 border-[#0B1120] bg-white px-4 py-3 text-xs font-bold text-[#0F172A] shadow-[4px_4px_0px_#0B1120]"
        >
          <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Login Modal */}
      <LoginModal
        isOpen={loginOpen}
        onClose={() => setLoginOpen(false)}
        users={users}
        currentUser={currentUser}
        onLoginSuccess={(user) => {
          setCurrentUserId(user.id);
          if (user.role !== 'super_admin' && activeTab === 'admin') {
            setActiveTab('analitik');
          }
          const detail = `Masuk sebagai ${user.name} (${user.role === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN'}).`;
          pushAudit('Auth', 'Login Pengguna', detail, user);
          syncWithSQLite({
            type: 'add_audit',
            actorId: user.id,
            module: 'Auth',
            action: 'Login Pengguna',
            detail,
          });
          showToast(`Selamat datang, ${user.name}!`);
        }}
      />
    </div>
  );
}
