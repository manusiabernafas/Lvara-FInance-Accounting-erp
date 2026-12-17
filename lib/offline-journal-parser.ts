import { Account, AIDraftResponse } from './types';

function extractNominal(text: string): number {
  const lower = text.toLowerCase();
  const jtMatch = lower.match(/(\d+(?:[.,]\d+)?)\s*(?:juta|jt)\b/);
  if (jtMatch) {
    return Math.round(parseFloat(jtMatch[1].replace(',', '.')) * 1_000_000);
  }
  const rbMatch = lower.match(/(\d+(?:[.,]\d+)?)\s*(?:ribu|rb)\b/);
  if (rbMatch) {
    return Math.round(parseFloat(rbMatch[1].replace(',', '.')) * 1_000);
  }
  const numMatch = lower.match(/(?:rp\.?\s*)?(\d{1,3}(?:[.,]\d{3})+|\d{5,})/i);
  if (numMatch) {
    return parseInt(numMatch[1].replace(/[.,]/g, ''), 10) || 5_000_000;
  }
  return 5_000_000;
}

export function parseOfflineJournalDraft(prompt: string, accounts: Account[]): AIDraftResponse {
  const lower = prompt.toLowerCase();
  const amount = extractNominal(prompt);
  const today = new Date().toISOString().slice(0, 10);
  const ref = `JU-OFF-${Math.floor(1000 + Math.random() * 9000)}`;

  const findAcc = (code: string) =>
    accounts.find((a) => a.code === code) ?? {
      code,
      name: code === '1102' ? 'Kas Bank BCA' : 'Pendapatan Jasa Konsultasi',
    };

  const isCash = lower.includes('tunai') || lower.includes('kas kecil');
  const cashAcc = findAcc(isCash ? '1101' : '1102');

  // Detect transaction pattern
  if (
    lower.includes('terima') ||
    lower.includes('pembayaran klien') ||
    lower.includes('pendapatan') ||
    lower.includes('penjualan') ||
    lower.includes('lunas')
  ) {
    const revCode = lower.includes('saas') || lower.includes('lisensi')
      ? '4102'
      : lower.includes('pelatihan') || lower.includes('training')
      ? '4103'
      : '4101';
    const revAcc = findAcc(revCode);
    const isPiutang = lower.includes('piutang');
    const debitAcc = isPiutang ? findAcc('1103') : cashAcc;
    return {
      date: today,
      reference: ref,
      description: prompt,
      rationale: `Mode Offline: Penerimaan pendapatan menambah ${debitAcc.name} di sisi Debit dan ${revAcc.name} di sisi Kredit.`,
      lines: [
        { accountCode: debitAcc.code, accountName: debitAcc.name, debit: amount, credit: 0 },
        { accountCode: revAcc.code, accountName: revAcc.name, debit: 0, credit: amount },
      ],
      engine: 'offline-parser',
    };
  }

  if (lower.includes('gaji') || lower.includes('tunjangan') || lower.includes('karyawan')) {
    const exp = findAcc('5101');
    return {
      date: today,
      reference: ref,
      description: prompt,
      rationale: `Mode Offline: Pembayaran gaji dicatat pada ${exp.name} (Debit) dan mengurangi ${cashAcc.name} (Kredit).`,
      lines: [
        { accountCode: exp.code, accountName: exp.name, debit: amount, credit: 0 },
        { accountCode: cashAcc.code, accountName: cashAcc.name, debit: 0, credit: amount },
      ],
      engine: 'offline-parser',
    };
  }

  if (lower.includes('sewa') || lower.includes('kantor')) {
    const exp = findAcc('5104');
    return {
      date: today,
      reference: ref,
      description: prompt,
      rationale: `Mode Offline: Pembayaran sewa dicatat pada ${exp.name} (Debit) dan mengurangi ${cashAcc.name} (Kredit).`,
      lines: [
        { accountCode: exp.code, accountName: exp.name, debit: amount, credit: 0 },
        { accountCode: cashAcc.code, accountName: cashAcc.name, debit: 0, credit: amount },
      ],
      engine: 'offline-parser',
    };
  }

  if (lower.includes('iklan') || lower.includes('marketing') || lower.includes('promosi')) {
    const exp = findAcc('5103');
    const isUtang = lower.includes('utang') || lower.includes('tempo');
    const creditAcc = isUtang ? findAcc('2101') : cashAcc;
    return {
      date: today,
      reference: ref,
      description: prompt,
      rationale: `Mode Offline: Biaya promosi dicatat pada ${exp.name} (Debit) dan ${creditAcc.name} (Kredit).`,
      lines: [
        { accountCode: exp.code, accountName: exp.name, debit: amount, credit: 0 },
        { accountCode: creditAcc.code, accountName: creditAcc.name, debit: 0, credit: amount },
      ],
      engine: 'offline-parser',
    };
  }

  if (lower.includes('server') || lower.includes('laptop') || lower.includes('peralatan') || lower.includes('beli aset')) {
    const asset = findAcc('1201');
    return {
      date: today,
      reference: ref,
      description: prompt,
      rationale: `Mode Offline: Pembelian aset peralatan dicatat pada ${asset.name} (Debit) dan ${cashAcc.name} (Kredit).`,
      lines: [
        { accountCode: asset.code, accountName: asset.name, debit: amount, credit: 0 },
        { accountCode: cashAcc.code, accountName: cashAcc.name, debit: 0, credit: amount },
      ],
      engine: 'offline-parser',
    };
  }

  const defaultExp = findAcc('5102');
  return {
    date: today,
    reference: ref,
    description: prompt,
    rationale: `Mode Offline: Pengeluaran operasional dicatat pada ${defaultExp.name} (Debit) dan mengurangi ${cashAcc.name} (Kredit).`,
    lines: [
      { accountCode: defaultExp.code, accountName: defaultExp.name, debit: amount, credit: 0 },
      { accountCode: cashAcc.code, accountName: cashAcc.name, debit: 0, credit: amount },
    ],
    engine: 'offline-parser',
  };
}
