export type Role = 'admin' | 'super_admin';

export interface AppUser {
  id: string;
  name: string;
  email: string;
  pin: string;
  role: Role;
  title: string;
  createdAt: string;
}

export type AccountType = 'Aset' | 'Liabilitas' | 'Ekuitas' | 'Pendapatan' | 'Beban';

export interface Account {
  code: string;
  name: string;
  type: AccountType;
  normalBalance: 'Debit' | 'Kredit';
  description: string;
}

export interface JournalLine {
  accountCode: string;
  accountName: string;
  debit: number;
  credit: number;
}

export type JournalStatus = 'Disetujui' | 'Menunggu Persetujuan';

export interface JournalEntry {
  id: string;
  date: string;
  reference: string;
  description: string;
  lines: JournalLine[];
  totalDebit: number;
  totalCredit: number;
  status: JournalStatus;
  createdBy: string;
  createdByRole: Role;
  approvedBy?: string;
  approvedAt?: string;
  source?: 'Manual' | 'AI' | 'Invoice';
}

export type InvoiceType = 'AR' | 'AP';
export type InvoiceStatus = 'Lunas' | 'Menunggu' | 'Jatuh Tempo';

export interface Invoice {
  id: string;
  number: string;
  type: InvoiceType;
  partyName: string;
  issueDate: string;
  dueDate: string;
  amount: number;
  status: InvoiceStatus;
  category: string;
  notes: string;
}

export interface BudgetItem {
  id: string;
  category: string;
  accountCode: string;
  monthlyBudget: number;
}

export interface KopSuratConfig {
  logoBase64: string | null;
  companyName: string;
  tagline: string;
  address: string;
  phone: string;
  email: string;
  website: string;
  npwp: string;
  signCity: string;
  autoDate: boolean;
  signTitle: string;
  signName: string;
}

export interface AuditLogItem {
  id: string;
  timestamp: string;
  actorName: string;
  actorEmail: string;
  actorRole: Role;
  action: string;
  detail: string;
  module: 'Jurnal' | 'Invoice' | 'Kop & Logo' | 'User & Sistem' | 'Ekspor' | 'Auth';
}

export type ActiveTab = 'analitik' | 'jurnal' | 'invoice' | 'laporan' | 'kop' | 'admin';

export interface AIDraftResponse {
  date: string;
  reference: string;
  description: string;
  lines: JournalLine[];
  rationale: string;
  engine: 'gemini' | 'offline-parser';
}
