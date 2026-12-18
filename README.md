# LvaraERPFinance

![Thumbnail LvaraERPFinance](./Tampilan%20Asset/thumbnail-fitur-1920x720.png)

Aplikasi web **ERP Finance & Accounting** berbasis **PWA (Progressive Web App)** dan **Database SQLite** berbahasa Indonesia dengan desain **Retro Pixel-Art Sapphire Navy**.

---

## Fitur Utama

1. **AI Finance Prompt Bar (Gemini AI + Parser Lokal Offline)**
   - Ketik kalimat transaksi sehari-hari (misal: *"Terima pembayaran klien PT Karya Rp 25.000.000 ke Kas Bank"*) untuk menyusun draf **Jurnal Umum (Debit/Kredit)** secara otomatis dan seimbang.
2. **Analitik Keuangan Mendalam**
   - **6 KPI Cards**: Total Kas & Bank, Total Pendapatan, Total Beban, Laba Bersih, Net Profit Margin (%), serta Piutang & Utang Aktif.
   - **Grafik Arus Kas Bulanan**: Perbandingan Kas Masuk (*Inflow*) vs Kas Keluar (*Outflow*) dan tren arus bersih.
   - **Realisasi Anggaran vs Aktual**: Progress bar *Gaji*, *Operasional*, *Marketing*, dan *Sewa*.
   - **Rasio Kesehatan Keuangan**: *Current Ratio*, *Debt to Equity Ratio*, serta *Burn Rate & Runway*.
   - **Aging Piutang & Utang (AR/AP)** (`0–30 hari`, `31–60 hari`, `> 60 hari`) & **Top Kategori Pendapatan / Beban**.
3. **Modul Akuntansi & Operasional**
   - **Jurnal Umum Double-Entry & Bagan Akun (COA)** dengan validasi `Total Debit === Total Kredit` serta alur persetujuan **Super Admin** untuk transaksi `> Rp 50.000.000`.
   - **Invoice & Tagihan (AR/AP)** dengan status `Lunas`, `Menunggu`, dan `Jatuh Tempo` beserta pencatatan jurnal pelunasan otomatis.
   - **Laporan Keuangan Otomatis**: **Laba Rugi**, **Neraca Saldo**, dan **Arus Kas** yang dihitung real-time.
4. **Custom Kop & Logo Laporan + Export PDF & Excel**
   - Unggah logo perusahaan, atur identitas entitas, NPWP, dan tanda tangan laporan PDF.
   - Export **Excel (`.xlsx`)** via `xlsx` (`Jurnal_Umum`, `Laba_Rugi`, `Neraca_Saldo`, `Invoice_AP_AR`, dan `Audit_Log` khusus Super Admin).
   - Export **PDF (`.pdf`)** via `jspdf` + `jspdf-autotable` lengkap dengan Kop, Logo, garis pemisah ganda, dan blok tanda tangan.
5. **Database SQLite + PWA Offline-First**
   - Data tersimpan persisten di database **SQLite** (`data/lvara-erp.db` melalui `better-sqlite3` pada endpoint `/api/erp/state`) dan disinkronkan dengan cache `localStorage` agar tetap dapat digunakan saat offline.
   - Mendukung instalasi **PWA** di Android, iOS Safari, maupun Desktop melalui tombol **Install Aplikasi (PWA)**.

---

## Cara Instalasi & Menjalankan Secara Lokal

### Prasyarat
- **Node.js** versi `20.x` atau `22.x` (disarankan LTS terbaru)
- **npm** (bawaan Node.js) atau **bun**

### Langkah Instalasi

1. **Unduh atau clone repositori**
   ```bash
   git clone <url-repositori-anda>
   cd lvara-erp-finance
   ```

2. **Install seluruh dependensi**
   ```bash
   npm install
   ```

3. **Konfigurasi Environment Variable (Opsional untuk fitur AI Online)**
   Salin file `.env.example` menjadi `.env.local` dan isi API Key Gemini Anda:
   ```bash
   cp .env.example .env.local
   ```
   Lalu buka `.env.local` dan isi:
   ```env
   GEMINI_API_KEY="MASUKKAN_API_KEY_GEMINI_ANDA"
   APP_URL="http://localhost:3000"
   ```
   > **Catatan:** Jika `GEMINI_API_KEY` belum diisi atau perangkat sedang offline, aplikasi tetap berjalan normal dan Anda dapat menggunakan **Parser Lokal** untuk menyusun draf jurnal.

4. **Jalankan server pengembangan (Development)**
   ```bash
   npm run dev
   ```
   Buka browser di **`http://localhost:3000`**.
   Database SQLite (`data/lvara-erp.db`) akan otomatis dibuat dan diisi data awal (*seed*) saat pertama kali endpoint `/api/erp/state` diakses.

5. **Build & Jalankan Mode Produksi**
   ```bash
   npm run build
   npm start
   ```

---

## Cara Install Sebagai Aplikasi PWA

- **Desktop (Chrome / Edge):** Klik tombol **Install Aplikasi (PWA)** di pojok kanan atas Navbar, atau klik ikon *Install* di bilah alamat browser.
- **Android (Chrome):** Ketuk tombol **Install Aplikasi (PWA)** di Navbar lalu pilih **Install**.
- **iPhone / iPad (Safari):** Ketuk tombol **Install Aplikasi (PWA)** untuk melihat panduan, atau ketuk ikon **Bagikan (Share)** → **Tambah ke Layar Utama (Add to Home Screen)**.

---

## Akun Demo & Role User

| Role | Email | PIN | Hak Akses |
| --- | --- | --- | --- |
| **Admin Keuangan** | `admin@lvaraerpfinance.id` | `1111` | Catat jurnal, kelola invoice AP/AR, lihat analitik & laporan, export Excel/PDF, pratinjau Kop & Logo. |
| **Super Admin** | `superadmin@lvaraerpfinance.id` | `9999` | Akses penuh: ubah **Custom Kop & Logo**, setujui jurnal `> Rp 50.000.000`, hapus data, ubah pagu anggaran, kelola akun, pantau **Audit Log**, dan **Reset Data Demo**. |

---

## Tampilan & Aset Grafis

Seluruh hasil tangkapan layar aplikasi, **Logo 1:1** (`logo-lvaraerpfinance-1x1.png`), dan **Thumbnail Fitur Landscape 1920x720** (`thumbnail-fitur-1920x720.png`) tersimpan di folder [`./Tampilan Asset/`](./Tampilan%20Asset/README.md).
