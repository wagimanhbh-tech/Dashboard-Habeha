(function(){
'use strict';
/* ===== Bagian murni: tanggal, skema sheet, data contoh, laporan, PDF (tanpa DOM) ===== */
var MONTHS=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
var BULAN=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
function startOfDay(d){return new Date(d.getFullYear(),d.getMonth(),d.getDate())}
function addDays(d,n){return new Date(d.getFullYear(),d.getMonth(),d.getDate()+n)}
function diffDays(a,b){return Math.round((startOfDay(a)-startOfDay(b))/864e5)}
function pad(n,w){return String(n).padStart(w||2,'0')}
function iso(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function shiftM(d,n){var t=new Date(d.getFullYear(),d.getMonth()+n,1);var dim=new Date(t.getFullYear(),t.getMonth()+1,0).getDate();return new Date(t.getFullYear(),t.getMonth(),Math.min(d.getDate(),dim))}
function colLetter(i){var s='';i++;while(i>0){var r=(i-1)%26;s=String.fromCharCode(65+r)+s;i=Math.floor((i-1)/26)}return s}
function fd(d){return d?pad(d.getDate())+'-'+pad(d.getMonth()+1)+'-'+d.getFullYear():''}
function fmtN(n){n=Math.round(n||0);var s=Math.abs(n).toLocaleString('id-ID');return n<0?'('+s+')':s}
function pctS(v){return(Math.round(v*10)/10).toLocaleString('id-ID')+'%'}
function num(v){
  if(typeof v==='number')return v;
  if(v==null)return 0;
  var s=String(v).trim().replace(/Rp\.?/gi,'').replace(/\s/g,'');
  if(!s)return 0;
  var neg=false;
  if(/^\(.*\)$/.test(s)){neg=true;s=s.slice(1,-1)}
  if(s.charAt(0)==='-'){neg=true;s=s.slice(1)}
  if(/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s))s=s.replace(/\./g,'').replace(',','.');
  else if(/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(s))s=s.replace(/,/g,'');
  else s=s.replace(',','.');
  var n=parseFloat(s);
  return isNaN(n)?0:(neg?-n:n);
}
function pdate(v){
  if(v instanceof Date)return isNaN(v)?null:new Date(v.getFullYear(),v.getMonth(),v.getDate());
  if(v==null||v==='')return null;
  if(typeof v==='number'){
    if(v>20000&&v<80000){var d=new Date(Date.UTC(1899,11,30)+v*864e5);return new Date(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate())}
    return null;
  }
  var s=String(v).trim().replace(/^'/,''),m;
  if((m=s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/)))return new Date(+m[1],+m[2]-1,+m[3]);
  if((m=s.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})(?:[ T,]+\d{1,2}[:.]\d{2}(?:[:.]\d{2})?.*)?$/))){
    var a=+m[1],b=+m[2],day=a,mon=b;
    if(b>12&&a<=12){day=b;mon=a}
    return new Date(+m[3],mon-1,day);
  }
  var t=Date.parse(s);
  if(!isNaN(t)&&!/\d{4}/.test(s)&&new Date(t).getFullYear()<2015)return typeof dtFlex==='function'?dtFlex(s):null;/* tanpa tahun, JavaScript memberi 2001 */
  return isNaN(t)?null:startOfDay(new Date(t));
}
function norm(s){return String(s==null?'':s).trim().toLowerCase().replace(/\s+/g,' ')}
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function niceMax(v){
  if(!(v>0))return 1;
  var e=Math.pow(10,Math.floor(Math.log10(v))),f=v/e;
  var m=f<=1?1:f<=2?2:f<=2.5?2.5:f<=5?5:10;
  return m*e;
}
function sumArr(a,f){var s=0;for(var i=0;i<a.length;i++)s+=f(a[i]);return s}

/* ===== Parameter pajak (bawaan; bisa diubah di menu Pajak) ===== */
var TAXDEF={ppn:12,dpp:11/12,pph23:2,pph42:10,pphBadan:22,umkm:0.5,tglSetorPph:15,tglLaporPph:20,sptTahunBulan:4};
var TAX_BATAS_UMKM=4800000000, TAX_BATAS_31E=50000000000;
function ppnEff(P){return P.ppn/100*P.dpp}
function salePpn(x,eff){return x.kenaPpn==='Tidak'?0:Math.round(x.total*eff)}

/* ===== Skema sheet ===== */
var SCHEMA={
  Penjualan:{rows:20000,key:'penjualan',need:'tgl',cols:[['Tanggal','tgl','date'],['No Faktur','faktur','str'],['Pelanggan','pelanggan','str'],['Kategori','kategori','str'],['Produk','produk','str'],['Qty','qty','num'],['Harga Satuan','harga','num'],['Total','total','num'],['Status','status','str'],['Kena PPN','kenaPpn','str','opt'],['Sales','sales','str','opt'],['Divisi','divisi','str','opt'],['No HP','hp','str','opt'],['Provinsi','prov','str','opt'],['Kota','kota','str','opt'],['Kecamatan','kec','str','opt'],['Kode Pos','kodepos','str','opt'],['Alamat','alamat','str','opt'],['Metode Bayar','metode','str','opt'],['Ekspedisi','ekspedisi','str','opt'],['Ongkir','ongkir','num','opt'],['Diskon','diskon','num','opt'],['Catatan','catatan','str','opt'],['Fee COD','feeCod','num','opt'],['Pembulatan','bulat','num','opt']]},
  Piutang:{rows:20000,key:'piutang',need:'jatuhTempo',cols:[['No Faktur','faktur','str'],['Pelanggan','pelanggan','str'],['Tanggal Faktur','tglFaktur','date'],['Jatuh Tempo','jatuhTempo','date'],['Jumlah','jumlah','num'],['Dibayar','dibayar','num']]},
  Stok:{key:'stok',need:null,cols:[['Kode','kode','str'],['Nama Barang','nama','str'],['Kategori','kategori','str'],['Stok','stok','num'],['Stok Minimum','min','num'],['Harga Pokok','hpp','num'],['Harga Jual','hjual','num'],['Barcode','barcode','str','opt']]},
  Kas:{rows:20000,key:'kas',need:'tgl',cols:[['Tanggal','tgl','date'],['Keterangan','ket','str'],['Jenis','jenis','str'],['Akun','akun','str'],['Jumlah','jumlah','num']]},
  Pembelian:{key:'pembelian',need:'tgl',cols:[['Tanggal','tgl','date'],['No Faktur','faktur','str'],['Pemasok','pemasok','str'],['Keterangan','ket','str'],['DPP','dpp','num'],['PPN','ppn','num'],['Jatuh Tempo','jatuhTempo','date'],['Dibayar','dibayar','num'],['No Faktur Pajak','fp','str']]},
  Akun:{key:'akun',need:null,cols:[['Kode','kode','str'],['Nama Akun','nama','str'],['Tipe','tipe','str'],['Saldo Normal','normal','str']]},
  Jurnal:{key:'jurnal',need:'tgl',rows:20000,cols:[['Tanggal','tgl','date'],['No Jurnal','no','str'],['Keterangan','ket','str'],['Kode Akun','akun','str'],['Debit','debit','num'],['Kredit','kredit','num']]},
  Aset:{key:'aset',need:'tgl',cols:[['Kode','kode','str'],['Nama Aset','nama','str'],['Tanggal Perolehan','tgl','date'],['Harga Perolehan','harga','num'],['Umur Bulan','umur','num'],['Nilai Residu','residu','num'],['No Urut','urut','num','opt'],['Kode Kategori','kat','str','opt'],['Entitas','ent','str','opt'],['Divisi','divisi','str','opt'],['Lokasi','lokasi','str','opt'],['PIC','pic','str','opt'],['Kondisi','kondisi','str','opt'],['Kelompok Pajak','kel','str','opt'],['Metode Pajak','metode','str','opt'],['Status','status','str','opt'],['Tgl Pelepasan','tglLepas','date','opt'],['Harga Pelepasan','hargaLepas','num','opt'],['Akum Saat Lepas','akumLepas','num','opt'],['Keterangan','ket','str','opt']]},
  Anggaran:{key:'anggaran',need:null,cols:[['Kode Akun','akun','str'],['Anggaran Bulanan','jumlah','num']]},
  Mutasi:{key:'mutasi',need:'tgl',cols:[['Tanggal','tgl','date'],['No Dokumen','no','str'],['Jenis','jenis','str'],['Kode Barang','kode','str'],['Gudang','gudang','str'],['Qty','qty','num'],['Keterangan','ket','str']]},
  Pesanan:{rows:20000,key:'pesanan',need:'no',cols:[['No Pesanan','no','str'],['Tanggal','tgl','date'],['Sales','sales','str'],['Divisi','divisi','str'],['Pelanggan','pelanggan','str'],['No HP','hp','str'],['Provinsi','prov','str'],['Kota','kota','str'],['Kecamatan','kec','str'],['Kode Pos','kodepos','str','opt'],['Alamat','alamat','str'],['Metode','metode','str'],['Ekspedisi','ekspedisi','str'],['Ongkir','ongkir','num'],['Diskon','diskon','num'],['PPN','ppn','str'],['Akun Kas','akun','str'],['Gudang','gudang','str'],['Item','item','str'],['Status','status','str'],['No Resi','resi','str'],['No Faktur','faktur','str'],['Tgl Kirim','tglKirim','date'],['Catatan','cat','str'],['Fee COD','feeCod','num','opt'],['Pembulatan','bulat','num','opt']]},
  Toko:{rows:2000,key:'toko',need:'alias',cols:[['Platform','plat','str'],['Alias','alias','str'],['Username / ID Asli','user','str'],['Gudang Default','gudang','str'],['Status','status','str']]},
  MpPesanan:{rows:50000,key:'mpp',need:'no',cols:[['Channel','ch','str'],['Toko','toko','str'],['No Pesanan','no','str'],['Waktu','waktu','str'],['Pelanggan','pelanggan','str'],['Kota','kota','str'],['Kurir','kurir','str'],['No Resi','resi','str'],['Item','item','str'],['Total','total','num'],['Status','status','str'],['Diimpor','imp','str'],['Ongkir','ongkir','num'],['Metode Bayar','metode','str'],['Pembayaran','bayar','str']]},
  MpCair:{rows:50000,key:'mpc',need:'no',cols:[['Channel','ch','str'],['Toko','toko','str'],['No Pesanan','no','str'],['Tgl Cair','tgl','str'],['Omzet','omzet','num'],['Biaya Admin','admin','num'],['Biaya Lain','lain','num'],['Pencairan','cair','num'],['Diimpor','imp','str'],['Komisi Affiliate','aff','num','opt'],['No Jurnal','jr','str','opt']]},
  MpMutasi:{rows:50000,key:'mpm',need:'tgl',cols:[['Channel','ch','str'],['Toko','toko','str'],['Tanggal','tgl','str'],['Tipe','tipe','str'],['Keterangan','ket','str'],['No Pesanan','no','str'],['Dana Keluar','keluar','num'],['Dana Masuk','masuk','num'],['Saldo Akhir','saldo','num'],['Diimpor','imp','str']]},
  Log:{rows:50000,key:'log',need:'waktu',cols:[['Waktu','waktu','str'],['User ID','user','str'],['Nama','nama','str'],['Jabatan','peran','str'],['Aksi','aksi','str'],['Rincian','rinci','str']]},
  Pemasok:{key:'pemasok',need:null,cols:[['Kode','kode','str'],['Nama Pemasok','nama','str'],['Kontak','kontak','str'],['Telepon','telp','str'],['Email','email','str'],['Alamat','alamat','str'],['Termin Hari','termin','num']]},
  PO:{key:'po',need:'tgl',cols:[['Tanggal','tgl','date'],['No PO','no','str'],['Pemasok','pemasok','str'],['Kode Barang','kode','str'],['Qty','qty','num'],['Harga Satuan','harga','num'],['Diterima','diterima','num'],['Status','status','str'],['Tgl Kirim','tglKirim','date'],['No Faktur','faktur','str'],['Keterangan','ket','str']]},
  Pengajuan:{key:'pengajuan',need:'no',cols:[['No Pengajuan','no','str'],['Tanggal','tgl','date'],['Divisi','divisi','str'],['Pemohon','pemohon','str'],['Status','status','str'],['Diperiksa Oleh','periksa','str'],['Tgl Periksa','tglPeriksa','date'],['Disetujui Oleh','setuju','str'],['Tgl Setuju','tglSetuju','date'],['Diketahui Oleh','tahu','str'],['Tgl Diketahui','tglTahu','date'],['Dicairkan Oleh','pencair','str'],['Tgl Cair','tglCair','date'],['Catatan','cat','str'],['Catatan Accounting','catAcc','str','opt'],['Catatan Manager','catMgr','str','opt'],['Catatan GM','catGm','str','opt']]},
  PengajuanItem:{key:'pengajuanItem',need:'no',rows:20000,cols:[['No Pengajuan','no','str'],['No Item','item','num'],['Deskripsi','desk','str'],['Qty','qty','num'],['Harga Satuan','harga','num'],['Total Biaya','total','num'],['Tgl Dibutuhkan','tglButuh','date'],['Manfaat','manfaat','str'],['Tgl Cair','tglCair','date'],['No Pencairan','noCair','str'],['Dicairkan Oleh','pencair','str'],['Sudah Cair','sudahCair','num','opt'],['Riwayat Cair','rwCair','str','opt']]},
  Persetujuan:{key:'persetujuan',need:'tgl',cols:[['Tanggal','tgl','date'],['No Pengajuan','no','str'],['Dokumen','dok','str'],['No Dokumen','ref','str'],['Divisi','divisi','str'],['Ringkasan','ring','str'],['Diajukan Oleh','oleh','str'],['Status','status','str'],['Manager Operasional','mgr','str'],['Tgl Manager','tglMgr','date'],['General Manager','gm','str'],['Tgl GM','tglGm','date'],['Catatan','cat','str']]},
  Paket:{rows:20000,key:'paket',need:'tgl',cols:[['Tanggal','tgl','date'],['No Resi','resi','str'],['No Faktur','faktur','str'],['Pelanggan','pelanggan','str'],['Tujuan','tujuan','str'],['Kurir','kurir','str'],['Layanan','layanan','str'],['Berat Kg','berat','num'],['Ongkir','ongkir','num'],['Status','status','str'],['Estimasi Tiba','est','date'],['Tgl Diterima','tglTerima','date'],['Penerima','penerima','str'],['Ditanggung','tanggung','str'],['Catatan','ket','str']]},
  ClaimPaket:{key:'claim',need:'no',rows:20000,cols:[['Tanggal','tgl','date'],['No Claim','no','str'],['No Resi','resi','str'],['No Faktur','faktur','str'],['Pelanggan','pelanggan','str'],['Kurir','kurir','str'],['Jenis','jenis','str'],['Nilai Claim','nilai','num'],['Status','status','str'],['Tgl Cair','tglCair','date'],['Nilai Cair','cair','num'],['Diterima di','akun','str'],['Keterangan','ket','str'],['Dibuat Oleh','oleh','str']]},
  GaStok:{key:'gastok',need:'kode',cols:[['Kode','kode','str'],['Nama Barang','nama','str'],['Kategori','kategori','str'],['Satuan','satuan','str'],['Ukuran','ukuran','str'],['Stok','stok','num'],['Stok Minimum','min','num'],['Harga Satuan','harga','num','opt']]},
  GaMutasi:{key:'gamutasi',need:'tgl',rows:20000,cols:[['Tanggal','tgl','date'],['No Dokumen','no','str'],['Jenis','jenis','str'],['Kode Barang','kode','str'],['Qty','qty','num'],['Penerima','penerima','str'],['Divisi','divisi','str'],['Keterangan','ket','str'],['Nilai','nilai','num','opt']]},
  Karyawan:{key:'karyawan',need:'nik',rows:5000,cols:[['ID Karyawan','nik','str'],['Sapaan','sapaan','str','opt'],['Nama Lengkap','nama','str'],['No KTP','ktp','str','opt'],['Email','email','str','opt'],['Handphone','hp','str','opt'],['Telp Bisnis','tbis','str','opt'],['Telp Rumah','trmh','str','opt'],['WhatsApp','wa','str','opt'],['Website','web','str','opt'],['Kewarganegaraan','wn','str','opt'],['Posisi Jabatan','jabatan','str','opt'],['Tgl Masuk','masuk','date','opt'],['Tgl Keluar','keluar','date','opt'],['Cabang','cabang','str','opt'],['Departemen','dept','str','opt'],['Penjual','penjual','str','opt'],['Status','status','str','opt'],['Akun Login','akun','str','opt'],['Catatan','cat','str','opt'],['Alamat','alamat','str','opt'],['Kota','kota','str','opt'],['Provinsi','prov','str','opt'],['Kode Pos','pos','str','opt'],['NPWP','npwp','str','opt'],['PTKP','ptkp','str','opt'],['Gaji Pokok','gaji','num','opt'],['Bank','bank','str','opt'],['No Rekening','norek','str','opt'],['Atas Nama','atas','str','opt'],['Atasan','atasan','str','opt'],['Tim','tim','str','opt'],['Tgl Lahir','lahir','date','opt'],['Jenis Kontrak','kontrak','str','opt'],['Kontrak Berakhir','kontrakakhir','date','opt']]},
  SerahTerima:{key:'serahterima',need:'no',rows:20000,cols:[['Tanggal','tgl','date'],['No','no','str'],['Jenis','jenis','str'],['Kode Aset','kode','str'],['Nama Aset','aset','str'],['ID Karyawan','nik','str','opt'],['Karyawan','karyawan','str'],['Kondisi','kondisi','str','opt'],['Keterangan','ket','str','opt']]},
  GaMinta:{key:'gaminta',need:'no',cols:[['Tanggal','tgl','date'],['No Permintaan','no','str'],['Pemohon','pemohon','str'],['Divisi','divisi','str'],['Kode Barang','kode','str'],['Qty','qty','num'],['Status','status','str'],['Keterangan','ket','str'],['Diproses Oleh','proses','str'],['Tgl Proses','tglProses','date'],['Alasan Tolak','alasan','str']]},
  PettyCash:{key:'petty',need:'no',rows:20000,cols:[['Tanggal','tgl','date'],['No','no','str'],['Jenis','jenis','str'],['Akun','akun','str'],['Uraian','ket','str'],['Penerima','pihak','str'],['Jumlah','jumlah','num'],['No Bukti','bukti','str'],['Dicatat Oleh','oleh','str']]},
  TargetPIC:{key:'targetpic',need:'pic',rows:5000,cols:[['Periode','tgl','date'],['PIC','pic','str'],['Target Omzet','target','num'],['Dibuat Oleh','oleh','str']]},
  Penagihan:{key:'penagihan',need:'faktur',rows:20000,cols:[['Tanggal','tgl','date'],['No Faktur','faktur','str'],['Catatan','catatan','str'],['Janji Bayar','janji','date'],['Oleh','pic','str']]},
  ReturJual:{key:'returjual',need:'no',rows:20000,cols:[['No','no','str'],['Tanggal','tgl','date'],['No Faktur','faktur','str'],['Pelanggan','pelanggan','str'],['Kode Barang','kode','str'],['Gudang','gudang','str'],['Qty','qty','num'],['Harga','harga','num'],['PPN','ppn','num'],['Kondisi','kondisi','str'],['Penyelesaian','settle','str'],['Alasan','ket','str']]},
  ReturBeli:{key:'returbeli',need:'no',rows:20000,cols:[['No','no','str'],['Tanggal','tgl','date'],['No Faktur','faktur','str'],['Pemasok','pemasok','str'],['Kode Barang','kode','str'],['Gudang','gudang','str'],['Qty','qty','num'],['Harga','harga','num'],['PPN','ppn','num'],['Alasan','ket','str']]},
  JurnalBerulang:{key:'jurnalberulang',need:'nama',rows:20000,cols:[['Nama','nama','str'],['Tanggal Posting','hari','num'],['Akun Debit','deb','str'],['Akun Kredit','kre','str'],['Jumlah','jumlah','num'],['Mulai','mulai','date'],['Berakhir','akhir','date'],['Aktif','aktif','str'],['Terakhir Diposting','terakhir','str']]},
  AuditProgram:{key:'auditprogram',need:'no',rows:5000,cols:[['No','no','str'],['Judul','judul','str'],['Area','area','str'],['Mulai','mulai','date'],['Selesai','selesai','date'],['Auditor','auditor','str'],['Tujuan','tujuan','str'],['Status','status','str'],['Pengendalian','opini','str'],['Kesimpulan','kesimpulan','str'],['Tgl Lapor','tglLapor','date'],['Dibuat Oleh','dibuat','str']]},
  Audit:{key:'audit',need:'no',rows:20000,cols:[['No','no','str'],['Tanggal','tgl','date'],['Area','area','str'],['Risiko','risiko','str'],['Temuan','temuan','str'],['Rekomendasi','rekom','str'],['PIC','pic','str'],['Tenggat','tenggat','date'],['Status','status','str'],['Tindak Lanjut','tl','str'],['Tgl Selesai','tglSelesai','date'],['Dibuat Oleh','dibuat','str']]},
  Agenda:{key:'agenda',need:'no',rows:20000,cols:[['Tanggal','tgl','date'],['Jam','jam','str'],['Judul','judul','str'],['Jenis','jenis','str'],['Keterangan','ket','str'],['Pemilik','pemilik','str'],['Pengingat (hari sebelum)','ingat','num'],['Prioritas','prio','str'],['Status','status','str'],['No','no','str']]},
  Lacak:{key:'lacak',need:'tgl',rows:20000,cols:[['Tanggal','tgl','date'],['No Resi','resi','str'],['Status','status','str'],['Lokasi','lokasi','str'],['Keterangan','ket','str'],['Waktu Update','waktu','str','opt'],['Diperbarui oleh','oleh','str','opt'],['Bukti','bukti','str','opt']]},
  Brand:{key:'brand',need:null,cols:[['Kode','kode','str'],['Nama Brand','nama','str'],['Kategori Produk','kategori','str'],['Penanggung Jawab','pic','str']]},
  Target:{key:'target',need:'tgl',cols:[['Periode','tgl','date'],['Brand','brand','str'],['Target Penjualan','jual','num'],['Target Spending','spend','num'],['Target ROAS','roas','num']]},
  Pencairan:{key:'pencairan',need:'tglCair',rows:20000,cols:[['Tgl Cair','tglCair','date'],['No Resi','resi','str'],['Toko','toko','str'],['Tgl Kirim','tglKirim','date'],['Tgl Sampai','tglSampai','date'],['Penerima','penerima','str'],['Telp','telp','str'],['Alamat','alamat','str'],['Kabupaten','kab','str'],['Kecamatan','kec','str'],['Isi Paket','isi','str'],['Ongkir','ongkir','num'],['Biaya COD','fee','num'],['Grand Total','total','num'],['Jenis','jenis','str'],['CS','cs','str']]},
  Agregator:{key:'agregator',need:null,cols:[['Kode','kode','str'],['Nama Agregator','nama','str'],['Jenis','jenis','str'],['Aktif','aktif','str'],['Keterangan','ket','str']]},
  TutupBuku:{key:'tutupbuku',need:'periode',cols:[['Periode','periode','str'],['Status','status','str'],['Tanggal','tgl','date'],['Oleh','oleh','str'],['Catatan','cat','str']]},
  Pengiriman:{key:'pengiriman',need:'tglKirim',rows:20000,cols:[['Sumber','sumber','str'],['ID','id','str'],['No Resi','resi','str'],['Tgl Kirim','tglKirim','date'],['Tgl Status','tglStatus','date'],['Status','status','str'],['Status Paket','stPaket','str'],['Penerima','penerima','str'],['Telp','telp','str'],['Kabupaten','kab','str'],['Isi Paket','isi','str'],['Qty','qty','num'],['Nilai Barang','nilai','num'],['COD','cod','num'],['Tagihan','tagihan','num'],['Biaya COD','fee','num'],['Pencairan','pencairan','num'],['Jenis','jenis','str'],['CS','cs','str'],['Ekspedisi','eks','str'],['Kota Pengirim','kota','str'],['Alamat','alamat','str','opt'],['Kecamatan','kec','str','opt'],['Provinsi','prov','str','opt'],['Kode Pos','pos','str','opt']]},
  SaldoKurir:{key:'saldok',need:'tgl',rows:20000,cols:[['Tanggal','tgl','date'],['Keterangan','ket','str'],['Ref','ref','str'],['Kategori','kat','str'],['Nominal','nom','num'],['Status','st','str']]},
  DepositIklan:{key:'depiklan',need:'tgl',cols:[['Tanggal','tgl','date'],['No Deposit','no','str'],['Platform','platform','str'],['Jumlah','jumlah','num'],['Sumber Dana','akun','str'],['Keterangan','ket','str']]},
  Iklan:{key:'iklan',need:'tgl',cols:[['Tanggal','tgl','date'],['No Iklan','no','str'],['Brand','brand','str'],['Platform','platform','str'],['Spending','spend','num'],['Omzet Iklan','omz','num'],['Keterangan','ket','str'],['Sumber','sumber','str','opt']]},
  KolData:{key:'koldata',need:'nama',cols:[['Kode','kode','str'],['Nama','nama','str'],['Tipe','tipe','str'],['Platform','platform','str'],['Akun Sosmed','akun','str'],['No HP','hp','str'],['Rekening','rek','str'],['NPWP','npwp','str'],['Tarif Fee','tarifFee','num'],['Komisi Persen','komisi','num'],['Kode Referral','ref','str'],['Status','status','str'],['Catatan','cat','str'],['Followers','followers','num','opt'],['Engagement Persen','er','num','opt'],['Niche','niche','str','opt'],['Kota','kota','str','opt'],['Kontrak Mulai','kMulai','date','opt'],['Kontrak Akhir','kAkhir','date','opt'],['Link Profil','link','str','opt'],['Manajer','manajer','str','opt'],['Rating','rating','num','opt']]},
  KolKampanye:{key:'kolkamp',need:'no',cols:[['No Kampanye','no','str'],['Tanggal Mulai','tgl','date'],['Tanggal Selesai','selesai','date'],['Kode KOL','kode','str'],['Nama KOL','nama','str'],['Brand','brand','str'],['Nama Kampanye','kampanye','str'],['Deliverable','deliv','str'],['Fee','fee','num'],['Komisi Persen','komisi','num'],['Nilai Sampel','sampel','num'],['Omzet Hasil','omzet','num'],['Status','status','str'],['Link','link','str'],['Catatan','cat','str'],['Tanggal Tayang','tayang','date','opt'],['Jenis Konten','konten','str','opt'],['Platform','platform','str','opt'],['Views','views','num','opt'],['Likes','likes','num','opt'],['Komentar','komen','num','opt'],['Share','share','num','opt'],['Klik','klik','num','opt'],['Pesanan','pesanan','num','opt'],['Kode Voucher','voucher','str','opt'],['Link Konten','linkKonten','str','opt']]},
  KolBiaya:{key:'kolbiaya',need:'tgl',rows:20000,cols:[['Tanggal','tgl','date'],['No Biaya','no','str'],['Kode KOL','kode','str'],['Nama KOL','nama','str'],['No Kampanye','kampanye','str'],['Jenis Biaya','jenis','str'],['Jumlah','jumlah','num'],['Jenis PPh','pph','str'],['PPh Dipotong','pphJml','num'],['Dibayar','dibayar','num'],['Sumber','sumber','str'],['Keterangan','ket','str'],['No Jurnal','jr','str'],['Diperiksa Oleh','periksa','str'],['Tgl Diperiksa','tglperiksa','date'],['Disetujui Oleh','setujuoleh','str'],['Tgl Disetujui','tglsetuju','date']]},
  BriefCreative:{key:'briefcreative',need:'no',rows:20000,cols:[['No','no','str'],['Tanggal','tgl','date'],['Judul','judul','str'],['Jenis','jenis','str'],['Brand','brand','str'],['Peminta','peminta','str'],['PIC','pic','str'],['Tenggat','tenggat','date'],['Prioritas','prio','str'],['Status','status','str'],['Link Hasil','link','str'],['Catatan','cat','str'],['Tanggal Selesai','selesai','date']]},
  CutiIzin:{key:'cutiizin',need:'no',rows:20000,cols:[['No','no','str'],['Tanggal','tgl','date'],['NIK','nik','str'],['Nama','nama','str'],['Jenis','jenis','str'],['Mulai','mulai','date'],['Selesai','selesai','date'],['Hari','hari','num'],['Alasan','alasan','str'],['Status','status','str'],['Penyetuju','penyetuju','str'],['Tgl Putusan','tglputus','date'],['Catatan Putusan','catputus','str']]},
  Rekrutmen:{key:'rekrutmen',need:'no',rows:20000,cols:[['No','no','str'],['Tanggal','tgl','date'],['Posisi','posisi','str'],['Tim','tim','str'],['Kandidat','nama','str'],['Kontak','kontak','str'],['Sumber','sumber','str'],['Tahap','tahap','str'],['PIC HR','pic','str'],['Tgl Interview','tglint','date'],['Catatan','cat','str']]},
  PembelianItem:{key:'pembelianitem',need:'faktur',rows:20000,cols:[['No Faktur','faktur','str'],['Kode Barang','kode','str'],['Nama Barang','nama','str'],['Qty','qty','num'],['Harga HPP','hpp','num'],['Jumlah','total','num']]},
  CatatanLaporan:{key:'catatanlap',need:'no',rows:20000,cols:[['Kunci','kunci','str'],['Laporan','laporan','str'],['Periode','periode','str'],['Peran','peran','str'],['Catatan','catatan','str'],['Oleh','oleh','str'],['Tanggal','tgl','date']]},
  BankKonten:{key:'bankkonten',need:'no',rows:20000,cols:[['No','no','str'],['Tanggal','tgl','date'],['Judul','judul','str'],['Jenis','jenis','str'],['Brand','brand','str'],['Produk','produk','str'],['Platform','platform','str'],['Link','link','str'],['Tag','tag','str'],['Pembuat','pembuat','str'],['Status','status','str'],['Dipakai (kali)','dipakai','num'],['Dari Brief','brief','str'],['Catatan','cat','str'],['Tgl Tayang','tgltayang','date','opt'],['Impresi','imp','num','opt'],['Views','views','num','opt'],['View 3 Detik','v3','num','opt'],['Jangkauan','reach','num','opt'],['Like','like','num','opt'],['Komentar','kom','num','opt'],['Share','shr','num','opt'],['Save','sav','num','opt'],['Klik','klik','num','opt'],['Order','ord','num','opt'],['Durasi Video (detik)','dur','num','opt'],['Rata2 Tonton (detik)','wt','num','opt'],['Biaya Iklan','spend','num','opt']]},
  Tugas:{key:'tugas',need:'no',rows:20000,cols:[['No','no','str'],['Dibuat','tgl','date'],['Judul','judul','str'],['Uraian','ket','str'],['Pemberi Tugas','pemberi','str'],['PIC','pic','str'],['Tenggat','tenggat','date'],['Prioritas','prio','str'],['Status','status','str'],['Progres','progres','num'],['Catatan Progres','catatan','str'],['Tanggal Selesai','selesai','date'],['Ingatkan (hari sebelum)','ingat','num']]},
  Penggantian:{key:'penggantian',need:'no',rows:20000,cols:[['No','no','str'],['Tanggal','tgl','date'],['Pemasok','pemasok','str'],['Referensi','ref','str'],['Kode','kode','str'],['Jumlah','qty','num'],['Masalah','masalah','str'],['Batch','batch','str'],['Keterangan','ket','str'],['Status','status','str'],['Tanggal Pengganti','tglganti','date'],['No Penerimaan Pengganti','noterima','str'],['Bukti 1','bukti1','str'],['Bukti 2','bukti2','str']]},
  KirimUlang:{key:'kirimulang',need:'no',rows:20000,cols:[['No','no','str'],['Tanggal','tgl','date'],['Sales','sales','str'],['Customer','customer','str'],['Telepon','telp','str'],['Alamat','alamat','str'],['Referensi','ref','str'],['Resi Lama','resilama','str'],['Kode','kode','str'],['Jumlah','qty','num'],['Alasan','alasan','str'],['Biaya Kirim Ditanggung','biaya','str'],['Keterangan','ket','str'],['Status','status','str'],['Resi Baru','resibaru','str'],['Tanggal Kirim Ulang','tglkirim','date'],['Bukti 1','bukti1','str'],['Bukti 2','bukti2','str'],['Ongkir (Rp)','ongkir','num'],['Gudang Asal','gudang','str'],['No Mutasi','nomut','str'],['No Jurnal','jr','str'],['Diperiksa Oleh','periksa','str','opt'],['Tgl Periksa','tglperiksa','date','opt'],['Disetujui Oleh','setujuoleh','str','opt'],['Tgl Setuju','tglsetuju','date','opt']]},
  RencanaBulan:{key:'rencanabulan',need:'periode',cols:[['Periode','periode','str'],['Omzet','omzet','num'],['Biaya','biaya','num'],['Cashflow','cashflow','num']]},
  Reseller:{key:'reseller',need:'nama',cols:[['Kode','kode','str'],['Nama Reseller','nama','str'],['No HP','hp','str'],['Alamat','alamat','str'],['Kota','kota','str'],['Diskon Persen','diskon','num'],['Status','status','str'],['Catatan','cat','str']]},
  HargaReseller:{key:'hargares',need:'kode',cols:[['Kode Barang','kode','str'],['Harga Reseller','harga','num'],['Min Qty','minQty','num'],['Keterangan','ket','str']]},
  PenjualanReseller:{key:'pnjres',need:'tgl',rows:50000,cols:[['Tanggal','tgl','date'],['No Faktur','faktur','str'],['Reseller','pelanggan','str'],['Kategori','kategori','str'],['Kode Barang','kode','str'],['Produk','produk','str'],['Qty','qty','num'],['Harga','harga','num'],['Total','total','num'],['Diskon','diskon','num'],['Status','status','str'],['Kena PPN','kenaPpn','str'],['No HP','hp','str'],['Alamat','alamat','str'],['Kota','kota','str'],['Metode','metode','str'],['Gudang','gudang','str'],['Sales','sales','str'],['Catatan','catatan','str']]},
  Pengaturan:{key:'pengaturan',need:'kunci',cols:[['Kunci','kunci','str'],['Nilai','nilai','str']]},
  Pengguna:{key:'pengguna',need:null,cols:[['Nama','nama','str'],['Email','email','str'],['ID Claude','uid','str'],['Peran','peran','str'],['Akses','akses','str'],['Mode','mode','str'],['Aktif','aktif','str'],['User ID','userId','str','opt'],['Sandi','sandi','str','opt'],['Akses Edit','aksesEdit','str','opt']]},
  Pajak:{key:'pajak',need:'tgl',cols:[['Tanggal','tgl','date'],['Jenis Pajak','jenis','str'],['Masa Bulan','masaB','num'],['Masa Tahun','masaT','num'],['Dasar Pengenaan','dasar','num'],['Tarif Persen','tarif','num'],['Jumlah','jumlah','num'],['Status','status','str'],['Keterangan','ket','str']]}
};
var SHEETS=['Penjualan','Piutang','Stok','Kas','Pembelian','Akun','Jurnal','Aset','Anggaran','Pajak','Mutasi','Pemasok','PO','Persetujuan','Pengajuan','PengajuanItem','Pengguna','Pengaturan','Paket','Lacak','Brand','Target','Iklan','Pencairan','SaldoKurir','Pengiriman','Agregator','TutupBuku','Pesanan','Log','MpPesanan','MpCair','MpMutasi','Reseller','HargaReseller','PenjualanReseller','KolData','KolKampanye','KolBiaya','Toko','ClaimPaket','PettyCash','GaStok','GaMutasi','GaMinta','Karyawan','SerahTerima','TargetPIC','Agenda','Audit','AuditProgram','Penagihan','ReturBeli','ReturJual','JurnalBerulang','DepositIklan','RencanaBulan','Tugas','Penggantian','KirimUlang','BriefCreative','BankKonten','CatatanLaporan','CutiIzin','Rekrutmen','PembelianItem'];
function emptyData(){var o={};SHEETS.forEach(function(n){o[SCHEMA[n].key]=[]});return o}
var TBLCOL=new Intl.Collator('id');
var ROWCAP=500000;/* batas baca per sheet; sheet Google maksimal 10 juta sel, jadi ini jauh di atas kebutuhan */
function toObjects(name,values){
  var sc=SCHEMA[name];
  if(!values||!values.length)return{objs:[],idx:null,missing:[],empty:true,skipped:0};
  var head=values[0].map(norm),idx={},missing=[];
  sc.cols.forEach(function(c){var i=head.indexOf(norm(c[0]));if(i<0){if(c[3]!=='opt')missing.push(c[0])}else idx[c[1]]=i});
  if(missing.length)return{objs:[],idx:null,missing:missing,skipped:0};
  var objs=[],skipped=0;
  for(var r=1;r<values.length;r++){
    var row=values[r]||[];
    if(!row.some(function(x){return x!==''&&x!=null}))continue;
    var o={_row:r+1};
    sc.cols.forEach(function(c){
      var raw=idx[c[1]]===undefined?undefined:row[idx[c[1]]];
      o[c[1]]=c[2]==='num'?num(raw):c[2]==='date'?pdate(raw):(raw==null?'':String(raw).trim());
    });
    if(sc.need&&!o[sc.need]){skipped++;continue}
    objs.push(o);
  }
  return{objs:objs,idx:idx,missing:[],skipped:skipped};
}
/* Tanggal ditulis dengan apostrof di depan supaya Google Sheets menyimpannya sebagai teks 2026-11-18 */
function dmy(d){return pad(d.getDate())+'-'+pad(d.getMonth()+1)+'-'+d.getFullYear()}
function cellOut(type,v){return type==='date'?(v?"'"+dmy(v):''):(v==null?'':v)}
function rowsFor(name,objs){
  var sc=SCHEMA[name];
  var out=[sc.cols.map(function(c){return c[0]})];
  objs.forEach(function(o){out.push(sc.cols.map(function(c){return cellOut(c[2],o[c[1]])}))});
  return out;
}

/* ===== Bagan akun bawaan ===== */
var COA=[
['1100','Kas Besar','Aset','Debit'],['1200','Bank BCA','Aset','Debit'],['1250','Saldo Kurir','Aset','Debit'],['1260','Kas Kecil (Petty Cash)','Aset','Debit'],['1270','Saldo Iklan (Deposit)','Aset','Debit'],['1280','Saldo Marketplace (Belum Ditarik)','Aset','Debit'],['1300','Piutang Usaha','Aset','Debit'],
['1400','Persediaan Barang Dagang','Aset','Debit'],['1450','Persediaan ATK dan Seragam','Aset','Debit'],['1500','PPN Masukan','Aset','Debit'],['1600','Uang Muka PPh 25','Aset','Debit'],
['1700','Aset Tetap','Aset','Debit'],['1790','Akumulasi Penyusutan','Aset','Kredit'],
['2100','Hutang Usaha','Liabilitas','Kredit'],['2150','Barang Diterima Belum Ditagih','Liabilitas','Kredit'],['2200','PPN Keluaran','Liabilitas','Kredit'],['2300','Hutang PPh 21','Liabilitas','Kredit'],
['2400','Hutang PPh 23','Liabilitas','Kredit'],['2600','Hutang Voucher Loyalty Card','Liabilitas','Kredit'],['2700','Hutang Fee dan Komisi KOL Affiliate','Liabilitas','Kredit'],['2500','Hutang PPh 4(2)','Liabilitas','Kredit'],
['3100','Modal Disetor','Ekuitas','Kredit'],['3200','Laba Ditahan','Ekuitas','Kredit'],
['4100','Penjualan','Pendapatan','Kredit'],['5100','Harga Pokok Penjualan','HPP','Debit'],
['6100','Beban Gaji','Beban','Debit'],['6200','Beban Sewa','Beban','Debit'],['6300','Beban Listrik, Air, dan Internet','Beban','Debit'],['6350','Beban ATK dan Seragam','Beban','Debit'],
['6400','Beban Transportasi','Beban','Debit'],['6410','Beban Ongkir Kirim Ulang','Beban','Debit'],['6500','Beban Penyusutan','Beban','Debit'],['6950','Rugi (Laba) Pelepasan Aset','Beban','Debit'],['6600','Beban Jasa Profesional','Beban','Debit'],['6700','Beban Selisih Persediaan','Beban','Debit'],['6710','Beban Kerugian Kirim Ulang Produk (HPP)','Beban','Debit'],['6800','Beban Pemasaran dan Iklan','Beban','Debit'],['6810','Beban Promosi Bonus - Penjualan dan Marketing','Beban','Debit'],['6820','Beban Promosi Bonus - Customer Service dan CRM','Beban','Debit'],['6890','Beban Promosi Bonus - Divisi Lain','Beban','Debit'],['6830','Beban KOL dan Influencer','Beban','Debit'],['6840','Beban Komisi Affiliate','Beban','Debit'],['6850','Beban Sampel dan Endorse Barang','Beban','Debit'],['6860','Beban Komisi dan Administrasi Marketplace','Beban','Debit'],['6870','Beban Layanan dan Biaya Lain Marketplace','Beban','Debit'],['4800','Pendapatan Bunga dan Investasi','Pendapatan','Kredit'],['6980','Beban Bunga dan Keuangan','Beban','Debit'],['6990','Beban Pajak Penghasilan','Beban','Debit']];
function defaultAkun(){return COA.map(function(c){return{kode:c[0],nama:c[1],tipe:c[2],normal:c[3]}})}
var PAJAK_AKUN={'PPh 21':'2300','PPh 23':'2400','PPh 4(2)':'2500','PPh 25':'1600'};

/* ===== Data contoh (jurnal berpasangan, selalu seimbang) ===== */
var CAT=[
['BRG-001','Kertas A4 80gsm (rim)','Alat Tulis',52000,41000,240,100,10,10,60],
['BRG-002','Pulpen Gel (lusin)','Alat Tulis',36000,26500,85,40,6,5,30],
['BRG-003','Map Folder (pak)','Alat Tulis',24000,17000,120,50,5,5,40],
['BRG-004','Stapler Heavy Duty','Alat Tulis',85000,61000,34,15,3,2,12],
['BRG-005','Printer Laser Mono','Elektronik Kantor',2350000,1840000,2,3,2,1,3],
['BRG-006','Tinta Printer Hitam','Elektronik Kantor',185000,138000,0,10,5,2,10],
['BRG-007','Proyektor Mini','Elektronik Kantor',3900000,3150000,6,3,1,1,2],
['BRG-008','UPS 650VA','Elektronik Kantor',780000,610000,4,5,2,1,6],
['BRG-009','Kursi Kantor Ergonomis','Furnitur',1450000,1020000,18,8,3,1,8],
['BRG-010','Meja Kerja 120 cm','Furnitur',1250000,880000,12,6,3,1,6],
['BRG-011','Lemari Arsip 4 Laci','Furnitur',2100000,1560000,5,4,2,1,3],
['BRG-012','Papan Tulis Putih 90x60','Furnitur',340000,240000,22,8,2,1,5]
];
CAT.forEach(function(c){c[3]=Math.round(c[3]*1.08/1000)*1000});
var CUST=['PT Sinar Mandiri','CV Berkah Jaya','Toko Maju Bersama','PT Nusantara Teknik','UD Sumber Rejeki','Koperasi Karya Bakti','PT Mitra Logistik','CV Cahaya Print'];
var SUPP=['PT Prima Distribusi','CV Anugerah Supply','PT Global Office Mart','UD Mitra Perkasa','PT Elektro Sentosa'];
var ASET0=[
['AST-001','Server dan Jaringan',new Date(2025,2,1),18000000,48,0],
['AST-002','Kendaraan Operasional (Mobil Box)',new Date(2024,5,1),165000000,96,15000000],
['AST-003','Furnitur dan Perlengkapan Kantor',new Date(2025,8,1),36000000,60,0],
['AST-004','Rak Gudang',new Date(2026,1,1),24000000,60,0],
['AST-005','Laptop (3 unit)',new Date(2026,6,15),27000000,36,0]
];
function deprM(a,idx){
  if(!(a.umur>0))return 0;
  var end=idx;if(a.status==='Dilepas'&&a.tglLepas)end=Math.min(end,a.tglLepas.getFullYear()*12+a.tglLepas.getMonth()-1);
  return Math.max(0,Math.min(a.umur,end-(a.tgl.getFullYear()*12+a.tgl.getMonth())+1))
}
function perBulan(a){return a.umur>0?(a.harga-a.residu)/a.umur:0}
/* indeks bulan (tahun*12+bulan) terakhir yang penyusutannya sudah diposting per tanggal d (posting tiap tanggal 28) */
function lastPostIdx(d){var i=d.getFullYear()*12+d.getMonth();return d.getDate()>=28?i:i-1}
function genData(today,seed){
  var first=genOnce(today,seed,1),stokVal=sumArr(CAT,function(c){return c[5]*c[4]});
  var want=stokVal+first.cogs-65000000,sc=Math.min(1.3,Math.max(0.3,want/first.pur));
  var d=genOnce(today,seed,sc).data;
  d.mutasi=genMutasi(d.stok,today,seed);
  d.pemasok=genPemasok();
  d.po=genPO(d.stok,today,seed,d.pembelian);
  d.persetujuan=genPersetujuan(d.po,today);
  d.pengguna=genPengguna();d.pengaturan=[];
  var pk=genPaket(d.penjualan,today,seed);d.paket=pk.paket;d.lacak=pk.lacak;
  genMarketing(d,today,seed);
  genPencairan(d,today,seed);
  genPengiriman(d);
  genGa(d,today,seed);
  genKary(d,today);
  return d;
}
/* ---------- pengguna dan akses ---------- */
var GROUP_IDS=['executive','agenda','umum','marketplace','master','finance','accounting','warehouse','fulfillment','purchasing','paket','marketing','creative','ga','sdm','hr','kol','kalk','ai','mgtarget','pengajuan','persetujuan','pajak','audit','laporan'];
var PERAN=['Admin','General Manager','Manager Operasional','Staf Finance','Staf Accounting','Staf Tax','Staf Warehouse','Staf Purchasing','Staf Monitoring Paket','Staf Marketing','Staf Creative','Staf GA','Staf HR','Staf Penjualan','Supervisor Sales & Marketing','Head Finance, Accounting & Tax','Admin Warehouse','CS Deal Maker','CRM','CS DL','Auditor Internal'];
var PRESET={
  'Admin':{akses:GROUP_IDS.concat(['pengguna']),mode:'Edit'},
  'General Manager':{akses:GROUP_IDS,mode:'Lihat'},
  'Manager Operasional':{akses:GROUP_IDS,mode:'Edit'},
  'Staf Finance':{akses:['finance','mgtarget','marketplace','pengajuan','persetujuan','laporan'],mode:'Edit'},
  'Staf Accounting':{akses:['accounting','pengajuan','persetujuan','laporan'],mode:'Edit'},
  'Staf Tax':{akses:['pajak','pengajuan','persetujuan','laporan'],mode:'Edit'},
  'Staf Warehouse':{akses:['warehouse','fulfillment','pengajuan','persetujuan','laporan'],mode:'Edit'},
  'Staf Purchasing':{akses:['purchasing','pengajuan','persetujuan','laporan'],mode:'Edit'},
  'Staf Monitoring Paket':{akses:['paket','pengajuan','persetujuan','laporan'],mode:'Edit'},
  'Staf Creative':{akses:['creative','marketing','pengajuan','persetujuan','laporan'],mode:'Edit'},
  'Staf Marketing':{akses:['marketplace','marketing','creative','pengajuan','persetujuan','laporan'],mode:'Edit'},
  'Staf HR':{akses:['hr','sdm','pengajuan','persetujuan','laporan'],mode:'Edit'},
  'Staf GA':{akses:['ga','sdm','pengajuan','persetujuan','laporan'],mode:'Edit'},
  'Staf Penjualan':{akses:['umum','fulfillment/fpdaftar','pengajuan','persetujuan'],mode:'Edit'},
  'Supervisor Sales & Marketing':{akses:['umum','marketplace','fulfillment/fpdaftar','marketing','mgtarget','paket','pengajuan','persetujuan','laporan'],mode:'Edit'},
  'Head Finance, Accounting & Tax':{akses:['finance','mgtarget','marketplace','accounting','pajak','pengajuan','persetujuan','laporan'],mode:'Edit'},
  'Admin Warehouse':{akses:['warehouse','fulfillment','paket','pengajuan','persetujuan','laporan'],mode:'Edit'},
  'CS Deal Maker':{akses:['umum','fulfillment/fpdaftar','paket','pengajuan','persetujuan'],mode:'Edit'},
  'CRM':{akses:['umum','fulfillment/fpdaftar','paket','pengajuan','persetujuan'],mode:'Edit'},
  'Auditor Internal':{akses:GROUP_IDS,mode:'Lihat'},
  'CS DL':{akses:['umum','fulfillment/fpdaftar','paket','pengajuan','persetujuan'],mode:'Edit'}
};
var DIVISI_PERAN={'Auditor Internal':'Audit Internal','Admin':'Admin','General Manager':'Manajemen','Manager Operasional':'Operasional','Staf Finance':'Finance','Staf Accounting':'Accounting','Staf Tax':'Tax','Staf Warehouse':'Warehouse','Staf Purchasing':'Purchasing','Staf Monitoring Paket':'Monitoring Paket','Staf Marketing':'Marketing','Staf Creative':'Creative','Staf GA':'General Affairs','Staf HR':'HR Generalist','Staf Penjualan':'Penjualan','Supervisor Sales & Marketing':'Sales & Marketing','Head Finance, Accounting & Tax':'Finance, Accounting & Tax','Admin Warehouse':'Warehouse','CS Deal Maker':'Customer Service','CRM':'CRM','CS DL':'Customer Service'};
function divisiOf(peran){return DIVISI_PERAN[peran]||String(peran||'').replace(/^Staf /,'')}
var GROUP_DIV={finance:'Finance',accounting:'Accounting',warehouse:'Warehouse',fulfillment:'Warehouse',marketplace:'Marketing',purchasing:'Purchasing',paket:'Monitoring Paket',marketing:'Marketing',creative:'Creative',hr:'HR Generalist',kol:'Marketing',pajak:'Tax',mgtarget:'Finance',ga:'General Affairs',sdm:'General Affairs',audit:'Audit'};
function genPengguna(){
  var N=[['Admin Contoh','Admin'],['Dewi Lestari','General Manager'],['Budi Santoso','Manager Operasional'],['Sari Wulandari','Staf Finance'],['Joko Prasetyo','Staf Accounting'],['Maya Putri','Staf Tax'],['Andi Pratama','Staf Warehouse'],['Rina Marlina','Staf Purchasing'],['Eko Saputra','Staf Monitoring Paket'],['Citra Anggraini','Staf Marketing']];
  return N.map(function(n,i){var pr=PRESET[n[1]];return{nama:n[0],email:n[0].toLowerCase().replace(/ /g,'.')+'@contoh.co.id',uid:'',peran:n[1],akses:pr.akses.join(','),mode:pr.mode,aktif:'Ya',userId:i===0?'admin':n[0].toLowerCase().split(' ')[0],sandi:'demo'}});
}
/* ---------- sandi: PBKDF2-SHA256 lewat WebCrypto ---------- */
var PW_ITER=100000;
function normUid(x){return String(x||'').trim().toLowerCase()}
function b64(buf){var a=new Uint8Array(buf),s='';for(var i=0;i<a.length;i++)s+=String.fromCharCode(a[i]);return btoa(s)}
function unb64(t){var s=atob(t),a=new Uint8Array(s.length);for(var i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a}
function subtle(){var c=typeof globalThis!=='undefined'&&globalThis.crypto;return c&&c.subtle?c:null}
async function pwDerive(pw,salt,iter){
  var c=subtle();if(!c)throw new Error('Peramban ini tidak mendukung enkripsi sandi (WebCrypto).');
  var key=await c.subtle.importKey('raw',new TextEncoder().encode(String(pw)),'PBKDF2',false,['deriveBits']);
  return c.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:salt,iterations:iter},key,256);
}
async function pwHash(pw){
  var salt=globalThis.crypto.getRandomValues(new Uint8Array(16));
  return'pbkdf2$'+PW_ITER+'$'+b64(salt)+'$'+b64(await pwDerive(pw,salt,PW_ITER));
}
async function pwVerify(pw,stored){
  var p=String(stored||'').split('$');
  if(p.length!==4||p[0]!=='pbkdf2')return false;
  var h=b64(await pwDerive(pw,unb64(p[2]),+p[1])),ok=h.length===p[3].length,d=0;
  for(var i=0;i<h.length;i++)d|=h.charCodeAt(i)^(p[3].charCodeAt(i)||0);
  return ok&&d===0;
}
function pwOk(pw){return String(pw||'').length>=6}
/* ---------- persetujuan ---------- */
var AP_ST=['Menunggu Manager','Menunggu GM','Disetujui','Ditolak'];
function apAktif(a){return a.status==='Menunggu Manager'||a.status==='Menunggu GM'}
function genPersetujuan(po,today){
  var out=[],n=0;
  function mk(p,dok,ref,div,ring,st,oleh,dayAgo){
    n++;var t=addDays(today,-dayAgo),r={tgl:t,no:'APR-'+today.getFullYear()+'-'+pad(n,4),dok:dok,ref:ref,divisi:div,ring:ring,oleh:oleh,status:st,mgr:'',tglMgr:null,gm:'',tglGm:null,cat:''};
    if(st==='Menunggu GM'||st==='Disetujui'){r.mgr='Manager Operasional';r.tglMgr=addDays(t,1)}
    if(st==='Disetujui'){r.gm='General Manager';r.tglGm=addDays(t,2)}
    if(st==='Ditolak'){r.mgr='Manager Operasional';r.tglMgr=addDays(t,1);r.cat='Harga di atas penawaran, mohon nego ulang.'}
    out.push(r);
  }
  var P=function(i){return po[i]};
  if(po.length>7){
    mk(0,'PO',P(7).no,'Purchasing',P(7).pemasok+' - '+fmtN(P(7).qty*P(7).harga),'Menunggu Manager','Staf Purchasing',1);
    mk(0,'PO',P(6).no,'Purchasing',P(6).pemasok+' - '+fmtN(P(6).qty*P(6).harga),'Menunggu GM','Staf Purchasing',3);
    mk(0,'PO',P(0).no,'Purchasing',P(0).pemasok+' - '+fmtN(P(0).qty*P(0).harga),'Disetujui','Staf Purchasing',30);
    mk(0,'PO',P(5).no,'Purchasing',P(5).pemasok+' - '+fmtN(P(5).qty*P(5).harga),'Ditolak','Staf Purchasing',18);
  }
  return out;
}
/* ---------- purchasing ---------- */
var PO_ST=['Dipesan','Diterima Sebagian','Diterima','Dibatalkan'];
function poOpen(p){return p.status==='Dipesan'||p.status==='Diterima Sebagian'}
function poSisa(p){return Math.max(0,p.qty-p.diterima)}
function genPemasok(){
  var K=['Budi Santoso','Rina Wijaya','Agus Hartono','Dewi Lestari','Hendra Gunawan'],T=[30,14,30,45,30];
  return SUPP.map(function(n,i){return{kode:'SUP-'+pad(i+1,3),nama:n,kontak:K[i],telp:'021-555-01'+pad(i+10),email:'sales@'+n.toLowerCase().replace(/^(pt|cv|ud) /,'').replace(/[^a-z]/g,'')+'.co.id',alamat:'Jakarta',termin:T[i]}});
}
function genPO(stok,today,seed,beli){
  var rnd=mulberry32((seed||31337)+11),out=[],n=0,ST=['Diterima','Diterima','Diterima','Diterima','Dipesan','Dipesan','Dipesan','Dipesan'];
  stok.filter(function(s){return s.stok>s.min}).slice(0,ST.length).forEach(function(s,i){
    var st=ST[i],q=Math.max(10,Math.round(s.min*(1+rnd())/5)*5),tgl=addDays(today,-(st==='Diterima'?35-i*3:(i===4?20:4))),b=beli&&beli[i];
    n++;out.push({tgl:tgl,no:'PO-'+today.getFullYear()+'-'+pad(n,4),pemasok:b?b.pemasok:SUPP[i%SUPP.length],kode:s.kode,qty:q,harga:s.hpp,diterima:st==='Diterima'?q:0,status:st,tglKirim:addDays(tgl,i===4?7:10),faktur:st==='Diterima'&&b?b.faktur:'',ket:''});
  });
  if(out.length>5&&out[4].status==='Dipesan'&&out[5].status==='Dipesan'){var a0=out[4],b0=out[5];b0.no=a0.no;b0.pemasok=a0.pemasok;b0.tgl=a0.tgl;b0.tglKirim=a0.tglKirim}
  return out;
}
/* ---------- monitoring paket ---------- */
var PK_ST=['Dikemas','Dikirim','Transit','Diterima','Bermasalah','Retur'];
var KURIR_DEMO=['JNE','J&T Express','SiCepat','AnterAja','Pos Indonesia'];
var KURIR=KURIR_DEMO.concat(['ID Express','Ninja Xpress','Lion Parcel','SAP Express']);
var KURIR_KODE={'JNE':'JNE','J&T Express':'JT','SiCepat':'SCP','AnterAja':'ANT','Pos Indonesia':'POS','ID Express':'IDE','Ninja Xpress':'NJV','Lion Parcel':'LNP','SAP Express':'SAP'};
var KOTA=['Bandung','Surabaya','Semarang','Medan','Yogyakarta','Makassar','Denpasar','Bekasi'];
var LAYANAN=['Reguler','Express','Cargo'];
var PK_HARI={Reguler:3,Express:1,Cargo:5};
function pkOpen(p){return p.status==='Dikemas'||p.status==='Dikirim'||p.status==='Transit'||p.status==='Bermasalah'}
function pkEst(tgl,layanan){return addDays(tgl,PK_HARI[layanan]||3)}
function pkTelat(p,today){
  if(p.status==='Retur')return false;
  if(p.status==='Diterima')return !!(p.tglTerima&&p.est&&p.tglTerima>p.est);
  return !!(p.est&&p.est<startOfDay(today));
}
function pkHari(p){return p.status==='Diterima'&&p.tglTerima?diffDays(p.tglTerima,p.tgl):null}
function genPaket(pen,today,seed){
  var rnd=mulberry32((seed||31337)+23),out=[],lac=[],t0=startOfDay(today),n=0;
  var src=pen.filter(function(x){return diffDays(t0,x.tgl)<=42&&diffDays(t0,x.tgl)>=0}).sort(function(a,b){return b.tgl-a.tgl});
  var seen={},list=[];src.forEach(function(x){if(!seen[x.faktur]&&list.length<18){seen[x.faktur]=1;list.push(x)}});
  var PN=['Bu Rina','Pak Hadi','Satpam','Bagian Gudang','Resepsionis'];
  var ag=function(i){return diffDays(t0,list[i].tgl)},bI=-1,rI=-1,tI=-1;
  for(var q=0;q<list.length;q++){if(bI<0&&ag(q)>=5)bI=q;else if(rI<0&&ag(q)>=10)rI=q;else if(tI<0&&ag(q)>=4&&q%6!==1&&q%6!==4)tI=q}
  list.forEach(function(x,i){
    var k=KURIR_DEMO[i%KURIR_DEMO.length],ly=i%6===1?'Express':i%6===4?'Cargo':'Reguler',hari=PK_HARI[ly],age=diffDays(t0,x.tgl),kota=KOTA[(i*3+1)%KOTA.length];
    var late=i%4===0,arrive=hari+(late?2:0),st,tr=null;
    if(i===bI)st='Bermasalah';else if(i===rI)st='Retur';else if(i===tI)st='Transit';
    else if(age>=arrive){st='Diterima';tr=addDays(x.tgl,arrive)}
    else if(age>=2)st='Transit';else if(age>=1)st='Dikirim';else st='Dikemas';
    var berat=Math.round((1+rnd()*14)*2)/2,rate=ly==='Express'?15000:ly==='Cargo'?7000:9000,ong=Math.round(berat*rate/500)*500;
    n++;
    var p={tgl:x.tgl,resi:(KURIR_KODE[k]||'KRM')+pad(Math.floor(rnd()*1e9),9),faktur:x.faktur,pelanggan:x.pelanggan,tujuan:kota,kurir:k,layanan:ly,berat:berat,ongkir:ong,status:st,est:pkEst(x.tgl,ly),tglTerima:tr,penerima:tr?PN[i%PN.length]:'',ket:st==='Bermasalah'?'Alamat kurang lengkap, kurir menunggu konfirmasi pelanggan.':st==='Retur'?'Ditolak penerima, barang dikembalikan ke gudang.':'',tanggung:'Perusahaan'};
    out.push(p);
    lac.push.apply(lac,pkLacak(p));
  });
  return{paket:out,lacak:lac};
}
function pkLacak(p){
  var L=[{tgl:p.tgl,resi:p.resi,status:'Dikemas',lokasi:'Gudang Utama',ket:'Paket dikemas dan siap diserahkan ke kurir.'}];
  var st=p.status,t=p.tgl,end=st==='Diterima'&&p.tglTerima?p.tglTerima:addDays(p.tgl,Math.min(PK_HARI[p.layanan]||3,3));
  if(st!=='Dikemas')L.push({tgl:t,resi:p.resi,status:'Dikirim',lokasi:'Hub Jakarta',ket:'Diserahkan ke '+p.kurir+'.'});
  if(st==='Transit'||st==='Diterima'||st==='Bermasalah'||st==='Retur')L.push({tgl:addDays(t,1),resi:p.resi,status:'Transit',lokasi:'Hub '+p.tujuan,ket:'Dalam perjalanan ke '+p.tujuan+'.'});
  if(st==='Diterima')L.push({tgl:p.tglTerima,resi:p.resi,status:'Diterima',lokasi:p.tujuan,ket:'Diterima oleh '+p.penerima+'.'});
  if(st==='Bermasalah')L.push({tgl:addDays(t,2),resi:p.resi,status:'Bermasalah',lokasi:p.tujuan,ket:p.ket});
  if(st==='Retur'){L.push({tgl:addDays(t,3),resi:p.resi,status:'Retur',lokasi:p.tujuan,ket:p.ket})}
  return L;
}
function kurirStats(D,from,to,today){
  var g={};
  (D.paket||[]).filter(function(p){return(!from||p.tgl>=from)&&(!to||p.tgl<to)}).forEach(function(p){
    var r=g[p.kurir]||(g[p.kurir]={kurir:p.kurir,n:0,terima:0,tepat:0,telat:0,masalah:0,retur:0,ongkir:0,hari:0,open:0});
    r.n++;r.ongkir+=p.ongkir;
    if(p.status==='Diterima'){r.terima++;r.hari+=pkHari(p)||0;if(pkTelat(p,today))r.telat++;else r.tepat++}
    else if(p.status==='Retur')r.retur++;
    else{r.open++;if(p.status==='Bermasalah')r.masalah++;if(pkTelat(p,today))r.telat++}
  });
  return Object.keys(g).map(function(k){return g[k]}).sort(function(a,b){return b.n-a.n});
}
function rPaket(D,o){
  var rep=R('paket','Laporan Monitoring Paket',perLabel(o));rep.divisi='Monitoring Paket';
  var rows=[],nO=0,nT=0,nD=0,ong=0;
  (D.paket||[]).filter(function(x){return(!o.from||x.tgl>=o.from)&&x.tgl<o.to&&(!o.kurir||x.kurir===o.kurir)}).sort(function(a,b){return a.tgl-b.tgl}).forEach(function(x){
    var tl=pkTelat(x,o.today);if(pkOpen(x))nO++;if(x.status==='Diterima')nD++;if(tl)nT++;ong+=x.ongkir;
    rows.push({c:[fd(x.tgl),x.resi,x.kurir,x.tujuan,x.faktur,fmtN(x.ongkir),x.status+(tl?' (terlambat)':''),fd(x.est)]});
  });
  rows.push({c:['Total '+rows.length+' paket','','','','',fmtN(ong),'',''],b:1,rule:1,fill:1});
  rep.sections.push(SEC('',['Tanggal','No Resi','Kurir','Tujuan','Faktur','Ongkir (Rp)','Status','Estimasi'],['l','l','l','l','l','r','l','l'],[1.5,2.3,1.7,1.6,1.9,1.5,2.3,1.5],rows));
  rep.notes.push('Masih berjalan: '+nO+' paket. Sudah diterima: '+nD+'. Terlambat (melewati estimasi): '+nT+'.');
  return rep;
}
function pkMasalah(D,from,to,kurir){
  var lg={};(D.lacak||[]).forEach(function(l,i){(lg[l.resi]||(lg[l.resi]=[])).push({l:l,i:i})});
  var out=[];
  (D.paket||[]).forEach(function(p){
    if(from&&p.tgl<from||to&&p.tgl>=to||kurir&&p.kurir!==kurir)return;
    var L=(lg[p.resi]||[]).slice().sort(function(a,b){return(a.l.tgl-b.l.tgl)||(a.i-b.i)}).map(function(e){return e.l}),li=-1,fi=-1;
    L.forEach(function(l,i){if(l.status==='Bermasalah'){li=i;if(fi<0)fi=i}});
    if(li<0&&p.status!=='Bermasalah')return;
    var fu=li>=0?L.slice(li+1).filter(function(l){return l.status!=='Bermasalah'})[0]:null,gagal=fi>=0?L[fi]:null;
    var hasil=p.status==='Diterima'?'Berhasil':p.status==='Bermasalah'?'Masih gagal antar':p.status==='Retur'?'Retur':'Pengiriman ulang';
    out.push({p:p,tglGagal:gagal?gagal.tgl:p.tgl,alasan:(gagal&&gagal.ket)||p.ket||'',fu:fu,followed:!!fu||p.status==='Diterima'||p.status==='Retur',hasil:hasil});
  });
  return out;
}
function pkMasalahSum(L){
  var r={n:L.length,fu:0,ok:0,gagal:0,retur:0,ulang:0,kurir:{}};
  L.forEach(function(x){
    var k=r.kurir[x.p.kurir]||(r.kurir[x.p.kurir]={kurir:x.p.kurir,n:0,fu:0,ok:0,gagal:0,retur:0,ulang:0});
    k.n++;if(x.followed){r.fu++;k.fu++}
    if(x.hasil==='Berhasil'){r.ok++;k.ok++}else if(x.hasil==='Masih gagal antar'){r.gagal++;k.gagal++}else if(x.hasil==='Retur'){r.retur++;k.retur++}else{r.ulang++;k.ulang++}
  });
  return r;
}
function rPkMasalah(D,o){
  var rep=R('pkmasalah','Laporan Paket Bermasalah (Gagal Antar)',perLabel(o));rep.divisi='Monitoring Paket';
  var L=pkMasalah(D,o.from,o.to,o.kurir),T=pkMasalahSum(L);
  rep.sections.push(SEC('Rangkuman',['Keterangan','Jumlah'],['l','r'],[5,1.5],[{c:['Paket pernah bermasalah (gagal antar)',String(T.n)],b:1},{c:['Sudah di-follow up',String(T.fu)]},{c:['Belum di-follow up',String(T.n-T.fu)]},{c:['Berhasil (sudah diterima)',String(T.ok)]},{c:['Retur',String(T.retur)]},{c:['Sedang diantar ulang',String(T.ulang)]},{c:['Masih gagal antar',String(T.gagal)],b:1}]));
  var kr=Object.keys(T.kurir).sort().map(function(k){var x=T.kurir[k];return{c:[x.kurir,String(x.n),String(x.fu),String(x.n-x.fu),String(x.ok),String(x.retur),String(x.ulang),String(x.gagal)]}});
  kr.push({c:['Total',String(T.n),String(T.fu),String(T.n-T.fu),String(T.ok),String(T.retur),String(T.ulang),String(T.gagal)],b:1,rule:1,fill:1});
  rep.sections.push(SEC('Per kurir',['Kurir','Bermasalah','Follow up','Belum','Berhasil','Retur','Diantar ulang','Masih gagal'],['l','r','r','r','r','r','r','r'],[2.4,1.5,1.4,1.2,1.4,1,1.7,1.6],kr));
  var det=L.filter(function(x){return x.hasil==='Masih gagal antar'}).sort(function(a,b){return a.tglGagal-b.tglGagal}).map(function(x){return{c:[x.p.resi,x.p.pelanggan,x.p.kurir,fd(x.tglGagal),x.alasan||'-']}});
  if(det.length)rep.sections.push(SEC('Rincian paket yang masih gagal antar',['No Resi','Pelanggan','Kurir','Tgl gagal','Alasan'],['l','l','l','l','l'],[2.4,2.6,1.6,1.6,4],det));
  rep.notes.push('Paket dihitung berdasarkan tanggal kirim. Sudah di-follow up berarti statusnya pernah diperbarui sesudah gagal antar (diantar ulang, diterima, atau retur). Berhasil berarti akhirnya berstatus Diterima.');
  return rep;
}
function rKurir(D,o){
  var rep=R('kurir','Kinerja Kurir',perLabel(o));rep.divisi='Monitoring Paket';
  var MG=pkMasalahSum(pkMasalah(D,o.from,o.to,null)).kurir,gc=function(g,n){return n?g+' ('+Math.round(g/n*100)+'%)':String(g)};
  var L=kurirStats(D,o.from,o.to,o.today).filter(function(x){return!o.kurir||x.kurir===o.kurir}),T={n:0,terima:0,tepat:0,telat:0,masalah:0,retur:0,ongkir:0,hari:0};
  var rows=L.map(function(r){
    ['n','terima','tepat','telat','masalah','retur','ongkir','hari'].forEach(function(k){T[k]+=r[k]});
    return{c:[r.kurir,String(r.n),String(r.terima),r.terima?Math.round(r.tepat/r.terima*100)+'%':'-',r.terima?(Math.round(r.hari/r.terima*10)/10).toString().replace('.',','):'-',String(r.telat),String(r.masalah),gc((MG[r.kurir]||{n:0}).n,r.n),String(r.retur),fmtN(r.ongkir)]};
  });
  rows.push({c:['Total',String(T.n),String(T.terima),T.terima?Math.round(T.tepat/T.terima*100)+'%':'-',T.terima?(Math.round(T.hari/T.terima*10)/10).toString().replace('.',','):'-',String(T.telat),String(T.masalah),(function(){var g=0;L.forEach(function(r){g+=(MG[r.kurir]||{n:0}).n});return gc(g,T.n)})(),String(T.retur),fmtN(T.ongkir)],b:1,rule:1,fill:1});
  rep.sections.push(SEC('',['Kurir','Paket','Diterima','Tepat waktu','Rata-rata hari','Terlambat','Bermasalah','Pernah gagal antar','Retur','Ongkir (Rp)'],['l','r','r','r','r','r','r','r','r','r'],[2.4,1,1.3,1.5,1.6,1.4,1.5,1.9,1,2],rows));
  rep.notes.push('Tepat waktu dihitung dari paket yang sudah diterima, yaitu tanggal terima tidak melewati estimasi. Terlambat juga memuat paket yang belum sampai dan sudah lewat estimasi.');
  return rep;
}
/* ---------- rekap periodik (harian sampai tahunan) ---------- */
var GRAN=[['harian','Harian'],['mingguan','Mingguan'],['bulanan','Bulanan'],['kuartal','Kuartalan'],['tahunan','Tahunan']];
function startOfWeek(d){return addDays(startOfDay(d),-((d.getDay()+6)%7))}
function bucketKey(d,g){
  if(g==='harian')return iso(d);
  if(g==='mingguan')return iso(startOfWeek(d));
  if(g==='bulanan')return d.getFullYear()+'-'+pad(d.getMonth()+1);
  if(g==='kuartal')return d.getFullYear()+'-K'+(Math.floor(d.getMonth()/3)+1);
  return String(d.getFullYear());
}
function bucketLabel(k,g){
  if(g==='harian')return fd(pdate(k));
  if(g==='mingguan'){var s=pdate(k);return fd(s)+' - '+fd(addDays(s,6))}
  if(g==='bulanan'){var p=k.split('-');return BULAN[+p[1]-1]+' '+p[0]}
  if(g==='kuartal'){var q=k.split('-K');return'Kuartal '+q[1]+' '+q[0]}
  return'Tahun '+k;
}
var REK_COLS=[['jual','Penjualan'],['beli','Pembelian'],['lk','Laba Kotor'],['beban','Beban'],['lb','Laba Bersih'],['kin','Kas Masuk'],['kout','Kas Keluar'],['paket','Paket']];
function rekapBuild(D,from,to,gran){
  var am=acctMap(D.akun),B={},kas={};
  function bk(d){var k=bucketKey(d,gran);return B[k]||(B[k]={key:k,fak:0,jual:0,beli:0,nbeli:0,pend:0,hpp:0,beban:0,kin:0,kout:0,paket:0,ongkir:0,iklan:0,omz:0,cair:0,cairNet:0})}
  function inr(d){return d&&(!from||d>=from)&&(!to||d<to)}
  D.jurnal.forEach(function(l){
    if(!inr(l.tgl))return;var b=bk(l.tgl),t=acct(am,l.akun).tipe;
    if(t==='Pendapatan')b.pend+=l.kredit-l.debit;else if(t==='HPP')b.hpp+=l.debit-l.kredit;else if(t==='Beban')b.beban+=l.debit-l.kredit;
    if(CASHK[l.akun]){var kk=l.no+'|'+b.key,e=kas[kk]||(kas[kk]={b:b,n:0});e.n+=l.debit-l.kredit}
  });
  Object.keys(kas).forEach(function(k){var e=kas[k];if(e.n>0)e.b.kin+=e.n;else if(e.n<0)e.b.kout+=-e.n});
  D.penjualan.forEach(function(x){if(x.status!=='Retur'&&inr(x.tgl)){var b=bk(x.tgl);b.fak++;b.jual+=x.total}});
  D.pembelian.forEach(function(x){if(inr(x.tgl)){var b=bk(x.tgl);b.nbeli++;b.beli+=x.dpp}});
  (D.paket||[]).forEach(function(x){if(inr(x.tgl)){var b=bk(x.tgl);b.paket++;b.ongkir+=x.ongkir}});
  (D.iklan||[]).forEach(function(x){if(inr(x.tgl)){var b=bk(x.tgl);b.iklan+=x.spend;b.omz+=x.omz}});
  (D.pencairan||[]).forEach(function(x){if(inr(x.tglCair)){var b=bk(x.tglCair);b.cair++;b.cairNet+=pcBersih(x)}});
  var rows=Object.keys(B).sort().map(function(k){var b=B[k];b.lk=b.pend-b.hpp;b.lb=b.lk-b.beban;b.label=bucketLabel(k,gran);return b});
  var T={fak:0,jual:0,beli:0,nbeli:0,pend:0,hpp:0,beban:0,kin:0,kout:0,paket:0,ongkir:0,lk:0,lb:0,iklan:0,omz:0,cair:0,cairNet:0};
  rows.forEach(function(b){Object.keys(T).forEach(function(f){T[f]+=b[f]})});T.roas=T.iklan?T.omz/T.iklan:0;
  return{rows:rows,tot:T};
}
function rekapPeriods(today){
  var t=startOfDay(today),y=t.getFullYear(),m=t.getMonth(),e=addDays(t,1);
  return[['Hari ini',t,e],['Minggu ini',startOfWeek(t),e],['Bulan ini',new Date(y,m,1),e],['Kuartal ini',new Date(y,Math.floor(m/3)*3,1),e],['Tahun ini',new Date(y,0,1),e]];
}
function rekapMatrix(D,today){
  return rekapPeriods(today).map(function(p){return{l:p[0],from:p[1],to:p[2],t:rekapBuild(D,p[1],p[2],'tahunan').tot}});
}
var REK_M=[['Jumlah faktur penjualan','fak',1],['Penjualan (DPP)','jual'],['Pembelian (DPP)','beli'],['Laba kotor','lk'],['Beban operasional','beban'],['Laba sebelum pajak','lb'],['Kas masuk','kin'],['Kas keluar','kout'],['Paket dibuat','paket',1],['Ongkir paket','ongkir'],['Spending iklan','iklan'],['Omzet iklan','omz'],['ROAS iklan','roas',2],['Paket cair (COD)','cair',1],['Pencairan COD bersih','cairNet']];
function rekapFrom(D){
  var m=null;function c(d){if(d&&(!m||d<m))m=d}
  D.jurnal.forEach(function(l){c(l.tgl)});D.penjualan.forEach(function(x){c(x.tgl)});D.pembelian.forEach(function(x){c(x.tgl)});(D.paket||[]).forEach(function(x){c(x.tgl)});
  return m;
}
function rRekap(D,o){
  var gran=o.gran||'bulanan',gname=(GRAN.filter(function(g){return g[0]===gran})[0]||GRAN[2])[1];
  var rep=R('rekap','Rekap Periodik: '+gname,perLabel(o));rep.divisi='Finance';
  var mx=rekapMatrix(D,o.today),mr=REK_M.map(function(r){return{c:[r[0]].concat(mx.map(function(p){return r[2]===2?fmtRoas(p.t[r[1]]):r[2]?String(p.t[r[1]]):fmtN(p.t[r[1]])}))}});
  rep.sections.push(SEC('Ringkasan harian sampai tahunan (per '+fd(startOfDay(o.today))+')',['Keterangan'].concat(mx.map(function(p){return p.l})),['l','r','r','r','r','r'],[3,1.8,1.8,1.9,1.9,2],mr));
  var from=o.from||rekapFrom(D),res=from?rekapBuild(D,from,o.to,gran):{rows:[],tot:{fak:0,jual:0,beli:0,lk:0,beban:0,lb:0,kin:0,kout:0,paket:0}};
  var rows=res.rows.map(function(b){return{c:[b.label,fmtN(b.jual),fmtN(b.beli),fmtN(b.lk),fmtN(b.beban),fmtN(b.lb),fmtN(b.kin),fmtN(b.kout),String(b.paket)]}}),T=res.tot;
  rows.push({c:['Total',fmtN(T.jual),fmtN(T.beli),fmtN(T.lk),fmtN(T.beban),fmtN(T.lb),fmtN(T.kin),fmtN(T.kout),String(T.paket)],b:1,rule:1,fill:1});
  rep.sections.push(SEC('Rincian '+gname.toLowerCase()+' dalam periode terpilih',['Periode'].concat(REK_COLS.map(function(c){return c[1]})).map(function(h,i){return i>0&&i<8?h+' (Rp)':h}),['l','r','r','r','r','r','r','r','r'],[2.7,1.9,1.9,1.9,1.7,1.9,1.9,1.9,.9],rows));
  rep.notes.push('Penjualan dan pembelian dari sheet Penjualan dan Pembelian (DPP). Laba kotor, beban, dan laba dihitung dari jurnal. Kas masuk dan keluar adalah perubahan bersih akun Kas dan Bank per nomor jurnal, jadi perpindahan antar kas dan bank tidak dihitung. Laba belum dikurangi pajak penghasilan badan.');
  return rep;
}
/* ---------- marketing: target penjualan, spending, ROAS per brand ---------- */
var PLATFORM=['Meta Ads','Google Ads','TikTok Ads','Marketplace Ads','Influencer'];
function monthStart(d){return new Date(d.getFullYear(),d.getMonth(),1)}
function inRng(d,from,to){return!!d&&(!from||d>=from)&&(!to||d<to)}
function fmtRoas(v){return v>0?(Math.round(v*10)/10).toString().replace('.',',')+'x':'-'}
function brandKats(b){return String(b.kategori||'').split(',').map(function(x){return x.trim().toLowerCase()}).filter(Boolean)}
function brandOfKat(D,kat){var k=String(kat||'').trim().toLowerCase();for(var i=0;i<(D.brand||[]).length;i++)if(brandKats(D.brand[i]).indexOf(k)>=0)return D.brand[i].nama;return''}
function mkStats(D,from,to,brand){
  var res={},order=[],other=0;
  function get(n){if(!res[n]){res[n]={brand:n,jual:0,tJual:0,spend:0,tSpend:0,omz:0,tRoas:0,_tr:0,_n:0,plat:{}};order.push(n)}return res[n]}
  (D.brand||[]).forEach(function(b){get(b.nama)});
  D.penjualan.forEach(function(x){if(x.status==='Retur'||!inRng(x.tgl,from,to))return;var b=brandOfKat(D,x.kategori);if(b)get(b).jual+=x.total;else other+=x.total});
  (D.iklan||[]).forEach(function(x){
    if(!inRng(x.tgl,from,to))return;var r=get(x.brand);r.spend+=x.spend;r.omz+=x.omz;
    var p=r.plat[x.platform]||(r.plat[x.platform]={spend:0,omz:0});p.spend+=x.spend;p.omz+=x.omz;
  });
  (D.target||[]).forEach(function(t){
    var m=monthStart(t.tgl),me=new Date(m.getFullYear(),m.getMonth()+1,1);
    if((to&&m>=to)||(from&&me<=from))return;
    var r=get(t.brand);r.tJual+=t.jual;r.tSpend+=t.spend;r._tr+=t.roas;r._n++;
  });
  var list=order.map(function(n){var r=res[n];r.roas=r.spend?r.omz/r.spend:0;r.roasB=r.spend?r.jual/r.spend:0;r.tRoas=r._n?r._tr/r._n:0;return r}).filter(function(r){return!brand||r.brand===brand});if(brand)other=0;
  var T={jual:0,tJual:0,spend:0,tSpend:0,omz:0};list.forEach(function(r){Object.keys(T).forEach(function(k){T[k]+=r[k]})});
  T.roas=T.spend?T.omz/T.spend:0;T.roasB=T.spend?T.jual/T.spend:0;
  var tr=0,tn=0;list.forEach(function(r){if(r._n){tr+=r.tRoas;tn++}});T.tRoas=tn?tr/tn:0;T.other=other;
  return{list:list,tot:T};
}
function pctOf(a,b){return b>0?a/b*100:null}
function pctTxt(p){return p==null?'-':Math.round(p)+'%'}
function genMarketing(d,today,seed){
  var rnd=mulberry32((seed||31337)+41),t0=startOfDay(today);
  d.brand=[['BRD-001','Tulisku','Alat Tulis','Citra Anggraini'],['BRD-002','KantorTek','Elektronik Kantor','Fajar Nugroho'],['BRD-003','Rumah Kerja','Furnitur','Gita Permata']].map(function(b){return{kode:b[0],nama:b[1],kategori:b[2],pic:b[3]}});
  d.iklan=[];d.target=[];
  var first=null;d.penjualan.forEach(function(x){if(!first||x.tgl<first)first=x.tgl});if(!first)return;
  var maxNo=0;d.jurnal.forEach(function(l){var m=String(l.no).match(/(\d+)$/);if(m)maxNo=Math.max(maxNo,+m[1])});
  var n=0,AK='Bank BCA',wk=startOfWeek(first),wi=0,depTgl=addDays(t0,-42),depUsed=0;d.depiklan=[];
  for(;wk<=t0;wk=addDays(wk,7),wi++){
    d.brand.forEach(function(b,bi){
      var we=addDays(wk,7),S=0;
      d.penjualan.forEach(function(x){if(x.tgl>=wk&&x.tgl<we&&x.tgl<=t0&&brandOfKat(d,x.kategori)===b.nama)S+=x.total});
      if(S<=0)return;
      var sp=Math.max(50000,Math.round(S*(0.028+rnd()*0.012)/1000)*1000),om=Math.round(S*(0.15+rnd()*0.1)/1000)*1000,tg=addDays(wk,6)>t0?t0:addDays(wk,6),pl=PLATFORM[(wi+bi)%4];
      n++;var no='IKL-'+t0.getFullYear()+'-'+pad(n,4),ket='Iklan '+no+' - '+b.nama+' '+pl;
      var viaSaldo=pl==='Meta Ads'&&tg>=depTgl;
      d.iklan.push({tgl:tg,no:no,brand:b.nama,platform:pl,spend:sp,omz:om,ket:'',sumber:viaSaldo?'Saldo':'Bank'});
      maxNo++;var jn='JU-'+pad(maxNo,4);
      d.jurnal.push({tgl:tg,no:jn,ket:ket,akun:'6800',debit:sp,kredit:0});d.jurnal.push({tgl:tg,no:jn,ket:ket,akun:viaSaldo?'1270':'1200',debit:0,kredit:sp});
      if(viaSaldo)depUsed+=sp;else d.kas.push({tgl:tg,ket:ket,jenis:'Keluar',akun:AK,jumlah:sp});
    });
  }
  var depJ=Math.max(1000000,Math.ceil(depUsed*1.4/1000000)*1000000);
  d.depiklan.push({tgl:depTgl,no:'DEP-'+t0.getFullYear()+'-0001',platform:'Meta Ads',jumlah:depJ,akun:AK,ket:'Top up awal'});
  maxNo++;var djn='JU-'+pad(maxNo,4);
  d.jurnal.push({tgl:depTgl,no:djn,ket:'Top up saldo iklan DEP-'+t0.getFullYear()+'-0001 - Meta Ads',akun:'1270',debit:depJ,kredit:0});d.jurnal.push({tgl:depTgl,no:djn,ket:'Top up saldo iklan DEP-'+t0.getFullYear()+'-0001 - Meta Ads',akun:'1200',debit:0,kredit:depJ});
  d.kas.push({tgl:depTgl,ket:'Top up saldo iklan DEP-'+t0.getFullYear()+'-0001 - Meta Ads',jenis:'Keluar',akun:AK,jumlah:depJ});
  d.kas.sort(function(a,b){return a.tgl-b.tgl});
  var days=Math.max(30,diffDays(t0,first)+1),tr=[5,5.5,4.5],spm=0;
  d.brand.forEach(function(b,bi){
    var tot=0;d.penjualan.forEach(function(x){if(brandOfKat(d,x.kategori)===b.nama)tot+=x.total});
    var base=tot/days*30,m=monthStart(first);
    while(m<=t0){
      var tj=Math.max(5000000,Math.round(base*(0.95+rnd()*0.25)/5000000)*5000000),ts=Math.round(tj*0.04/100000)*100000;
      d.target.push({tgl:m,brand:b.nama,jual:tj,spend:ts,roas:tr[bi%3]});
      if(m.getMonth()===t0.getMonth()&&m.getFullYear()===t0.getFullYear())spm+=ts;
      m=new Date(m.getFullYear(),m.getMonth()+1,1);
    }
  });
  d.anggaran.push({akun:'6800',jumlah:Math.round(spm/500000)*500000||spm});
}
/* ---------- rekap penjualan per brand ---------- */
function jualBrand(D,from,to,gran,brand){
  var B={},order=[],pk={};
  function get(n){if(!B[n]){B[n]={brand:n,fak:0,qty:0,jual:0,kat:{},per:{}};order.push(n)}return B[n]}
  (D.brand||[]).forEach(function(b){get(b.nama)});
  D.penjualan.forEach(function(x){
    if(!inRng(x.tgl,from,to))return;
    var n=brandOfKat(D,x.kategori)||'Tanpa brand';if(brand&&n!==brand)return;
    var r=get(n),k=bucketKey(x.tgl,gran),kt=x.kategori||'Tanpa kategori';
    r.fak++;r.qty+=x.qty;r.jual+=x.total;r.per[k]=(r.per[k]||0)+x.total;pk[k]=1;
    var c=r.kat[kt]||(r.kat[kt]={kat:kt,brand:n,fak:0,qty:0,jual:0});c.fak++;c.qty+=x.qty;c.jual+=x.total;
  });
  var list=order.map(function(n){return B[n]}).filter(function(r){return!brand||r.brand===brand});
  var T={fak:0,qty:0,jual:0};list.forEach(function(r){T.fak+=r.fak;T.qty+=r.qty;T.jual+=r.jual});
  list.forEach(function(r){r.porsi=T.jual>0?r.jual/T.jual*100:0;r.avg=r.fak?r.jual/r.fak:0});
  var kat=[];list.forEach(function(r){Object.keys(r.kat).map(function(k){return r.kat[k]}).sort(function(a,b){return b.jual-a.jual}).forEach(function(c){kat.push(c)})});
  var periods=Object.keys(pk).sort().map(function(k){var row={key:k,label:bucketLabel(k,gran),tot:0,v:{}};list.forEach(function(r){var a=r.per[k]||0;row.v[r.brand]=a;row.tot+=a});return row});
  return{list:list,tot:T,kat:kat,periods:periods};
}
function rJualBrand(D,o){
  var gran=o.gran||'bulanan',gname=(GRAN.filter(function(g){return g[0]===gran})[0]||GRAN[2])[1];
  var rep=R('jualbrand','Rekap Penjualan per Brand',perLabel(o)),res=jualBrand(D,o.from||rekapFrom(D),o.to,gran,o.brand);rep.divisi='Umum';
  var T=res.tot,rows=res.list.map(function(r){return{c:[r.brand,String(r.fak),fmtN(r.qty),fmtN(r.jual),Math.round(r.porsi)+'%',fmtN(Math.round(r.avg))]}});
  rows.push({c:['Total',String(T.fak),fmtN(T.qty),fmtN(T.jual),T.jual>0?'100%':'-',fmtN(T.fak?Math.round(T.jual/T.fak):0)],b:1,rule:1,fill:1});
  rep.sections.push(SEC('Ringkasan per brand',['Brand','Faktur','Qty','Penjualan (Rp)','Porsi','Rata-rata per faktur (Rp)'],['l','r','r','r','r','r'],[2.6,1.1,1.3,2.4,1,2.4],rows));
  if(res.kat.length)rep.sections.push(SEC('Per kategori produk',['Brand','Kategori','Faktur','Qty','Penjualan (Rp)'],['l','l','r','r','r'],[2.2,2.6,1.1,1.3,2.4],res.kat.map(function(c){return{c:[c.brand,c.kat,String(c.fak),fmtN(c.qty),fmtN(c.jual)]}})));
  if(res.periods.length){
    var bn=res.list.map(function(r){return r.brand}),tr=res.periods.map(function(p){return{c:[p.label].concat(bn.map(function(n){return fmtN(p.v[n]||0)}),[fmtN(p.tot)])}});
    tr.push({c:['Total'].concat(res.list.map(function(r){return fmtN(r.jual)}),[fmtN(T.jual)]),b:1,rule:1,fill:1});
    rep.sections.push(SEC('Penjualan per '+gname.toLowerCase().replace(/an$/,'')+' dan brand (Rp)',['Periode'].concat(bn,['Total']),['l'].concat(bn.map(function(){return'r'}),['r']),[2.2].concat(bn.map(function(){return 1.8}),[2]),tr));
  }
  rep.notes.push('Penjualan dari sheet Penjualan (sebelum PPN). Brand ditentukan dari kategori produk lewat pemetaan di sheet Brand; kategori yang belum dipetakan masuk "Tanpa brand".');
  return rep;
}
function rBrand(D,o){
  var rep=R('brand','Target vs Realisasi per Brand',perLabel(o));rep.divisi='Marketing';
  var S=mkStats(D,o.from||rekapFrom(D),o.to,o.brand),rows=S.list.map(function(r){return{c:[r.brand,fmtN(r.tJual),fmtN(r.jual),pctTxt(pctOf(r.jual,r.tJual)),fmtN(r.tSpend),fmtN(r.spend),pctTxt(pctOf(r.spend,r.tSpend)),fmtRoas(r.tRoas),fmtRoas(r.roas)]}}),T=S.tot;
  rows.push({c:['Total',fmtN(T.tJual),fmtN(T.jual),pctTxt(pctOf(T.jual,T.tJual)),fmtN(T.tSpend),fmtN(T.spend),pctTxt(pctOf(T.spend,T.tSpend)),fmtRoas(T.tRoas),fmtRoas(T.roas)],b:1,rule:1,fill:1});
  rep.sections.push(SEC('',['Brand','Target penjualan (Rp)','Realisasi (Rp)','Capaian','Target spending (Rp)','Spending (Rp)','Pemakaian','Target ROAS','ROAS'],['l','r','r','r','r','r','r','r','r'],[2,2.2,2.2,1.2,2.1,2.1,1.3,1.3,1.1],rows));
  rep.notes.push('Penjualan brand diambil dari sheet Penjualan lewat pemetaan kategori produk di sheet Brand (DPP, sebelum PPN). Target dijumlahkan penuh untuk setiap bulan yang tersentuh periode. ROAS = omzet iklan dibagi spending iklan; target ROAS dirata-rata.');
  if(T.other>0)rep.notes.push('Penjualan tanpa brand (kategori belum dipetakan): '+fmtN(T.other)+'.');
  return rep;
}
function rIklan(D,o){
  var rep=R('iklan','Spending dan ROAS Iklan',perLabel(o));rep.divisi='Marketing';
  var L=(D.iklan||[]).filter(function(x){return inRng(x.tgl,o.from,o.to)&&(!o.brand||x.brand===o.brand)&&(!o.platform||x.platform===o.platform)}).sort(function(a,b){return a.tgl-b.tgl}),sp=0,om=0,pl={};
  var rows=L.map(function(x){sp+=x.spend;om+=x.omz;var p=pl[x.platform]||(pl[x.platform]={spend:0,omz:0});p.spend+=x.spend;p.omz+=x.omz;return{c:[fd(x.tgl),x.no,x.brand,x.platform,fmtN(x.spend),fmtN(x.omz),fmtRoas(x.spend?x.omz/x.spend:0)]}});
  rows.push({c:['Total','','','',fmtN(sp),fmtN(om),fmtRoas(sp?om/sp:0)],b:1,rule:1,fill:1});
  rep.sections.push(SEC('Rincian spending',['Tanggal','No Iklan','Brand','Platform','Spending (Rp)','Omzet iklan (Rp)','ROAS'],['l','l','l','l','r','r','r'],[1.6,2,1.9,2.2,2,2.2,1.1],rows));
  var pr=Object.keys(pl).sort(function(a,b){return pl[b].spend-pl[a].spend}).map(function(k){return{c:[k,fmtN(pl[k].spend),fmtN(pl[k].omz),fmtRoas(pl[k].spend?pl[k].omz/pl[k].spend:0)]}});
  if(pr.length)rep.sections.push(SEC('Ringkasan per platform',['Platform','Spending (Rp)','Omzet iklan (Rp)','ROAS'],['l','r','r','r'],[3,2.5,2.5,1.2],pr));
  rep.notes.push('Spending iklan dijurnal ke akun 6800 Beban Pemasaran dan Iklan. ROAS = omzet iklan dibagi spending.');
  return rep;
}
function rPO(D,o){
  var rep=R('po','Daftar Purchase Order',perLabel(o)),nm={};D.stok.forEach(function(s){nm[s.kode]=s.nama});
  var rows=[],t=0;
  (D.po||[]).filter(function(x){return(!o.from||x.tgl>=o.from)&&x.tgl<o.to}).sort(function(a,b){return a.tgl-b.tgl}).forEach(function(x){
    t+=x.status==='Dibatalkan'?0:x.qty*x.harga;
    rows.push({c:[fd(x.tgl),x.no,x.pemasok,x.kode+' '+(nm[x.kode]||''),fmtN(x.qty),fmtN(x.harga),fmtN(x.qty*x.harga),fmtN(x.diterima),x.status]});
  });
  rows.push({c:['','Total di luar yang dibatalkan','','','','',fmtN(t),'',''],b:1,rule:1,fill:1});
  rep.sections.push(SEC('',['Tanggal','No PO','Pemasok','Barang','Qty','Harga (Rp)','Nilai (Rp)','Diterima','Status'],['l','l','l','l','r','r','r','r','l'],[1.5,1.7,2.4,3,.9,1.5,1.7,1.2,1.9],rows));
  return rep;
}
function rPemasok(D,o){
  var rep=R('pemasok','Rekap Pembelian per Pemasok',perLabel(o)),g={};
  D.pembelian.filter(function(b){return(!o.from||b.tgl>=o.from)&&b.tgl<o.to}).forEach(function(b){var r=g[b.pemasok]||(g[b.pemasok]=[0,0,0,0]);r[0]++;r[1]+=b.dpp;r[2]+=b.ppn;r[3]+=sisaHut(b)});
  var rows=Object.keys(g).sort(function(a,b){return g[b][1]-g[a][1]}).map(function(k){var r=g[k];return{c:[k,String(r[0]),fmtN(r[1]),fmtN(r[2]),fmtN(r[1]+r[2]),fmtN(r[3])]}});
  var T=[0,0,0,0,0];Object.keys(g).forEach(function(k){var r=g[k];T[0]+=r[0];T[1]+=r[1];T[2]+=r[2];T[3]+=r[3]});
  rows.push({c:['Total',String(T[0]),fmtN(T[1]),fmtN(T[2]),fmtN(T[1]+T[2]),fmtN(T[3])],b:1,rule:1,fill:1});
  rep.sections.push(SEC('',['Pemasok','Faktur','DPP (Rp)','PPN (Rp)','Total (Rp)','Sisa hutang (Rp)'],['l','r','r','r','r','r'],[3.5,1,2,1.8,2,2.2],rows));
  return rep;
}
/* ---------- pemeriksaan keterhubungan data ---------- */
function hasRef(txt,f){
  if(!f)return false;var i=txt.indexOf(f);
  while(i>=0){var c=txt.charAt(i+f.length);if(!/[0-9]/.test(c))return true;i=txt.indexOf(f,i+1)}
  return false;
}
function integritas(D,today){
  var bal=glBal(D.jurnal),out=[];
  function bd(k){var b=bal[k];return b?b.d-b.k:0}
  function add(id,judul,diff,tol,detail,tab,warnOnly){
    var ok=Math.abs(diff)<=tol;out.push({id:id,judul:judul,ok:ok,level:ok?'ok':(warnOnly?'warn':'crit'),detail:detail,tab:tab});
  }
  var td=0,tk=0,perNo={};
  D.jurnal.forEach(function(l){td+=l.debit;tk+=l.kredit;var o=perNo[l.no]||(perNo[l.no]=0);perNo[l.no]=o+l.debit-l.kredit});
  var unb=Object.keys(perNo).filter(function(k){return Math.abs(perNo[k])>0.5});
  add('jurnal','Jurnal seimbang',unb.length,0,unb.length?unb.length+' nomor jurnal tidak seimbang (contoh '+unb.slice(0,3).join(', ')+')':'Total debit sama dengan total kredit, '+D.jurnal.length+' baris.','jurnal');
  var inv=sumArr(D.stok,function(s){return s.stok*s.hpp});
  add('persediaan','Persediaan: sheet Stok sama dengan akun 1400',inv-bd('1400'),Math.max(1000,Math.abs(inv)*0.001),'Stok bernilai '+fmtN(inv)+', akun 1400 '+fmtN(bd('1400'))+(Math.abs(inv-bd('1400'))>1000?', selisih '+fmtN(inv-bd('1400')):'')+'.','stokgudang');
  if((D.depiklan||[]).length){var sdp=sumArr(D.depiklan,function(x){return x.jumlah})-sumArr(D.iklan,function(x){return x.sumber==='Saldo'?x.spend:0});add('saldoiklan','Saldo Iklan sama dengan akun 1270',sdp-bd('1270'),1,'Top up dikurangi spending '+fmtN(sdp)+', akun 1270 '+fmtN(bd('1270'))+'.','saldoiklan',true)}
  var pi=sumArr(D.piutang,sisaPiut);
  add('piutang','Piutang: sheet Piutang sama dengan akun 1300',pi-bd('1300'),1,'Rincian piutang '+fmtN(pi)+', akun 1300 '+fmtN(bd('1300'))+'.','piutang');
  var hu=sumArr(D.pembelian,sisaHut);
  add('hutang','Hutang: sheet Pembelian sama dengan akun 2100',hu+bd('2100'),1,'Rincian hutang '+fmtN(hu)+', akun 2100 '+fmtN(-bd('2100'))+'.','hutang');
  var gr=sumArr((D.po||[]).filter(function(p){return p.diterima>0&&!p.faktur&&p.status!=='Dibatalkan'}),function(p){return p.diterima*p.harga});
  add('grir','Barang diterima belum difakturkan sama dengan akun 2150',gr+bd('2150'),1,'PO diterima belum ada faktur '+fmtN(gr)+', akun 2150 '+fmtN(-bd('2150'))+'.','terimapo',true);
  var jk=D.jurnal.map(function(l){return l.ket}).join('|'),m1=D.penjualan.filter(function(x){return!hasRef(jk,x.faktur)}),m2=D.pembelian.filter(function(x){return!hasRef(jk,x.faktur)});
  add('jual','Setiap faktur penjualan punya jurnal',m1.length,0,m1.length?m1.length+' faktur tanpa jurnal (contoh '+m1.slice(0,3).map(function(x){return x.faktur}).join(', ')+')':D.penjualan.length+' faktur, semuanya terjurnal.','penjualan',true);
  add('beli','Setiap faktur pembelian punya jurnal',m2.length,0,m2.length?m2.length+' faktur tanpa jurnal (contoh '+m2.slice(0,3).map(function(x){return x.faktur}).join(', ')+')':D.pembelian.length+' faktur, semuanya terjurnal.','hutang',true);
  var by=stokByGudang(D),neg=[];D.stok.forEach(function(s){Object.keys(by[s.kode]||{}).forEach(function(g){if(by[s.kode][g]<-0.5)neg.push(s.kode+' di '+g)})});
  add('gudang','Stok per gudang tidak negatif',neg.length,0,neg.length?'Negatif: '+neg.slice(0,3).join(', ')+'. Periksa transfer atau mutasi.':'Semua stok per gudang nol atau lebih.','stokgudang');
  var bad=(D.po||[]).filter(function(p){return p.diterima>p.qty||(p.status==='Diterima'&&p.diterima<p.qty)||(p.status==='Dipesan'&&p.diterima>0)});
  add('po','Status PO sesuai jumlah diterima',bad.length,0,bad.length?bad.length+' PO tidak konsisten (contoh '+bad.slice(0,3).map(function(p){return p.no}).join(', ')+')':(D.po||[]).length+' PO konsisten.','po',true);
  var pk=D.paket||[];if(pk.length){var fs={};D.penjualan.forEach(function(x){fs[x.faktur]=1});var pb=pk.filter(function(x){return(x.faktur&&!fs[x.faktur])||(x.status==='Diterima'&&!x.tglTerima)});add('paket','Paket merujuk faktur penjualan dan tanggal terima terisi',pb.length,0,pb.length?pb.length+' paket datanya tidak cocok (contoh '+pb[0].resi+')':pk.length+' paket cocok dengan faktur penjualan.','pkdaftar',true)}
  if((D.iklan||[]).length){var si=sumArr(D.iklan,function(x){return x.spend});add('iklan','Spending iklan sama dengan akun 6800',si-bd('6800'),1,'Sheet Iklan '+fmtN(si)+', akun 6800 '+fmtN(bd('6800'))+'.','mkiklan',true)}
  var nm={};D.stok.forEach(function(s){nm[s.kode]=1});var orph=(D.po||[]).filter(function(p){return!nm[p.kode]}).length+(D.mutasi||[]).filter(function(m){return!nm[m.kode]}).length;
  add('kode','Kode barang di PO dan mutasi ada di sheet Stok',orph,0,orph?orph+' baris merujuk kode yang tidak ada.':'Semua kode barang dikenali.','stokgudang',true);
  var kud=(D.kirimulang||[]).filter(function(x){return x.status==='Dikirim ulang'}),kub=kud.filter(function(x){return!(x.jr&&D.jurnal.some(function(l){return l.no===x.jr})&&x.nomut&&(D.mutasi||[]).some(function(m){return m.no===x.nomut}))});
  if(kud.length)add('kirimulang','Kirim ulang produk yang sudah dikirim punya jurnal dan mutasi stok',kub.length,0,kub.length?kub.length+' pengajuan belum punya jurnal atau mutasi stok (contoh '+kub.slice(0,3).map(function(x){return x.no}).join(', ')+')':kud.length+' pengajuan, semuanya terjurnal dan stoknya keluar.','kirimulang',true);
  return out;
}
/* ---------- warehouse ---------- */
var GUDANG0='Gudang Utama',GUDANG_DEF=['Gudang Utama','Gudang Cabang'],JENIS_MUT=['Penerimaan','Pengeluaran','Transfer Keluar','Transfer Masuk','Penyesuaian'];
function isTransfer(j){return String(j).indexOf('Transfer')===0}
function genMutasi(stok,today,seed){
  var rnd=mulberry32((seed||31337)+7),out=[],n=0;
  function doc(p){n++;return p+'-'+today.getFullYear()+'-'+String(n).padStart(4,'0')}
  stok.forEach(function(s,i){
    if(s.stok<10)return;
    var d1=addDays(today,-(50-(i*7)%40)),q1=Math.max(1,Math.floor(s.stok*(0.1+rnd()*0.15)));
    var no=doc('GR');out.push({tgl:d1,no:no,jenis:'Penerimaan',kode:s.kode,gudang:GUDANG0,qty:q1,ket:'Penerimaan dari pemasok'});
    if(i%2===0){
      var q2=Math.max(1,Math.floor(s.stok*(0.1+rnd()*0.1))),d2=addDays(today,-(30-(i*5)%20)),t=doc('TR');
      out.push({tgl:d2,no:t,jenis:'Transfer Keluar',kode:s.kode,gudang:GUDANG0,qty:-q2,ket:'Ke Gudang Cabang'});
      out.push({tgl:d2,no:t,jenis:'Transfer Masuk',kode:s.kode,gudang:'Gudang Cabang',qty:q2,ket:'Dari Gudang Utama'});
    }
    if(i%3===0){var q3=Math.max(1,Math.floor(s.stok*0.04));out.push({tgl:addDays(today,-(12-i%8)),no:doc('GI'),jenis:'Pengeluaran',kode:s.kode,gudang:GUDANG0,qty:-q3,ket:'Barang rusak'})}
  });
  return out.sort(function(a,b){return a.tgl-b.tgl});
}
function gudangList(D){
  var set={};GUDANG_DEF.forEach(function(g){set[g]=1});(D.mutasi||[]).forEach(function(m){if(m.gudang)set[m.gudang]=1});
  var r=Object.keys(set);r.sort(function(a,b){return a===GUDANG0?-1:b===GUDANG0?1:a<b?-1:1});return r;
}
/* Stok per gudang: saldo sebelum catatan mutasi dianggap berada di gudang utama, sehingga jumlah semua gudang selalu sama dengan kolom Stok. */
function stokByGudang(D){
  var m={},net={};
  (D.mutasi||[]).forEach(function(x){
    var o=m[x.kode]||(m[x.kode]={});o[x.gudang]=(o[x.gudang]||0)+x.qty;
    if(!isTransfer(x.jenis))net[x.kode]=(net[x.kode]||0)+x.qty;
  });
  D.stok.forEach(function(s){var o=m[s.kode]||(m[s.kode]={});o[GUDANG0]=(o[GUDANG0]||0)+s.stok-(net[s.kode]||0)});
  return m;
}
function kartuStok(D,kode,gudang,from,to){
  var s=D.stok.find(function(x){return x.kode===kode});
  var net=0;(D.mutasi||[]).forEach(function(x){if(x.kode===kode&&!isTransfer(x.jenis))net+=x.qty});
  var run=gudang&&gudang!=='all'?(gudang===GUDANG0&&s?s.stok-net:0):(s?s.stok-net:0),opening=null,rows=[];
  var list=(D.mutasi||[]).map(function(x,i){return{x:x,i:i}}).filter(function(e){
    var x=e.x;if(x.kode!==kode)return false;
    if(gudang&&gudang!=='all')return x.gudang===gudang;
    return!isTransfer(x.jenis);
  }).sort(function(a,b){return a.x.tgl-b.x.tgl||a.i-b.i});
  list.forEach(function(e){
    var x=e.x;
    if(from&&x.tgl<from){run+=x.qty;return}
    if(opening==null)opening=run;
    if(to&&x.tgl>=to)return;
    run+=x.qty;rows.push({x:x,saldo:run});
  });
  if(opening==null)opening=run;
  return{item:s,opening:opening,rows:rows,closing:rows.length?rows[rows.length-1].saldo:opening};
}
function reorderList(D){
  return D.stok.filter(function(s){return s.stok<=s.min}).map(function(s){
    var q=Math.max(1,s.min*2-s.stok);return{s:s,qty:q,est:q*s.hpp};
  }).sort(function(a,b){return(a.s.min?a.s.stok/a.s.min:0)-(b.s.min?b.s.stok/b.s.min:0)});
}
function rStokGudang(D,o){
  var rep=R('stokgudang','Laporan Stok per Gudang','Per '+fd(o.today)),G=gudangList(D),by=stokByGudang(D),rows=[],tq=0,tv=0,tg=G.map(function(){return 0});
  D.stok.slice().sort(function(a,b){return a.kode<b.kode?-1:1}).forEach(function(s){
    var c=[s.kode,s.nama];G.forEach(function(g,i){var q=(by[s.kode]&&by[s.kode][g])||0;tg[i]+=q;c.push(fmtN(q))});
    tq+=s.stok;tv+=s.stok*s.hpp;c.push(fmtN(s.stok),fmtN(s.hpp),fmtN(s.stok*s.hpp));rows.push({c:c});
  });
  var tot=['','Total'].concat(tg.map(fmtN),[fmtN(tq),'',fmtN(tv)]);rows.push({c:tot,b:1,rule:1,fill:1});
  var w=[1.3,3].concat(G.map(function(){return 1.5}),[1.4,1.7,2]);
  rep.sections.push(SEC('',['Kode','Nama Barang'].concat(G,['Total','Harga pokok (Rp)','Nilai (Rp)']),['l','l'].concat(G.map(function(){return'r'}),['r','r','r']),w,rows));
  rep.notes.push('Saldo sebelum catatan mutasi dihitung berada di '+GUDANG0+'. Jumlah semua gudang selalu sama dengan kolom Stok.');
  return rep;
}
function rMutasi(D,o){
  var rep=R('mutasi','Laporan Mutasi Barang',perLabel(o)),nm={};D.stok.forEach(function(s){nm[s.kode]=s.nama});
  var rows=(D.mutasi||[]).filter(function(x){return(!o.from||x.tgl>=o.from)&&x.tgl<o.to}).sort(function(a,b){return a.tgl-b.tgl||(a.no<b.no?-1:1)}).map(function(x){
    return{c:[fd(x.tgl),x.no,x.jenis,x.kode+' '+(nm[x.kode]||''),x.gudang,fmtN(x.qty),x.ket||'']};
  });
  if(!rows.length)rows.push({c:['','Tidak ada mutasi pada periode ini','','','','','']});
  rep.sections.push(SEC('',['Tanggal','No Dokumen','Jenis','Barang','Gudang','Qty','Keterangan'],['l','l','l','l','l','r','l'],[1.5,1.8,1.9,3.4,2,1,3],rows));
  return rep;
}
function rKartu(D,o){
  var k=kartuStok(D,o.kode,o.gudang,o.from,o.to),rep=R('kartustok','Kartu Stok',perLabel(o));
  if(!k.item){rep.sections.push(SEC('',['Info'],['l'],[1],[{c:['Pilih barang terlebih dulu']}]));return rep}
  rep.subtitle=k.item.kode+' '+k.item.nama+' | '+(o.gudang&&o.gudang!=='all'?o.gudang:'Semua gudang')+' | '+perLabel(o);
  var rows=[{c:['','','Saldo awal','','',fmtN(k.opening)],b:1}];
  k.rows.forEach(function(r){var q=r.x.qty;rows.push({c:[fd(r.x.tgl),r.x.no,r.x.jenis,q>0?fmtN(q):'',q<0?fmtN(-q):'',fmtN(r.saldo)]})});
  rows.push({c:['','','Saldo akhir','','',fmtN(k.closing)],b:1,rule:1,fill:1});
  rep.sections.push(SEC('',['Tanggal','No Dokumen','Jenis','Masuk','Keluar','Saldo'],['l','l','l','r','r','r'],[1.6,2,2.4,1.2,1.2,1.4],rows));
  return rep;
}
function rReorder(D,o){
  var rep=R('reorder','Daftar Barang Perlu Dipesan','Per '+fd(o.today)),L=reorderList(D),rows=L.map(function(e){return{c:[e.s.kode,e.s.nama,fmtN(e.s.stok),fmtN(e.s.min),fmtN(e.qty),fmtN(e.est)]}}),t=sumArr(L,function(e){return e.est});
  rows.push({c:['','Total perkiraan biaya','','','',fmtN(t)],b:1,rule:1,fill:1});
  rep.sections.push(SEC('',['Kode','Nama Barang','Stok','Minimum','Saran pesan','Perkiraan biaya (Rp)'],['l','l','r','r','r','r'],[1.3,3.4,1,1.2,1.4,2.2],rows));
  rep.notes.push('Saran pesan = dua kali stok minimum dikurangi stok sekarang, dikali harga pokok.');
  return rep;
}
function genOnce(today,seed,pscale){
  var rnd=mulberry32(seed||31337),P=TAXDEF,eff=ppnEff(P);
  var DAYS=110,start=addDays(today,-DAYS),yr=today.getFullYear();
  var wsum=CAT.reduce(function(s,c){return s+c[7]},0);
  function pickP(){var r=rnd()*wsum;for(var i=0;i<CAT.length;i++){r-=CAT[i][7];if(r<=0)return CAT[i]}return CAT[0]}
  function pickC(){return CUST[Math.floor(rnd()*rnd()*CUST.length)]}
  var G=[],seq=0,kas=[],penjualan=[],piutang=[],pembelian=[],pajak=[],AKN={'1100':'Kas Besar','1200':'Bank BCA'};
  var ppnK={},ppnM={},wh={},cogsTotal=0,purTotal=0;
  function post(d,ket,lines){G.push({tgl:d,ket:ket,seq:seq++,lines:lines.filter(function(l){return l[1]||l[2]})})}
  function cash(d,ket,jenis,akun,amt){kas.push({tgl:d,ket:ket,jenis:jenis,akun:AKN[akun],jumlah:amt})}
  function mk(d){return d.getFullYear()*12+d.getMonth()}
  function inWin(d){return d>=start&&d<=today}
  var nS=0,nP=0;
  for(var k=DAYS;k>=0;k--){
    var d=addDays(today,-k),wd=d.getDay(),r=rnd(),cnt;
    if(wd===0)cnt=r<0.08?1:0;
    else if(wd===6)cnt=r<0.5?(r<0.15?2:1):0;
    else cnt=r<0.1?1:r<0.4?2:r<0.7?3:r<0.9?4:5;
    if(k<45&&wd!==0&&rnd()<0.2)cnt++;
    for(var j=0;j<cnt;j++){
      var p=pickP(),pel=pickC();
      var qty=p[8]+Math.floor(rnd()*(p[9]-p[8]+1));
      var total=qty*p[3],ppn=Math.round(total*eff),gross=total+ppn,cogs=qty*p[4];
      var pp=k>45?0.95:k>30?0.85:k>14?0.6:0.35,paid=rnd()<pp;
      var faktur='INV-'+yr+'-'+pad(++nS,4);
      penjualan.push({tgl:d,faktur:faktur,pelanggan:pel,kategori:p[2],produk:p[1],qty:qty,harga:p[3],total:total,status:paid?'Lunas':'Belum Lunas'});
      ppnK[mk(d)]=(ppnK[mk(d)]||0)+ppn;cogsTotal+=cogs;
      post(d,'Penjualan '+faktur+' - '+pel,[['1300',gross,0],['4100',0,total],['2200',0,ppn]]);
      post(d,'HPP '+faktur,[['5100',cogs,0],['1400',0,cogs]]);
      if(paid){
        var kd=addDays(d,Math.min(k,1+Math.floor(rnd()*9))),ak=rnd()<0.75?'1200':'1100';
        post(kd,'Pelunasan '+faktur+' - '+pel,[[ak,gross,0],['1300',0,gross]]);
        cash(kd,'Pelunasan '+faktur+' - '+pel,'Masuk',ak,gross);
      }else{
        var part=0;
        if(rnd()<0.2){
          part=Math.round(gross*0.4/1000)*1000;
          var pd=addDays(d,Math.min(k,5));
          post(pd,'Pelunasan sebagian '+faktur,[['1200',part,0],['1300',0,part]]);
          cash(pd,'Pelunasan sebagian '+faktur,'Masuk','1200',part);
        }
        piutang.push({faktur:faktur,pelanggan:pel,tglFaktur:d,jatuhTempo:addDays(d,30),jumlah:gross,dibayar:part});
      }
    }
    if(wd===2||wd===5){
      var dpp=Math.round((13000000+rnd()*10000000)*pscale/100000)*100000,pn=Math.round(dpp*eff),tot=dpp+pn,fk='PB-'+yr+'-'+pad(++nP,4);
      var delay=rnd()<0.3?35+Math.floor(rnd()*25):12+Math.floor(rnd()*17),pdt=addDays(d,delay),done=pdt<=today;
      pembelian.push({tgl:d,faktur:fk,pemasok:SUPP[Math.floor(rnd()*SUPP.length)],ket:'Pembelian barang dagang',dpp:dpp,ppn:pn,jatuhTempo:addDays(d,30),dibayar:done?tot:0,fp:rnd()<0.09?'':'FP-M-'+pad(nP,4)});
      purTotal+=dpp;ppnM[mk(d)]=(ppnM[mk(d)]||0)+pn;
      post(d,'Pembelian '+fk,[['1400',dpp,0],['1500',pn,0],['2100',0,tot]]);
      if(done){post(pdt,'Pembayaran '+fk,[['2100',tot,0],['1200',0,tot]]);cash(pdt,'Pembayaran pemasok '+fk,'Keluar','1200',tot)}
    }
    if(wd===1){
      var tr=Math.round((900000+rnd()*1200000)/5000)*5000;
      post(d,'Transportasi dan pengiriman',[['6400',tr,0],['1100',0,tr]]);
      cash(d,'Transportasi dan pengiriman','Keluar','1100',tr);
    }
  }
  var assets=ASET0.map(function(a){return{kode:a[0],nama:a[1],tgl:a[2],harga:a[3],umur:a[4],residu:a[5]}});
  function whAdd(d,jenis,dasar,tarif,jml,ket){var key=mk(d);(wh[key]=wh[key]||[]).push({tgl:d,jenis:jenis,dasar:dasar,tarif:tarif,jumlah:jml,ket:ket})}
  var yy=start.getFullYear(),mm=start.getMonth();
  while(new Date(yy,mm,1)<=today){
    var key=yy*12+mm,dd;
    dd=new Date(yy,mm,1);
    if(inWin(dd)){post(dd,'Sewa ruko dan gudang',[['6200',7500000,0],['1200',0,6750000],['2500',0,750000]]);cash(dd,'Sewa ruko dan gudang (neto PPh 4(2))','Keluar','1200',6750000);whAdd(dd,'PPh 4(2)',7500000,10,750000,'Sewa ruko dan gudang')}
    dd=new Date(yy,mm,10);
    if(inWin(dd)){
      var prev=wh[key-1];
      if(prev){['PPh 21','PPh 23','PPh 4(2)'].forEach(function(jn){
        var s=0;prev.forEach(function(x){if(x.jenis===jn)s+=x.jumlah});
        if(s){post(dd,'Setor '+jn+' masa '+MONTHS[(key-1)%12]+' '+Math.floor((key-1)/12),[[PAJAK_AKUN[jn],s,0],['1200',0,s]]);cash(dd,'Setor '+jn+' masa '+MONTHS[(key-1)%12]+' '+Math.floor((key-1)/12),'Keluar','1200',s)}
      })}
      var ut=Math.round((2800000+rnd()*1100000)/1000)*1000;
      post(dd,'Listrik, air, dan internet',[['6300',ut,0],['1200',0,ut]]);cash(dd,'Listrik, air, dan internet','Keluar','1200',ut);
    }
    dd=new Date(yy,mm,12);
    if(inWin(dd)){post(dd,'Jasa konsultan pajak',[['6600',3000000,0],['1200',0,2940000],['2400',0,60000]]);cash(dd,'Jasa konsultan pajak (neto PPh 23)','Keluar','1200',2940000);whAdd(dd,'PPh 23',3000000,2,60000,'Jasa konsultan pajak')}
    dd=new Date(yy,mm,P.tglSetorPph);
    if(inWin(dd)&&wh[key-1]){post(dd,'Angsuran PPh 25',[['1600',1250000,0],['1200',0,1250000]]);cash(dd,'Angsuran PPh 25','Keluar','1200',1250000);
      var pm=key-1;pajak.push({tgl:dd,jenis:'PPh 25',masaB:pm%12+1,masaT:Math.floor(pm/12),dasar:0,tarif:0,jumlah:1250000,status:addDays(new Date(yy,mm,P.tglLaporPph),0)<=today?'Sudah Dilapor':'Sudah Disetor',ket:'Angsuran PPh Pasal 25'})}
    dd=new Date(yy,mm,25);
    if(inWin(dd)){post(dd,'Gaji karyawan',[['6100',15000000,0],['1200',0,14550000],['2300',0,450000]]);cash(dd,'Gaji karyawan (neto PPh 21)','Keluar','1200',14550000);whAdd(dd,'PPh 21',15000000,3,450000,'Gaji karyawan')}
    dd=new Date(yy,mm,28);
    if(inWin(dd)){
      var pk=wh[key-1]||ppnK[key-1]||ppnM[key-1];
      if(pk&&(ppnK[key-1]||ppnM[key-1])){
        var K=ppnK[key-1]||0,Mx=ppnM[key-1]||0,off=Math.min(K,Mx);
        post(dd,'Setor PPN masa '+MONTHS[(key-1)%12]+' '+Math.floor((key-1)/12),[['2200',K,0],['1500',0,off],['1200',0,K-off]]);
        if(K-off>0)cash(dd,'Setor PPN masa '+MONTHS[(key-1)%12]+' '+Math.floor((key-1)/12),'Keluar','1200',K-off);
      }
      var dep=0;assets.forEach(function(a){dep+=(deprM(a,key)-deprM(a,key-1))*perBulan(a)});
      if(dep>0)post(dd,'Penyusutan '+MONTHS[mm]+' '+yy,[['6500',dep,0],['1790',0,dep]]);
    }
    mm++;if(mm>11){mm=0;yy++}
  }
  Object.keys(wh).forEach(function(key){
    wh[key].forEach(function(x){
      var kk=+key+1,paid=new Date(Math.floor(kk/12),kk%12,10),rep=new Date(Math.floor(kk/12),kk%12,P.tglLaporPph);
      pajak.push({tgl:x.tgl,jenis:x.jenis,masaB:key%12+1,masaT:Math.floor(key/12),dasar:x.dasar,tarif:x.tarif,jumlah:x.jumlah,status:paid<=today?(rep<=today?'Sudah Dilapor':'Sudah Disetor'):'Belum Disetor',ket:x.ket});
    });
  });
  pajak.sort(function(a,b){return a.tgl-b.tgl});
  /* saldo awal: kas dan bank cukup agar tidak negatif, persediaan cocok dengan sheet Stok */
  var cum={'1100':0,'1200':0},mn={'1100':0,'1200':0};
  G.slice().sort(function(a,b){return a.tgl-b.tgl||a.seq-b.seq}).forEach(function(g){
    g.lines.forEach(function(l){if(cum[l[0]]!==undefined){cum[l[0]]+=l[1]-l[2];if(cum[l[0]]<mn[l[0]])mn[l[0]]=cum[l[0]]}});
  });
  var openK=Math.max(10000000,Math.ceil((15000000-mn['1100'])/1000000)*1000000),openB=Math.max(60000000,Math.ceil((25000000-mn['1200'])/1000000)*1000000);
  var stokVal=sumArr(CAT,function(c){return c[5]*c[4]}),openP=Math.max(5000000,stokVal-purTotal+cogsTotal);
  var cost=sumArr(assets,function(a){return a.harga}),li=lastPostIdx(start),akum=sumArr(assets,function(a){return deprM(a,li)*perBulan(a)});
  var totDr=openK+openB+openP+cost,eq=totDr-akum,modal=Math.round(eq*0.6/1000000)*1000000,plug=eq-modal;
  var ol=[['1100',openK,0],['1200',openB,0],['1400',openP,0],['1700',cost,0],['1790',0,akum],['3100',0,modal]];
  ol.push(plug>=0?['3200',0,plug]:['3200',-plug,0]);
  G.push({tgl:start,ket:'Saldo awal',seq:-1,lines:ol});
  G.sort(function(a,b){return a.tgl-b.tgl||a.seq-b.seq});
  var jurnal=[];
  G.forEach(function(g,i){var no='JU-'+pad(i+1,4);g.lines.forEach(function(l){jurnal.push({tgl:g.tgl,no:no,ket:g.ket,akun:l[0],debit:l[1],kredit:l[2]})})});
  kas.sort(function(a,b){return a.tgl-b.tgl});
  var stok=CAT.map(function(c){return{kode:c[0],nama:c[1],kategori:c[2],stok:c[5],min:c[6],hpp:c[4],hjual:c[3]}});
  var anggaran=[['6100',15000000],['6200',7500000],['6300',3500000],['6400',6000000],['6500',3687500],['6600',3000000]].map(function(a){return{akun:a[0],jumlah:a[1]}});
  return{cogs:cogsTotal,pur:purTotal,data:{penjualan:penjualan,piutang:piutang,stok:stok,kas:kas,pembelian:pembelian,akun:defaultAkun(),jurnal:jurnal,aset:assets,anggaran:anggaran,pajak:pajak}};
}

/* ===== Akuntansi ===== */
function acctMap(list){var m={};(list&&list.length?list:defaultAkun()).forEach(function(a){m[a.kode]=a});return m}
function acct(m,k){return m[k]||{kode:k,nama:'Akun '+k,tipe:'Lainnya',normal:'Debit'}}
function glBal(jr,from,to){
  var m={};
  jr.forEach(function(l){
    if(from&&l.tgl<from)return;
    if(to&&l.tgl>=to)return;
    var o=m[l.akun]||(m[l.akun]={d:0,k:0});o.d+=l.debit;o.k+=l.kredit;
  });
  return m;
}
function nat(a,o){return o?(a.normal==='Kredit'?o.k-o.d:o.d-o.k):0}
function sisaPiut(p){return Math.max(0,p.jumlah-p.dibayar)}
function sisaHut(b){return Math.max(0,b.dpp+b.ppn-b.dibayar)}
function asetAkum(a,today){if(a.status==='Dilepas'&&a.tglLepas&&today>=a.tglLepas)return 0;return deprM(a,lastPostIdx(today))*perBulan(a)}
function monthsSpan(from,to,first,today){
  var s=from&&first?(from>first?from:first):(from||first||today),e=addDays(to||addDays(today,1),-1);
  if(e<s)return 1;
  return Math.max(1,(e.getFullYear()-s.getFullYear())*12+e.getMonth()-s.getMonth()+1);
}
function taksirPph(D,o){
  var P=o.tax,yr=o.today.getFullYear(),am=acctMap(D.akun),b=glBal(D.jurnal,new Date(yr,0,1),new Date(yr+1,0,1)),pend=0,hpp=0,beb=0;
  Object.keys(b).forEach(function(k){var a=acct(am,k),v=nat(a,b[k]);if(a.tipe==='Pendapatan')pend+=v;else if(a.tipe==='HPP')hpp+=v;else if(a.tipe==='Beban')beb+=v});
  var laba=pend-hpp-beb,pkp=Math.max(0,laba),tf=P.pphBadan/100,pph,cara;
  if(pend<=TAX_BATAS_UMKM){pph=pkp*tf*0.5;cara='Pasal 31E: pengurangan tarif 50% atas seluruh PKP (peredaran bruto sampai Rp4,8 miliar)'}
  else if(pend<=TAX_BATAS_31E){var fp=pkp*TAX_BATAS_UMKM/pend;pph=fp*tf*0.5+(pkp-fp)*tf;cara='Pasal 31E: pengurangan tarif 50% hanya atas bagian PKP dari peredaran sampai Rp4,8 miliar'}
  else{pph=pkp*tf;cara='Tarif umum, fasilitas Pasal 31E tidak berlaku (peredaran bruto di atas Rp50 miliar)'}
  var ang=b['1600']?b['1600'].d-b['1600'].k:0;
  return{tahun:yr,omzet:pend,laba:laba,pkp:pkp,pph:pph,cara:cara,angsuran:ang,kurang:pph-ang,umkm:pend*P.umkm/100};
}
function deadlines(P,today){
  var out=[],lo=addDays(today,-45),hi=addDays(today,75);
  function add(date,label,masa,jenis){if(date>=lo&&date<=hi)out.push({id:label+'|'+masa,date:date,label:label,masa:masa,jenis:jenis})}
  for(var i=-4;i<=2;i++){
    var t=new Date(today.getFullYear(),today.getMonth()+i,1),y=t.getFullYear(),m=t.getMonth(),masa=BULAN[m]+' '+y;
    add(new Date(y,m+1,P.tglSetorPph),'Setor PPh Pasal 21, 23, dan 4(2)',masa,'Setor');
    add(new Date(y,m+1,P.tglSetorPph),'Setor angsuran PPh Pasal 25',masa,'Setor');
    add(new Date(y,m+1,P.tglLaporPph),'Lapor SPT Masa PPh',masa,'Lapor');
    if(typeof isPkp!=='function'||isPkp())add(new Date(y,m+2,0),'Setor dan lapor PPN',masa,'Setor dan lapor');
  }
  [today.getFullYear()-1,today.getFullYear()].forEach(function(y){add(new Date(y+1,P.sptTahunBulan,0),'Lapor SPT Tahunan PPh Badan','Tahun pajak '+y,'Lapor')});
  out.sort(function(a,b){return a.date-b.date});
  return out;
}

/* ===== Laporan (struktur data tunggal untuk layar, PDF, dan CSV) ===== */
var REPORTS=[['karyawan','Daftar Karyawan'],['kryinv','Inventaris, Seragam, dan ATK per Karyawan'],['lkpsak','Laporan Keuangan Lengkap (PSAK 118)'],['lketap','Laporan Keuangan Lengkap (SAK ETAP)'],['ekuitas','Laporan Perubahan Ekuitas (PSAK 118)'],['modal','Laporan Perubahan Modal'],['psakcatatan','Catatan PSAK 118: Beban Menurut Sifat dan UKTM'],['taxplan','Perencanaan Pajak (Tax Planning)'],['taxkepatuhan','Pemeriksaan Kepatuhan Perpajakan'],['taxmasa','Rekap SPT Masa dan Estimasi Sanksi'],['audlap','Laporan Hasil Audit Internal'],['audprog','Program dan Realisasi Audit'],['audkontrol','Hasil Uji Kontrol dan Rekonsiliasi'],['audtemuanrpt','Register Temuan Audit'],['audtl','Pemantauan Tindak Lanjut'],['audrisiko','Matriks Risiko per Area'],['audakses','Review Akses dan Pemisahan Tugas'],['audjejak','Ringkasan Jejak Aktivitas'],['audsampel','Kertas Kerja Pengujian Sampel'],['ppnkeluar','Daftar PPN/PPnBM Keluaran'],['ppnmasuk','Daftar PPN/PPnBM Masukan'],['ppnrekon','Rekonsiliasi PPN Lebih/Kurang Bayar'],['fakjualspt','Faktur Penjualan SPT Masa PPN'],['fakbelispt','Faktur Pembelian SPT Masa PPN'],['bpbeli','Daftar Bukti Potong PPh Pembelian'],['bpjual','Daftar Bukti Potong PPh Penjualan'],['fakpenjual','Rincian Faktur Penjualan per Penjual'],['fakbrand','Rincian Faktur Penjualan per Brand'],['fakhari','Rincian Faktur Penjualan per Hari'],['jualbulan','Grafik Penjualan Bulanan'],['rinciretur','Rincian Retur Penjualan'],['pkmasalah','Laporan Paket Bermasalah (Gagal Antar)'],['asetdata','Daftar Inventaris Aset'],['asetfiskal','Daftar Penyusutan Fiskal Aset Tetap'],['jualpic','Rekap Penjualan per PIC Sales'],['lapdivisi','Laporan Penjualan per Divisi'],['grafiklaba','Laporan Grafik Laba Rugi (Pendapatan sampai Net Profit)'],['kalbisnis','Kalkulator Rasio dan Batas Aman Anggaran'],['retur','Laporan Analisis Retur Paket'],['gudanglap','Laporan Harian Gudang dan Pengiriman'],['petty','Laporan Kas Kecil (Petty Cash)'],['claim','Laporan Claim Paket'],['labarugi','Laba Rugi (PSAK 118)'],['neraca','Posisi Keuangan (Neraca, PSAK 118)'],['aruskas','Laporan Arus Kas (PSAK 118)'],['saldobank','Rincian Saldo Kas dan Bank'],['kasbank','Laporan Kas dan Bank per Rekening'],['saldo','Neraca Saldo'],['bukubesar','Buku Besar'],['piutang','Umur Piutang'],['hutang','Umur Hutang'],['anggaran','Anggaran dan Realisasi'],['aset','Aset Tetap dan Penyusutan'],['ppn','Rekap PPN'],['pajak','Rekap PPh dan Taksiran PPh Badan'],['spt','Perhitungan SPT Tahunan PPh Badan'],['stokgudang','Stok per Gudang'],['mutasi','Mutasi Barang'],['kartustok','Kartu Stok'],['reorder','Barang Perlu Dipesan'],['po','Daftar Purchase Order'],['pemasok','Pembelian per Pemasok'],['rekap','Rekap Periodik (Harian sampai Tahunan)'],['paket','Monitoring Paket'],['kurir','Kinerja Kurir'],['jualbrand','Rekap Penjualan per Brand'],['brand','Target vs Realisasi per Brand'],['iklan','Spending dan ROAS Iklan'],['pencairan','Pencairan Paket COD'],['pengiriman','Rekap Pengiriman dan Pencairan COD'],['kirimplg','Rekap Pengiriman per Pelanggan']];
function perLabel(o){return o.from?'Periode '+fd(o.from)+' s.d. '+fd(addDays(o.to,-1)):'Seluruh periode s.d. '+fd(addDays(o.to,-1))}
function asOfLabel(o){return'Per '+fd(addDays(o.to,-1))}
function R(kind,title,subtitle){return{kind:kind,title:title,subtitle:subtitle,sections:[],notes:[]}}
function SEC(heading,head,align,widths,rows){return{heading:heading,head:head,align:align,widths:widths,rows:rows}}
function secv(a,o){return a.tipe==='Aset'?o.d-o.k:o.k-o.d}
function ordered(b,am,tipe,sec){return Object.keys(b).filter(function(k){return acct(am,k).tipe===tipe}).sort().map(function(k){var a=acct(am,k);return{a:a,v:sec?secv(a,b[k]):nat(a,b[k])}})}
function rLaba(D,o){
  var am=acctMap(D.akun),b=glBal(D.jurnal,o.from,o.to),rep=R('labarugi','Laporan Laba Rugi',perLabel(o));
  var pend=ordered(b,am,'Pendapatan'),hpp=ordered(b,am,'HPP'),beb=ordered(b,am,'Beban');
  var tp=sumArr(pend,function(x){return x.v}),th=sumArr(hpp,function(x){return x.v}),tb=sumArr(beb,function(x){return x.v});
  var pc=function(v){return tp?pctP(v/tp*100):''},rows=[];
  function grp(name,list,total,tl){
    rows.push({c:[name,'',''],b:1,fill:1});
    list.forEach(function(x){rows.push({c:[x.a.nama,fmtN(x.v),pc(x.v)],ind:1})});
    rows.push({c:[tl,fmtN(total),pc(total)],b:1,rule:1});
  }
  grp('PENDAPATAN',pend,tp,'Total Pendapatan');
  grp('HARGA POKOK PENJUALAN',hpp,th,'Total Harga Pokok Penjualan');
  rows.push({c:['LABA KOTOR',fmtN(tp-th),pc(tp-th)],b:1,rule:1,fill:1});
  grp('BEBAN OPERASIONAL',beb,tb,'Total Beban Operasional');
  rows.push({c:['LABA (RUGI) SEBELUM PAJAK',fmtN(tp-th-tb),pc(tp-th-tb)],b:1,rule:1,fill:1});
  rep.sections.push(SEC('',['Keterangan','Jumlah (Rp)','% Pendapatan'],['l','r','r'],[5,2.2,1.6],rows));
  rep.charts=[{type:'wf',title:'Alur laba rugi: Pendapatan sampai Net Profit',steps:plSteps(plTot(D,o.from,o.to))}];
  rep.notes.push('Disusun dari sheet Jurnal. Pajak penghasilan badan belum dihitung; lihat taksirannya di laporan Rekap PPh.');
  return rep;
}
function rNeraca(D,o){
  var am=acctMap(D.akun),b=glBal(D.jurnal,null,o.to),rep=R('neraca','Laporan Posisi Keuangan (Neraca)',asOfLabel(o)),rows=[];
  function grp(name,tipe,tl){
    var l=ordered(b,am,tipe,1).filter(function(x){return Math.round(x.v)!==0}),t=sumArr(l,function(x){return x.v});
    rows.push({c:[name,''],b:1,fill:1});
    l.forEach(function(x){rows.push({c:[x.a.nama,fmtN(x.v)],ind:1})});
    rows.push({c:[tl,fmtN(t)],b:1,rule:1});
    return{t:t,l:l};
  }
  var as=grp('ASET','Aset','Total Aset'),li=grp('LIABILITAS','Liabilitas','Total Liabilitas');
  var eqL=ordered(b,am,'Ekuitas',1).filter(function(x){return Math.round(x.v)!==0}),eqT=sumArr(eqL,function(x){return x.v});
  var pend=sumArr(ordered(b,am,'Pendapatan'),function(x){return x.v}),hpp=sumArr(ordered(b,am,'HPP'),function(x){return x.v}),beb=sumArr(ordered(b,am,'Beban'),function(x){return x.v});
  var lb=pend-hpp-beb;
  rows.push({c:['EKUITAS',''],b:1,fill:1});
  eqL.forEach(function(x){rows.push({c:[x.a.nama,fmtN(x.v)],ind:1})});
  rows.push({c:['Laba (rugi) berjalan',fmtN(lb)],ind:1});
  rows.push({c:['Total Ekuitas',fmtN(eqT+lb)],b:1,rule:1});
  var le=li.t+eqT+lb;
  rows.push({c:['TOTAL LIABILITAS DAN EKUITAS',fmtN(le)],b:1,rule:1,fill:1});
  rows.push({c:[Math.abs(as.t-le)<1?'Neraca seimbang':'Neraca tidak seimbang, selisih '+fmtN(as.t-le),''],ind:1});
  rep.sections.push(SEC('',['Keterangan','Jumlah (Rp)'],['l','r'],[6,2.4],rows));
  rep.notes.push('Laba berjalan adalah akumulasi pendapatan dikurangi HPP dan beban sejak awal pembukuan di sheet Jurnal.');
  return rep;
}
var CASHK={'1100':1,'1200':1};
function isCashCode(k){var n=parseInt(k,10);return/^\d{4}$/.test(String(k))&&n>=1100&&n<1250}
function cashAccts(akun){return(akun&&akun.length?akun:defaultAkun()).filter(function(a){return isCashCode(a.kode)}).sort(function(a,b){return a.kode<b.kode?-1:a.kode>b.kode?1:0})}
function refreshCash(akun){var m={'1100':1,'1200':1};cashAccts(akun).forEach(function(a){m[a.kode]=1});CASHK=m}

function cashCat(grp,am){
  var best=null,bv=-1;
  grp.forEach(function(l){if(CASHK[l.akun])return;var v=Math.max(l.debit,l.kredit);if(v>bv){bv=v;best=l.akun}});
  if(!best)return['Lainnya','op'];
  var t=acct(am,best).tipe;
  if(best==='1300'||best==='4100')return['Penerimaan dari pelanggan','op'];
  if(best==='2100'||best==='1400')return['Pembayaran ke pemasok','op'];
  if(best==='2200'||best==='1500'||best==='1600'||best==='2300'||best==='2400'||best==='2500')return['Pembayaran pajak','op'];
  if(t==='Beban'||t==='HPP')return['Pembayaran beban operasional','op'];
  if(best==='1700')return['Pembelian aset tetap','inv'];
  if(t==='Ekuitas')return['Setoran dan penarikan modal','fin'];
  return['Penerimaan dan pembayaran lainnya','op'];
}
function rKas(D,o){
  var am=acctMap(D.akun),rep=R('aruskas','Laporan Arus Kas (Metode Langsung)',perLabel(o)),groups={},order=[];
  D.jurnal.forEach(function(l){if(!groups[l.no]){groups[l.no]={no:l.no,tgl:l.tgl,ket:l.ket,lines:[]};order.push(groups[l.no])}groups[l.no].lines.push(l)});
  var begin=0,cats={},cat={op:{},inv:{},fin:{}};
  order.forEach(function(g){
    var cl=g.lines.filter(function(l){return CASHK[l.akun]});
    if(!cl.length)return;
    var dl=sumArr(cl,function(l){return l.debit-l.kredit}),isOpen=isOpenKet(g.ket);
    if(isOpen||(o.from&&g.tgl<o.from)){begin+=dl;return}
    if(o.to&&g.tgl>=o.to)return;
    if(Math.round(dl)===0)return;
    var c=cashCat(g.lines,am);cat[c[1]][c[0]]=(cat[c[1]][c[0]]||0)+dl;
  });
  var rows=[],net=0;
  function blk(name,key){
    var ks=Object.keys(cat[key]).sort(),t=sumArr(ks,function(k){return cat[key][k]});
    rows.push({c:[name,''],b:1,fill:1});
    if(!ks.length)rows.push({c:['Tidak ada transaksi',fmtN(0)],ind:1});
    ks.forEach(function(k){rows.push({c:[k+(cat[key][k]>=0?' (penerimaan)':' (pembayaran)'),fmtN(cat[key][k])],ind:1})});
    rows.push({c:['Arus kas bersih dari '+name.toLowerCase(),fmtN(t)],b:1,rule:1});
    net+=t;
  }
  blk('Aktivitas operasi','op');blk('Aktivitas investasi','inv');blk('Aktivitas pendanaan','fin');
  rows.push({c:['KENAIKAN (PENURUNAN) KAS DAN BANK',fmtN(net)],b:1,rule:1,fill:1});
  rows.push({c:['Saldo kas dan bank awal periode',fmtN(begin)]});
  rows.push({c:['SALDO KAS DAN BANK AKHIR PERIODE',fmtN(begin+net)],b:1,rule:1,fill:1});
  var b=glBal(D.jurnal,null,o.to),gl=(b['1100']?b['1100'].d-b['1100'].k:0)+(b['1200']?b['1200'].d-b['1200'].k:0);
  rows.push({c:[Math.abs(gl-(begin+net))<1?'Cocok dengan saldo Kas Besar dan Bank di buku besar':'Selisih terhadap buku besar '+fmtN(gl-(begin+net)),''],ind:1});
  rep.sections.push(SEC('',['Keterangan','Jumlah (Rp)'],['l','r'],[6,2.4],rows));
  rep.notes.push('Dihitung dari transaksi di sheet Jurnal yang menyentuh akun Kas Besar dan Bank BCA, dikelompokkan menurut akun lawannya.');
  return rep;
}

