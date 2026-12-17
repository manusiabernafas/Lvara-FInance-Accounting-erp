# LvaraERPFinance — ERP Finance & Accounting PWA (Next.js / React)

Aplikasi **Finance & Accounting ERP** berbahasa Indonesia berbasis **Next.js / React (TypeScript)**, **Tailwind CSS**, dan **PWA (Progressive Web App)** dengan antarmuka **Retro Pixel-Art Sapphire Navy**, hak akses **Admin & Super Admin**, analitik keuangan mendalam, **pengaturan Custom Kop & Logo Laporan**, serta fitur **Export Excel (`.xlsx`)** dan **Export PDF (`.pdf`)**.

## Fitur Utama
* **Dukungan PWA (Installable):** Dapat dipasang di ponsel Android/iOS maupun desktop melalui `manifest.json` dan menyimpan data secara lokal (*offline-ready*).
* **2 Level User (RBAC):**
  * **Admin (`admin@lvaraerpfinance.id` / PIN `1111`):** Catat jurnal umum, kelola invoice AP/AR, lihat analitik, dan export laporan ber-kop resmi.
  * **Super Admin (`superadmin@lvaraerpfinance.id` / PIN `9999`):** Akses penuh termasuk ubah **Custom Kop & Logo Laporan**, approval jurnal besar, manajemen user, dan *Audit Log*.
* **Custom Kop & Logo Laporan:** Unggah logo perusahaan, atur nama entitas, alamat, kontak, NPWP, dan kolom tanda tangan dengan pratinjau langsung yang otomatis terpasang di PDF dan header Excel.
* **AI Finance Prompt Bar:** Buat draf jurnal *double-entry* otomatis dari kalimat bahasa sehari-hari.
* **Analitik Keuangan Lengkap:** Arus kas, anggaran vs aktual, margin laba, rasio kesehatan keuangan, dan *aging* piutang/utang.
* **Export Multi-Format:** Unduh laporan ke **Excel (`.xlsx`)** multi-sheet dan **PDF (`.pdf`)** ber-kop & logo siap cetak.

## Prasyarat Sistem
* **Node.js** versi `18.18` atau terbaru.
* **NPM** dan browser modern.

## Cara Instalasi & Menjalankan

### 1. Buat Proyek Next.js Baru
```bash
npx create-next-app@latest lvaraerpfinance --typescript --tailwind --eslint --app --src-dir
cd lvaraerpfinance
```

### 2. Install Paket Pendukung
```bash
npm install lucide-react xlsx jspdf jspdf-autotable
```

### 3. Tambahkan Konfigurasi PWA (`public/manifest.json`)
Buat file `public/manifest.json`:
```json
{
  "name": "LvaraERPFinance — ERP Finance & Accounting",
  "short_name": "LvaraFinance",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#F8FAFC",
  "theme_color": "#1D4ED8",
  "icons": [
    {
      "src": "/icon-192.png",
      "sizes": "192x192",
      "type": "image/png"
    },
    {
      "src": "/icon-512.png",
      "sizes": "512x512",
      "type": "image/png"
    }
  ]
}
```
Tautkan `manifest: "/manifest.json"` di metadata `src/app/layout.tsx`.

### 4. Tambahkan Font & CSS Micro-Grid
* Muat Google Fonts **`Pixelify Sans`** dan **`Plus Jakarta Sans`** di `src/app/layout.tsx`.
* Tambahkan kelas latar belakang di `src/app/globals.css`:
```css
.bg-pixel-grid {
  background-color: #F8FAFC;
  background-image:
    linear-gradient(to right, rgba(15, 23, 42, 0.04) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(15, 23, 42, 0.04) 1px, transparent 1px);
  background-size: 20px 20px;
}

.pixelated {
  image-rendering: pixelated;
}
```

### 5. Jalankan Aplikasi
```bash
npm run dev
```
Buka `http://localhost:3000` di browser Anda.

### 6. Build untuk Produksi
```bash
npm run build
npm run start
```

## Panduan Singkat Penggunaan Custom Kop, Logo & Export
1. Login sebagai **Super Admin** (`superadmin@lvaraerpfinance.id` / PIN `9999`).
2. Buka menu **Kop & Logo** di bagian navigasi atas.
3. Unggah **Logo Perusahaan**, isi nama usaha, tagline, alamat lengkap, kontak, NPWP (opsional), serta nama & jabatan penanggung jawab.
4. Simpan perubahan — data kop & logo akan tersimpan otomatis di `localStorage` dan langsung aktif untuk akun **Admin** maupun **Super Admin**.
5. Buka menu **Analitik / Laporan**, lalu klik **Export PDF (`.pdf`)** untuk mengunduh laporan resmi siap cetak ber-kop & logo, atau klik **Export Excel (`.xlsx`)** untuk mengunduh laporan spreadsheet.
