import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import {
  INITIAL_ACCOUNTS,
  INITIAL_AUDIT_LOGS,
  INITIAL_BUDGETS,
  INITIAL_INVOICES,
  INITIAL_JOURNALS,
  INITIAL_KOP,
  INITIAL_USERS,
} from './seed-data';
import {
  Account,
  AppUser,
  AuditLogItem,
  BudgetItem,
  Invoice,
  JournalEntry,
  JournalLine,
  KopSuratConfig,
} from './types';

const DB_DIR = path.join(process.cwd(), 'data');
const DB_PATH = path.join(DB_DIR, 'lvara-erp.db');

let dbInstance: Database.Database | null = null;

function createTables(db: Database.Database) {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      pin TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('admin', 'super_admin')),
      title TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS accounts (
      code TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      normal_balance TEXT NOT NULL,
      description TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS journals (
      id TEXT PRIMARY KEY,
      date TEXT NOT NULL,
      reference TEXT NOT NULL,
      description TEXT NOT NULL,
      total_debit REAL NOT NULL,
      total_credit REAL NOT NULL,
      status TEXT NOT NULL,
      created_by TEXT NOT NULL,
      created_by_role TEXT NOT NULL,
      approved_by TEXT,
      approved_at TEXT,
      source TEXT
    );

    CREATE TABLE IF NOT EXISTS journal_lines (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      journal_id TEXT NOT NULL,
      account_code TEXT NOT NULL,
      account_name TEXT NOT NULL,
      debit REAL NOT NULL DEFAULT 0,
      credit REAL NOT NULL DEFAULT 0,
      FOREIGN KEY (journal_id) REFERENCES journals(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS invoices (
      id TEXT PRIMARY KEY,
      number TEXT NOT NULL,
      type TEXT NOT NULL CHECK (type IN ('AR', 'AP')),
      party_name TEXT NOT NULL,
      issue_date TEXT NOT NULL,
      due_date TEXT NOT NULL,
      amount REAL NOT NULL,
      status TEXT NOT NULL,
      category TEXT NOT NULL,
      notes TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS budgets (
      id TEXT PRIMARY KEY,
      category TEXT NOT NULL,
      account_code TEXT NOT NULL,
      monthly_budget REAL NOT NULL
    );

    CREATE TABLE IF NOT EXISTS kop_config (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      logo_base64 TEXT,
      company_name TEXT NOT NULL,
      tagline TEXT NOT NULL,
      address TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL,
      website TEXT NOT NULL,
      npwp TEXT NOT NULL,
      sign_city TEXT NOT NULL,
      auto_date INTEGER NOT NULL DEFAULT 1,
      sign_title TEXT NOT NULL,
      sign_name TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      timestamp TEXT NOT NULL,
      actor_name TEXT NOT NULL,
      actor_email TEXT NOT NULL,
      actor_role TEXT NOT NULL,
      action TEXT NOT NULL,
      detail TEXT NOT NULL,
      module TEXT NOT NULL
    );
  `);
}

export function seedDatabase(db: Database.Database, forceReset = false) {
  const tx = db.transaction(() => {
    if (forceReset) {
      db.exec(`
        DELETE FROM journal_lines;
        DELETE FROM journals;
        DELETE FROM invoices;
        DELETE FROM budgets;
        DELETE FROM accounts;
        DELETE FROM users;
        DELETE FROM kop_config;
        DELETE FROM audit_logs;
      `);
    }

    const userCount = (db.prepare('SELECT COUNT(*) as c FROM users').get() as { c: number }).c;
    if (userCount === 0) {
      const insUser = db.prepare(
        'INSERT INTO users (id, name, email, pin, role, title, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
      );
      for (const u of INITIAL_USERS) {
        insUser.run(u.id, u.name, u.email, u.pin, u.role, u.title, u.createdAt);
      }
    }

    const accCount = (db.prepare('SELECT COUNT(*) as c FROM accounts').get() as { c: number }).c;
    if (accCount === 0) {
      const insAcc = db.prepare(
        'INSERT INTO accounts (code, name, type, normal_balance, description) VALUES (?, ?, ?, ?, ?)'
      );
      for (const a of INITIAL_ACCOUNTS) {
        insAcc.run(a.code, a.name, a.type, a.normalBalance, a.description);
      }
    }

    const jrnCount = (db.prepare('SELECT COUNT(*) as c FROM journals').get() as { c: number }).c;
    if (jrnCount === 0) {
      const insJrn = db.prepare(
        `INSERT INTO journals (id, date, reference, description, total_debit, total_credit, status, created_by, created_by_role, approved_by, approved_at, source)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      );
      const insLine = db.prepare(
        'INSERT INTO journal_lines (journal_id, account_code, account_name, debit, credit) VALUES (?, ?, ?, ?, ?)'
      );
      for (const j of INITIAL_JOURNALS) {
        insJrn.run(
          j.id,
          j.date,
          j.reference,
          j.description,
          j.totalDebit,
          j.totalCredit,
          j.status,
          j.createdBy,
          j.createdByRole,
          j.approvedBy ?? null,
          j.approvedAt ?? null,
          j.source ?? 'Manual'
        );
        for (const l of j.lines) {
          insLine.run(j.id, l.accountCode, l.accountName, l.debit, l.credit);
        }
      }
    }

    const invCount = (db.prepare('SELECT COUNT(*) as c FROM invoices').get() as { c: number }).c;
    if (invCount === 0) {
      const insInv = db.prepare(
        `INSERT INTO invoices (id, number, type, party_name, issue_date, due_date, amount, status, category, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      );
      for (const inv of INITIAL_INVOICES) {
        insInv.run(
          inv.id,
          inv.number,
          inv.type,
          inv.partyName,
          inv.issueDate,
          inv.dueDate,
          inv.amount,
          inv.status,
          inv.category,
          inv.notes
        );
      }
    }

    const bdgCount = (db.prepare('SELECT COUNT(*) as c FROM budgets').get() as { c: number }).c;
    if (bdgCount === 0) {
      const insBdg = db.prepare(
        'INSERT INTO budgets (id, category, account_code, monthly_budget) VALUES (?, ?, ?, ?)'
      );
      for (const b of INITIAL_BUDGETS) {
        insBdg.run(b.id, b.category, b.accountCode, b.monthlyBudget);
      }
    }

    const kopCount = (db.prepare('SELECT COUNT(*) as c FROM kop_config').get() as { c: number }).c;
    if (kopCount === 0) {
      db.prepare(
        `INSERT INTO kop_config (id, logo_base64, company_name, tagline, address, phone, email, website, npwp, sign_city, auto_date, sign_title, sign_name)
         VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        INITIAL_KOP.logoBase64,
        INITIAL_KOP.companyName,
        INITIAL_KOP.tagline,
        INITIAL_KOP.address,
        INITIAL_KOP.phone,
        INITIAL_KOP.email,
        INITIAL_KOP.website,
        INITIAL_KOP.npwp,
        INITIAL_KOP.signCity,
        INITIAL_KOP.autoDate ? 1 : 0,
        INITIAL_KOP.signTitle,
        INITIAL_KOP.signName
      );
    }

    const audCount = (db.prepare('SELECT COUNT(*) as c FROM audit_logs').get() as { c: number }).c;
    if (audCount === 0) {
      const insAud = db.prepare(
        'INSERT INTO audit_logs (id, timestamp, actor_name, actor_email, actor_role, action, detail, module) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
      );
      for (const a of INITIAL_AUDIT_LOGS) {
        insAud.run(
          a.id,
          a.timestamp,
          a.actorName,
          a.actorEmail,
          a.actorRole,
          a.action,
          a.detail,
          a.module
        );
      }
    }
  });

  tx();
}

export function getDb(): Database.Database {
  if (!dbInstance) {
    if (!fs.existsSync(DB_DIR)) {
      fs.mkdirSync(DB_DIR, { recursive: true });
    }
    dbInstance = new Database(DB_PATH);
    createTables(dbInstance);
    seedDatabase(dbInstance, false);
  }
  return dbInstance;
}

export function readFullERPState() {
  const db = getDb();

  const users = db
    .prepare('SELECT id, name, email, pin, role, title, created_at as createdAt FROM users ORDER BY created_at ASC')
    .all() as AppUser[];

  const accounts = db
    .prepare('SELECT code, name, type, normal_balance as normalBalance, description FROM accounts ORDER BY code ASC')
    .all() as Account[];

  const rawJournals = db
    .prepare(
      `SELECT id, date, reference, description, total_debit as totalDebit, total_credit as totalCredit,
              status, created_by as createdBy, created_by_role as createdByRole,
              approved_by as approvedBy, approved_at as approvedAt, source
       FROM journals ORDER BY date DESC, id DESC`
    )
    .all() as Omit<JournalEntry, 'lines'>[];

  const allLines = db
    .prepare('SELECT journal_id as journalId, account_code as accountCode, account_name as accountName, debit, credit FROM journal_lines ORDER BY id ASC')
    .all() as (JournalLine & { journalId: string })[];

  const linesByJournal = new Map<string, JournalLine[]>();
  for (const l of allLines) {
    const arr = linesByJournal.get(l.journalId) ?? [];
    arr.push({
      accountCode: l.accountCode,
      accountName: l.accountName,
      debit: l.debit,
      credit: l.credit,
    });
    linesByJournal.set(l.journalId, arr);
  }

  const journals: JournalEntry[] = rawJournals.map((j) => ({
    ...j,
    approvedBy: j.approvedBy ?? undefined,
    approvedAt: j.approvedAt ?? undefined,
    source: j.source ?? 'Manual',
    lines: linesByJournal.get(j.id) ?? [],
  }));

  const invoices = db
    .prepare(
      `SELECT id, number, type, party_name as partyName, issue_date as issueDate, due_date as dueDate,
              amount, status, category, notes
       FROM invoices ORDER BY due_date DESC`
    )
    .all() as Invoice[];

  const budgets = db
    .prepare('SELECT id, category, account_code as accountCode, monthly_budget as monthlyBudget FROM budgets ORDER BY id ASC')
    .all() as BudgetItem[];

  const rawKop = db
    .prepare(
      `SELECT logo_base64 as logoBase64, company_name as companyName, tagline, address, phone, email, website, npwp,
              sign_city as signCity, auto_date as autoDate, sign_title as signTitle, sign_name as signName
       FROM kop_config WHERE id = 1`
    )
    .get() as (Omit<KopSuratConfig, 'autoDate'> & { autoDate: number }) | undefined;

  const kopLaporan: KopSuratConfig = rawKop
    ? { ...rawKop, autoDate: Boolean(rawKop.autoDate) }
    : INITIAL_KOP;

  const auditLog = db
    .prepare(
      `SELECT id, timestamp, actor_name as actorName, actor_email as actorEmail, actor_role as actorRole,
              action, detail, module
       FROM audit_logs ORDER BY timestamp DESC, id DESC`
    )
    .all() as AuditLogItem[];

  return {
    accounts,
    journals,
    invoices,
    budgets,
    kopLaporan,
    auditLog,
    users,
    dbEngine: 'SQLite (better-sqlite3)',
    dbFile: 'data/lvara-erp.db',
  };
}
