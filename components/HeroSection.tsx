'use client';

import React, { useState } from 'react';
import { Sparkles, ArrowRight, Check, AlertCircle, Loader2, RotateCcw } from 'lucide-react';
import { Account, ActiveTab, AIDraftResponse } from '@/lib/types';
import { formatRupiah } from '@/lib/accounting';
import { parseOfflineJournalDraft } from '@/lib/offline-journal-parser';
import {
  PixelCloud,
  PixelFeatureIcon,
  PixelVaultMascot,
  SteppedPixelDivider,
} from './PixelArt';

interface HeroSectionProps {
  accounts: Account[];
  onSaveDraftJournal: (draft: AIDraftResponse) => void;
  onJumpToTab: (tab: ActiveTab) => void;
}

const SAMPLE_PROMPTS = [
  'Terima pembayaran klien PT Karya Rp 25.000.000 ke Kas Bank BCA',
  'Bayar gaji tim bulan ini Rp 42.000.000 via Kas Bank BCA',
  'Beli perangkat server produksi Rp 65.000.000 via Kas Bank BCA',
];

export function HeroSection({
  accounts,
  onSaveDraftJournal,
  onJumpToTab,
}: HeroSectionProps) {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [draft, setDraft] = useState<AIDraftResponse | null>(null);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleGenerateDraft = async (e?: React.FormEvent, overridePrompt?: string) => {
    if (e) e.preventDefault();
    const text = (overridePrompt ?? prompt).trim();
    if (!text) return;

    setLoading(true);
    setErrorMsg(null);
    setSavedSuccess(false);

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      const offlineDraft = parseOfflineJournalDraft(text, accounts);
      setDraft(offlineDraft);
      setLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/ai-journal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: text, accounts }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Gagal menyusun draf jurnal dari AI.');
      }
      setDraft(data as AIDraftResponse);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Gagal terhubung ke layanan AI Jurnal.';
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmSave = () => {
    if (!draft) return;
    onSaveDraftJournal(draft);
    setSavedSuccess(true);
    setTimeout(() => {
      setDraft(null);
      setPrompt('');
      setSavedSuccess(false);
    }, 1800);
  };

  const totalDebit = draft?.lines.reduce((s, l) => s + (Number(l.debit) || 0), 0) ?? 0;
  const totalCredit = draft?.lines.reduce((s, l) => s + (Number(l.credit) || 0), 0) ?? 0;
  const isBalanced = totalDebit > 0 && totalDebit === totalCredit;

  return (
    <section className="relative overflow-hidden">
      {/* Top Hero Grid Section */}
      <div className="bg-hero-grid relative pt-10 pb-14 sm:pt-14 sm:pb-18 px-4 sm:px-6">
        <div className="mx-auto max-w-5xl relative">
          {/* Decorative Pixel Clouds */}
          <div className="hidden md:block absolute -left-8 top-2 opacity-90 pointer-events-none">
            <PixelCloud className="w-24 h-12" />
          </div>
          <div className="hidden md:block absolute -right-4 top-8 opacity-90 pointer-events-none">
            <PixelCloud className="w-20 h-10" />
          </div>

          {/* Centered Pixel Mascot & 2-Line Headline */}
          <div className="flex flex-col items-center text-center">
            <div className="mb-4 inline-flex items-center gap-3 rounded-2xl border-2 border-[#0B1120] bg-white px-4 py-2 shadow-[4px_4px_0px_#0B1120]">
              <PixelVaultMascot className="w-10 h-10" />
              <div className="text-left">
                <p className="text-xs font-bold text-[#0F172A]">Asisten Akuntansi AI & PWA</p>
                <p className="text-[11px] text-[#475569]">Double-Entry Otomatis · Offline-First</p>
              </div>
            </div>

            <h1 className="font-pixel text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-[#0F172A] leading-[1.08] text-balance max-w-2xl">
              Keuangan rapi.
              <br />
              Laba terkendali.
            </h1>

            <p className="mt-4 max-w-2xl text-sm sm:text-base text-[#475569] leading-relaxed">
              Catat transaksi cukup dengan kalimat biasa, pantau arus kas dan rasio kesehatan
              keuangan real-time, serta cetak laporan Excel & PDF lengkap dengan Kop & Logo resmi.
            </p>
          </div>

          {/* Interactive AI Finance Prompt Bar */}
          <div className="mt-8 mx-auto max-w-3xl">
            <form
              onSubmit={(e) => handleGenerateDraft(e)}
              className="rounded-2xl border-[1.5px] border-[#1D4ED8] bg-white p-2 sm:p-2.5 shadow-[0_10px_30px_-12px_rgba(29,78,216,0.22)]"
            >
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <div className="flex items-center gap-2.5 flex-1 px-3 py-1.5">
                  <Sparkles className="w-5 h-5 text-[#1D4ED8] shrink-0" />
                  <input
                    type="text"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Ketik transaksi, misal: Terima pembayaran klien PT Karya Rp 25.000.000 ke Kas Bank..."
                    aria-label="Prompt AI Transaksi Keuangan"
                    className="w-full bg-transparent text-sm text-[#0F172A] placeholder:text-[#64748B] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading || !prompt.trim()}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1E40AF] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Menyusun Jurnal...</span>
                    </>
                  ) : (
                    <>
                      <span>Buat Draf Jurnal</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* Quick Sample Prompt Triggers */}
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-xs">
              <span className="text-[#475569] font-medium">Contoh cepat:</span>
              {SAMPLE_PROMPTS.map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => {
                    setPrompt(sample);
                    handleGenerateDraft(undefined, sample);
                  }}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[#0F172A] hover:border-[#1D4ED8] hover:text-[#1D4ED8] transition-colors text-left cursor-pointer"
                >
                  {sample.length > 44 ? `${sample.slice(0, 44)}...` : sample}
                </button>
              ))}
            </div>

            {/* Error Alert */}
            {errorMsg && (
              <div className="mt-4 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 p-4 text-xs sm:text-sm text-[#B91C1C] flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">Tidak dapat memproses via AI Server</p>
                    <p className="mt-0.5 text-xs">{errorMsg}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg(null);
                    setDraft(parseOfflineJournalDraft(prompt, accounts));
                  }}
                  className="rounded-lg bg-white border border-[#EF4444]/40 px-3 py-1.5 text-xs font-semibold text-[#0F172A] hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Gunakan Parser Lokal
                </button>
              </div>
            )}

            {/* Interactive AI Journal Draft Preview Card */}
            {draft && (
              <div className="mt-5 rounded-2xl border-2 border-[#0B1120] bg-white p-5 shadow-[6px_6px_0px_#0B1120]">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
                  <div>
                    <p className="text-xs font-semibold text-[#1D4ED8]">
                      Draf Jurnal Umum Otomatis ({draft.engine === 'gemini' ? 'Gemini AI' : 'Parser Lokal Offline'})
                    </p>
                    <h3 className="text-base font-bold text-[#0F172A] mt-0.5">
                      {draft.reference} · {draft.description}
                    </h3>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-[#475569]">
                    <span>Tanggal: {draft.date}</span>
                    <button
                      type="button"
                      onClick={() => setDraft(null)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-[#475569] hover:text-[#0F172A] cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Batal
                    </button>
                  </div>
                </div>

                <p className="mt-3 text-xs text-[#475569] bg-[#EFF6FF] rounded-lg px-3 py-2 border border-[#1D4ED8]/20">
                  {draft.rationale}
                </p>

                <div className="mt-3 overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 text-left text-xs font-semibold text-[#475569]">
                        <th className="py-2 pr-3">Kode</th>
                        <th className="py-2 pr-3">Nama Akun</th>
                        <th className="py-2 pr-3 text-right">Debit (Rp)</th>
                        <th className="py-2 text-right">Kredit (Rp)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 tabular-nums">
                      {draft.lines.map((line, idx) => (
                        <tr key={`${line.accountCode}-${idx}`}>
                          <td className="py-2 pr-3 font-mono text-xs text-[#475569]">
                            {line.accountCode}
                          </td>
                          <td className="py-2 pr-3 font-medium text-[#0F172A]">
                            {line.accountName}
                          </td>
                          <td className="py-2 pr-3 text-right text-[#0F172A]">
                            {line.debit > 0 ? formatRupiah(line.debit) : '-'}
                          </td>
                          <td className="py-2 text-right text-[#0F172A]">
                            {line.credit > 0 ? formatRupiah(line.credit) : '-'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="border-t-2 border-slate-200 font-bold text-[#0F172A] tabular-nums">
                        <td colSpan={2} className="py-2.5 text-xs">
                          Total Keseimbangan ({isBalanced ? 'SEIMBANG' : 'TIDAK SEIMBANG'})
                        </td>
                        <td className="py-2.5 text-right text-[#1D4ED8]">{formatRupiah(totalDebit)}</td>
                        <td className="py-2.5 text-right text-[#1D4ED8]">{formatRupiah(totalCredit)}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-[#475569]">
                    {totalDebit > 50_000_000
                      ? 'Catatan: Nominal > Rp 50.000.000 memerlukan persetujuan Super Admin jika dibuat oleh Admin.'
                      : 'Siap dibukukan langsung ke Buku Besar.'}
                  </span>
                  <button
                    type="button"
                    disabled={!isBalanced || savedSuccess}
                    onClick={handleConfirmSave}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#10B981] px-4 py-2 text-xs font-bold text-white hover:bg-[#059669] disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                    <span>
                      {savedSuccess ? 'Tersimpan ke Jurnal Umum!' : 'Simpan ke Jurnal Umum'}
                    </span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Stepped Pixel Divider */}
      <SteppedPixelDivider />

      {/* Sapphire Blue Feature Block */}
      <div className="bg-[#1D4ED8] px-4 py-10 sm:px-6 sm:py-12">
        <div className="mx-auto max-w-[1380px] grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Card 1 */}
          <div className="rounded-xl border-2 border-[#0B1120] bg-[#EFF6FF] p-5 shadow-[4px_4px_0px_#0B1120] flex items-start gap-4">
            <PixelFeatureIcon type="ledger" />
            <div className="min-w-0">
              <h2 className="text-base font-bold text-[#0F172A]">
                Jurnal Double-Entry & COA
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                Validasi otomatis Debit = Kredit, alur persetujuan transaksi besar, dan laporan real-time.
              </p>
              <button
                type="button"
                onClick={() => onJumpToTab('jurnal')}
                className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#1D4ED8] hover:underline cursor-pointer"
              >
                <span>Buka Jurnal Umum</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Card 2 */}
          <div className="rounded-xl border-2 border-[#0B1120] bg-[#EFF6FF] p-5 shadow-[4px_4px_0px_#0B1120] flex items-start gap-4">
            <PixelFeatureIcon type="analytics" />
            <div className="min-w-0">
              <h2 className="text-base font-bold text-[#0F172A]">
                Analitik & Rasio Kesehatan
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                6 KPI utama, grafik arus kas masuk vs keluar, realisasi anggaran, dan aging AR/AP.
              </p>
              <button
                type="button"
                onClick={() => onJumpToTab('analitik')}
                className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#1D4ED8] hover:underline cursor-pointer"
              >
                <span>Lihat Dasbor Analitik</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Card 3 */}
          <div className="rounded-xl border-2 border-[#0B1120] bg-[#EFF6FF] p-5 shadow-[4px_4px_0px_#0B1120] flex items-start gap-4">
            <PixelFeatureIcon type="kop" />
            <div className="min-w-0">
              <h2 className="text-base font-bold text-[#0F172A]">
                Custom Kop, Logo & Ekspor
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                Unggah logo entitas, atur penandatangan PDF, dan ekspor laporan ke Excel (.xlsx) & PDF.
              </p>
              <button
                type="button"
                onClick={() => onJumpToTab('kop')}
                className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#1D4ED8] hover:underline cursor-pointer"
              >
                <span>Atur Kop & Logo</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
