# Dasbor Usaha

Dasbor penjualan, finance, accounting, warehouse, purchasing, dan pajak. Satu berkas `index.html`, tanpa server.

## Pasang data (sekali saja)
1. Buat Google Sheets baru (atau pakai templat struktur sheet).
2. Ekstensi > Apps Script, tempel isi `Code.gs`, isi `KUNCI` dengan kata acak panjang.
3. Deploy > Deployment baru > Aplikasi web > Jalankan sebagai: Saya, Akses: Siapa saja. Salin URL `/exec`.
   Sudah punya deployment lama? Tempel `Code.gs` terbaru lalu Deploy > Kelola deployment > ikon pensil > Versi baru > Deploy (URL tetap sama). Versi baru mengaktifkan sinkron otomatis antar pengguna (cek tiap 5 detik, hanya sheet yang berubah yang dimuat ulang) dan simpan transaksi dalam satu panggilan. Tanpa pembaruan ini dasbor tetap jalan seperti sebelumnya.
4. Buka dasbor, tempel `URL/exec?key=KUNCI` di layar masuk, buat Admin pertama.

Catatan keamanan: login hanya pembatas tampilan. Siapa pun yang tahu URL + kunci dapat membaca data lewat Web App.

## Atribusi data peta

Peta Area (Monitoring Paket) memakai batas 38 provinsi dari [Indonesia GeoJSON & TopoJSON Maps (38 Provinces)](https://github.com/denyherianto/indonesia-geojson-topojson-maps-with-38-provinces), lisensi [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Data disederhanakan (garis dan pulau kecil dikurangi) dan diproyeksikan ke koordinat SVG.


## Management Target

Menu **Management Target** berisi dua tab: **Kalkulator Bisnis** (batas aman anggaran per rasio) dan **Form Target Bulanan**. Pada form target, pilih bulan target dan bulan basis (bulan lalu), lalu naikkan atau turunkan persentase per metrik (penjualan, jumlah faktur, HPP, gaji, marketing, operasional). Target dan laba bersih dihitung otomatis dan dibandingkan dengan realisasi. Tombol *Pakai di Kalkulator* memindahkan target penjualan dan rasio biaya ke Kalkulator Bisnis. Target disimpan di sheet Pengaturan (kunci `mgt.target`). Akses: Admin, General Manager, Manager Operasional, Staf Finance, Head Finance, dan Supervisor Sales & Marketing.
