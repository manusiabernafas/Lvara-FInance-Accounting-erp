'use client';

import React, { useRef, useState } from 'react';
import Image from 'next/image';
import {
  Upload,
  Trash2,
  Building2,
  Lock,
  Save,
  FileDown,
  FileSpreadsheet,
  CheckCircle2,
} from 'lucide-react';
import { AppUser, KopSuratConfig } from '@/lib/types';
import { formatDateID } from '@/lib/accounting';

interface KopLogoTabProps {
  kop: KopSuratConfig;
  currentUser: AppUser;
  onUpdateKop: (updated: KopSuratConfig) => void;
  onExportExcel: () => void;
  onExportPDF: () => void;
}

export function KopLogoTab({
  kop,
  currentUser,
  onUpdateKop,
  onExportExcel,
  onExportPDF,
}: KopLogoTabProps) {
  const isSuperAdmin = currentUser.role === 'super_admin';
  const [form, setForm] = useState<KopSuratConfig>(kop);
  const [savedNotice, setSavedNotice] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!isSuperAdmin) return;
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const next = { ...form, logoBase64: reader.result };
        setForm(next);
        onUpdateKop(next);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveLogo = () => {
    if (!isSuperAdmin) return;
    const next = { ...form, logoBase64: null };
    setForm(next);
    onUpdateKop(next);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSuperAdmin) return;
    onUpdateKop(form);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2200);
  };

  const todayISO = new Date().toISOString().slice(0, 10);

  return (
    <div className="space-y-5">
      {!isSuperAdmin && (
        <div className="rounded-xl border border-[#F59E0B]/40 bg-[#F59E0B]/10 p-4 flex items-center gap-3 text-xs sm:text-sm text-[#92400E]">
          <Lock className="w-4 h-4 shrink-0" />
          <span>
            Anda masuk sebagai <strong>ADMIN</strong> (mode pratinjau saja). Hanya{' '}
            <strong>SUPER ADMIN</strong> yang dapat mengubah Kop Surat, Logo, dan Penandatangan Laporan.
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Form Pengaturan Kop & Logo */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-5 space-y-4"
        >
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-base font-bold text-[#0F172A]">
              Pengaturan Custom Kop & Logo Laporan
            </h3>
            <p className="text-xs text-[#475569]">
              Konfigurasi ini otomatis disematkan pada setiap file Export PDF (.pdf) dan Excel (.xlsx).
            </p>
          </div>

          {/* Upload Logo */}
          <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
            <label className="block text-xs font-bold text-[#0F172A] mb-2">
              Logo Perusahaan (PNG / JPG / WEBP — Disimpan di localStorage)
            </label>
            <div className="flex flex-wrap items-center gap-4">
              {form.logoBase64 ? (
                <Image
                  src={form.logoBase64}
                  alt="Preview Logo"
                  width={64}
                  height={64}
                  referrerPolicy="no-referrer"
                  className="h-16 w-16 rounded-lg border border-slate-200 bg-white object-contain p-1"
                />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-lg border-2 border-dashed border-slate-300 bg-white text-[#64748B]">
                  <Building2 className="w-6 h-6" />
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  disabled={!isSuperAdmin}
                  onChange={handleLogoUpload}
                  className="hidden"
                  id="logo-upload-input"
                />
                <label
                  htmlFor="logo-upload-input"
                  className={`inline-flex items-center gap-1.5 rounded-lg border border-[#1D4ED8] bg-white px-3 py-1.5 text-xs font-semibold text-[#1D4ED8] ${
                    isSuperAdmin
                      ? 'hover:bg-[#EFF6FF] cursor-pointer'
                      : 'opacity-50 cursor-not-allowed'
                  }`}
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{form.logoBase64 ? 'Ganti Logo' : 'Unggah Logo'}</span>
                </label>

                {form.logoBase64 && isSuperAdmin && (
                  <button
                    type="button"
                    onClick={handleRemoveLogo}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#EF4444]/40 bg-white px-3 py-1.5 text-xs font-semibold text-[#EF4444] hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Hapus</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="sm:col-span-2">
              <label className="block font-semibold text-[#475569] mb-1">
                Nama Perusahaan / Entitas
              </label>
              <input
                type="text"
                disabled={!isSuperAdmin}
                value={form.companyName}
                onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                required
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-[#0F172A] disabled:bg-slate-50"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-semibold text-[#475569] mb-1">
                Bidang Usaha / Tagline
              </label>
              <input
                type="text"
                disabled={!isSuperAdmin}
                value={form.tagline}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-[#0F172A] disabled:bg-slate-50"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-semibold text-[#475569] mb-1">
                Alamat Lengkap
              </label>
              <textarea
                rows={2}
                disabled={!isSuperAdmin}
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-[#0F172A] disabled:bg-slate-50"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#475569] mb-1">
                Nomor Telepon / WhatsApp
              </label>
              <input
                type="text"
                disabled={!isSuperAdmin}
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-[#0F172A] disabled:bg-slate-50"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#475569] mb-1">Email</label>
              <input
                type="email"
                disabled={!isSuperAdmin}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-[#0F172A] disabled:bg-slate-50"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#475569] mb-1">Website</label>
              <input
                type="text"
                disabled={!isSuperAdmin}
                value={form.website}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-[#0F172A] disabled:bg-slate-50"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#475569] mb-1">
                NPWP (Opsional)
              </label>
              <input
                type="text"
                disabled={!isSuperAdmin}
                value={form.npwp}
                onChange={(e) => setForm({ ...form, npwp: e.target.value })}
                placeholder="01.234.567.8-012.000"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-[#0F172A] disabled:bg-slate-50"
              />
            </div>
          </div>

          {/* Tanda Tangan Bawah PDF */}
          <div className="border-t border-slate-200 pt-4 space-y-3 text-xs">
            <h4 className="font-bold text-[#0F172A]">Pengaturan Tanda Tangan Bawah PDF</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-[#475569] mb-1">Kota Terbit</label>
                <input
                  type="text"
                  disabled={!isSuperAdmin}
                  value={form.signCity}
                  onChange={(e) => setForm({ ...form, signCity: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-[#0F172A] disabled:bg-slate-50"
                />
              </div>
              <div className="flex items-end pb-2">
                <label className="inline-flex items-center gap-2 font-medium text-[#0F172A] cursor-pointer">
                  <input
                    type="checkbox"
                    disabled={!isSuperAdmin}
                    checked={form.autoDate}
                    onChange={(e) => setForm({ ...form, autoDate: e.target.checked })}
                    className="h-4 w-4 accent-[#1D4ED8]"
                  />
                  <span>Tanggal cetak otomatis</span>
                </label>
              </div>
              <div>
                <label className="block font-semibold text-[#475569] mb-1">
                  Jabatan Penandatangan
                </label>
                <input
                  type="text"
                  disabled={!isSuperAdmin}
                  value={form.signTitle}
                  onChange={(e) => setForm({ ...form, signTitle: e.target.value })}
                  placeholder="Direktur Keuangan"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-[#0F172A] disabled:bg-slate-50"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#475569] mb-1">
                  Nama Penanggung Jawab
                </label>
                <input
                  type="text"
                  disabled={!isSuperAdmin}
                  value={form.signName}
                  onChange={(e) => setForm({ ...form, signName: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-[#0F172A] disabled:bg-slate-50"
                />
              </div>
            </div>
          </div>

          {isSuperAdmin && (
            <div className="flex items-center justify-between pt-2">
              {savedNotice ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#10B981]">
                  <CheckCircle2 className="w-4 h-4" />
                  Kop & Logo tersimpan!
                </span>
              ) : (
                <span />
              )}
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D4ED8] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#1E40AF] transition-colors cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Simpan Konfigurasi Kop</span>
              </button>
            </div>
          )}
        </form>

        {/* Live Preview Kop Laporan */}
        <div className="lg:col-span-6 space-y-4">
          <div className="rounded-xl border-2 border-[#0B1120] bg-white p-6 shadow-[6px_6px_0px_#0B1120]">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-[#1D4ED8]">
                Live Preview Kop & Tanda Tangan Laporan
              </span>
              <span className="text-[11px] text-[#64748B]">Format A4 Portrait</span>
            </div>

            {/* Paper Simulation */}
            <div className="rounded-lg border border-slate-200 bg-white p-5 sm:p-6">
              <div className="flex items-start gap-4">
                {form.logoBase64 ? (
                  <Image
                    src={form.logoBase64}
                    alt="Logo Perusahaan"
                    width={56}
                    height={56}
                    referrerPolicy="no-referrer"
                    className="h-14 w-14 object-contain rounded border border-slate-200 p-0.5 shrink-0"
                  />
                ) : (
                  <div className="flex h-14 w-14 items-center justify-center rounded border-2 border-[#0B1120] bg-[#EFF6FF] text-[#1D4ED8] shrink-0">
                    <Building2 className="w-6 h-6" />
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <h4 className="text-base font-extrabold text-[#0B1120] leading-tight">
                    {form.companyName || 'Nama Perusahaan Anda'}
                  </h4>
                  <p className="text-[11px] font-semibold text-[#1D4ED8] mt-0.5">
                    {form.tagline || 'Tagline / Bidang Usaha'}
                  </p>
                  <p className="text-[11px] text-[#475569] mt-1">{form.address}</p>
                  <p className="text-[10px] text-[#64748B] mt-0.5">
                    {[
                      form.phone,
                      form.email,
                      form.website,
                      form.npwp ? `NPWP: ${form.npwp}` : '',
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                </div>
              </div>

              {/* Garis pemisah ganda #0B1120 / #1D4ED8 */}
              <div className="mt-4 space-y-1">
                <div className="h-[3px] w-full bg-[#0B1120]" />
                <div className="h-[1.5px] w-full bg-[#1D4ED8]" />
              </div>

              <div className="mt-5 space-y-2">
                <div className="h-3 w-44 rounded bg-slate-200" />
                <div className="h-6 w-full rounded bg-[#1D4ED8]" />
                <div className="h-5 w-full rounded bg-slate-100" />
                <div className="h-5 w-full rounded bg-slate-50" />
                <div className="h-5 w-full rounded bg-slate-100" />
              </div>

              <div className="mt-6 flex justify-end">
                <div className="w-48 text-[11px] text-[#0F172A]">
                  <p>
                    {form.signCity || 'Jakarta'},{' '}
                    {form.autoDate ? formatDateID(todayISO) : '....................'}
                  </p>
                  <p className="text-[#475569]">{form.signTitle || 'Direktur Keuangan'}</p>
                  <div className="h-10" />
                  <p className="font-bold border-b border-[#0B1120] pb-0.5">
                    {form.signName || 'Nama Penanggung Jawab'}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={onExportExcel}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#10B981] bg-[#10B981]/10 px-3.5 py-2 text-xs font-bold text-[#047857] hover:bg-[#10B981] hover:text-white transition-colors cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Uji Export Excel</span>
              </button>
              <button
                type="button"
                onClick={onExportPDF}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#1E40AF] transition-colors cursor-pointer"
              >
                <FileDown className="w-4 h-4" />
                <span>Uji Export PDF</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
