# Product Requirements Document (PRD)
## LvaraERPFinance — Aplikasi ERP Keuangan & Akuntansi (PWA)

* **Nama Produk:** LvaraERPFinance
* **Versi Dokumen:** 1.0
* **Bahasa Aplikasi:** Bahasa Indonesia
* **Platform:** Web & Progressive Web App (bisa dipasang di HP Android/iOS dan Komputer)

---

## 1. Ringkasan Produk
**LvaraERPFinance** adalah aplikasi keuangan dan akuntansi bisnis (*Finance & Accounting ERP*) yang membantu pemilik usaha dan tim keuangan mencatat setiap transaksi secara seimbang, memantau arus kas dan profitabilitas lewat analitik yang lengkap, serta menghasilkan laporan resmi siap cetak ber-kop perusahaan.

Dilengkapi fitur **Custom Kop & Logo Laporan**, setiap file PDF maupun Excel yang diunduh otomatis menampilkan logo resmi perusahaan, alamat, kontak, NPWP, dan kolom tanda tangan penanggung jawab. Karena dibangun sebagai **PWA (Progressive Web App)**, aplikasi ini dapat dipasang langsung ke layar utama ponsel atau komputer.

---

## 2. Masalah Bisnis yang Diselesaikan
1. **Pembukuan tidak seimbang & rawan selisih:** Pencatatan manual di spreadsheet terpisah sering menyebabkan selisih antara kas fisik dan laporan.
2. **Kesulitan memantau arus kas & anggaran:** Pemilik usaha tidak tahu secara cepat apakah pengeluaran bulan ini masih di dalam batas anggaran atau sudah melebihi rencana.
3. **Laporan resmi membutuhkan waktu lama:** Tim keuangan harus memformat ulang dokumen Excel atau PDF hanya untuk menambahkan logo, kop surat, dan tanda tangan.
4. **Minim pengawasan perubahan data:** Risiko perubahan atau penghapusan jurnal keuangan tanpa persetujuan pimpinan (*Super Admin*).

---

## 3. Peran Pengguna & Hak Akses (2 Level User)

| Aktivitas / Hak Akses | Admin Keuangan | Super Admin |
| :--- | :---: | :---: |
| Mencatat transaksi & jurnal umum (*double-entry*) | ✅ | ✅ |
| Mengelola *invoice* & tagihan (AP/AR) | ✅ | ✅ |
| Melihat Dashboard Analitik keuangan | ✅ | ✅ |
| Mengunduh laporan Excel & PDF ber-kop & logo resmi | ✅ | ✅ |
| Mengatur & mengubah **Custom Kop & Logo Laporan** | ❌ (Lihat saja) | ✅ |
| Menyetujui jurnal bernilai besar (`> Rp50 Juta`) | ❌ | ✅ |
| Menghapus jurnal atau data master secara permanen | ❌ | ✅ |
| Mengelola akun pengguna (Admin & Super Admin) | ❌ | ✅ |
| Melihat riwayat aktivitas lengkap (*Audit Log*) | ❌ | ✅ |

---

## 4. Fitur Utama & Analitik
* **Asisten Pencatatan Pintar (AI Prompt Bar):** Pengguna mengetik transaksi dengan bahasa sehari-hari untuk menyiapkan draf jurnal secara otomatis.
* **Dashboard Analitik Keuangan Mendalam:**
  * **6 Indikator Utama (KPI):** Saldo Kas & Bank, Total Pendapatan, Total Beban, Laba Bersih, Margin Keuntungan (%), dan Total Piutang/Utang.
  * **Grafik Arus Kas:** Perbandingan uang masuk dan keluar setiap bulan.
  * **Realisasi Anggaran vs Aktual:** Mengawasi agar pengeluaran tiap pos tidak melampaui rencana.
  * **Rasio Kesehatan Keuangan & Aging Tagihan:** Memantau likuiditas serta umur piutang/utang yang mendekati jatuh tempo.
* **Pengaturan Custom Kop & Logo Laporan:** Unggah logo perusahaan, isi nama instansi, alamat, kontak, NPWP, serta blok tanda tangan dokumen dengan pratinjau langsung (*live preview*).
* **Export Laporan Instan:** Unduh ke **Excel (`.xlsx`)** multi-lembar dan **PDF (`.pdf`)** resmi ber-kop & logo siap cetak.

---

## 5. Ukuran Keberhasilan Produk
* Tingkat keseimbangan pembukuan (*balanced journal*) mencapai **100%** berkat validasi otomatis sistem.
* Waktu penyusunan laporan keuangan bulanan ber-kop & logo resmi selesai dalam **kurang dari 5 menit**.
* Waktu pencatatan transaksi harian berkurang menjadi **di bawah 30 detik**.