import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  Account,
  AppUser,
  AuditLogItem,
  Invoice,
  JournalEntry,
  KopSuratConfig,
} from './types';
import { FinancialSummary, formatDateID, formatRupiah } from './accounting';

function getTodayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

function buildKopHeaderRows(kop: KopSuratConfig, currentUser: AppUser, title: string): string[][] {
  const contactParts = [kop.phone, kop.email, kop.website].filter(Boolean).join(' | ');
  const npwpText = kop.npwp ? `NPWP: ${kop.npwp}` : '';
  const printDate = kop.autoDate ? formatDateID(getTodayISO()) : '-';
  const roleLabel = currentUser.role === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN';

  return [
    [kop.companyName.toUpperCase()],
    [kop.tagline],
    [kop.address],
    [contactParts + (npwpText ? ` | ${npwpText}` : '')],
    [`Laporan: ${title} | Dicetak oleh: ${currentUser.name} (${roleLabel}) | Tanggal Cetak: ${printDate}`],
    [],
  ];
}

export function exportToExcel(params: {
  kop: KopSuratConfig;
  journals: JournalEntry[];
  accounts: Account[];
  invoices: Invoice[];
  auditLogs: AuditLogItem[];
  currentUser: AppUser;
  financials: FinancialSummary;
}) {
  const { kop, journals, invoices, auditLogs, currentUser, financials } = params;
  const wb = XLSX.utils.book_new();
  const today = getTodayISO();

  // 1. Jurnal_Umum
  const jurnalRows: (string | number)[][] = [
    ...buildKopHeaderRows(kop, currentUser, 'Jurnal Umum (Double-Entry)'),
    ['Tanggal', 'No. Referensi', 'Keterangan', 'Kode Akun', 'Nama Akun', 'Debit (Rp)', 'Kredit (Rp)', 'Status', 'Pembuat'],
  ];
  for (const j of journals) {
    for (const l of j.lines) {
      jurnalRows.push([
        j.date,
        j.reference,
        j.description,
        l.accountCode,
        l.accountName,
        l.debit,
        l.credit,
        j.status,
        j.createdBy,
      ]);
    }
  }
  const wsJurnal = XLSX.utils.aoa_to_sheet(jurnalRows);
  wsJurnal['!cols'] = [
    { wch: 12 },
    { wch: 16 },
    { wch: 38 },
    { wch: 12 },
    { wch: 28 },
    { wch: 16 },
    { wch: 16 },
    { wch: 20 },
    { wch: 18 },
  ];
  XLSX.utils.book_append_sheet(wb, wsJurnal, 'Jurnal_Umum');

  // 2. Laba_Rugi
  const lrRows: (string | number)[][] = [
    ...buildKopHeaderRows(kop, currentUser, 'Laporan Laba Rugi'),
    ['Kategori', 'Kode Akun', 'Nama Akun', 'Jumlah (Rp)'],
    ...financials.revenueRows.map((r) => ['Pendapatan', r.code, r.name, r.netBalance]),
    ['Subtotal', '', 'Total Pendapatan', financials.totalPendapatan],
    [],
    ...financials.expenseRows.map((e) => ['Beban', e.code, e.name, e.netBalance]),
    ['Subtotal', '', 'Total Beban', financials.totalBeban],
    [],
    ['Ikhtisar', '', 'Laba / (Rugi) Bersih', financials.labaBersih],
    ['Rasio', '', 'Margin Laba Bersih (%)', Number(financials.profitMarginPct.toFixed(2))],
  ];
  const wsLR = XLSX.utils.aoa_to_sheet(lrRows);
  wsLR['!cols'] = [{ wch: 14 }, { wch: 12 }, { wch: 34 }, { wch: 20 }];
  XLSX.utils.book_append_sheet(wb, wsLR, 'Laba_Rugi');

  // 3. Neraca_Saldo
  const nsRows: (string | number)[][] = [
    ...buildKopHeaderRows(kop, currentUser, 'Neraca Saldo'),
    ['Kode Akun', 'Nama Akun', 'Tipe', 'Total Debit (Rp)', 'Total Kredit (Rp)', 'Saldo Bersih (Rp)'],
    ...financials.trialBalance.map((r) => [
      r.code,
      r.name,
      r.type,
      r.debitTotal,
      r.creditTotal,
      r.netBalance,
    ]),
    [
      '',
      'TOTAL KESELURUHAN',
      '',
      financials.trialBalance.reduce((s, r) => s + r.debitTotal, 0),
      financials.trialBalance.reduce((s, r) => s + r.creditTotal, 0),
      0,
    ],
  ];
  const wsNS = XLSX.utils.aoa_to_sheet(nsRows);
  wsNS['!cols'] = [{ wch: 12 }, { wch: 32 }, { wch: 14 }, { wch: 18 }, { wch: 18 }, { wch: 18 }];
  XLSX.utils.book_append_sheet(wb, wsNS, 'Neraca_Saldo');

  // 4. Invoice_AP_AR
  const invRows: (string | number)[][] = [
    ...buildKopHeaderRows(kop, currentUser, 'Daftar Invoice Piutang & Utang (AR/AP)'),
    ['No. Dokumen', 'Jenis', 'Pihak / Mitra', 'Kategori', 'Tgl Terbit', 'Jatuh Tempo', 'Nominal (Rp)', 'Status', 'Catatan'],
    ...invoices.map((inv) => [
      inv.number,
      inv.type === 'AR' ? 'Piutang (AR)' : 'Utang (AP)',
      inv.partyName,
      inv.category,
      inv.issueDate,
      inv.dueDate,
      inv.amount,
      inv.status,
      inv.notes,
    ]),
  ];
  const wsInv = XLSX.utils.aoa_to_sheet(invRows);
  wsInv['!cols'] = [
    { wch: 20 },
    { wch: 14 },
    { wch: 28 },
    { wch: 20 },
    { wch: 12 },
    { wch: 12 },
    { wch: 16 },
    { wch: 14 },
    { wch: 34 },
  ];
  XLSX.utils.book_append_sheet(wb, wsInv, 'Invoice_AP_AR');

  // 5. Audit_Log (khusus Super Admin)
  if (currentUser.role === 'super_admin') {
    const audRows: (string | number)[][] = [
      ...buildKopHeaderRows(kop, currentUser, 'Audit Log Aktivitas Sistem'),
      ['Waktu', 'Pengguna', 'Email', 'Role', 'Modul', 'Aksi', 'Detail'],
      ...auditLogs.map((a) => [
        a.timestamp,
        a.actorName,
        a.actorEmail,
        a.actorRole === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN',
        a.module,
        a.action,
        a.detail,
      ]),
    ];
    const wsAud = XLSX.utils.aoa_to_sheet(audRows);
    wsAud['!cols'] = [
      { wch: 18 },
      { wch: 20 },
      { wch: 28 },
      { wch: 14 },
      { wch: 16 },
      { wch: 24 },
      { wch: 48 },
    ];
    XLSX.utils.book_append_sheet(wb, wsAud, 'Audit_Log');
  }

  XLSX.writeFile(wb, `lvaraerpfinance-laporan-${today}.xlsx`);
}

function getImageFormat(dataUrl: string): 'PNG' | 'JPEG' | 'WEBP' {
  if (dataUrl.startsWith('data:image/jpeg') || dataUrl.startsWith('data:image/jpg')) return 'JPEG';
  if (dataUrl.startsWith('data:image/webp')) return 'WEBP';
  return 'PNG';
}

export function exportToPDF(params: {
  kop: KopSuratConfig;
  journals: JournalEntry[];
  invoices: Invoice[];
  currentUser: AppUser;
  financials: FinancialSummary;
}) {
  const { kop, journals, currentUser, financials } = params;
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const marginX = 14;
  const today = getTodayISO();
  const roleLabel = currentUser.role === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN';

  // Custom Kop & Logo Header
  let headerTextX = marginX;
  if (kop.logoBase64) {
    try {
      doc.addImage(kop.logoBase64, getImageFormat(kop.logoBase64), marginX, 11, 20, 20);
      headerTextX = marginX + 24;
    } catch {
      headerTextX = marginX;
    }
  }

  doc.setTextColor(11, 17, 32); // #0B1120
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(kop.companyName || 'LvaraERPFinance', headerTextX, 16);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(29, 78, 216); // #1D4ED8
  doc.text(kop.tagline || '', headerTextX, 20.5);

  doc.setTextColor(71, 85, 105); // #475569
  doc.setFontSize(8);
  const addrLines = doc.splitTextToSize(kop.address || '', pageWidth - headerTextX - marginX);
  doc.text(addrLines, headerTextX, 24.5);

  const contactParts = [kop.phone, kop.email, kop.website].filter(Boolean).join('  •  ');
  const npwpStr = kop.npwp ? `  •  NPWP: ${kop.npwp}` : '';
  const contactY = 24.5 + addrLines.length * 3.8;
  const contactLines = doc.splitTextToSize(contactParts + npwpStr, pageWidth - headerTextX - marginX);
  doc.text(contactLines, headerTextX, contactY);

  const lineY = Math.max(34, contactY + contactLines.length * 3.8 + 2);
  // Garis pemisah ganda #0B1120 & #1D4ED8
  doc.setDrawColor(11, 17, 32);
  doc.setLineWidth(0.9);
  doc.line(marginX, lineY, pageWidth - marginX, lineY);
  doc.setDrawColor(29, 78, 216);
  doc.setLineWidth(0.4);
  doc.line(marginX, lineY + 1.3, pageWidth - marginX, lineY + 1.3);

  // Title & Metadata Pencetak
  let cursorY = lineY + 8;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text('LAPORAN KEUANGAN & AKUNTANSI TERPADU', marginX, cursorY);

  cursorY += 5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text(
    `Dicetak oleh: ${currentUser.name} (${roleLabel})   |   Tanggal Cetak: ${
      kop.autoDate ? formatDateID(today) : '-'
    }`,
    marginX,
    cursorY
  );

  // Ringkasan KPI Keuangan
  cursorY += 5;
  autoTable(doc, {
    startY: cursorY,
    head: [['Kas & Bank', 'Total Pendapatan', 'Total Beban', 'Laba Bersih', 'Margin Laba']],
    body: [
      [
        formatRupiah(financials.totalKasBank),
        formatRupiah(financials.totalPendapatan),
        formatRupiah(financials.totalBeban),
        formatRupiah(financials.labaBersih),
        `${financials.profitMarginPct.toFixed(1)}%`,
      ],
    ],
    theme: 'grid',
    headStyles: { fillColor: [29, 78, 216], textColor: [255, 255, 255], fontSize: 8.5 },
    bodyStyles: { fontSize: 8.5, fontStyle: 'bold', textColor: [15, 23, 42] },
    margin: { left: marginX, right: marginX },
  });

  // Laba Rugi Table
  const docWithTable = doc as unknown as { lastAutoTable?: { finalY?: number } };
  cursorY = (docWithTable.lastAutoTable?.finalY ?? cursorY + 20) + 7;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text('1. Laporan Laba Rugi (Real-Time)', marginX, cursorY);

  autoTable(doc, {
    startY: cursorY + 2.5,
    head: [['Kategori', 'Kode', 'Nama Akun', 'Jumlah (Rp)']],
    body: [
      ...financials.revenueRows.map((r) => ['Pendapatan', r.code, r.name, formatRupiah(r.netBalance)]),
      ['', '', 'Total Pendapatan', formatRupiah(financials.totalPendapatan)],
      ...financials.expenseRows.map((e) => ['Beban', e.code, e.name, formatRupiah(e.netBalance)]),
      ['', '', 'Total Beban', formatRupiah(financials.totalBeban)],
      ['IKHTISAR', '', 'Laba / (Rugi) Bersih', formatRupiah(financials.labaBersih)],
    ],
    theme: 'striped',
    headStyles: { fillColor: [29, 78, 216], textColor: [255, 255, 255], fontSize: 8 },
    bodyStyles: { fontSize: 8, textColor: [15, 23, 42] },
    columnStyles: { 3: { halign: 'right' } },
    margin: { left: marginX, right: marginX },
  });

  // Neraca Saldo Table
  cursorY = (docWithTable.lastAutoTable?.finalY ?? cursorY + 40) + 7;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('2. Neraca Saldo', marginX, cursorY);

  autoTable(doc, {
    startY: cursorY + 2.5,
    head: [['Kode', 'Nama Akun', 'Tipe', 'Debit', 'Kredit', 'Saldo']],
    body: financials.trialBalance.map((r) => [
      r.code,
      r.name,
      r.type,
      formatRupiah(r.debitTotal),
      formatRupiah(r.creditTotal),
      formatRupiah(r.netBalance),
    ]),
    theme: 'striped',
    headStyles: { fillColor: [29, 78, 216], textColor: [255, 255, 255], fontSize: 8 },
    bodyStyles: { fontSize: 7.5, textColor: [15, 23, 42] },
    columnStyles: {
      3: { halign: 'right' },
      4: { halign: 'right' },
      5: { halign: 'right' },
    },
    margin: { left: marginX, right: marginX },
  });

  // Jurnal Umum Summary Table
  cursorY = (docWithTable.lastAutoTable?.finalY ?? cursorY + 40) + 7;
  if (cursorY > 245) {
    doc.addPage();
    cursorY = 18;
  }
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('3. Ringkasan Jurnal Umum', marginX, cursorY);

  autoTable(doc, {
    startY: cursorY + 2.5,
    head: [['Tanggal', 'Ref', 'Keterangan', 'Debit', 'Kredit', 'Status']],
    body: journals.map((j) => [
      j.date,
      j.reference,
      j.description,
      formatRupiah(j.totalDebit),
      formatRupiah(j.totalCredit),
      j.status,
    ]),
    theme: 'striped',
    headStyles: { fillColor: [29, 78, 216], textColor: [255, 255, 255], fontSize: 8 },
    bodyStyles: { fontSize: 7.5, textColor: [15, 23, 42] },
    columnStyles: {
      3: { halign: 'right' },
      4: { halign: 'right' },
    },
    margin: { left: marginX, right: marginX },
  });

  // Signature block on bottom right
  let signY = (docWithTable.lastAutoTable?.finalY ?? 220) + 12;
  if (signY > 255) {
    doc.addPage();
    signY = 24;
  }
  const signX = pageWidth - marginX - 60;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(15, 23, 42);
  const dateText = kop.autoDate ? formatDateID(today) : '....................';
  doc.text(`${kop.signCity || 'Jakarta'}, ${dateText}`, signX, signY);
  doc.text(kop.signTitle || 'Direktur Keuangan', signX, signY + 4.5);

  doc.setFont('helvetica', 'bold');
  doc.text(kop.signName || 'Penanggung Jawab', signX, signY + 22);
  doc.setDrawColor(15, 23, 42);
  doc.setLineWidth(0.3);
  doc.line(signX, signY + 23.2, pageWidth - marginX, signY + 23.2);

  doc.save(`lvaraerpfinance-laporan-${today}.pdf`);
}
