# Dasbor Usaha

Dasbor penjualan, finance, accounting, warehouse, purchasing, dan pajak. Satu berkas `index.html`, tanpa server.

## Pasang data (sekali saja)
1. Buat Google Sheets baru (atau pakai templat struktur sheet).
2. Ekstensi > Apps Script, tempel isi `Code.gs`, isi `KUNCI` dengan kata acak panjang.
3. Deploy > Deployment baru > Aplikasi web > Jalankan sebagai: Saya, Akses: Siapa saja. Salin URL `/exec`.
   Sudah punya deployment lama? Tempel `Code.gs` terbaru lalu Deploy > Kelola deployment > ikon pensil > Versi baru > Deploy (URL tetap sama). Versi baru mengaktifkan sinkron otomatis antar pengguna (cek tiap 5 detik, hanya sheet yang berubah yang dimuat ulang) dan simpan transaksi dalam satu panggilan. Tanpa pembaruan ini dasbor tetap jalan seperti sebelumnya.
4. Buka dasbor, tempel `URL/exec?key=KUNCI` di layar masuk, buat Admin pertama.

Catatan keamanan: login hanya pembatas tampilan. Siapa pun yang tahu URL + kunci dapat membaca data lewat Web App.
