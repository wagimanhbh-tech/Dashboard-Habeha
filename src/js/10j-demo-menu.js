/* ---------- Demo menu: penelusuran berpemandu semua menu dan sub menu yang ada di akun pengguna ---------- */
var DEMO_DESC={hrdash:'Jumlah karyawan per tim dan jenis kontrak, kontrak yang segera berakhir, ulang tahun bulan ini, dan cuti yang menunggu.',hrcuti:'Pengajuan cuti dan izin dengan persetujuan atasan langsung atau HR, serta sisa cuti tahunan setiap karyawan.',cutiku:'Ajukan cuti atau izin, lihat sisa cuti, dan setujui pengajuan anggota tim Anda.',hrrekrut:'Alur rekrutmen kandidat dari screening, interview, offering sampai diterima, terhubung ke posisi lowong di Struktur Tim.',
 kryimport:'Unduh template, isi data karyawan banyak sekaligus, dan unggah dengan pratinjau sebelum disimpan.',
 kryserah:'Riwayat serah dan kembali inventaris kantor per karyawan.',
 karyawan:'Data karyawan (identitas, alamat, pajak, rekening gaji) beserta inventaris kantor yang dibawa, seragam dan ATK yang diterima.',
 buktikas:'Rekap Bukti Kas Masuk dan Bukti Kas Keluar per alat pembayaran, nomor otomatis, cetak A4 (2 BKM atau 3 BKK per lembar).',
 exec:'Skor kesehatan usaha, tren 6 bulan, capaian target bulan ini, dan wawasan otomatis. Klik grafik untuk melihat rinciannya.',
 cc:'Papan kendali: 12 angka utama, tren pendapatan lawan target dan laba, capaian tahun berjalan, komposisi kategori, wilayah, dan struktur biaya.',
 lapkuartal:'Deck rapat manajemen Q1 sampai Q4 dan setahun. Pilih tahun, lihat pratinjau slide, lalu unduh PDF atau PowerPoint.',
 ringkasan:'Ringkasan penjualan, laba, dan kas untuk periode yang dipilih di bilah filter.',
 pkrekonc:'Cocokkan paket COD dengan pencairan dari file Paket Cair, Uang COD kurir, JNE, dan saldo KiriminAja: cair, menunggu, belum cair lebih dari 7 hari, dan selisih nilai.',crbank:'Perpustakaan hasil konten (video, desain, foto) yang siap dipakai ulang: cari menurut brand, produk, platform, dan tag, catat pemakaian, dan simpan langsung dari brief yang selesai.',crdash:'Ringkasan Divisi Creative: brief berjalan, terlambat, belum ada PIC, dan beban kerja tiap anggota tim Creative.',crbrief:'Kirim brief video, desain, foto, atau copy ke tim Creative lengkap dengan tenggat; PIC memperbarui status dan mengisi link hasil.',struktur:'Bagan siapa membawahi siapa dan tim masing-masing, terhubung ke Tugas Tim, lonceng pengingat, dan laporan. Bisa diunduh sebagai PDF.',tugassaya:'Tugas yang diberikan atasan kepada Anda, lengkap dengan tenggat dan pembaruan progres.',tugastim:'Beri tugas ke PIC atau tim, pantau progres dan beban kerja tiap orang, serta ingatkan lewat WhatsApp.',
 kirimulang:'Claim Customer: sales mengajukan kirim ulang produk (paket hilang, rusak, salah kirim), diperiksa Accounting, disetujui Manager Operasional, lalu masuk antrean Fulfillment. Ada surat pengajuan A5.',claimkirim:'Antrean claim customer yang sudah diperiksa Accounting dan disetujui Manager Operasional. Catat pengiriman ulang: stok keluar dan jurnal HPP serta ongkir otomatis.',
 gantibrg:'Catat barang salah isi atau bocor dari pabrik, cetak surat penggantian, dan lacak sampai barang pengganti diterima.',
 agenda:'Daftar hal yang harus Anda kerjakan hari ini dan yang akan datang.',
 pengingat:'Pusat pengingat: tagihan jatuh tempo, stok menipis, paket bermasalah, dan hal lain yang perlu tindak lanjut.',
 aturanalert:'Atur kapan dasbor memberi peringatan, misalnya batas stok atau umur piutang.',
 audit:'Ringkasan hasil pemeriksaan internal dan tingkat kepatuhan data.',
 audtemuan:'Catat temuan audit, penanggung jawab, dan tindak lanjutnya sampai selesai.',
 kualdata:'Pemeriksa kualitas data: 20 pengecekan otomatis, dengan perbaikan aman untuk beberapa masalah.',
 audprogram:'Rencanakan program audit, tetapkan auditor, dan catat kesimpulan serta tingkat pengendalian.',audsampel:'Ambil sampel transaksi untuk diperiksa: acak, nilai terbesar, atau sistematis, dengan benih yang bisa diulang.',audakses:'Tinjau akses pengguna dan konflik pemisahan tugas.',audlaporan:'Laporan audit lengkap yang bisa diunduh sebagai PDF atau CSV.',
 taxplan:'Perencanaan pajak: proyeksi PPh Badan, bandingkan skema tarif, dan coba skenario biaya atau pembelian aset.',taxcomp:'Pemeriksaan kepatuhan perpajakan dengan skor dan daftar yang perlu ditindaklanjuti.',taxmasa:'Rekap SPT Masa PPh dan PPN tiap masa beserta estimasi sanksi keterlambatan.',
 setpsak:'Atur kategori operasi, investasi, pendanaan, dan pajak untuk laporan PSAK 118, serta ukuran kinerja tetapan manajemen.',
 auditlog:'Jejak siapa mengubah apa dan kapan di seluruh dasbor.',
 penjualan:'Catat penjualan: pilih produk, harga, diskon, PPN, ongkir, metode bayar (termasuk COD dengan fee), lalu cetak nota.',
 invoice:'Daftar invoice, status lunas atau belum, dan cetak ulang dokumen.',
 pelanggan:'Data pelanggan: total belanja, frekuensi, dan riwayat transaksinya.',
 jualbrand:'Rekap penjualan per brand untuk periode terpilih.',
 jualpic:'Rekap penjualan per sales atau PIC.',
 pkkirim:'Rekap pengiriman dan pencairan COD.',
 crm:'Analisis pelanggan untuk CRM: yang aktif, yang mulai pasif, dan yang layak dihubungi.',
 inputcepat:'Form ringkas untuk memasukkan banyak transaksi dengan cepat.',
 returjual:'Retur penjualan: pilih faktur, barang yang dikembalikan, dan dampaknya ke stok, piutang, serta jurnal.',
 mpsemua:'Semua pesanan marketplace dalam satu daftar.',
 mpshopee:'Pesanan Shopee beserta statusnya.',
 mptiktok:'Pesanan TikTok dan Tokopedia.',
 mplazada:'Pesanan Lazada.',
 mpcair:'Pencairan dana dari marketplace ke rekening.',
 mpmutasi:'Audit mutasi saldo marketplace: cocokkan pemasukan dan potongan.',
 mprekon:'Rekonsiliasi pencairan dengan pesanan, untuk menemukan selisih.',
 mdhome:'Ringkasan data induk yang dimiliki dasbor.',
 mdagregator:'Data agregator pengiriman dan marketplace.',
 pkimpor:'Impor data massal dari file CSV atau Excel.',
 mdekspor:'Ekspor data ke file, termasuk format untuk software akuntansi.',
 kas:'Mutasi kas dan bank harian per rekening, plus pencatatan kas masuk dan keluar.',
 saldobank:'Rincian saldo tiap kas dan rekening bank.',
 kasbank:'Laporan kas dan bank per rekening.',
 pindahkas:'Pindahkan dana antar kas atau rekening.',
 piutang:'Piutang pelanggan, umur piutang, dan pelunasannya.',
 penagihan:'Daftar penagihan piutang beserta pesan pengingat siap kirim.',
 rekoncod:'Cocokkan uang COD dari kurir dengan paket yang diterima.',
 hutang:'Hutang kepada pemasok dan jadwal pembayarannya.',
 anggaran:'Anggaran dan realisasi per akun.',
 budgetdiv:'Anggaran per divisi dan pemakaiannya.',
 proyeksi:'Proyeksi arus kas ke depan berdasarkan piutang, hutang, dan pola kas.',
 pkcair:'Pencairan COD dari kurir: total, ongkir, fee, dan bersih diterima.',
 pksaldo:'Saldo yang masih ada di kurir.',
 kasskenario:'Skenario arus kas: bandingkan hasil bila penjualan atau pembayaran berubah.',
 rekonnon:'Rekonsiliasi penjualan Non COD (transfer atau marketplace) dengan uang yang masuk.',
 gastok:'Stok ATK dan seragam di General Affairs.',
 gamasuk:'Catat barang GA yang masuk.',
 gakeluar:'Catat pengeluaran atau pembagian barang GA ke karyawan.',
 gariwayat:'Riwayat dan ringkasan pergerakan barang GA.',
 gaminta:'Permintaan barang oleh karyawan dan statusnya.',
 gajatah:'Jatah seragam per karyawan.',
 kalbisnis:'Kalkulator rasio dan batas aman anggaran untuk menyusun target.',
 mgtarget:'Form target bulanan berdasarkan data bulan lalu.',
 kalpajak:'Hitung PPN, PPh 21, PPh 23, PPh 4(2), PPh final UMKM, PPh Badan, dan denda.',
 kalroi:'Hitung ROI investasi, iklan, KOL, dan persediaan beserta analisis dari data usaha.',
 kalusaha:'Hitung harga jual, titik impas, balik modal, cicilan, modal kerja, dan dampak promo.',
 aikonsul:'Tanya jawab ringan soal pajak, bisa dengan Claude.',
 aimasukan:'Masukan otomatis dari data keuangan dan pajak Anda.',
 rekonperiode:'Rekonsiliasi bulanan dan tahunan antar buku, pajak, stok, dan kas.',
 mphub:'Pusat integrasi Shopee, TikTok, dan Lazada.',
 mgtpic:'Target per PIC dan per marketplace.',
 jurnal:'Jurnal umum: lihat dan buat jurnal manual. Transaksi lain tercatat otomatis.',
 rekonbank:'Rekonsiliasi bank: cocokkan mutasi rekening dengan pencatatan.',
 jurnalberulang:'Jurnal yang otomatis berulang tiap bulan, seperti sewa atau penyusutan.',
 bandingan:'Laba rugi dan neraca yang dibandingkan antar periode.',
 margin:'Margin per SKU dan per platform.',
 bukubesar:'Buku besar per akun beserta saldo berjalannya.',
 saldo:'Neraca saldo: total debit dan kredit tiap akun.',
 asetdata:'Pendataan aset tetap perusahaan.',
 aset:'Penyusutan aset tiap bulan.',
 akun:'Bagan akun: daftar akun dan pengelompokannya.',
 stok:'Daftar stok barang, harga pokok, dan nilai persediaan.',
 petty:'Kasir petty cash: kas kecil harian.',
 tutupbuku:'Tutup buku per bulan agar periode lama terkunci.',
 labapesanan:'Laba per pesanan dan per SKU.',
 gudang:'Ringkasan kondisi gudang.',
 stokgudang:'Stok tiap barang di tiap gudang.',
 terima:'Penerimaan barang masuk ke gudang.',
 terimaretur:'Penerimaan barang retur dari pelanggan.',
 keluar:'Pengeluaran barang dari gudang.',
 transfer:'Transfer stok antar gudang.',
 opname:'Stok opname: hitung fisik dan sesuaikan selisih.',
 opnjadwal:'Jadwal stok opname.',
 kartu:'Kartu stok: riwayat masuk dan keluar satu barang.',
 reorder:'Barang yang perlu dipesan karena stok menipis.',
 gudanglap:'Laporan harian gudang dan pengiriman.',
 fpdaftar:'Daftar pesanan yang menunggu proses fulfillment.',
 fpproses:'Proses paket: kemas, validasi, isi resi, lalu kirim. Faktur, jurnal, dan stok tercatat otomatis.',
 fpcetak:'Cetak manifes pengiriman.',
 beli:'Ringkasan pembelian dan pemasok.',
 po:'Buat dan pantau Purchase Order.',
 terimapo:'Penerimaan barang dan faktur pemasok.',
 matchpo:'Pencocokan tiga arah: PO, penerimaan, dan faktur pemasok.',
 prakiraan:'Prakiraan kebutuhan stok ke depan.',
 pemasok:'Data pemasok dan total pembeliannya.',
 returbeli:'Retur barang ke pemasok.',
 rekom:'Rekomendasi barang yang sebaiknya dipesan beserta jumlahnya.',
 pkdash:'Statistik pengiriman: ringkasan, analisis retur, seller insight, dan customer insight. Centang bagian yang ingin ditampilkan.',
 pkpeta:'Peta area pengiriman per provinsi dan kota atau kabupaten.',
 pkdaftar:'Daftar semua paket dengan status, estimasi, dan ongkirnya.',
 pkclaim:'Catat claim paket rusak atau hilang ke kurir.',
 pkretur:'Analisis retur paket per ekspedisi, kategori, brand, sales, dan kota.',
 pkongkir:'Bandingkan tagihan ongkir kurir dengan catatan Anda untuk menemukan selisih.',
 pklacak:'Pelacakan paket: perbarui status dan lihat riwayatnya. Setelah Diterima, status terkunci.',
 pkkurir:'Kinerja tiap kurir: ketepatan waktu, keterlambatan, dan retur.',
 pkplg:'Rekap pengiriman per pelanggan.',
 mkdash:'Ringkasan kinerja marketing.',
 mktarget:'Target penjualan per brand.',
 mkiklan:'Catat spending iklan.',
 saldoiklan:'Saldo deposit iklan di tiap platform.',
 mkkinerja:'Kinerja iklan dan ROAS.',
 mkbrand:'Data brand dan kategori yang dikelompokkan di dalamnya.',
 pjbuat:'Buat pengajuan anggaran beserta rincian itemnya.',
 pjdaftar:'Daftar pengajuan dan proses persetujuannya.',
 pjcair:'Pencairan pengajuan yang sudah disetujui.',
 pjtier:'Jenjang persetujuan menurut nilai pengajuan.',
 antrean:'Dokumen yang menunggu persetujuan Anda.',
 riwayat:'Riwayat dokumen yang sudah diputuskan.',
 apatur:'Batas nilai persetujuan per jabatan.',
 ppn:'Rekap PPN keluaran dan masukan.',
 pph:'Rekap PPh dan taksiran PPh Badan.',
 faktur:'Daftar faktur pajak.',
 spt:'Perhitungan SPT Tahunan PPh Badan.',
 asetfiskal:'Penyusutan fiskal aset tetap.',
 kalender:'Kalender kewajiban pajak.',
 pengguna:'Buat akun karyawan, atur menu yang boleh dibuka, reset sandi, dan lihat tampilan sebagai pengguna lain.',
 setperusahaan:'Identitas perusahaan: nama, alamat, logo, dan NPWP.',
 setpengesahan:'Nama penanda tangan laporan.',
 setumum:'Preferensi tampilan dan input, seperti periode awal dan PPN bawaan.',
 setpajak:'Parameter pajak yang dipakai perhitungan.',
 settoko:'Akun toko marketplace.',
 setdb:'Menghubungkan Google Sheets atau Apps Script, memuat ulang data, menyiapkan sheet kosong, mengosongkan data, dan memutuskan koneksi.',
 setkurir:'Daftar kurir atau ekspedisi yang dipakai: tambah, urutkan, ubah kode resi, dan hapus.',
 alur:'Alur dokumen dan integrasi ke layanan lain.',
 setlog:'Log aktivitas sistem.',
 setbackup:'Backup data dan reset.',
 setlaporan:'Laporan yang dikirim otomatis sesuai jadwal.',
 laporan:'Laporan keuangan: laba rugi, neraca, arus kas, dan lainnya, siap diunduh sebagai PDF atau CSV.',
 lapdivisi:'Laporan penjualan per divisi.',
 grafiklaba:'Grafik laba rugi dari pendapatan sampai laba bersih.',
 rekap:'Rekap periodik dari harian sampai tahunan.'
};
var demoSt={i:0,items:[],asUser:false};
function demoItems(){
  var VG=visibleGroups(),order=[];
  SB_SEC.forEach(function(s){s[1].forEach(function(id){var g=VG.find(function(x){return x.id===id});if(g&&order.indexOf(g)<0)order.push(g)})});
  VG.forEach(function(g){if(order.indexOf(g)<0)order.push(g)});
  var out=[];
  order.forEach(function(g){gtabs(g).forEach(function(t,j){out.push({gid:g.id,g:g.l,tab:t[0],t:t[1],d:DEMO_DESC[t[0]]||TOUR_HINT[g.id]||'',first:j===0})})});
  return out;
}
function demoGroups(){var seen={},L=[];demoSt.items.forEach(function(x,i){if(!seen[x.gid]){seen[x.gid]=1;L.push({gid:x.gid,g:x.g,i:i,n:0})}L[L.length-1].n++;});return L}
function demoOpen(start){
  tourClose();demoSt.items=demoItems();
  if(!demoSt.items.length)return;
  demoSt.i=Math.max(0,Math.min(start||0,demoSt.items.length-1));
  demoGo();
}
function demoGo(){
  var it=demoSt.items[demoSt.i];if(!it)return;
  S.menuOpen=false;if(typeof renderSheet==='function')renderSheet();
  if(location.hash==='#'+it.tab)demoRender();else location.hash='#'+it.tab;
  demoRender();
}
function demoRender(){
  var it=demoSt.items[demoSt.i],n=demoSt.items.length;if(!it)return;
  var b=$('demoBox');if(!b){b=document.createElement('aside');b.id='demoBox';b.className='demo';b.setAttribute('role','region');b.setAttribute('aria-label','Demo menu');document.body.appendChild(b)}
  var chips=demoGroups().map(function(x){return'<button type="button" class="demo-chip'+(x.gid===it.gid?' on':'')+'" data-act="demo-grp" data-i="'+x.i+'">'+esc(x.g)+' <small>'+x.n+'</small></button>'}).join('');
  b.hidden=false;
  b.innerHTML='<div class="demo-top"><b>Demo menu akun Anda</b><span>'+(demoSt.i+1)+' dari '+n+'</span><button type="button" class="btn sm" data-act="demo-x">Tutup</button></div>'+
    '<div class="demo-bar"><i style="width:'+((demoSt.i+1)/n*100).toFixed(1)+'%"></i></div>'+
    '<div class="demo-path">'+esc(it.g)+' › <b>'+esc(it.t)+'</b></div><p>'+esc(it.d)+'</p>'+
    '<div class="demo-act"><button type="button" class="btn sm" data-act="demo-prev"'+(demoSt.i===0?' disabled':'')+'>Sebelumnya</button><button type="button" class="btn sm primary" data-act="demo-next">'+(demoSt.i===n-1?'Selesai':'Berikutnya')+'</button><button type="button" class="btn sm" data-act="demo-skip">Menu berikutnya</button></div>'+
    '<details class="demo-all"><summary>Semua menu di akun ini ('+demoGroups().length+')</summary><div class="demo-chips">'+chips+'</div></details>';
}
function demoClose(){var b=$('demoBox');if(b){b.hidden=true;b.innerHTML=''}}
function demoAct(a,t){
  var n=demoSt.items.length;
  if(a==='demo-next'){if(demoSt.i>=n-1){demoClose();return}demoSt.i++;demoGo()}
  else if(a==='demo-prev'){if(demoSt.i>0){demoSt.i--;demoGo()}}
  else if(a==='demo-skip'){var g=demoSt.items[demoSt.i].gid,j=demoSt.i;while(j<n&&demoSt.items[j].gid===g)j++;if(j>=n){demoClose();return}demoSt.i=j;demoGo()}
  else if(a==='demo-grp'){demoSt.i=+t.dataset.i;demoGo()}
  else if(a==='demo-x'){demoClose()}
  else if(a==='demo-start'){demoOpen(0)}
  else if(a==='as-demo'){var u0=S.data.pengguna[+t.dataset.i];if(u0){S.asUser=u0;afterAccess();demoOpen(0)}}
}
