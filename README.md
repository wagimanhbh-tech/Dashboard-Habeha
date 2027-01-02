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

## Fitur analitik dan otomasi tambahan

- **Rekonsiliasi Pencairan** (Penjualan Marketplace, Keuangan): mencocokkan pesanan dengan dana cair, menandai pesanan belum cair, potongan janggal, selisih omzet, dan pencairan tanpa pesanan.
- **Target per PIC dan Marketplace** (Management Target) dengan papan peringkat di Ringkasan Executive.
- **Ringkasan Executive tampilan baru**: banner skor kesehatan, KPI dengan sparkline, tren 6 bulan interaktif (toggle Penjualan/Laba/Kas), gauge capaian bulan berjalan, donat kategori/status paket/metode bayar (hover menyorot), funnel pesanan sampai terkirim, Top pelanggan/sales/kategori, tooltip pada grafik, dan wawasan otomatis (6 teratas + tombol lihat semua).
- **Tata letak tanpa ruang kosong**: baris kartu yang belum penuh otomatis dilebarkan di semua menu; form Buat akun pengguna memakai lebar penuh dengan daftar menu dan sub menu tersusun dalam beberapa kolom.
- **Aturan Peringatan** (Agenda dan Pengingat): batas piutang, stok, biaya, retur, pencairan, dan laju target. Peringatan muncul di lonceng dan bisa dikirim lewat WhatsApp atau email.
- **Laba per Pesanan dan SKU** (Accounting, Analisis): laba bersih setelah HPP, potongan platform, dan alokasi iklan.
- **Analisis CRM** (Umum): pembeli ulang, pelanggan berisiko pergi dengan tombol WhatsApp, 20 pelanggan terbesar.
- **Skenario Arus Kas** (Finance): proyeksi 8 minggu dengan persen tertagih, penjualan, biaya, dan rencana beli stok.
- **Jenjang Persetujuan** (Pengajuan Anggaran): batas nominal yang menentukan apakah cukup Accounting, Manager, atau wajib General Manager. Nilai 0 berarti alur lengkap.
- **Pencarian global**: tombol kaca pembesar di atas atau Ctrl+K.
- **Laporan Terjadwal** (Pengaturan): email ringkasan bulanan dari Apps Script. Tempel Code.gs terbaru, deploy ulang, lalu jalankan `pasangJadwalLaporan` sekali.
- **Input Cepat** (Umum): pintasan besar untuk dipakai dari HP.
- **Import Masal Penjualan** (Umum, Penjualan, di bawah form kasir): unggah template Format Import Masal Penjualan (.xlsx atau .csv). Baris dengan NO yang sama menjadi satu pesanan. Setiap pesanan menjadi faktur lengkap (piutang atau kas, jurnal, HPP, mutasi stok) dan, bila ada resi kurir yang dikenal, juga Paket dan Lacak. Nama produk dicocokkan dengan sheet Stok, yang tidak cocok bisa dipilih manual. Pesanan duplikat (resi atau isi sama sudah ada) dilewati.
- **Rekonsiliasi Non COD** (Finance, Piutang): penjualan Non COD (transfer atau marketplace, termasuk dari Import Masal) menjadi piutang, lalu divisi Finance mencentang faktur dan mengkonfirmasi uang masuk (kas masuk, jurnal Dr Kas/Bank Cr Piutang, status Lunas). Tunai di kasir tetap langsung lunas.
- **Tanggal kirim dan diterima otomatis**: kolom Pengiriman di daftar Penjualan membaca nomor resi dan tanggal kirim dari Fulfillment (Pesanan dan Paket) dan tanggal diterima dari Monitoring Paket. Baris Import Masal tanpa resi masuk ke Fulfillment sebagai pesanan Perlu Dikemas.
- **Menu General Affairs (GA)**: stok ATK dan Seragam (sheet `GaStok` dan `GaMutasi`, dibuat lewat tombol di menu bila belum ada). Tab: Stok ATK dan Seragam (tambah barang, status Aman/Menipis/Habis), Barang Masuk, Pengeluaran / Pembagian (penerima dan divisi, stok tidak boleh minus), serta Riwayat dan Ringkasan. Peran baru: Staf GA.
- **Monitoring Paket, status paket**: paket Bermasalah (Gagal Antar) masih bisa diperbarui (wajib isi alasan). Setelah Diterima, status terkunci dan tidak bisa diubah lagi (form, editor, maupun impor). Setiap pembaruan mencatat tanggal, jam, dan nama pengubah di riwayat pelacakan; untuk sheet Lacak yang sudah ada, tambahkan kolom `Waktu Update` dan `Diperbarui oleh` (jika tidak ada, waktu dicatat di kolom Keterangan).
- **Rangkuman dan laporan paket bermasalah**: Monitoring Paket → Ringkasan memuat jumlah paket pernah gagal antar, yang sudah di-follow up, yang berhasil diterima, diantar ulang, retur, dan yang masih gagal antar, lengkap per kurir. Laporan yang sama bisa diunduh (PDF/CSV) dan ada di menu Laporan dengan rincian resi yang masih gagal antar.
- **Pengingat follow up**: paket Gagal Antar yang lebih dari 1 hari belum diperbarui dan faktur Non COD yang sudah diterima pelanggan lebih dari 2 hari tapi belum direkon Finance muncul di notifikasi. Di tab Pelacakan ada daftar Gagal Antar dengan umur kasus, tombol WhatsApp ke pelanggan, dan salin pesan.
- **Rekonsiliasi Non COD dari berkas**: impor CSV laporan pencairan marketplace atau mutasi bank (No Faktur atau No Resi, Jumlah Diterima, Biaya Admin, Tgl Cair). Dicocokkan ke piutang Non COD, lalu kas, jurnal (termasuk biaya admin), dan status Lunas dibuat otomatis.
- **GA lanjutan**: tab Permintaan Barang (pemohon mengajukan, GA menyetujui atau menolak, stok keluar otomatis), nilai rupiah dan jurnal (pembelian: Dr 1450 Persediaan ATK dan Seragam, Cr Kas/Bank; pemakaian: Dr 6350 Beban ATK dan Seragam, Cr 1450), serta tab Jatah Seragam dengan interval yang bisa diatur (seragam yang sama tidak diberikan sebelum waktunya kecuali dicentang "Tetap berikan"). Sheet baru `GaMinta`, kolom opsional `Harga Satuan` di `GaStok` dan `Nilai` di `GaMutasi`.
- **Kinerja kurir**: kolom dan grafik persentase paket yang pernah gagal antar, juga di laporan Kinerja Kurir.
- **Bukti pembaruan paket**: kolom tautan foto atau dokumen bukti di form pembaruan status, tampil di riwayat pelacakan (kolom opsional `Bukti` di sheet `Lacak`).
- **Ringkasan harian lewat email**: centang di Pengaturan > Laporan Terjadwal, lalu jalankan `pasangJadwalLaporan` sekali. Email pukul 07.00 hanya dikirim bila ada paket gagal antar belum di-follow up, Non COD belum direkon, atau stok GA menipis. Uji dengan `kirimRingkasanHarianUji`.
- **Tata letak**: semua formulir input dan impor berkas ditampilkan paling atas di tiap menu.

## Keamanan, cadangan, dan operasional
- **Login terverifikasi server (opsional)**: jalankan `aktifkanLoginServer` di Apps Script. Sandi dicek di server, hash tidak pernah dikirim ke peramban, token sesi 6 jam, salah sandi 5 kali dikunci 10 menit, hanya Admin yang boleh mengubah sheet Pengguna. Matikan dengan `matikanLoginServer`. Wajib sudah ada Admin yang punya User ID dan Sandi.
- **Cadangan otomatis ke Drive**: jalankan `pasangCadangan` sekali. Salinan harian jam 02.00 di folder "Cadangan Dasbor Usaha", disimpan 30 hari.
- **Cek status kurir (opsional)**: isi `BINDERBYTE_KEY` di Script Properties, jalankan `pasangCekKurir`. Skrip hanya mengirim email daftar paket yang sudah DELIVERED menurut kurir tetapi belum Diterima di dasbor; tidak mengubah data. Tersedia juga tombol "Cek di kurir" per resi.
- **Pindai barcode** lewat kolom "Scan barcode" di form penjualan dan lewat pencarian global (kamera bila peramban mendukung, atau scanner USB/Bluetooth). Ikon kamera di samping pilihan barang sudah dihilangkan.
- **Tur singkat** muncul saat login pertama per pengguna, bisa dibuka lagi lewat tombol ?.
- **Ekspor akuntansi** (Master Data > Ekspor Data): jurnal CSV format umum, Accurate, atau Jurnal.id, plus daftar akun. Nama kolom bisa dipetakan ulang saat impor.
- **Cetak label A6 dan surat jalan A4** massal di Fulfillment > Cetak Manifes.
- **PWA**: bisa dipasang di layar utama, cangkang aplikasi tersimpan untuk offline (data tetap butuh koneksi).

- **Retur penjualan** (Umum > Retur Penjualan): nota kredit pelanggan dengan PDF. Jurnal Dr Penjualan dan PPN Keluaran, Cr Piutang (sebesar sisa piutang) dan sisanya dikembalikan lewat akun kas. Kondisi Baik menambah stok dan membalik HPP. Perlu sheet `ReturJual` (tombol buat sheet muncul otomatis).
- **Pencocokan mutasi bank otomatis** (Accounting > Rekonsiliasi Bank): setelah impor CSV mutasi, kartu "Saran pencocokan otomatis" mencocokkan uang masuk ke piutang dan uang keluar ke hutang lewat nomor faktur di berita, nominal, dan nama. Posting sekali klik mengisi kas, jurnal, dan sisa piutang atau hutang.
- **Persetujuan perubahan sensitif** (Persetujuan > Batas Persetujuan): ubah atau hapus data transaksi dan harga jual di bawah HPP bisa diwajibkan persetujuan Manager (atau Manager lalu GM). Bawaannya mati. Admin, Manager Operasional, dan General Manager tidak terkena. Setelah disetujui, aksi yang sama diulang dan lolos satu kali.

## Pengembangan
- Edit sumber di `src/` (`style.css`, `js/*.js`, `index.template.html`), lalu `python3 tools/build.py` untuk merakit `index.html`. Commit keduanya. `python3 tools/build.py --check` memastikan keduanya sinkron.
- Tes: `npm install && npx playwright install chromium && npm test`. GitHub Actions menjalankannya pada setiap push (`.github/workflows/test.yml`).
- Naikkan `VERSI` di `sw.js` bila berkas cangkang berubah agar pengguna mendapat versi baru.

## Peta Area: pengelompokan Kota / Kabupaten

Di Monitoring Paket > Peta Area ada pilihan tingkat **Provinsi** dan **Kota / Kabupaten**. Tingkat kedua menampilkan papan petak (batas wilayah kota dan kabupaten tidak tersedia), dikelompokkan per pulau, lalu provinsi, lalu bagian Kota dan Kabupaten. Warna dan legenda mengikuti pilihan Sukses, Retur, atau Volume. Klik petak untuk membuka rincian provinsinya, yang kini memuat tabel semua kota dan kabupaten dengan kolom Jenis dan % sukses.

Jenis ditentukan dari awalan di kolom Kota ("Kota ..." atau "Kab. ..."). Tanpa awalan, nama yang termasuk 98 kota di Indonesia dianggap Kota dan selainnya Kabupaten. "Kota Bandung" dan "Bandung" digabung menjadi satu.

## Pemeriksa Kualitas Data

Menu **Audit Internal > Kualitas Data** memeriksa 20 hal dalam satu layar: faktur penjualan, pembelian, dan piutang ganda, resi dan kode barang ganda, nomor faktur dan PO yang loncat, harga jual di bawah HPP, stok negatif (total dan per gudang), HPP kosong, jatuh tempo kosong, paket Diterima tanpa tanggal terima, tanggal faktur janggal, piutang dibayar berlebih, dan jurnal tidak seimbang. Ada skor kualitas, tombol **Buka** ke menu terkait, dan **Unduh CSV**. Tombol **Perbaiki** (dengan konfirmasi) hanya untuk koreksi aman: mengisi jatuh tempo (tanggal faktur + 30 hari) dan tanggal terima paket. Kode ada di `src/js/10c-kualitas-data.js`.

## Selisih Ongkir

Menu **Monitoring Paket > Selisih Ongkir** membandingkan tagihan kurir dengan ongkir yang tercatat dan ongkir yang ditagih ke pelanggan. Impor CSV tagihan kurir (kolom wajib: No Resi dan Tagihan/Biaya Kirim/Total; opsional: Kurir, Tanggal, Berat). Setiap resi dicocokkan dengan Monitoring Paket, dan ongkir pelanggan diambil dari Pesanan. Hasilnya: **Tagihan di atas catatan** (kurir menagih lebih dari Rp 500 di atas ongkir tercatat), **Ongkir tidak tertagih** (paket ditanggung pelanggan tetapi ongkir di Pesanan lebih kecil dari tagihan), **Tagihan tanpa paket**, dan **Paket belum ada di tagihan**. Ada ringkasan per kurir dan Unduh CSV. Halaman ini hanya menganalisis, tidak mengubah data atau jurnal. Kode: `src/js/10d-selisih-ongkir.js`.

## Command Center (Ringkasan Executive)

Tab baru **Ringkasan Executive > Command Center** menampilkan papan gelap bergaya pusat komando: 12 kartu KPI berwarna (pendapatan bulan ini, laba bersih, margin laba, EBITDA, saldo kas, capaian target YTD, pertumbuhan YoY, piutang, retur paket, skor kesehatan, pelanggan aktif, temuan audit), grafik pendapatan vs target dan laba bersih per bulan, gauge capaian target YTD, donat komposisi per kategori, batang pendapatan per wilayah, dan struktur biaya YTD. Target diambil dari Management Target, laba dan biaya dari jurnal. EBITDA = laba bersih + beban penyusutan (6500). Kartu SDM pada contoh (jumlah karyawan, turnover, NPS) diganti metrik yang datanya ada, karena dasbor belum punya modul SDM. Peta wilayah memakai kolom Provinsi pada Penjualan. Warnanya mengikuti tema terang atau gelap dasbor. Kode: `src/js/10e-command-center.js`; Ikhtisar Eksekutif yang lama tetap ada.

## Fee COD pada penjualan

Di form Penjualan, bila Metode Pembayaran **COD**, muncul pilihan **Fee COD 2% atau 3%** dan kolom **Pembulatan total**. Fee = persen x (nilai barang sebelum diskon + ongkir), tanpa PPN dan tanpa pengurangan diskon. Total tagihan = nilai barang + PPN + ongkir + fee + pembulatan. Bila totalnya ganjil, isi pembulatan sendiri (boleh minus) atau tekan **Bulatkan ke Rp 100 terdekat**. Fee dan pembulatan ikut tersimpan pada Pesanan dan Penjualan (kolom opsional **Fee COD** dan **Pembulatan**), masuk ke piutang, dan tampil di nota. Di jurnal, fee dan pembulatan dikreditkan ke 6400 bersama ongkir, sehingga jurnal tetap seimbang. Pada sheet Google yang sudah ada, tambahkan dulu judul kolom "Fee COD" dan "Pembulatan" di sebelah kanan kolom terakhir sheet Pesanan dan Penjualan.

## Sinkron dengan spreadsheet

Data di dasbor mengikuti isi Google Sheets. Edit langsung di spreadsheet (ketik, tempel, tambah atau hapus baris) akan muncul di dasbor tanpa memuat ulang halaman, dengan notifikasi "Data diperbarui dari spreadsheet".

- **Segera saat kembali ke dasbor:** begitu tab dasbor dibuka lagi, data yang sudah lebih dari 30 detik disegarkan.
- **Otomatis di latar:** dasbor mengecek penanda versi tiap 5 detik, dan membaca ulang seluruh sheet paling lama tiap sekitar 80 detik sebagai jaring pengaman. Penyegaran ditunda selama Anda mengetik di sebuah form atau editor terbuka, lalu dilanjutkan sendiri.
- **Pemicu Apps Script (disarankan, sekali saja):** tempel `Code.gs` terbaru, deploy ulang, lalu jalankan fungsi `pasangSinkron` sekali dari editor Apps Script dan setujui izinnya. Pemicu itu menangkap edit manual, tempel data, serta sisip atau hapus baris yang tidak ditangkap `onEdit` sederhana, sehingga dasbor langsung tahu ada perubahan. `matikanSinkron` melepasnya.

## Laporan Kuartalan (bahan rapat manajemen)

Tab **Ringkasan Executive > Laporan Kuartalan** menyusun deck 11 slide (16:9) untuk rapat manajemen: sampul, ringkasan eksekutif, kinerja Q1 sampai Q4, satu slide per kuartal (KPI, pendapatan per bulan, analisis, produk dan pelanggan teratas), profitabilitas dan struktur biaya, komposisi penjualan (kategori, pelanggan, wilayah), operasional dan posisi keuangan, serta sorotan dan rekomendasi otomatis. Pilih tahun laporan, lihat pratinjau slide di halaman, lalu **Unduh PDF** atau **Unduh PowerPoint** (.pptx, bisa diedit di PowerPoint). Data dari penjualan, jurnal, Management Target, pengiriman, dan kas; target yang belum diisi ditampilkan "-". Satu model slide dipakai untuk pratinjau, PDF, dan PPTX supaya hasilnya sama. Kode: `src/js/10f-laporan-kuartal-data.js` dan `10g-laporan-kuartal-ekspor.js`.

## Statistik Monitoring Paket (tab Ringkasan)
Tab **Monitoring Paket > Ringkasan** kini berupa halaman **Statistik** dengan empat bagian yang bisa dicentang tampil atau sembunyi (pilihan diingat di peramban):
- **Ringkasan Pengiriman:** total, Reguler/Instan (layanan Express dihitung Instan), COD/Non COD beserta nilai COD, indikator kualitas (keberhasilan, retur, kendala, dibatalkan, kegagalan COD) dengan perubahan dibanding periode sebelumnya yang sama panjang, dan enam kartu status dengan porsi COD/Non-COD dan Reguler/Instan.
- **Analisis Retur:** total dan biaya retur, retur COD/Non-COD, panel Gagal Antar (kirim ulang, menunggu konfirmasi, potensi retur = masih gagal 3 hari atau lebih), donat penyebab gagal antar dan alasan retur, serta kota retur tertinggi.
- **Seller Insight:** ekspedisi terbaik, waktu kirim, total biaya, rasio retur tertinggi, tabel perbandingan ekspedisi, alokasi paket, dan estimasi potensi hemat ongkir (selisih tarif per kg terhadap ekspedisi termurah dengan sukses minimal 80%).
- **Customer Insight:** pelanggan aktif, baru, berulang, berisiko, pelanggan teratas, kota tujuan teratas, dan daftar pelanggan yang perlu dihubungi lewat WhatsApp.
COD ditentukan dari Metode Bayar pada faktur penjualan paket. Tag "Dibatalkan" dihitung dari pesanan berstatus batal. Daftar "Perlu perhatian" tetap ada di bagian bawah. Kode ada di `src/js/10h-statistik-paket.js`, tes `tests/23-statistik-paket.test.js`.

## Pengaturan Kurir / Ekspedisi
Menu **Pengaturan > Profil Usaha > Kurir** mengatur daftar kurir yang muncul di form penjualan (Ekspedisi), pembuatan paket, filter kurir, dan pengisian resi di Fulfillment. Bawaannya sembilan kurir yang umum dipakai: JNE, J&T Express, SiCepat, AnterAja, Pos Indonesia, ID Express, Ninja Xpress, Lion Parcel, dan SAP Express. Dari menu itu bisa:
- menambah dari daftar kurir umum (Wahana, TIKI, Paxel, J&T Cargo, Indah Logistik Cargo, Dakota Cargo, Sentral Cargo, GoSend, Grab Express, Lalamove) atau menambah kurir lain dengan nama sendiri;
- mengubah nama dan kode resi langsung di tabel (awalan nomor resi otomatis, 2 sampai 5 karakter, tidak boleh kembar); bila nama diganti, paket, pesanan, dan penjualan lama dari kurir itu ikut diperbarui setelah konfirmasi;
- **menonaktifkan** kurir (tidak muncul lagi di pilihan baru pada form penjualan, buat paket, dan filter, tetapi datanya aman dan bisa diaktifkan lagi), mengubah urutan, dan menghapus kurir yang belum pernah dipakai;
- mengembalikan ke daftar bawaan.
Kurir yang sudah dipakai data tidak bisa dihapus (nonaktifkan saja). Pesanan lama dari kurir nonaktif tetap bisa diproses. "Ambil sendiri / kurir toko" selalu tersedia. Daftar disimpan di sheet Pengaturan (kunci `kurir`) sehingga berlaku untuk semua pengguna; tanpa sheet itu tersimpan di peramban saja. Kode ada di `src/js/10i-pengaturan-kurir.js`, tes `tests/24-pengaturan-kurir.test.js`. Data demo tetap memakai lima kurir pertama.

## Catatan akses menu Pengaturan dan Pengguna
Menu **Pengaturan** dan **Pengguna** hanya tampil untuk akun berjabatan **Admin** (atau pemilik halaman). Jabatan dikenali tanpa peduli huruf besar-kecil dan spasi di sheet Pengguna. Jika kedua menu tidak muncul: pastikan kolom Jabatan akun Anda berisi "Admin", dan tidak sedang dalam mode **Pratinjau sebagai pengguna lain** (tombol "Keluar pratinjau" ada di banner kuning). Tes: `tests/25-admin-menu.test.js`.

## Demo menu per akun
Tombol **?** di bagian atas membuka tur pengguna; di langkah pertama dan terakhir ada tombol **Demo semua menu saya**. Demo menelusuri menu dan sub menu yang benar-benar ada di akun itu (sesuai jabatan dan akses yang diberikan Admin), satu per satu: halaman aslinya terbuka di belakang, dan kartu panduan di pojok kanan bawah menjelaskan fungsinya, dengan tombol Sebelumnya, Berikutnya, Menu berikutnya, dan daftar semua menu untuk melompat. Demo hanya berpindah halaman, tidak mengubah data.
Admin bisa menjalankan demo atas nama akun lain: di menu **Pengguna**, tombol **Demo menu** di baris pengguna membuka tampilan pratinjau akun itu lalu memulai demonya (keluar lewat banner "Pratinjau"). Deskripsi tiap sub menu ada di `DEMO_DESC` pada `src/js/10j-demo-menu.js`; tes `tests/26-demo-menu.test.js`.

## Laporan faktur penjualan (menu Laporan > Laporan Keuangan)
Lima laporan baru di daftar Jenis laporan (periode mengikuti filter, ada tombol PDF dan CSV dengan kolom pengesahan):
- **Rincian Faktur Penjualan per Penjual:** ringkasan per penjual (faktur, qty, penjualan, porsi, rata-rata per faktur) lalu rincian faktur tiap penjual dengan subtotal. Nama dari kolom Sales; tanpa nama masuk "Tanpa penjual".
- **Rincian Faktur Penjualan per Brand:** ringkasan per brand, lalu faktur tiap brand. Faktur campuran brand muncul di tiap brand dengan nilai barang brand itu saja.
- **Rincian Faktur Penjualan per Hari:** ringkasan harian berurutan tanggal, lalu faktur tiap hari dengan total harian.
- **Grafik Penjualan Bulanan:** grafik batang penjualan dan retur per bulan (maksimal 12 bulan terakhir pada periode; pilih "Tahun ini" untuk setahun) dan tabel per bulan dengan perubahan dibanding bulan lalu.
- **Rincian Retur Penjualan:** daftar retur dari sheet ReturJual dengan ringkasan per kondisi barang dan per penyelesaian.
Nilai penjualan sebelum PPN; faktur berstatus Retur ditandai dan tidak masuk total. Kode di `src/js/10k-laporan-faktur.js`, tes `tests/27-laporan-faktur.test.js`.

## Laporan pajak dan katalog laporan
Menu **Laporan > Laporan Keuangan** kini berupa **katalog laporan** yang dikelompokkan menurut menu (Penjualan, Monitoring Paket, Marketing, Warehouse, Purchasing, Finance, Accounting, Pajak). Klik chip kelompok untuk melihat kartu laporannya, atau ketik di kotak cari untuk mencari di semua kelompok. Klik kartu untuk membuka laporannya; pilihan jenis laporan di bawahnya juga dikelompokkan per menu. Hanya laporan yang boleh diakses akun Anda yang tampil.
Tujuh laporan pajak baru (kelompok Pajak), semuanya bisa diunduh PDF dan CSV:
- **Daftar PPN/PPnBM Keluaran** dan **Daftar PPN/PPnBM Masukan** (masukan menandai faktur yang belum punya nomor faktur pajak).
- **Rekonsiliasi PPN Lebih/Kurang Bayar:** per masa, dengan kompensasi lebih bayar ke masa berikutnya dan setoran yang tercatat.
- **Faktur Penjualan SPT Masa PPN** dan **Faktur Pembelian SPT Masa PPN:** dikelompokkan per masa pajak; pembelian dipisah antara yang dapat dikreditkan dan yang belum bernomor faktur pajak.
- **Daftar Bukti Potong PPh Pembelian:** PPh 23, 4(2), dan 22 yang dipotong perusahaan.
- **Daftar Bukti Potong PPh Penjualan:** PPh yang dipotong pelanggan. Catat di **Pajak > PPh** dengan jenis baru **PPh Dipotong Pelanggan** (status langsung Sudah Disetor, keterangan berisi pelanggan dan nomor bukti potong).
PPnBM selalu Rp0 karena dasbor belum memiliki data barang mewah. Kode di `src/js/10l-laporan-pajak.js` dan `src/js/10m-katalog-laporan.js`; tes `tests/28-laporan-pajak.test.js`.

## Pengaturan > Database

Panel **Sumber data** (tautan Apps Script / Google Sheets, Hubungkan, Muat ulang, Siapkan sheet kosong, Kosongkan data, Putuskan) tidak lagi tampil di bagian atas setiap halaman. Pengaturan penting ini dipindah ke tab **Pengaturan > Database** yang hanya bisa dibuka Admin. Lencana status koneksi di header menjadi tautan ke tab ini untuk Admin. Pesan kesalahan yang dulu menyebut "panel Sumber data" kini menunjuk ke Pengaturan > Database.

## Divisi Audit Internal

Grup menu **Audit Internal** kini lengkap untuk divisi auditor:

- **Jabatan Auditor Internal**: melihat semua menu dan laporan (mode baca saja), tetapi bisa mengisi menu Audit Internal. Tidak punya akses Pengaturan atau Pengguna.
- **Program Audit** (sheet baru `AuditProgram`): rencanakan program per area dan periode, tetapkan auditor, lalu tutup dengan kesimpulan dan tingkat pengendalian. Jumlah temuan dihitung otomatis per program.
- **Pengujian Sampel**: sampel acak, nilai terbesar, atau sistematis dari faktur penjualan, faktur pembelian, kas, jurnal, atau mutasi stok. Benih acak yang sama menghasilkan sampel yang sama, jadi bisa diulang.
- **Review Akses**: konflik pemisahan tugas per pengguna, jumlah Admin, pengguna nonaktif yang masih aktif di log, penghapusan dan aktivitas di luar jam kerja.
- **Laporan Audit** dan kelompok **Audit Internal** di menu Laporan: Laporan Hasil Audit Internal (ringkasan, ruang lingkup, hasil uji, rekonsiliasi, temuan, tindak lanjut, kesimpulan), Program dan Realisasi, Hasil Uji Kontrol, Register Temuan, Pemantauan Tindak Lanjut (umur keterlambatan), Matriks Risiko per Area, Review Akses, Ringkasan Jejak Aktivitas, dan Kertas Kerja Sampel. Semua bisa diunduh PDF atau CSV.

Sheet `AuditProgram` dibuat lewat tombol di tab Program Audit. Tingkat pengendalian pada laporan dihitung otomatis dan hanya sebagai usulan.

## Pajak: perencanaan pajak dan kepatuhan

Tiga tab baru di menu **Pajak**, dan tiga laporan di kelompok Pajak:

- **Perencanaan Pajak (tax planning):** proyeksi peredaran dan penghasilan neto fiskal setahun, perbandingan PPh Badan antar skema (tarif umum, fasilitas Pasal 31E, PPh final UMKM) lengkap dengan syarat batas peredaran, skenario biaya tambahan dan pembelian aset (penyusutan fiskal menurut kelompok dan metode), serta daftar peluang dan hal yang perlu dijaga: skema termurah, kedekatan dengan batas Rp4,8 miliar, angsuran PPh 25 berlebih atau kurang, rugi fiskal, koreksi fiskal positif, tarif marginal per Rp1 juta biaya, dan PPN masukan tanpa faktur pajak. Asumsi tersimpan per tahun di Pengaturan.
- **Kepatuhan Pajak:** skor dan 13 pemeriksaan: NPWP, kewajiban kalender terlewat, PPh terlambat setor atau lapor, angsuran PPh 25 bulanan, faktur pembelian tanpa nomor faktur pajak (termasuk yang lewat batas kredit 3 bulan), format 16 digit, nomor ganda, kesesuaian PPN dengan tarif, indikasi pemotongan PPh 23 atau 4(2) yang belum dicatat, aset tanpa kelompok pajak, dan isian SPT Tahunan.
- **Rekap SPT Masa:** rekap PPh dan PPN per masa dengan batas setor dan lapor, status, keterlambatan, serta estimasi bunga dan denda. Bunga per bulan diatur sendiri karena tarifnya berubah berkala. Jenis pajak **PPN** kini tersedia di form Catat PPh agar setoran PPN tercatat.

Semuanya perkiraan dari data di dasbor, bukan pengganti penelaahan konsultan pajak.

Catatan teknis: id form baru diberi awalan khusus (`audSmpForm`, `txpForm`, `txbForm`) karena id form yang sama dipakai dua kali menyebabkan formulir lain ikut terpanggil.

## Klik baris untuk membuka rincian

Tombol **Ubah**, **Form**, dan **Nota** di ujung baris tabel sudah dihilangkan. Cukup klik baris data (atau tekan Enter saat baris terpilih) untuk membuka rincian. Di jendela rincian Anda bisa mengubah data, menghapus, mengajukan persetujuan, dan **Cetak form** (untuk penjualan: **Cetak nota**). Di tabel Persetujuan, klik baris mencetak form dokumen sumbernya, dan tombol Setujui atau Tolak tetap ada. Pengguna dengan akses baca saja tidak bisa membuka jendela ubah. Tabel dengan tombol lain seperti Hapus di Toko tetap menampilkan tombol tersebut.

## Laporan keuangan format PSAK 118

PSAK 118 (Penyajian dan Pengungkapan dalam Laporan Keuangan, berlaku untuk periode mulai 1 Januari 2027 dan boleh diterapkan lebih awal) menjadi format laporan keuangan utama:

- **Laporan Laba Rugi (PSAK 118):** kategori Operasi, Investasi, Pendanaan, Pajak Penghasilan, dan Operasi yang Dihentikan, dengan subtotal wajib **Laba (rugi) operasi** dan **Laba (rugi) sebelum pendanaan dan pajak penghasilan**. Laba bruto tetap ada sebagai subtotal tambahan. Beban operasi menurut sifat, beban pokok penjualan menurut fungsi. Ada kolom periode pembanding (bulan atau tahun sebelumnya).
- **Laporan Posisi Keuangan:** aset lancar dan tidak lancar, liabilitas jangka pendek dan panjang, ekuitas, dengan pembanding akhir periode sebelumnya.
- **Laporan Arus Kas:** metode langsung dengan klasifikasi PSAK 118 (bunga dan dividen diterima di investasi, bunga dibayar di pendanaan, pajak penghasilan dibayar di operasi), ditambah rekonsiliasi metode tidak langsung yang dimulai dari laba operasi.
- **Laporan Perubahan Ekuitas** dan **Catatan PSAK 118** (rincian beban menurut sifat, ukuran kinerja tetapan manajemen dengan rekonsiliasi dan efek pajak, ringkasan kategori).
- **Laporan Keuangan Lengkap (PSAK 118):** semua laporan di atas dalam satu paket PDF atau CSV.
- **Pengaturan > PSAK 118:** atur kategori tiap akun laba rugi (otomatis berdasarkan nama akun), aktivitas utama entitas, dan UKTM seperti EBITDA.
- Akun baru di bagan akun bawaan: 4800 Pendapatan Bunga dan Investasi, 6980 Beban Bunga dan Keuangan, 6990 Beban Pajak Penghasilan. Data lama perlu menambahkannya di menu Akun.

## Status PKP perusahaan

Di **Pengaturan > Perusahaan** kini ada pilihan **Status PKP** (Sudah PKP atau Belum PKP) dan tanggal pengukuhan. Perhitungan pajak mengikuti statusnya:

- **Sudah PKP** (bawaan, perilaku lama): PPN dipungut pada penjualan, PPN masukan dikreditkan dengan faktur pajak, kewajiban PPN ada di kalender, Rekap SPT Masa, dan pemeriksaan kepatuhan.
- **Belum PKP:** penjualan baru tidak dikenai PPN (pilihan PPN di form penjualan terkunci pada Tanpa PPN, juga di Import Masal), pembelian baru tidak mencatat PPN masukan karena PPN dari pemasok menjadi bagian harga perolehan (form pembelian meminta total tagihan), jadwal setor dan lapor PPN hilang dari kalender, bagian PPN di Rekap SPT Masa kosong, dan laporan PPN diberi catatan. Pemeriksaan kepatuhan dan Perencanaan Pajak memantau batas peredaran **Rp4,8 miliar** (peringatan di 80% dan kewajiban mengajukan pengukuhan PKP paling lambat akhir bulan berikutnya setelah batas terlewati).
- PPh Badan (tarif umum, Pasal 31E, final UMKM) tidak bergantung pada status PKP.
- Perubahan status berlaku untuk transaksi baru. Transaksi lama tetap seperti saat dicatat, sehingga jurnal dan laporan lama tidak berubah.

## Hari libur nasional di kalender

Kalender di **Agenda Saya** kini menandai **libur nasional** (merah), **cuti bersama** (kuning), **libur perusahaan** (biru), dan akhir pekan, lengkap dengan nama hari liburnya dan legenda warna. Data libur nasional dan cuti bersama tahun **2026 dan 2027** mengikuti SKB 3 Menteri (2026: 17 libur nasional dan 8 cuti bersama; 2027: 18 libur nasional dan 8 cuti bersama). Daftar ada di `src/js/10t-hari-libur.js` (`HARI_LIBUR`); tahun berikutnya ditambahkan setelah SKB-nya terbit. Untuk tahun lain atau hari libur khusus perusahaan, Admin dapat menambahkan **Libur perusahaan** langsung di halaman Agenda. Di **Kalender Pajak**, kewajiban yang jatuh pada akhir pekan atau hari libur diberi catatan hari kerja berikutnya. Cuti bersama tidak dianggap libur wajib bagi perusahaan swasta.

## Tutup Buku: peringatan dan buka kembali khusus Admin

- Sebelum periode ditutup tampil kotak **Peringatan** (transaksi terkunci, cek penyusutan/penyesuaian/rekonsiliasi/PPN, backup, hanya Admin bisa membuka) dan pengguna wajib mencentang pernyataan sebelum "Ya, tutup periode". "Tutup semua bulan" juga meminta konfirmasi.
- Setelah ditutup, tombol **Buka kembali** hanya muncul untuk Admin; penangan klik juga menolak non-Admin, dan `Code.gs` (mode wajib login) menolak penulisan status "Buka" ke sheet TutupBuku oleh non-Admin.
- Perbaikan: fungsi `isAdm` terdefinisi ganda sehingga `isAdm()` selalu salah; kini satu fungsi menangani kedua pemakaian.
- Tes: `tests/36-tutup-buku-peringatan.test.js`.

## Bukti Kas Masuk dan Bukti Kas Keluar (BKM/BKK)

Tab **Finance > Kas dan Bank > Bukti Kas (BKM/BKK)** (`src/js/10u-bukti-kas.js`):
- Pilih bulan, alat pembayaran/rekening, dan jenis. Ada rekap kas masuk/keluar per alat pembayaran.
- Nomor otomatis berurutan per jenis dan bulan: `BKM/Oktober/2026/001`, `BKK/November/2026/001` (urut tanggal, lalu alat pembayaran; tidak berubah oleh filter).
- BKM dirangkum per tanggal (satu baris per rekening). BKK dibuat per tanggal dan alat pembayaran (satu baris per transaksi; Perkiraan diambil dari akun lawan di Jurnal). Bila baris melebihi kapasitas (BKM 14, BKK 6), lembar dilanjutkan dengan nomor berikutnya dan penanda 1/2, 2/2.
- Cetak A4: 2 BKM atau 3 BKK per lembar HVS, tanpa warna latar (untuk kertas berwarna), dengan tanda tangan Finance, Mengetahui, Accounting. Setiap bukti juga bisa dicetak satuan.
- Nomor dihitung dari data Kas, belum disimpan: menambah transaksi bertanggal lebih awal pada bulan yang sama dapat menggeser nomor bukti sesudahnya.
- Tes: `tests/37-bukti-kas.test.js`.

## Simpan yang responsif (optimistic update)

Semua tombol simpan, tambah, ubah, dan hapus lewat `commit()`. Sebelumnya tampilan baru berubah setelah penulisan ke Google Sheets dan pembacaan ulang selesai (beberapa detik). Kini data lokal langsung diubah dan layar langsung diperbarui dengan pesan "Menyimpan ke Google Sheets...", sementara penulisan berjalan di latar. Bila penulisan gagal, perubahan lokal dibatalkan (undo) lalu data dimuat ulang, dan pesan galat ditampilkan. Tes: `tests/38-simpan-responsif.test.js`.

## Data Karyawan (GA > Data Karyawan)

`src/js/10v-karyawan.js`, sheet baru **Karyawan** dan **SerahTerima** (dibuat lewat tombol "Buat sheet karyawan"; keduanya opsional, jadi dasbor lama tetap jalan).
- Form dengan 4 tab seperti contoh: Karyawan (nama, KTP, email, telepon, ID otomatis KRY-0001, jabatan, tgl masuk, cabang, departemen, penjual, status), Alamat, Pajak Penghasilan (NPWP, PTKP, gaji pokok), Rekening Gaji. Tab pajak dan rekening hanya terlihat untuk Admin dan pengguna menu Finance atau Accounting.
- Klik baris untuk membuka rincian dan mengubah data. Menonaktifkan karyawan yang masih memegang inventaris ditolak. Mengganti nama ikut memperbarui PIC aset, penerima GA, pemohon, dan riwayat serah terima.
- Terhubung ke: Aset (kolom PIC = inventaris yang dibawa; serahkan dan kembalikan, tercatat di SerahTerima dengan nomor STI-tahun-0001), Pengeluaran/Pembagian GA (seragam dan ATK atas nama penerima, jatah seragam), Permintaan Barang GA, dan Pengguna (akun login). Form Pengeluaran dan Permintaan GA memberi saran nama karyawan dan mengisi divisi otomatis.
- Laporan: Daftar Karyawan, Inventaris, Seragam, dan ATK per Karyawan (grup "Karyawan dan GA"). Data pribadi tidak dimuat di laporan.
- Data karyawan dicocokkan dengan nama (sama seperti data GA yang sudah ada), sehingga nama karyawan dibuat unik.
- Tes: `tests/39-karyawan.test.js`.

## Menu Karyawan terpisah, template dan import massal

- Menu tersendiri **Karyawan** (grup `sdm`) dengan tab Data Karyawan, Import Massal, dan Serah Terima Inventaris. Dipindah dari menu GA. Peran Staf GA baru otomatis mendapat menu ini; akun lama dengan menu GA penuh tetap bisa membukanya, dan untuk akun lain Admin mencentangnya di Pengguna.
- **Import Massal** (`src/js/10w-karyawan-import.js`): unduh template (.xlsx dengan sheet Keterangan), atau ekspor data yang ada untuk diubah. Unggah .xlsx/.csv lalu lihat pratinjau: baris Baru, Perbarui, Dilewati, atau Ditolak (nama kosong, email salah, PTKP/tanggal tidak dikenali, nama atau ID dobel). ID kosong dibuat otomatis. Pilihan "Lewati" atau "Perbarui kolom yang terisi" untuk data yang sudah ada. Kolom pajak dan rekening hanya diproses untuk pengguna dengan akses Finance atau Accounting. Perubahan nama tidak lewat import (ubah di form agar data GA ikut).
- Tes: `tests/40-karyawan-import.test.js`.

## Pasang di hosting gratis atau berbayar (InfinityFree, Hostinger, cPanel)

Hostinger saat ini tidak punya paket gratis (hanya berbayar dengan garansi uang kembali 30 hari), jadi untuk gratis pakai misalnya InfinityFree. Dasbor adalah berkas statis, sehingga bisa dipasang di hosting Apache/PHP biasa tanpa PHP atau MySQL; data tetap di Google Sheets.
1. `python3 tools/make-hosting.py` membuat `dist/dasbor-hosting.zip` (index.html kecil, `app-kode-1/2/3.txt` berisi kode aplikasi dipecah, sw.js, manifest, ikon, `.htaccess` berisi paksa HTTPS, kompresi, dan aturan cache, serta PANDUAN.txt).
2. Daftar di penyedia hosting, buat akun hosting dan subdomain, aktifkan SSL gratis.
3. Unggah isi zip ke `htdocs` (InfinityFree) atau `public_html` (Hostinger) lewat File Manager atau FTP, termasuk `.htaccess`.
4. Buka alamatnya lewat HTTPS dan hubungkan ke URL Apps Script seperti biasa. Perbarui dengan mengunggah ulang `index.html`.
Catatan InfinityFree: berkas HTML/JS/PHP di atas 1 MB dihapus otomatis setelah diunggah. Karena itu versi hosting memecah kode menjadi `app-kode-*.txt` (masing-masing di bawah 1 MB) dan `index.html` hanya ±100 KB. Semua berkas wajib terunggah. Versi GitHub Pages (`index.html` di root) tetap satu berkas.

Syarat dan fitur hosting gratis bisa berubah; periksa di situs penyedia sebelum mendaftar.

## Tombol Segarkan

Ikon panah melingkar di header (`#btnRefresh`, fungsi `refreshNow()` di `11-layar-masuk.js`) membaca ulang data dari Google Sheets seketika tanpa memuat ulang halaman, melengkapi penyegaran otomatis tiap 60 detik. Ikon berputar saat memuat, lalu muncul pesan "Data diperbarui", "Data sudah yang terbaru", atau "Gagal menyegarkan". Bila ada isian belum tersimpan, diminta konfirmasi. Di mode demo hanya menyegarkan tampilan. Tes: `tests/41-refresh.test.js`.

### Sambungan otomatis ke InfinityFree (FTP)

`.github/workflows/deploy-hosting.yml` mengunggah dasbor ke hosting lewat FTP setiap ada perubahan di `main`, sehingga hosting selalu sama dengan versi terbaru. Workflow tidak berjalan sampai secrets diisi, jadi aman.
1. Di panel InfinityFree buka akun hosting, lalu **FTP Details**: catat FTP Hostname, FTP Username, dan FTP Password.
2. Di GitHub: repo > Settings > Secrets and variables > Actions > New repository secret. Isi `FTP_SERVER` (hostname), `FTP_USERNAME`, `FTP_PASSWORD`. Opsional `FTP_DIR` bila folder tujuan bukan `htdocs/` (mis. `htdocs/dasbor/`, akhiri dengan `/`).
3. Jalankan manual sekali: tab Actions > Deploy ke hosting (FTP) > Run workflow. Setelah itu otomatis.
4. Buka `https://subdomain-anda.infinityfreeapp.com/` dan aktifkan SSL gratis di panel InfinityFree (Free SSL Certificates) agar PWA dan service worker jalan.
Password FTP jangan ditulis di kode atau chat; cukup di GitHub Secrets.

Unduhan langsung: berkas `unduh/dasbor-hosting.zip` di repo ini (dibuat ulang oleh `tools/make-hosting.py` setiap kali dasbor berubah).


## Penyimpanan di Supabase (utama)

Data kini disimpan di database Supabase (proyek "Manajemen Dashboard"), bukan lagi di Google Sheets. Google Sheets tetap bisa dipakai sebagai sumber lama atau dihubungkan manual.
- `supabase/schema.sql` membuat tabel di skema `dasbor` (tidak terbuka ke API publik) dan satu pintu masuk `public.dasbor_api`. Protokolnya sama dengan Apps Script, jadi seluruh fitur dasbor tidak berubah.
- Kunci `sb_publishable_…` di halaman memang publik; keamanan data ada di login server: begitu ada akun Admin dengan sandi, semua pembacaan dan penulisan wajib login, hash sandi tidak pernah dikirim ke peramban, percobaan salah dibatasi 5 kali per 10 menit, dan hanya Admin yang boleh mengubah Pengguna atau membuka Tutup Buku.
- Pindah data lama: Pengaturan > Database > **Salin data dari Google Sheets lama** (hanya Admin; membatalkan sendiri jika Supabase sudah berisi data agar tidak ganda).
- Menyambung ke proyek lain: tempel `https://<ref>.supabase.co?key=<kunci publishable>` di kolom sumber data, lalu jalankan `supabase/schema.sql` di SQL Editor proyek itu.
- Belum ada di Supabase: email laporan terjadwal, cadangan harian ke Drive, dan cek status kurir otomatis (itu fitur Apps Script). Cadangan manual lewat menu Backup dan Reset tetap berfungsi.

### Cadangan otomatis dan anti macet
- `supabase/cadangan.sql`: sebelum penulisan pertama setiap hari, seluruh data disalin ke tabel `dasbor.cadangan` (disimpan 30 hari). Admin bisa membuat cadangan manual dan memulihkan dari Pengaturan > Backup dan Reset > Cadangan otomatis (Supabase). Sebelum memulihkan, keadaan saat ini disimpan dulu sebagai "Sebelum pemulihan".
- Tombol Simpan: klik tidak lagi diabaikan saat dasbor sedang memuat data di latar; penyimpanan menunggu lalu berjalan. Klik ganda saat sedang menyimpan tetap ditolak agar tidak tercatat dua kali. Permintaan jaringan punya batas waktu (30 dtk baca, 60 dtk tulis) dan status "sibuk" dilepas otomatis setelah 90 detik, jadi tidak perlu refresh.
- Header: status, tombol ikon, dan kartu pengguna kini sama tinggi; nama panjang dipotong rapi (nama lengkap tampil saat kursor diarahkan).

### Ukuran index.html (batas 1 MB InfinityFree)
`python3 tools/build.py` kini menghasilkan `index.html` kecil (±100 KB), `app-kode-1/2/3.txt` (kode aplikasi, tiap berkas di bawah 1 MB), dan `dasbor-lengkap.html` (satu berkas utuh untuk tes dan dibuka dari komputer). Seluruh isi repo ini aman diunggah ke hosting tanpa kehilangan `index.html`, selama `app-kode-*.txt` ikut terunggah. Untuk hosting, tetap lebih rapi memakai `unduh/dasbor-hosting.zip`.

### Masuk pertama kali setelah pindah ke Supabase
Jika Supabase masih kosong, layar masuk menampilkan **Salin akun dan data dari Google Sheets lama** (menyalin semua sheet termasuk akun pengguna) dan **Siapkan sheet kosong** (mulai dari nol, lalu buat akun Admin pertama). Bila Google Sheets lama memakai login server, dasbor meminta User ID dan sandi Admin lama; sandi di sana disembunyikan server, jadi setelah disalin akun perlu diberi sandi baru lewat pembuatan Admin pertama.

### Memuat data besar (master spreadsheet)
Muat penuh kini bertahap: tahap pertama 3.000 baris per sheet, sheet yang masih berlanjut dibaca per 5.000 baris sambil memberi jeda ke layar (status "Memuat… Penjualan 8.000 baris…"), sehingga Apps Script tidak kehabisan waktu dan halaman tidak macet. Tanda perubahan data tidak lagi membangun satu teks JSON raksasa, dan muat ulang penuh otomatis hanya tiap 10 menit bila versi data tersedia (sisanya hanya mengambil baris baru).

### Menyalin dari Spreadsheet master (Apps Script) ke Supabase
Tombol **Salin data dari Spreadsheet master** (Pengaturan > Database, dan di layar masuk bila Supabase kosong) meminta tautan Apps Script (…/exec) master, membaca semua sheet per 5.000 baris, lalu menyimpannya per 1.000 baris sambil menampilkan kemajuan. Jika Supabase sudah berisi data, dasbor meminta konfirmasi, membuat cadangan otomatis, mengosongkan isi lama, lalu menyalin; isi lama dapat dipulihkan dari Backup dan Reset.

### Layar masuk
Tampilan masuk dirancang ulang: panel kiri berisi ringkasan fitur dan jaminan keamanan, panel kanan berupa kartu masuk dengan ikon di kolom isian, tombol bergradasi, penanda status koneksi, dan kotak pemberitahuan khusus saat penyimpanan masih kosong (salin dari Spreadsheet master atau mulai dari nol). Penyalinan dari master kini membaca semua data lebih dulu, baru mengganti isi Supabase, sehingga gagal baca tidak menghapus data.

## Kalkulator, Konsultan AI, Rekonsiliasi, dan Integrasi Marketplace

- **Menu Kalkulator** (`kalk`): *Kalkulator Pajak* (PPN, PPh 21 setahun dengan tarif Pasal 17, PPh 23, PPh 4(2) final, PPh final UMKM 0,5% dengan batas Rp500 jt orang pribadi, PPh Badan dengan Pasal 31E dan angsuran PPh 25, denda dan bunga), *Kalkulator Bisnis* (harga jual dan margin, titik impas, balik modal/ROI, cicilan, modal kerja, dampak promo), dan *Batas Aman Anggaran* (kalkulator lama yang dipindah dari Management Target). Hasil muncul langsung saat mengetik. Kode: `src/js/10z1-kalkulator.js`. Tarif dan batas dapat berubah, jadi hasil hanya perkiraan.
- **Rekonsiliasi Bulanan dan Tahunan** (Accounting): mencocokkan penjualan, PPN keluaran dan masukan, kas, piutang, hutang, persediaan, register pajak, marketplace, dan penyusutan dengan jurnal. Tampilan tahunan memuat matriks per bulan, status tutup buku, pengesahan (tersimpan di Pengaturan sebagai `rkp_<periode>`), serta unduh PDF dan CSV. Kode: `src/js/10z2-rekonsiliasi.js`.
- **Konsultan AI** (`ai`): *Konsultan Pajak AI* menjawab dari panduan pajak bawaan dan dari data usaha (gratis, tanpa internet tambahan). *Masukan Keuangan dan Pajak* menyusun peringatan otomatis (penjualan, margin, piutang, hutang, kas, stok, ROAS, konsentrasi pelanggan, batas PKP, kepatuhan pajak, tenggat, rekonsiliasi). Kode: `src/js/10z3-ai-konsultan.js`.
  - **Claude (opsional)**: Edge Function Supabase `konsultan-ai` (`supabase/functions/konsultan-ai/index.ts`, model `claude-sonnet-5-5`) memakai fungsi `public.dasbor_ai_izin` (`supabase/ai.sql`) yang memeriksa sesi login, peran, dan batas 30 pertanyaan per hari per pengguna. Mesin AI: Gemini (gratis, secret `GEMINI_API_KEY`, model dipilih otomatis dari daftar model Google (Flash terbaru, otomatis pindah bila model lama dihapus), bisa dipaksa lewat secret `GEMINI_MODEL`) dipakai lebih dulu; Claude (secret `ANTHROPIC_API_KEY`) menjadi cadangan bila Gemini gagal atau satu-satunya bila Gemini tidak dipasang. Aktif hanya bila login server menyala dan salah satu secret dipasang di Supabase (Edge Functions > Secrets). Kunci tidak pernah ditulis di kode atau chat. Data yang dikirim hanya pertanyaan dan ringkasan total (tanpa nama pelanggan), dan bisa dimatikan di halamannya.
- **Pusat Integrasi Marketplace** (`mphub`, di menu Penjualan Marketplace): status impor Shopee, TikTok Shop/Tokopedia, dan Lazada, pesanan belum cair, serta panduan mengunduh laporan dari Seller Center. Sinkronisasi otomatis lewat API platform belum aktif karena butuh aplikasi developer yang disetujui; integrasi tetap lewat impor laporan. Kode: `src/js/10z4-integrasi-marketplace.js`.

## Penjualan Reseller dan perbaikan cetak PDF

- **Penjualan Reseller** (menu Umum, kelompok Reseller): tiga tab, yaitu *Penjualan Reseller* (form + daftar faktur berawalan `RSL-`), *Harga Reseller* (harga khusus per barang, bisa bertingkat menurut qty/grosir), dan *Data Reseller* (master reseller dengan diskon tetap). Datanya disimpan **terpisah** di sheet `Reseller`, `HargaReseller`, dan `PenjualanReseller` (tombol "Buat sheet Reseller" bila belum ada). Penyimpanan tetap mengurangi stok, memposting jurnal (piutang atau kas, 4100, 2200, HPP 5100/1400), dan mencatat piutang bila tempo. Invoice PDF memakai `notaData` yang membaca faktur RSL- dari sheet reseller. PPN, Rekonsiliasi, dan Masukan AI ikut menghitung penjualan reseller; laporan penjualan lain (rekap brand, PIC, dst.) masih memakai penjualan biasa saja, sedangkan Laba Rugi dari jurnal sudah mencakup reseller. Retur reseller belum tersedia. Kode: `src/js/10z5-reseller.js`.
- **Cetak PDF tidak lagi terpotong**: `makePdf().text` kini menyusutkan atau memotong dengan ".." teks yang melewati tepi halaman atau lebar kolom (opsi `maxW`). Kop laporan membungkus nama perusahaan, alamat, judul, dan subjudul ke beberapa baris. Kop Nota, Invoice, Purchase Order, Nota Kredit, dan Surat Pengingat membungkus alamat, dan nama barang panjang dibuat dua baris.

## KOL dan Affiliate, Jurnal Marketplace, Jurnal Pembalik

- **KOL dan Affiliate** (menu baru, kelompok Keuangan): tab *Ringkasan*, *Data KOL*, *Kampanye*, *Biaya KOL* dan *Biaya di Marketplace*. Biaya KOL (fee tetap, komisi, bonus, sampel/endorse barang, lain-lain) langsung dijurnal: Debit beban 6830/6840/6850, Kredit hutang KOL 2700 (dikurangi PPh 21/23 bila dipilih, ke 2300/2400). Sampel barang mengurangi stok dan dijurnal ke 6850/Persediaan. Pembayaran ke KOL mencatat Kas Keluar dan jurnal Debit 2700 / Kredit kas.
- **Import Marketplace**: kolom baru *Komisi Affiliate* (`aff`) dipisah dari *Biaya Layanan dan Lain*. Rumus lama tetap (omzet - admin - lain = cair; `lain` sudah termasuk affiliate). Sheet `MpCair` perlu kolom `Komisi Affiliate` dan `No Jurnal` (tombol "Tambah kolom otomatis").
- **Jurnal Marketplace** (menu Marketplace): memposting pencairan yang belum dijurnal, satu jurnal per saluran/toko/tanggal. Debit 1280 Saldo Marketplace (dana cair), 6860 Admin, 6870 Layanan dan Lain, 6840 Komisi Affiliate; Kredit 4100 Penjualan atau 1300 Piutang (bila penjualan sudah dicatat di menu Penjualan). Baris yang terposting ditandai di `MpCair.No Jurnal` sehingga tidak ganda. Form *Catat penarikan dana* memindahkan 1280 ke bank. Pada cara "penjualan belum dicatat", PPN keluaran (2200) dipisah dari omzet (opsi: omzet sudah termasuk PPN / tanpa PPN) dan HPP diposting (Debit 5100, Kredit 1400) dari barang di pesanan marketplace, sekali per pesanan; stok dan mutasi ikut berkurang (opsional). Pada cara "sudah dicatat sebagai piutang" PPN dan HPP tidak diposting lagi. Tes 54.
- **Jurnal Pembalik** (menu Accounting): jurnal penyesuaian dengan pembalik otomatis tanggal 1 bulan berikutnya, serta pembalikan jurnal yang sudah ada (debit/kredit ditukar). Satu jurnal hanya bisa dibalik sekali; periode tutup buku ditolak.
- Akun baru otomatis ditambahkan ke Daftar Akun: 1280, 2700, 6830, 6840, 6850, 6860, 6870. Tes 51, 52, 53.

## Kalkulator ROI dan pembaruan otomatis

- **Kalkulator ROI** (menu Kalkulator): ROI investasi (ROI total/tahunan, balik modal, NPV, IRR), ROI iklan (ROAS, ROAS impas, biaya per pesanan), ROI KOL dan affiliate (omzet impas) dan ROI persediaan (GMROI, perputaran stok). Hasil dilengkapi penilaian dan catatan analisis. Di bawahnya ada *Analisis ROI dari data usaha*: ROI nyata per platform iklan, per KOL dan komisi affiliate marketplace pada periode terpilih, dengan ringkasan paling untung, paling lemah, dan ROAS impas. Laba dihitung dari margin kotor penjualan. Tes 55.
- **Pembaruan otomatis di hosting**: `tools/build.py` menulis `versi.txt` (kode versi). Dasbor memeriksanya tiap 5 menit dan saat tab kembali dibuka; bila hosting berisi versi lebih baru muncul tombol "Muat ulang sekarang". Unggah ke hosting dilakukan otomatis oleh workflow FTP di atas begitu secrets FTP diisi (workflow kini memberi peringatan kuning bila belum diisi). `versi.txt` ikut dalam zip hosting.

## Laporan baru di menu Laporan

Delapan laporan ditambahkan (bisa dilihat, diunduh PDF dan CSV): *Rekap Biaya KOL dan Affiliate*, *Kinerja Kampanye KOL (ROI)*, *Hutang Fee dan Komisi KOL* (kelompok KOL dan Affiliate), *Rincian Biaya Marketplace per Saluran*, *Status Jurnal Marketplace dan Saldo 1280*, *Analisis ROI Promosi* (kelompok Marketing), *Daftar Jurnal Penyesuaian dan Pembalik* (Accounting), dan *Penjualan Reseller per Reseller* (Penjualan). Laporan terdaftar lewat `rxAdd()` di `src/js/10zb-laporan-baru.js` (`RPT_EXT`, dipanggil dari `buildReport`). Tes 56.

## Konsultan AI lebih responsif (streaming)

Edge Function `konsultan-ai` mengirim jawaban bertahap (Server-Sent Events, `stream:true`), memakai pengaturan pikir-singkat Gemini (`thinkingLevel: minimal`, otomatis diulang tanpa pengaturan bila ditolak), dan tidak lagi memanggil daftar model di setiap pertanyaan (model yang terakhir berhasil diingat, daftar baru diambil hanya bila model ditolak 404). Di dasbor, jawaban cepat dari panduan bawaan langsung tampil lalu diganti teks AI begitu potongan pertama tiba; bila AI gagal atau lebih dari 40 detik, jawaban panduan tetap dipakai. Tes 57.

## Menu KOL dan Affiliate lebih lengkap

- **Data KOL** kini memuat followers (tier Nano sampai Mega otomatis), engagement, niche, kota, kontrak mulai/berakhir (ditandai bila hampir habis), link profil, manajer, dan rating. Ada tombol *Ubah* untuk memperbarui atau menonaktifkan KOL.
- **Profil KOL** (tab baru): satu halaman per KOL berisi data diri, kontrak, KPI (kampanye, biaya, hutang, omzet, ROAS, ROI), daftar kampanye dan riwayat pembayaran, plus unduhan PDF/CSV.
- **Kampanye** punya alur status (Rencana, Brief Dikirim, Konten Review, Tayang, Selesai, Batal), platform, jenis konten, tanggal tayang, link konten, voucher, dan metrik views, likes, komentar, share, klik, pesanan. Dihitung ROAS, ROI, CPA, CPM, CPC, ER, CTR, dan konversi. Fee dan komisi diisi otomatis dari data KOL bila dikosongkan.
- **Ringkasan** diperluas: KPI, daftar *Perlu tindakan* (kontrak berakhir, kampanye telat atau belum diisi omzetnya, hutang lebih dari 30 hari), peringkat performa KOL, tren 6 bulan, dan rekap per platform.
- **Biaya**: jenis Komisi Penjualan terhitung otomatis dari omzet kampanye (persen komisi dikurangi yang sudah dicatat), dan tiap biaya punya tombol *Bukti PDF* (bukti pembayaran).
- Laporan baru: *Profil dan Riwayat KOL* dan *Peringkat Performa KOL (ROI)*.
- Kolom baru di sheet `KolData` dan `KolKampanye` bersifat opsional; tekan *Tambah kolom otomatis* sekali di halaman terkait. Tes 58.

## Import laporan platform ke KOL dan Affiliate

Menu **KOL dan Affiliate > Import Laporan Platform** membaca file .xlsx atau .csv dari TikTok Shop Affiliate, Shopee Affiliate, Lazada, atau laporan performa konten (Instagram, TikTok, YouTube).

- Kolom dikenali otomatis dari judulnya: nama kreator, GMV atau penjualan, komisi, pesanan, views, klik, likes, komentar, share, tanggal, status. Baris judul boleh tidak di baris pertama.
- Baris berstatus batal, refund, atau retur dilewati. Nomor pesanan yang sama dihitung sekali. Bila periode diisi, baris di luar periode dilewati.
- Kreator dicocokkan ke Data KOL lewat akun, nama, atau kode referal. Yang belum ada dibuat otomatis sebagai Affiliate (bisa dimatikan).
- Hasilnya masuk ke Kampanye per KOL (omzet, pesanan, views, klik, dll), sehingga ROAS, ROI, dan CPA terhitung. Nama kampanye + KOL yang sama diganti angkanya, jadi impor ulang tidak menggandakan.
- Laporan tanpa kolom kreator: pilih KOL pemilik laporan.
- Komisi platform dipotong saat pencairan dan dijurnal lewat Jurnal Marketplace (akun 6840), jadi impor ini tidak membuat jurnal baru.
- Perlu sekali menekan "Tambah kolom otomatis" bila banner muncul.

## Laporan Hutang (mutasi per pemasok)

Menu **Laporan > Purchasing > Laporan Hutang (Mutasi per Pemasok)** menampilkan tabel per pemasok: Saldo Awal Utang, Pembelian, Potongan Pembelian, Retur Pembelian, PPN Masukan, Pembayaran Utang, dan Saldo Akhir Utang, lengkap dengan baris Total. Angka dalam Rupiah dan mengikuti periode yang dipilih. Saldo akhir = saldo awal + pembelian - potongan - retur + PPN masukan - pembayaran, dan selalu sama dengan total sisa hutang di menu Hutang. Potongan pembelian belum punya pencatatan khusus sehingga tampil "-". Bisa diunduh sebagai PDF atau CSV seperti laporan lain.

## Anggaran Bisnis per bulan (di Command Center)

Di bagian bawah **Ringkasan Executive > Command Center** ada kartu **Anggaran Bisnis [tahun]**. Pilih tahun, lalu tulis rencana omzet, biaya, dan cashflow untuk tiap bulan di tabel "Tulis rencana per bulan" dan tekan Simpan. Hasilnya tampil sebagai ringkasan tahunan (omzet, biaya, laba bersih, cashflow), kartu 12 bulan, dan grafik tren cashflow. Laba = omzet - biaya. Cashflow yang dikosongkan dihitung sama dengan laba. Untuk bulan yang sudah berjalan, kartu menampilkan realisasi omzet dan persentase capaiannya. Tombol "Isi otomatis" mengisi dari realisasi tahun sebelumnya dengan kenaikan persen pilihan Anda. Data disimpan di sheet baru `RencanaBulan` (tombol "Buat sheet rencana" muncul sekali bila belum ada).

## Menu samping dikelompokkan per divisi

Bilah menu kiri kini dibagi per divisi: Menu utama, Finance (Finance, Management Target), Accounting, Tax, Warehouse (Warehouse, Fulfillment), Purchasing, Monitoring Paket, Marketing (Penjualan Marketplace, Marketing, KOL dan Affiliate), General Affairs (GA, Karyawan), Audit, Alat bantu (Pengajuan Anggaran, Persetujuan, Laporan, Kalkulator, Konsultan AI), dan Sistem. Susunannya diatur oleh `SB_SEC` di `src/js/03-tutup-buku-backup-dan-reset.js`.

## Surat Penerimaan Barang dan Surat Barang Keluar (A5)

Di **Warehouse > Penerimaan** dan **Warehouse > Barang Keluar**, tiap baris dokumen punya tombol **Cetak** (kolom "Surat A5"). Hasilnya PDF kertas A5 bernama Surat Penerimaan Barang (GR) atau Surat Barang Keluar (GI), berisi nomor, tanggal, gudang, pemasok atau alasan, daftar barang, total jumlah, dan nilai persediaan. Di bagian bawah ada tiga kotak tanda tangan: Dibuat oleh (Warehouse), Diotorisasi oleh (Accounting), dan Disetujui oleh (Manager Operasional). Nama Accounting dan Manager Operasional terisi otomatis bila tiap peran itu hanya dipegang satu pengguna aktif, selain itu dibiarkan kosong untuk ditulis tangan.

Menu samping: Finance, Accounting, dan Tax kini satu kelompok bernama "Finance, Accounting dan Tax".

### Pembaruan surat gudang A5

- Tampilan cetak lebih profesional: kop surat dengan logo dan alamat perusahaan, kode dokumen GR atau GI, panel informasi, tabel barang (jumlah, harga pokok, nilai), terbilang, kotak catatan, dan kotak tanda tangan.
- Form Barang Keluar punya alasan baru **Pemakaian pribadi** dan kolom **Nama penerima atau peminta barang**. Untuk alasan **Sampel**, **Pemakaian internal**, dan **Pemakaian pribadi**, nama itu wajib diisi dan surat cetak memuat kotak tanda tangan **Penerima / peminta** di samping Dibuat oleh, Diotorisasi oleh (Accounting), dan Disetujui oleh (Manager Operasional).
- Setelah Penerimaan atau Barang Keluar tersimpan, muncul pertanyaan **Cetak surat? YA atau TIDAK**. Surat juga tetap bisa dicetak kapan saja lewat tombol Cetak di tabel.

### Surat gudang tanpa nominal, dan Laporan Keuangan per Brand

- Surat Penerimaan Barang dan Surat Barang Keluar kini hanya memuat nomor, tanggal, gudang, pemasok atau alasan, kode, nama barang, dan jumlah. Harga pokok, nilai, total rupiah, dan terbilang dihapus.
- **Laporan > Marketing > Laporan Keuangan per Brand**: tabel laba rugi per brand (penjualan kotor, retur, penjualan bersih, HPP, laba kotor, margin, biaya pemasaran, laba setelah pemasaran) dan tabel biaya pemasaran per brand (spending iklan, ROAS iklan, biaya KOL, ROAS KOL). Brand ditentukan dari kategori produk di Master Data > Brand. Penjualan tanpa brand tampil sebagai "(Tanpa brand)". Biaya admin marketplace dan beban umum belum dialokasikan ke brand.

## Tugas Saya dan Tugas Tim (Agenda & Pengingat)

Dua menu baru di grup **Agenda & Pengingat**, terlihat oleh semua pengguna:

- **Tugas Tim**: atasan (Admin, General Manager, Manager, atau peran yang mengandung kata Manager, Kepala, Supervisor) memberi tugas ke PIC lewat form Beri tugas: judul, uraian, PIC, tenggat, prioritas, dan kapan PIC diingatkan. Halaman ini juga menampilkan beban kerja per PIC (aktif, terlambat, selesai, rata-rata progres) dan daftar tugas tim. Atasan bisa mengingatkan lewat WhatsApp, membatalkan, meminta revisi tugas yang sudah selesai, atau menghapus. Staf biasa hanya bisa membuat tugas untuk dirinya sendiri.
- **Tugas Saya**: daftar tugas untuk pengguna yang masuk, dikelompokkan Terlambat, Hari ini, 7 hari ke depan, Selanjutnya, dan Selesai. PIC menekan Mulai atau Selesai, atau memperbarui status, progres, dan catatan lewat form Perbarui progres.
- **Pengingat di lonceng**: PIC mendapat pengingat tugas terlambat, tenggat hari ini, mendekati tenggat sesuai pilihan atasan (H-0 sampai H-7), dan tugas baru yang belum dimulai. Atasan mendapat pengingat bila tugas yang ia berikan terlambat dikerjakan PIC.
- Data disimpan di sheet baru `Tugas` (tombol "Buat sheet Tugas" muncul sekali bila belum ada).

## Rekap Pemasukan dan Pengeluaran

**Laporan > Finance > Rekap Pemasukan dan Pengeluaran** merangkum uang masuk dan keluar kas dan bank pada periode terpilih: ringkasan (saldo awal, pemasukan, pengeluaran, surplus atau defisit, saldo akhir), pemasukan dan pengeluaran menurut kategori (akun lawan di jurnal, dengan porsi persen), dan rekap per bulan dengan saldo kumulatif. Totalnya selalu sama dengan Rincian Saldo Kas dan Bank. Pemindahan antar rekening dan saldo awal tidak dihitung sebagai pemasukan atau pengeluaran.

## Surat Penggantian Barang (salah isi / bocor / rusak dari pabrik)

Di **Warehouse > Penggantian Barang** catat barang yang salah isi, bocor, atau rusak dari pabrik: pemasok, nomor PO, kode barang, jumlah, jenis masalah, batch, dan keterangan. Setelah disimpan, muncul pertanyaan **Cetak surat? YA / TIDAK**. Surat Permohonan Penggantian Barang (A5) ditujukan ke pemasok dan memuat tiga kotak tanda tangan: Dibuat oleh Warehouse, Diotorisasi Accounting, Disetujui Manager Operasional. Status klaim dapat diubah: Diajukan, Disetujui pabrik, Pengganti diterima, Ditolak. Stok tidak berubah otomatis: catat barang rusak lewat Barang Keluar alasan "Retur ke pemasok", dan barang pengganti lewat Penerimaan. Sheet baru `Penggantian`: tekan tombol "Buat sheet" sekali bila muncul.

## Pengajuan Kirim Ulang Produk (dari Sales untuk customer)

Di **Fulfillment > Kirim Ulang Produk**, sales atau penjual mengajukan kirim ulang produk ke customer (paket hilang di ekspedisi, rusak saat pengiriman, salah kirim, salah isi atau bocor, dan lainnya). Isi nama sales, data customer dan alamat tujuan, nomor pesanan dan resi lama, produk, jumlah, alasan, dan siapa yang menanggung ongkir. Setelah disimpan muncul pertanyaan **Cetak surat? YA / TIDAK**. Surat Pengajuan Kirim Ulang Produk (A5) memuat data customer dan produk, dengan tanda tangan Diajukan oleh (Sales), Diotorisasi oleh (Accounting), dan Disetujui oleh (Manager Operasional). Status: Diajukan, Disetujui, Dikirim ulang (nomor resi baru dicatat), Ditolak. Tombol Setujui dan Tolak hanya muncul untuk Admin, manager, atau Accounting. Stok tidak berubah otomatis: keluarkan barangnya lewat Barang Keluar setelah disetujui. Sheet baru `KirimUlang`: tekan tombol "Buat sheet" sekali bila muncul.

## Kalkulator Bisnis: pengaturan per bulan

Di **Kalkulator Bisnis** (Batas Aman Anggaran) ada bagian **Pengaturan per bulan**. Pilih bulan lewat kotak bulan atau tombol Bulan lalu dan Bulan depan. Tiap bulan menyimpan sendiri nama skenario, target penjualan, persentase pos, dan realisasi, dengan kunci pengaturan `kal.bisnis.YYYY-MM`. Penjualan aktual dan tombol "Tarik realisasi dari jurnal" memakai bulan yang dipilih. Tombol **Salin dari bulan lalu** menyalin target dan persentase pos dari bulan sebelumnya (realisasi dikosongkan). Bulan yang belum pernah disimpan memakai pengaturan lama sebagai bahan awal. Daftar bulan tersimpan tampil sebagai tombol cepat. Tekan Simpan sebelum pindah bulan.

## Tampilan ringkas per nomor dokumen

Tabel yang tadinya satu baris per barang (PO, Penerimaan, Barang Keluar, Transfer, Penyesuaian, dan Penjualan) sekarang satu baris per nomor dokumen. Baris menampilkan jumlah barang, total qty, nilai, dan status gabungan. **Klik nomor dokumen** (PO, GR/GI, atau faktur) untuk membuka jendela rincian barang, lengkap dengan tombol Ubah dan Cetak. Tekan Esc atau tanda X untuk menutup.

## Lampiran foto bukti

Form **Kirim Ulang Produk** dan **Penggantian Barang** punya dua kolom foto bukti (opsional): foto paket rusak atau bocor, tangkapan layar status ekspedisi, atau resi. Foto otomatis diperkecil menjadi JPEG kecil (di bawah batas 50.000 karakter per sel Google Sheets) dan tersimpan di kolom Bukti 1 dan Bukti 2. Di daftar, tombol **Lihat bukti** membuka foto. Surat cetak mencantumkan jumlah lampiran. Pengguna lama menekan "Tambah kolom otomatis" sekali agar kolom bukti dibuat.

Surat Pengajuan Kirim Ulang Produk selalu 1 lembar A5: kop surat, blok nomor dan tanggal, data customer, tabel produk, rincian, foto bukti (maksimal dua foto berdampingan, bagian Lampiran Foto Bukti), dan tiga kotak tanda tangan.

## Jurnal otomatis Kirim Ulang Produk

Saat pengajuan yang sudah **Disetujui** diubah menjadi **Dikirim ulang** (tombol "Sudah dikirim"), muncul jendela untuk mengisi tanggal kirim, gudang asal, nomor resi baru, dan biaya ongkir. Setelah disimpan, sistem otomatis:
- mengeluarkan stok (mutasi Pengeluaran, nomor GI) dari gudang yang dipilih;
- menjurnal **HPP** barang: Beban Kerugian Kirim Ulang Produk (6710) di debit, Persediaan (1400) di kredit, sebesar jumlah dikali harga pokok;
- bila ongkir **ditanggung perusahaan**: Beban Ongkir Kirim Ulang (6410) di debit, akun kas atau bank pilihan di kredit, dan tercatat juga di Kas dan Bank. Bila ditanggung ekspedisi atau customer, ongkir tidak dijurnal.
Nomor jurnal dan nomor mutasi tersimpan pada pengajuan. Pengajuan yang sudah dijurnal tidak bisa dihapus; batalkan lewat Jurnal Pembalik. Akun 6710 dan 6410 ditambahkan otomatis ke Bagan Akun. Pengguna lama menekan "Tambah kolom otomatis" sekali.

## Notifikasi WhatsApp ke penyetuju

Isi nomor WhatsApp penyetuju di **Pengaturan > Pengesahan** (Manager Operasional dan Accounting). Setelah pengajuan Kirim Ulang Produk atau klaim Penggantian Barang disimpan, muncul tombol **WA ke Manager Operasional** dan **WA ke Accounting**: WhatsApp terbuka dengan pesan yang sudah terisi (nomor pengajuan, customer atau pemasok, barang, alasan), tinggal tekan Kirim. Di daftar Kirim Ulang ada tombol **Kabari WA** untuk mengingatkan lagi. Lonceng pengingat di dasbor juga menampilkan jumlah pengajuan yang menunggu persetujuan bagi Admin atau atasan. (Dasbor ini tidak bisa mengirim WhatsApp sendiri tanpa layanan berbayar, jadi pengiriman terakhir tetap satu ketukan oleh pengaju.)

## Sinkron dengan jurnal

Menu Audit > Rekonsiliasi punya uji baru: pengajuan Kirim Ulang yang berstatus Dikirim ulang harus punya nomor jurnal dan nomor mutasi stok. Nilai stok yang keluar (jumlah dikali harga pokok) sama dengan kredit Persediaan 1400, sehingga selisih uji "Persediaan sama dengan akun 1400" tidak bergeser oleh fitur ini.

## Menu lebih ringkas

Sidebar kini terdiri dari 8 kelompok menurut fungsi: Ringkasan; Penjualan dan Marketing; Keuangan, Akuntansi dan Pajak; Gudang, Pembelian dan Pengiriman; Umum dan SDM; Persetujuan dan Audit; Laporan dan Alat Bantu; Sistem. Menu kembar dilebur ke satu fitur yang paling lengkap (tautan lama otomatis membuka yang baru):
- Perlu Dipesan (Warehouse) dilebur ke **Rekomendasi Pesan** (Purchasing): sudah memuat jumlah sudah dipesan, pilih banyak barang, dan tombol Buat PO.
- Rincian Saldo Bank dilebur ke **Laporan Kas Bank**, yang sudah memuat saldo awal, saldo akhir per rekening, dan mutasi harian.
- Stok (Accounting) dilebur ke **Stok per Gudang**: stok per gudang, tambah barang, dan integrasi akun 1400.
- Proyeksi Kas dilebur ke **Skenario Arus Kas**.

## Warna sesuai logo Habeha

Warna dasbor kini mengikuti logo Habeha: biru kerajaan (aksen utama #0B4DB0) dengan biru tua (#0A2A5E) untuk sidebar, banner, dan halaman masuk, serta biru muda untuk grafik. Tema gelap memakai biru terang (#5B9BF5). Laporan PDF, Excel, dan surat cetak (Kirim Ulang, Penggantian) memakai warna aksen biru yang sama.

## Laporan fitur baru

Tiga laporan baru tersedia di daftar **Laporan** (bisa diunduh PDF dan Excel): **Rekap Kirim Ulang Produk** (menurut status, alasan, sales, dan penanggung ongkir, lengkap dengan HPP dan ongkir dari jurnal), **Rekap Penggantian Barang** (menurut status, pemasok, dan jenis masalah), dan **Rekap Tugas per PIC** (beban kerja, selesai, berjalan, terlambat).

## Data sisa hutang di jendela Pemasok

Saat membuka **Rincian dan ubah pemasok** (tombol Ubah di daftar Pemasok), muncul kotak **Data hutang ke pemasok ini** yang dihitung otomatis dari faktur pembelian: sisa hutang, jumlah faktur belum lunas, total pembelian, sudah dibayar, hutang terlambat (lewat jatuh tempo), jatuh tempo terdekat, dan jumlah PO yang masih terbuka. Kotak ini hanya tampilan, tidak bisa diubah; angkanya ikut berubah saat pembayaran hutang dicatat.

## Pilihan PPN di penjualan dan pembelian

Form **Penjualan**, **Invoice manual**, **Reseller**, **Catat pembelian** dan **Faktur dari PO** sekarang punya pilihan **Tambah PPN / Tanpa PPN** yang selalu bisa dipilih, juga saat perusahaan belum PKP. Bawaannya **Tanpa PPN** bila status Non PKP (atau bila preferensi PPN bawaan "Tanpa PPN"). Pilih Tambah PPN hanya bila memang ada PPN pada transaksi tersebut.

## Tampilan

Logo Habeha tampil di layar masuk, menu samping, dan kop laporan (bila logo perusahaan belum diunggah di Pengaturan, dipakai logo bawaan). Kop laporan dirapikan (logo di kiri, garis biru), tabel laporan tidak lagi keluar dari kertas, kolom Kredit pada tabel Jurnal tampil lengkap, dan layar masuk lebih ringkas di layar pendek.

## Struktur Tim (siapa membawahi siapa)

Menu **Agenda & Pengingat > Struktur Tim** menampilkan bagan jabatan seperti file contoh (Owner, General Manager, Manager, SPV, Leader, sampai staf), bisa dilihat sebagai **Bagan** atau **Daftar**, dan diunduh sebagai **PDF** (kop dan logo perusahaan, lebar halaman menyesuaikan jumlah tim).

- Data diambil dari **Data Karyawan**: kolom baru **Atasan** (ID karyawan atasan langsung) dan **Tim**, diisi lewat form karyawan (Atasan langsung dan Tim). Tekan **Tambah kolom otomatis** sekali bila diminta.
- Tombol **Muat struktur Habeha** mengisi seluruh bagan dari file Struktur Jabatan CV Habeha (karyawan yang sudah ada hanya diperbarui jabatan, tim, dan atasannya; yang belum ada ditambahkan; posisi kosong ditandai Lowong).
- Klik nama untuk melihat anggota tim, tugas aktif dan terlambat, kirim ulang berjalan, dan inventaris tim.
- Tertaut ke: **Tugas Tim** (pemimpin tim otomatis boleh memberi tugas, tetapi hanya ke anggota timnya; Admin tidak dibatasi), **lonceng pengingat** (tugas anggota tim yang terlambat), dan laporan **Struktur Tim dan Jabatan**. Pengguna dihubungkan ke karyawan lewat kesamaan nama.

## Divisi Creative

Menu **Penjualan dan Marketing > Creative** (Ringkasan Creative dan Brief Konten) untuk tim Creative:

- **Brief Konten:** siapa pun (sales, marketing, CS) mengirim kebutuhan video, desain grafis, foto produk, copywriting, atau konten live lengkap dengan brand, tenggat, prioritas, dan arahan. PIC dipilih dari anggota tim Creative (otomatis dari kolom Tim = Creative di Struktur Tim), atau dikosongkan agar Leader Creative yang menentukan. PIC memperbarui status (Baru, Dikerjakan, Revisi, Selesai, Batal) dan mengisi link hasil; peminta bisa meminta revisi.
- **Ringkasan Creative:** brief berjalan, terlambat, belum ada PIC, selesai bulan ini, beban kerja per anggota, dan tenggat terdekat.
- **Terhubung:** Struktur Tim (daftar anggota), lonceng pengingat (brief baru, terlambat, dan belum ada PIC untuk Leader), laporan **Rekap Brief Divisi Creative**, dan peran baru **Staf Creative** di menu Pengguna.
- Sheet baru **BriefCreative**: tekan tombol "Buat sheet Brief Creative" sekali bila diminta.

## Bank Konten

Menu **Creative > Bank Konten** adalah perpustakaan hasil konten (video, desain, foto, copy) yang siap dipakai ulang. Isi: judul, jenis, brand, produk, platform, link file, tag, pembuat, status (Siap pakai, Sudah tayang, Arsip), dan jumlah pemakaian. Bisa dicari dan disaring menurut jenis, brand, platform, dan status. Brief Creative yang selesai dan sudah berisi link hasil otomatis ditawarkan untuk disimpan ke Bank Konten (satu klik). Sheet baru **BankKonten**: tekan "Buat sheet Bank Konten" sekali bila diminta.

## Claim Customer (dulu Pengajuan Kirim Ulang Produk), persetujuan berjenjang

Menu **Umum > Claim Customer**: sales mengajukan claim kirim ulang produk (form, foto bukti, surat A5). Alurnya:
1. **Diajukan** oleh Sales.
2. **Diperiksa** oleh Accounting (tombol Periksa; hanya peran Accounting atau Admin).
3. **Disetujui** oleh Manager Operasional (tombol Setujui; baru aktif setelah diperiksa).
4. Setelah disetujui, claim otomatis muncul di **Fulfillment > Kirim Ulang Claim**. Fulfillment menekan Catat pengiriman (stok keluar, jurnal HPP dan ongkir otomatis seperti sebelumnya).

Nama pemeriksa dan penyetuju beserta tanggalnya tercatat dan tampil di daftar serta di blok tanda tangan surat. Penolakan bisa dilakukan Accounting (tahap periksa) atau Manager (tahap setuju). Lonceng pengingat: Accounting melihat claim menunggu pemeriksaan, Manager melihat claim menunggu persetujuan, Fulfillment melihat claim siap dikirim. Tombol Kabari WA mengarah ke penyetuju tahap berikutnya. Kolom baru di sheet KirimUlang (Diperiksa Oleh, Tgl Diperiksa, Disetujui Oleh, Tgl Disetujui): tekan "Tambah kolom otomatis" sekali. Pengguna Accounting, Finance, Warehouse, dan Fulfillment otomatis dapat membuka tab Claim Customer saja dari menu Umum.

## Rekonsiliasi Pencairan dan format Uang COD

- **Impor Pencairan** (Master Data) kini juga mengenali laporan **Uang COD** dari kurir (kolom No Resi, Nominal COD, COD Fee, Dana COD Bersih, Tanggal Pembayaran atau Settlement). Baris yang belum punya tanggal pembayaran dilewati. Format lain yang dikenali: Paket Cair, JNE, dan Riwayat Saldo KiriminAja.
- Tab baru **Monitoring Paket > Rekonsiliasi Pencairan**: ringkasan per sumber (pencairan dan saldo KiriminAja Release, Pending, Return, Cancel), status tiap paket COD (Cocok, Nilai beda, Menunggu cair, Belum cair lebih dari 7 hari, Ditolak atau dikembalikan) dengan filter, dan daftar pencairan yang tidak punya data pengiriman.
- Tampilan: hasil Kalkulator tidak lagi terpotong di layar sempit (baris nilai turun ke bawah), angka KPI mengecil otomatis, dan tabel tidak lagi melebihi kartu.

## Catatan reviewer dan tampilan laporan profesional

- Di **Laporan**, setiap laporan punya kartu **Catatan pemeriksa, Finance, dan Manager**. Tiap peran hanya bisa mengisi kolomnya sendiri (admin bisa semua). Catatan melekat pada laporan + periode, tersimpan di sheet baru `CatatanLaporan` (pakai banner "Buat sheet"), tampil di layar dan tercetak di PDF sebelum kolom pengesahan.
- PDF dan tampilan laporan dirapikan: pita warna di kop, judul bagian bergaris biru, kepala tabel biru tua, baris selang-seling, baris total berlatar, kartu ikhtisar. **Laporan Keuangan Lengkap (PSAK 118)** kini memuat ikhtisar (total aset, liabilitas, ekuitas, laba) dan tiap laporan dimulai di halaman baru.

## Laporan Keuangan Lengkap (SAK ETAP)

Laporan baru di Laporan > Accounting: **Laporan Keuangan Lengkap (SAK ETAP)**. Isinya Neraca, Laporan Laba Rugi (menurut fungsi: pendapatan, harga pokok, laba kotor, beban operasional), Perubahan Ekuitas, Arus Kas, dan Catatan atas Laporan Keuangan (dasar penyusunan, kebijakan akuntansi). Memakai istilah "Kewajiban", kartu ikhtisar, catatan pemeriksa, dan bisa diunduh PDF/CSV. Uraian catatan bersifat standar dan perlu disesuaikan oleh akuntan.

## Bank Konten: daftar dan data performa, Laporan Perubahan Modal

- **Bank Konten** kini tampil sebagai **Daftar** (tabel yang bisa diurutkan) atau **Kartu**. Tombol **Catat performa** membuka form angka insight: impresi, views, view 3 detik, jangkauan, like, komentar, share, save, klik, order, durasi, rata-rata ditonton, biaya iklan. Dihitung otomatis: **ER**, **Hook rate**, **Hold rate**, **CTR**, **Konversi**, **CPA**, plus rata-rata ER dan hook rate di ringkasan. Perlu menekan "Tambah kolom otomatis" pada sheet BankKonten.
- Laporan baru **Laporan Perubahan Modal** (Laporan > Accounting): modal disetor, saldo laba, laba rugi periode, penarikan/prive, sampai modal akhir.

## Divisi HR Generalist

Menu baru **HR Generalist** (Umum dan SDM), peran **Staf HR**:
- **Ringkasan HR**: karyawan per tim dan jenis kontrak, kontrak yang akan berakhir (60 hari), ulang tahun bulan ini, cuti menunggu; form data HR (tanggal lahir, jenis kontrak, akhir kontrak) di sheet Karyawan.
- **Cuti dan Izin**: pengajuan dengan persetujuan atasan langsung (dari Struktur Tim) atau HR, jatah cuti tahunan 12 hari dengan cek sisa dan tabrakan tanggal. Semua karyawan mengajukan lewat **Agenda & Pengingat > Cuti dan Izin Saya**; atasan dan HR mendapat pengingat di lonceng.
- **Rekrutmen**: papan alur kandidat (Screening, Interview HR, Interview User, Offering, Diterima), tertaut ke posisi "Lowong" di Struktur Tim.
- Laporan **Rekap HR Generalist**. Perlu menekan "Buat sheet" (CutiIzin, Rekrutmen) dan "Tambah kolom otomatis" (Karyawan).

## Impor file platform (KiriminAja, BAC, JNE CSS) dan rincian faktur otomatis

- **Perbaikan pembacaan tanggal**: tanggal berbahasa Inggris dengan jam dan spasi ganda ("29 December 2026 15:23:46", "01 DECEMBER  2026 11:28") kini terbaca, sehingga file export KiriminAja dan Laporan Resi JNE CSS tidak lagi dilewati.
- Unggah di **Master Data > Impor Data**, boleh satu file atau beberapa sekaligus (KiriminAja, BAC "Data Pengiriman", JNE CSS "Laporan Resi Riwayat").
- Rincian faktur penjualan **terisi otomatis** dari file itu: No HP, provinsi, kota, kecamatan, kode pos, alamat, **Sales** (dari kolom CS atau nama pengirim dan dicocokkan dengan data pengguna atau karyawan; nama "Adm ..." dikosongkan), **Metode bayar** (COD = Y, Non COD = N), dan ekspedisi. Faktur lama yang rinciannya kosong ikut diisi saat file diunggah ulang. Kolom yang sudah terisi tidak ditimpa.
- Perlu menekan "Tambah kolom otomatis" pada sheet Pengiriman dan Penjualan bila muncul banner.
- Import Masal Penjualan (template) kini memberi petunjuk bila yang diunggah adalah file platform.

## Pencairan sebagian dan ubah saldo awal
- **Pencairan** (menu Pencairan): tiap item punya kolom "Nominal cair". Isi angka lebih kecil dari sisa bila dicairkan sebagian; item tetap menunggu dengan sisanya. Memakai kolom baru `Sudah Cair` dan `Riwayat Cair` di sheet PengajuanItem (tekan "Tambah kolom otomatis").
- **Saldo awal kas dan bank**: kartu "Saldo awal kas dan bank" kini juga mengubah jurnal berketerangan "Saldo awal" (dua baris).

## Rincian baris yang dilewati saat impor
Menu Impor Data kini menampilkan kartu "Rincian" per file: nomor baris, ID/resi, alasan baris tidak terbaca, serta daftar baris yang tidak diperbarui karena sudah ada dan sama persis. Baris total di akhir file (contoh "1.994 Paket") diabaikan tanpa dihitung sebagai kesalahan.

## Menu HR dan potong stok saat impor
- **Cuti dan Izin Saya** serta **Struktur Tim** kini berada di menu **HR Generalist**, bukan lagi di Agenda & Pengingat. Semua karyawan tetap bisa membukanya; tab HR lain (Ringkasan, Cuti dan Izin, Rekrutmen) hanya untuk Admin, Staf HR, dan manajer.
- **Impor data penjualan** (Master Data > Impor Data) kini memotong stok: isi paket dicocokkan dengan kode atau nama barang di sheet Stok, lalu dibuat baris Mutasi (Pengeluaran), stok berkurang, dan jurnal HPP (Dr 5100 / Cr 1400). Penjualan yang isinya tidak cocok dilaporkan dan stoknya tidak dipotong. Bisa dimatikan lewat kotak centang "Potong stok barang otomatis".

## Membaca isi paket dan tanggal tanpa tahun
- Isi paket dibaca per bagian (dipisah `+`, koma, atau "dan"), dengan jumlah di depan ("2 NEXTUGO 60") atau di belakang ("Produk x3"). "VOUCHER", "bonus", dan "gratis" dikenali sebagai bonus, bukan barang. Alias: "Vitamin 30/60" dan "NTG" = Jossvit Nextugo isi 30/60 Kapsul; "Vitamin 100/200" = Jossvit Waraso isi 100/200 Kapsul. Dipakai untuk potong stok, teks produk, brand, dan Import Masal Penjualan (satu baris berisi beberapa barang dipecah otomatis).
- Tanggal tanpa tahun ("01-Jun", "Jun 1") memakai tahun berjalan, tidak lagi menjadi 2001.

## Perbaikan massal tanggal 2001
Master Data > Impor Data memuat kartu "Perbaikan tanggal tahun 2001": memindai semua sheet, menampilkan jumlah tanggal bertahun sebelum 2015 per sheet, dan tombol "Perbaiki semua tanggal" mengganti tahunnya ke tahun berjalan (tanggal dan bulan tetap). Periode yang sudah ditutup buku tidak bisa diubah.

Kartu rencana impor kini menjelaskan "Kenapa belum jadi penjualan": baris tanpa resi, paket yang belum berstatus Diterima, nilai Rp 0, atau opsi otomatis dimatikan.

## Impor pengiriman: semua status masuk Penjualan
- Setiap paket yang punya resi langsung dicatat di **Penjualan**, apa pun statusnya (Dikemas, Dikirim, Transit, Diterima, Retur, Bermasalah, termasuk dibatalkan). Status yang tidak dikenali dianggap Dikemas.
- **Stok dipotong** begitu status paket terkirim (Dikirim, Transit, atau Diterima), sekali saja per faktur.
- **Piutang, kas, dan jurnal pendapatan** dicatat setelah paket **Diterima**. Bila paket yang sudah tercatat di Penjualan kemudian berubah menjadi Diterima (impor berikutnya), jurnalnya dibuat saat itu tanpa membuat faktur baru.

Retur penjualan untuk faktur **COD** tidak mengembalikan dana: seluruh nilai retur mengurangi piutang dan tidak ada pengeluaran kas.

Ringkasan Audit: uji "Piutang sama dengan akun 1300" dan "Setiap faktur penjualan punya jurnal" kini punya tombol **Buat jurnal otomatis** yang membuatkan jurnal pendapatan (dan data piutang bila belum ada) untuk faktur yang belum terjurnal.

## Nama customer huruf kapital
Nama customer (kolom Pelanggan, Penerima, Customer) selalu disimpan dengan HURUF KAPITAL untuk data baru, baik dari formulir maupun impor. Data lama dirapikan lewat kartu "Nama customer huruf kapital" di Master Data > Impor Data.

Pencairan: Finance bisa menulis **catatan per item** (kolom "Catatan Finance") dan **catatan keseluruhan** pencairan. Keduanya tersimpan di kolom Riwayat Cair, tampil di Riwayat pencairan, di kolom Catatan Finance pada rincian pengajuan, dan di catatan form pengajuan (PDF).

## Rincian pembelian (Qty x HPP) dan ubah/hapus kas
- Form **Catat pembelian baru** (menu Hutang) punya rincian barang: pilih barang, isi Qty, harga HPP terisi otomatis dari Stok. Jumlah hutang = Qty x HPP dihitung otomatis dan menjadi nilai DPP. Rincian disimpan di sheet baru **PembelianItem** (tekan "Buat sheet" pada kotak kuning) dan tampil di kolom "Rincian (qty x HPP)". Saat mengetik pemasok, sisa hutang saat ini ditampilkan.
- Tabel **Kas dan Bank**: kolom Tindakan berisi tombol **Ubah** dan **Hapus**. Mengubah tanggal, keterangan, atau jumlah ikut mengubah jurnal terkaitnya; menghapus juga menghapus jurnalnya. Jenis dan akun tidak bisa diubah pada transaksi yang sudah berjurnal (hapus lalu catat ulang).
