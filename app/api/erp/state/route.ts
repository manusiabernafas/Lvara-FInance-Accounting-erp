import { NextRequest, NextResponse } from 'next/server';
import { getDb, readFullERPState, seedDatabase } from '@/lib/sqlite';
import { AppUser, AuditLogItem, Invoice, JournalEntry, KopSuratConfig } from '@/lib/types';

function verifyActor(actorId: string): AppUser | null {
  const db = getDb();
  const user = db
    .prepare('SELECT id, name, email, pin, role, title, created_at as createdAt FROM users WHERE id = ?')
    .get(actorId) as AppUser | undefined;
  return user ?? null;
}

function insertAudit(
  actor: AppUser,
  module: AuditLogItem['module'],
  action: string,
  detail: string
) {
  const db = getDb();
  const d = new Date();
  const ts = `${d.toISOString().slice(0, 10)} ${d.toTimeString().slice(0, 5)}`;
  const id = `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  db.prepare(
    'INSERT INTO audit_logs (id, timestamp, actor_name, actor_email, actor_role, action, detail, module) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  ).run(id, ts, actor.name, actor.email, actor.role, action, detail, module);
}

export async function GET() {
  try {
    const state = readFullERPState();
    return NextResponse.json(state);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Gagal membaca database SQLite.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const actionType = body?.type as string;
    const actorId = body?.actorId as string;

    const actor = actorId ? verifyActor(actorId) : null;
    if (!actor) {
      return NextResponse.json({ error: 'Pengguna tidak terautentikasi.' }, { status: 401 });
    }

    const db = getDb();

    switch (actionType) {
      case 'add_journal': {
        const j = body.journal as JournalEntry;
        if (!j || !Array.isArray(j.lines) || j.totalDebit <= 0 || j.totalDebit !== j.totalCredit) {
          return NextResponse.json({ error: 'Jurnal tidak seimbang atau tidak valid.' }, { status: 400 });
        }
        const tx = db.transaction(() => {
          db.prepare(
            `INSERT INTO journals (id, date, reference, description, total_debit, total_credit, status, created_by, created_by_role, approved_by, approved_at, source)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          ).run(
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
          const insLine = db.prepare(
            'INSERT INTO journal_lines (journal_id, account_code, account_name, debit, credit) VALUES (?, ?, ?, ?, ?)'
          );
          for (const l of j.lines) {
            insLine.run(j.id, l.accountCode, l.accountName, l.debit, l.credit);
          }
          insertAudit(
            actor,
            'Jurnal',
            j.status === 'Menunggu Persetujuan' ? 'Buat Jurnal (> Rp 50 Jt)' : 'Buat Jurnal Umum',
            `${j.reference} — ${j.description}`
          );
        });
        tx();
        break;
      }

      case 'approve_journal': {
        if (actor.role !== 'super_admin') {
          return NextResponse.json({ error: 'Hanya Super Admin yang dapat menyetujui jurnal.' }, { status: 403 });
        }
        const id = String(body.id || '');
        const today = new Date().toISOString().slice(0, 10);
        db.prepare(
          "UPDATE journals SET status = 'Disetujui', approved_by = ?, approved_at = ? WHERE id = ?"
        ).run(actor.name, today, id);
        insertAudit(actor, 'Jurnal', 'Setujui Jurnal Umum', `Menyetujui jurnal ID ${id}.`);
        break;
      }

      case 'delete_journal': {
        if (actor.role !== 'super_admin') {
          return NextResponse.json({ error: 'Hanya Super Admin yang dapat menghapus jurnal.' }, { status: 403 });
        }
        const id = String(body.id || '');
        db.prepare('DELETE FROM journals WHERE id = ?').run(id);
        insertAudit(actor, 'Jurnal', 'Hapus Jurnal', `Menghapus jurnal ID ${id}.`);
        break;
      }

      case 'add_invoice': {
        const inv = body.invoice as Invoice;
        if (!inv || !inv.number || !inv.partyName || inv.amount <= 0) {
          return NextResponse.json({ error: 'Data invoice tidak valid.' }, { status: 400 });
        }
        db.prepare(
          `INSERT INTO invoices (id, number, type, party_name, issue_date, due_date, amount, status, category, notes)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        ).run(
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
        insertAudit(actor, 'Invoice', `Buat ${inv.type}`, `${inv.number} · ${inv.partyName}`);
        break;
      }

      case 'mark_invoice_paid': {
        const id = String(body.id || '');
        const settlement = body.settlementJournal as JournalEntry | undefined;
        const tx = db.transaction(() => {
          db.prepare("UPDATE invoices SET status = 'Lunas' WHERE id = ?").run(id);
          if (settlement) {
            db.prepare(
              `INSERT INTO journals (id, date, reference, description, total_debit, total_credit, status, created_by, created_by_role, approved_by, approved_at, source)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
            ).run(
              settlement.id,
              settlement.date,
              settlement.reference,
              settlement.description,
              settlement.totalDebit,
              settlement.totalCredit,
              settlement.status,
              settlement.createdBy,
              settlement.createdByRole,
              settlement.approvedBy ?? null,
              settlement.approvedAt ?? null,
              settlement.source ?? 'Invoice'
            );
            const insLine = db.prepare(
              'INSERT INTO journal_lines (journal_id, account_code, account_name, debit, credit) VALUES (?, ?, ?, ?, ?)'
            );
            for (const l of settlement.lines) {
              insLine.run(settlement.id, l.accountCode, l.accountName, l.debit, l.credit);
            }
          }
          insertAudit(actor, 'Invoice', 'Pelunasan Invoice', `Invoice ID ${id} ditandai Lunas.`);
        });
        tx();
        break;
      }

      case 'delete_invoice': {
        if (actor.role !== 'super_admin') {
          return NextResponse.json({ error: 'Hanya Super Admin yang dapat menghapus invoice.' }, { status: 403 });
        }
        const id = String(body.id || '');
        db.prepare('DELETE FROM invoices WHERE id = ?').run(id);
        insertAudit(actor, 'Invoice', 'Hapus Invoice', `Menghapus invoice ID ${id}.`);
        break;
      }

      case 'update_budget': {
        if (actor.role !== 'super_admin') {
          return NextResponse.json({ error: 'Hanya Super Admin yang dapat mengubah anggaran.' }, { status: 403 });
        }
        const id = String(body.id || '');
        const newBudget = Number(body.monthlyBudget);
        if (newBudget <= 0) {
          return NextResponse.json({ error: 'Nominal anggaran harus > 0.' }, { status: 400 });
        }
        db.prepare('UPDATE budgets SET monthly_budget = ? WHERE id = ?').run(newBudget, id);
        insertAudit(actor, 'User & Sistem', 'Ubah Pagu Anggaran', `Pagu ${id} diubah ke ${newBudget}.`);
        break;
      }

      case 'update_kop': {
        if (actor.role !== 'super_admin') {
          return NextResponse.json({ error: 'Hanya Super Admin yang dapat mengubah Kop & Logo.' }, { status: 403 });
        }
        const kop = body.kop as KopSuratConfig;
        db.prepare(
          `UPDATE kop_config
           SET logo_base64 = ?, company_name = ?, tagline = ?, address = ?, phone = ?, email = ?, website = ?, npwp = ?,
               sign_city = ?, auto_date = ?, sign_title = ?, sign_name = ?
           WHERE id = 1`
        ).run(
          kop.logoBase64,
          kop.companyName,
          kop.tagline,
          kop.address,
          kop.phone,
          kop.email,
          kop.website,
          kop.npwp,
          kop.signCity,
          kop.autoDate ? 1 : 0,
          kop.signTitle,
          kop.signName
        );
        insertAudit(actor, 'Kop & Logo', 'Perbarui Kop Laporan', `Kop ${kop.companyName} disimpan ke SQLite.`);
        break;
      }

      case 'add_user': {
        if (actor.role !== 'super_admin') {
          return NextResponse.json({ error: 'Hanya Super Admin yang dapat menambah akun.' }, { status: 403 });
        }
        const u = body.user as AppUser;
        db.prepare(
          'INSERT INTO users (id, name, email, pin, role, title, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
        ).run(u.id, u.name, u.email, u.pin, u.role, u.title, u.createdAt);
        insertAudit(actor, 'User & Sistem', 'Tambah Pengguna', `Menambahkan akun ${u.email}.`);
        break;
      }

      case 'delete_user': {
        if (actor.role !== 'super_admin') {
          return NextResponse.json({ error: 'Hanya Super Admin yang dapat menghapus akun.' }, { status: 403 });
        }
        const id = String(body.id || '');
        if (id === actor.id) {
          return NextResponse.json({ error: 'Tidak dapat menghapus akun yang sedang aktif.' }, { status: 400 });
        }
        db.prepare('DELETE FROM users WHERE id = ?').run(id);
        insertAudit(actor, 'User & Sistem', 'Hapus Pengguna', `Menghapus pengguna ID ${id}.`);
        break;
      }

      case 'add_audit': {
        const mod = (body.module || 'Auth') as AuditLogItem['module'];
        const action = String(body.action || 'Aktivitas');
        const detail = String(body.detail || '');
        insertAudit(actor, mod, action, detail);
        break;
      }

      case 'reset_demo': {
        if (actor.role !== 'super_admin') {
          return NextResponse.json({ error: 'Hanya Super Admin yang dapat mereset data demo.' }, { status: 403 });
        }
        seedDatabase(db, true);
        insertAudit(actor, 'User & Sistem', 'Reset Data Demo', 'Database SQLite dikembalikan ke data demo awal.');
        break;
      }

      default:
        return NextResponse.json({ error: 'Aksi tidak dikenal.' }, { status: 400 });
    }

    const updatedState = readFullERPState();
    return NextResponse.json(updatedState);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Gagal memperbarui database SQLite.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
