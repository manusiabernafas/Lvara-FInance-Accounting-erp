import { GoogleGenAI } from '@google/genai';
import { NextRequest, NextResponse } from 'next/server';
import { Account } from '@/lib/types';

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      return NextResponse.json(
        {
          error:
            'GEMINI_API_KEY belum dikonfigurasi pada panel Settings > Secrets.',
        },
        { status: 500 }
      );
    }

    const body = await req.json();
    const prompt = typeof body?.prompt === 'string' ? body.prompt.trim() : '';
    const accounts: Account[] = Array.isArray(body?.accounts) ? body.accounts : [];

    if (!prompt) {
      return NextResponse.json(
        { error: 'Teks transaksi tidak boleh kosong.' },
        { status: 400 }
      );
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

    const coaList = accounts
      .map((a) => `${a.code} - ${a.name} (${a.type}, Normal: ${a.normalBalance})`)
      .join('\n');

    const today = new Date().toISOString().slice(0, 10);

    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      store: false,
      system_instruction: `Anda adalah asisten akuntansi senior berbahasa Indonesia untuk LvaraERPFinance.
Tugas Anda mengubah kalimat transaksi keuangan pengguna menjadi draf Jurnal Umum berpasangan (Double-Entry) yang SEIMBANG (Total Debit === Total Kredit).
Gunakan HANYA daftar akun (COA) berikut:
${coaList}

Aturan:
1. Tanggal default jika tidak disebut: ${today} (format YYYY-MM-DD).
2. Buat nomor referensi format JU-AI-XXXX.
3. Setiap baris memiliki accountCode, accountName (harus cocok dengan COA), debit (angka >= 0), dan credit (angka >= 0).
4. Total seluruh debit wajib sama persis dengan total seluruh kredit dan > 0.
5. Berikan penjelasan singkat (rationale) dalam bahasa Indonesia mengapa akun tersebut didebit dan dikredit.`,
      input: `Transaksi: "${prompt}"`,
      generation_config: {
        thinking_level: 'low',
      },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            date: { type: 'string', description: 'Tanggal transaksi YYYY-MM-DD' },
            reference: { type: 'string', description: 'Nomor referensi jurnal' },
            description: { type: 'string', description: 'Keterangan ringkas jurnal' },
            rationale: { type: 'string', description: 'Alasan akuntansi singkat' },
            lines: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  accountCode: { type: 'string' },
                  accountName: { type: 'string' },
                  debit: { type: 'number' },
                  credit: { type: 'number' },
                },
                required: ['accountCode', 'accountName', 'debit', 'credit'],
              },
            },
          },
          required: ['date', 'reference', 'description', 'rationale', 'lines'],
        },
      },
    });

    const jsonStr = interaction.output_text?.trim();
    if (!jsonStr) {
      return NextResponse.json(
        { error: 'Model AI tidak mengembalikan draf jurnal.' },
        { status: 502 }
      );
    }

    const parsed = JSON.parse(jsonStr);
    return NextResponse.json({
      ...parsed,
      engine: 'gemini',
    });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Terjadi kesalahan saat memproses AI Jurnal.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
