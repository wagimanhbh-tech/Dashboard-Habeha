/* ---------- tutup buku, backup dan reset ---------- */
function ymOf(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)}
function ymLabel(ym){var m=String(ym).split('-');return pad(+m[1])+'-'+m[0]}
function closedMap(D){var m={};(D.tutupbuku||[]).forEach(function(x){if(x.periode)m[x.periode]=String(x.status||'').trim().toLowerCase()==='tutup'});return m}
function isClosed(D,d){return!!(d&&closedMap(D)[ymOf(d)])}
var LOCK_SHEETS=['Jurnal','Kas','Penjualan','PenjualanReseller','KolBiaya','Pembelian','Piutang','Pajak','Aset','Mutasi','PO'];
/* Mengembalikan periode (yyyy-mm) tertutup pertama yang akan tersentuh oleh perubahan, atau ''. */
function lockViolation(D,spec){
  var cm=closedMap(D),hit='';
  function chk(sheet,o,extra){
    if(hit||LOCK_SHEETS.indexOf(sheet)<0)return;
    [o&&o.tgl,extra].forEach(function(d){if(!hit&&d instanceof Date&&cm[ymOf(d)])hit=ymOf(d)});
  }
  (spec.appends||[]).forEach(function(a){a[1].forEach(function(o){chk(a[0],o)})});
  (spec.updates||[]).forEach(function(u){chk(u.sheet,u.obj,u.field==='tgl'?u.value:null)});
  (spec.deletes||[]).forEach(function(d){(d.objs||[]).forEach(function(o){chk(d.sheet,o)})});
  return hit;
}
function akunTipeMap(D){
  var m={};defaultAkun().forEach(function(a){m[String(a.kode)]=a.tipe});
  (D.akun||[]).forEach(function(a){m[String(a.kode)]=a.tipe});return m;
}
function periodSummary(D,ym){
  var tm=akunTipeMap(D),by={},pend=0,hpp=0,beban=0,n=0,unk={};
  (D.jurnal||[]).forEach(function(l){
    if(!(l.tgl instanceof Date)||ymOf(l.tgl)!==ym)return;
    var e=by[l.no]||(by[l.no]={d:0,k:0});e.d+=l.debit;e.k+=l.kredit;
    var t=tm[String(l.akun)];if(!t){unk[l.akun]=1;return}
    if(t==='Pendapatan')pend+=l.kredit-l.debit;else if(t==='HPP')hpp+=l.debit-l.kredit;else if(t==='Beban')beban+=l.debit-l.kredit;
  });
  var bad=[];Object.keys(by).forEach(function(k){n++;if(Math.abs(by[k].d-by[k].k)>0.5)bad.push(k)});
  return{n:n,pend:pend,hpp:hpp,beban:beban,laba:pend-hpp-beban,tidakSeimbang:bad,akunTakDikenal:Object.keys(unk)};
}
var RESET_GROUPS=[
  ['trx','Transaksi penjualan dan keuangan',['Penjualan','PenjualanReseller','Piutang','Kas','Pembelian','Jurnal','Pajak','Pesanan','PettyCash'],'Penjualan, Penjualan Reseller, Piutang, Kas, Pembelian, Jurnal, Pajak, Pesanan'],
  ['gdg','Gudang dan Purchasing',['Mutasi','PO'],'Mutasi stok dan Purchase Order'],
  ['kirim','Pengiriman dan Paket',['Paket','Lacak','ClaimPaket','Pencairan','SaldoKurir','Pengiriman'],'Paket, pelacakan, pencairan COD, saldo kurir, rekap pengiriman'],
  ['mkt','Spending iklan',['Iklan','KolKampanye','KolBiaya'],'Data biaya iklan, kampanye dan biaya KOL/Affiliate'],
  ['setuju','Persetujuan dan Pengajuan Anggaran',['Persetujuan','Pengajuan','PengajuanItem'],'Riwayat persetujuan dan semua pengajuan'],
  ['master','Data master',['Stok','Pemasok','Brand','Target','Anggaran','Agregator','Aset','Reseller','HargaReseller','KolData','RencanaBulan'],'Barang, Reseller, Harga Reseller, Pemasok, Brand, Target, Anggaran, Agregator, Aset Tetap'],
  ['ga','General Affairs (stok ATK dan seragam)',['GaStok','GaMutasi','GaMinta','Karyawan','SerahTerima'],'Stok, mutasi, permintaan ATK dan seragam, data karyawan, serah terima inventaris'],
  ['tutup','Status tutup buku',['TutupBuku'],'Semua periode kembali terbuka'],
  ['log','Log aktivitas',['Log'],'Riwayat aktivitas pengguna'],
  ['mp','Data marketplace',['MpPesanan','MpCair','MpMutasi'],'Pesanan, pencairan, dan mutasi saldo marketplace'],
  ['set','Pengaturan perusahaan dan logo',['Pengaturan'],'Nama perusahaan, pengesahan, logo']
];
function backupSheets(D,withUser){
  var out=[];
  SHEETS.forEach(function(n){
    if(n==='Pengguna'&&!withUser)return;
    var rows=sheetTable(n,D);
    if(n==='Pengaturan')rows=rows.filter(function(r,i){return i===0||String(r[0])!=='logo'});
    out.push({name:n,rows:rows});
  });
  return out;
}
/* Baca isi backup (hasil readXlsxAll) menjadi objek per sheet. */
function parseBackup(all){
  var out=[];
  SHEETS.forEach(function(n){
    var rows=all[n];if(!rows)return;
    var o=toObjects(n,rows);
    if(o.missing&&o.missing.length)out.push({name:n,error:'kolom tidak lengkap ('+o.missing.join(', ')+')',n:0,objs:[]});
    else out.push({name:n,n:o.objs.length,objs:o.objs,skipped:o.skipped||0});
  });
  return out;
}

if(typeof module!=='undefined'&&module.exports){
  module.exports={readXlsxAll:readXlsxAll,parseBackup:parseBackup,backupSheets:backupSheets,RESET_GROUPS:RESET_GROUPS,periodSummary:periodSummary,lockViolation:lockViolation,closedMap:closedMap,isClosed:isClosed,ymOf:ymOf,ymLabel:ymLabel,LOCK_SHEETS:LOCK_SHEETS,xlsxBuild:xlsxBuild,rowsToCsv:rowsToCsv,masterTable:masterTable,MASTER_SETS:MASTER_SETS,penjualanExport:penjualanExport,agregatorMap:agregatorMap,agregatorBaru:agregatorBaru,agregatorNames:agregatorNames,defaultAgregator:defaultAgregator,NO_AGR:NO_AGR,sheetTable:sheetTable,isCashCode:isCashCode,cashAccts:cashAccts,refreshCash:refreshCash,kbCalc:kbCalc,PA_DIV:PA_DIV,PA_ST:PA_ST,paItems:paItems,paCair:paCair,paSigners:paSigners,paNextStep:paNextStep,paTotal:paTotal,dataUrlJpeg:dataUrlJpeg,detectKind:detectKind,parsePengirimanJ:parsePengirimanJ,parsePencairanJ:parsePencairanJ,pcDedupe:pcDedupe,kirimPlg:kirimPlg,pwHash:pwHash,pwVerify:pwVerify,normUid:normUid,pwOk:pwOk,planPosting:planPosting,pgRec:pgRec,pgStats:pgStats,pgMaps:pgMaps,pgCair:pgCair,pgPlan:pgPlan,pgUpsert:pgUpsert,parsePengirimanE:parsePengirimanE,parsePengirimanG:parsePengirimanG,readXlsx:readXlsx,parseCsv:parseCsv,pcStats:pcStats,skStats:skStats,pcRecon:pcRecon,skPenarikan:skPenarikan,pcDedupe:pcDedupe,parsePencairan:parsePencairan,parseSaldo:parseSaldo,detectKind:detectKind,kabMap:kabMap,normKab:normKab,rCair:rCair,mkStats:mkStats,genMarketing:genMarketing,brandOfKat:brandOfKat,fmtRoas:fmtRoas,pctOf:pctOf,PLATFORM:PLATFORM,PK_ST:PK_ST,pkTelat:pkTelat,pkOpen:pkOpen,kurirStats:kurirStats,rekapBuild:rekapBuild,rekapMatrix:rekapMatrix,GRAN:GRAN,genPaket:genPaket,pkLacak:pkLacak,PRESET:PRESET,PERAN:PERAN,DIVISI_PERAN:DIVISI_PERAN,divisiOf:divisiOf,GROUP_IDS:GROUP_IDS,AP_ST:AP_ST,signLabels:signLabels,KIND_DIV:KIND_DIV,genData:genData,buildReport:buildReport,pdfFromReport:pdfFromReport,reportToCsv:reportToCsv,glBal:glBal,acctMap:acctMap,acct:acct,nat:nat,taksirPph:taksirPph,deadlines:deadlines,TAXDEF:TAXDEF,REPORTS:REPORTS,toObjects:toObjects,rowsFor:rowsFor,SCHEMA:SCHEMA,SHEETS:SHEETS,pdate:pdate,num:num,iso:iso,addDays:addDays,startOfDay:startOfDay,sisaPiut:sisaPiut,sisaHut:sisaHut,asetAkum:asetAkum,ppnRows:ppnRows,diffDays:diffDays,deprM:deprM,perBulan:perBulan,lastPostIdx:lastPostIdx,fmtN:fmtN,wrapText:wrapText,tw:tw,defaultAkun:defaultAkun,stokByGudang:stokByGudang,kartuStok:kartuStok,integritas:integritas,hasRef:hasRef,gudangList:gudangList};
}

/* ===== Antarmuka ===== */
var SERVER='Google Sheets';
var TODAY=startOfDay(new Date());
function $(id){return document.getElementById(id)}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
var nf=new Intl.NumberFormat('id-ID');
function rp(n){return(n<0?'-':'')+'Rp '+nf.format(Math.round(Math.abs(n)))}
function dec(n){return n.toLocaleString('id-ID',{maximumFractionDigits:1})}
function rpShort(n){var a=Math.abs(n),s=n<0?'-':'';if(a>=1e9)return s+'Rp '+dec(a/1e9)+' M';if(a>=1e6)return s+'Rp '+dec(a/1e6)+' jt';if(a>=1e3)return s+'Rp '+Math.round(a/1e3)+' rb';return s+'Rp '+Math.round(a)}
function axisFmt(n){if(n>=1e9)return dec(n/1e9)+' M';if(n>=1e6)return dec(n/1e6)+' jt';if(n>=1e3)return Math.round(n/1e3)+' rb';return String(Math.round(n))}
function hhmmss(d){return pad(d.getHours())+':'+pad(d.getMinutes())+':'+pad(d.getSeconds())}
function hhmm(d){return pad(d.getHours())+'.'+pad(d.getMinutes())}
function lsGet(k,d){try{var v=localStorage.getItem(k);return v==null?d:v}catch(_){return d}}
function lsSet(k,v){try{localStorage.setItem(k,v)}catch(_){}}
function lsDel(k){try{localStorage.removeItem(k)}catch(_){}}
function fracStr(x){return Math.abs(x-11/12)<1e-6?'11/12':String(Math.round(x*10000)/10000)}
function parseFrac(s){s=String(s).trim().replace(',','.');var m=s.match(/^(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)$/);if(m)return +m[1]/ +m[2];var n=parseFloat(s);return isNaN(n)?NaN:n}

var GROUPS=[
 {id:'executive',l:'Ringkasan Executive',tabs:[['exec','Ikhtisar Eksekutif'],['cc','Command Center'],['lapkuartal','Laporan Kuartalan'],['ringkasan','Ringkasan Penjualan']]},
 {id:'agenda',l:'Agenda & Pengingat',tabs:[['agenda','Agenda Saya'],['tugassaya','Tugas Saya'],['tugastim','Tugas Tim'],['pengingat','Pusat Pengingat'],['aturanalert','Aturan Peringatan']]},
 {id:'audit',l:'Audit Internal',tabs:[['audit','Ringkasan Audit'],['audprogram','Program Audit'],['audtemuan','Temuan dan Tindak Lanjut'],['audsampel','Pengujian Sampel'],['audakses','Review Akses'],['kualdata','Kualitas Data'],['auditlog','Jejak Aktivitas'],['audlaporan','Laporan Audit']]},
 {id:'umum',l:'Umum',tabs:[['penjualan','Penjualan'],['reseller','Penjualan Reseller'],['hargareseller','Harga Reseller'],['resmaster','Data Reseller'],['invoice','Invoice'],['pelanggan','Pelanggan'],['jualbrand','Rekap per Brand'],['jualpic','Rekap PIC Sales'],['pkkirim','Rekap Pengiriman'],['crm','Analisis CRM'],['inputcepat','Input Cepat'],['returjual','Retur Penjualan'],['kirimulang','Claim Customer']]},
 {id:'marketplace',l:'Penjualan Marketplace',tabs:[['mphub','Pusat Integrasi'],['mpjurnal','Jurnal Marketplace'],['mpsemua','Semua Pesanan'],['mpshopee','Pesanan Shopee'],['mptiktok','Pesanan TikTok & Tokopedia'],['mplazada','Pesanan Lazada'],['mpcair','Pencairan Dana'],['mpmutasi','Audit Mutasi Saldo'],['mprekon','Rekonsiliasi Pencairan']]},
 {id:'master',l:'Master Data',tabs:[['mdhome','Ringkasan'],['mdagregator','Agregator'],['pkimpor','Impor Data'],['mdekspor','Ekspor Data']]},
 {id:'finance',l:'Finance',tabs:[['kas','Kas dan Bank'],['buktikas','Bukti Kas (BKM/BKK)'],['kasbank','Laporan Kas Bank'],['pindahkas','Pemindahan Kas'],['piutang','Piutang'],['penagihan','Penagihan Piutang'],['rekoncod','Rekonsiliasi COD'],['hutang','Hutang'],['anggaran','Anggaran'],['budgetdiv','Anggaran Divisi'],['pkcair','Pencairan COD'],['pksaldo','Saldo Kurir'],['kasskenario','Skenario Arus Kas'],['rekonnon','Rekonsiliasi Non COD']]},
 {id:'ga',l:'General Affairs (GA)',tabs:[['gastok','Stok ATK dan Seragam'],['gamasuk','Barang Masuk'],['gakeluar','Pengeluaran / Pembagian'],['gariwayat','Riwayat dan Ringkasan'],['gaminta','Permintaan Barang'],['gajatah','Jatah Seragam']]},
 {id:'hr',l:'HR Generalist',tabs:[['hrdash','Ringkasan HR'],['hrcuti','Cuti dan Izin'],['hrrekrut','Rekrutmen'],['cutiku','Cuti dan Izin Saya'],['struktur','Struktur Tim']]},
 {id:'sdm',l:'Karyawan',tabs:[['karyawan','Data Karyawan'],['kryimport','Import Massal'],['kryserah','Serah Terima Inventaris']]},
 {id:'mgtarget',l:'Management Target',tabs:[['mgtarget','Form Target Bulanan'],['mgtpic','Target per PIC dan Marketplace']]},
 {id:'kalk',l:'Kalkulator',tabs:[['kalpajak','Kalkulator Pajak'],['kalusaha','Kalkulator Bisnis'],['kalroi','Kalkulator ROI'],['kalbisnis','Batas Aman Anggaran']]},
 {id:'ai',l:'Konsultan AI',tabs:[['aikonsul','Konsultan Pajak AI'],['aimasukan','Masukan Keuangan dan Pajak']]},
 {id:'kol',l:'KOL dan Affiliate',tabs:[['koldash','Ringkasan'],['koldata','Data KOL dan Affiliate'],['kolprofil','Profil KOL'],['kolkamp','Kampanye dan Kontrak'],['kolimport','Import Laporan Platform'],['kolbiaya','Biaya dan Pembayaran'],['kolmp','Komisi dari Marketplace']]},
 {id:'accounting',l:'Accounting',tabs:[['jurnal','Jurnal'],['jurnalbalik','Jurnal Pembalik'],['rekonperiode','Rekonsiliasi Bulanan dan Tahunan'],['rekonbank','Rekonsiliasi Bank'],['jurnalberulang','Jurnal Berulang'],['bandingan','Laba Rugi dan Neraca Bandingan'],['margin','Margin SKU dan Platform'],['bukubesar','Buku Besar'],['saldo','Neraca Saldo'],['asetdata','Pendataan Aset'],['aset','Penyusutan Aset'],['akun','Bagan Akun'],['petty','Kasir Petty Cash'],['tutupbuku','Tutup Buku'],['labapesanan','Laba per Pesanan dan SKU']]},
 {id:'warehouse',l:'Warehouse',tabs:[['gudang','Ringkasan Gudang'],['stokgudang','Stok per Gudang'],['terima','Penerimaan'],['terimaretur','Penerimaan Retur'],['gantibrg','Penggantian Barang'],['keluar','Pengeluaran'],['transfer','Transfer'],['opname','Stok Opname'],['opnjadwal','Jadwal Opname'],['kartu','Kartu Stok'],['gudanglap','Laporan Warehouse']]},
 {id:'fulfillment',l:'Fulfillment',tabs:[['fpdaftar','Daftar Pesanan'],['fpproses','Proses Paket'],['fpcetak','Cetak Manifes'],['claimkirim','Kirim Ulang Claim']]},
 {id:'purchasing',l:'Purchasing',tabs:[['beli','Ringkasan'],['po','Purchase Order'],['terimapo','Penerimaan dan Faktur'],['matchpo','Pencocokan PO'],['prakiraan','Prakiraan Stok'],['pemasok','Pemasok'],['returbeli','Retur ke Pemasok'],['rekom','Rekomendasi Pesan']]},
 {id:'paket',l:'Monitoring Paket',tabs:[['pkdash','Ringkasan'],['pkpeta','Peta Area'],['pkdaftar','Daftar Paket'],['pkrekonc','Rekonsiliasi Pencairan'],['pkclaim','Input Claim Paket'],['pkretur','Analisis Retur'],['pkongkir','Selisih Ongkir'],['pklacak','Pelacakan'],['pkkurir','Kinerja Kurir'],['pkplg','Per Pelanggan']]},
 {id:'creative',l:'Creative',tabs:[['crdash','Ringkasan Creative'],['crbrief','Brief Konten'],['crbank','Bank Konten']]},
 {id:'marketing',l:'Marketing',tabs:[['mkdash','Ringkasan'],['mktarget','Target Brand'],['mkiklan','Spending Iklan'],['saldoiklan','Saldo Iklan'],['mkkinerja','Kinerja dan ROAS'],['mkbrand','Brand']]},
 {id:'pengajuan',l:'Pengajuan Anggaran',tabs:[['pjbuat','Buat Pengajuan'],['pjdaftar','Daftar dan Persetujuan'],['pjcair','Pencairan'],['pjtier','Jenjang Persetujuan']]},
 {id:'persetujuan',l:'Persetujuan',tabs:[['antrean','Antrean'],['riwayat','Riwayat'],['apatur','Batas Persetujuan']]},
 {id:'pajak',l:'Pajak',tabs:[['ppn','PPN'],['pph','PPh'],['faktur','Faktur Pajak'],['spt','SPT Tahunan Badan'],['asetfiskal','Penyusutan Fiskal'],['kalender','Kalender Pajak'],['taxplan','Perencanaan Pajak'],['taxcomp','Kepatuhan Pajak'],['taxmasa','Rekap SPT Masa']]},
 {id:'pengguna',l:'Pengguna',tabs:[['pengguna','Pengguna dan Akses']]},
 {id:'pengaturan',l:'Pengaturan',tabs:[['setperusahaan','Perusahaan'],['setpengesahan','Pengesahan'],['setumum','Umum'],['setpajak','Pajak'],['settoko','Akun Toko'],['setkurir','Kurir'],['setpsak','PSAK 118'],['setdb','Database'],['alur','Alur dan Integrasi'],['setlog','Log Aktivitas'],['setbackup','Backup dan Reset'],['setlaporan','Laporan Terjadwal']]},
 {id:'laporan',l:'Laporan',tabs:[['laporan','Laporan Keuangan'],['lapdivisi','Laporan per Divisi'],['grafiklaba','Grafik Laba Rugi'],['rekap','Rekap Periodik']]}
];
/* Menu yang dilebur ke fitur yang lebih lengkap. Tautan lama tetap berfungsi lewat alias ini. */
var TAB_ALIAS={reorder:'rekom',saldobank:'kasbank',stok:'stokgudang',proyeksi:'kasskenario'};
function tabAl(t){return TAB_ALIAS[t]||t}
var TABS=[];GROUPS.forEach(function(g){g.tabs.forEach(function(t){TABS.push(t[0])})});
var TF={claimkirim:'',struktur:'',kryimport:'',kryserah:'q',karyawan:'q',buktikas:'',setpsak:'',taxplan:'',taxcomp:'',taxmasa:'',audprogram:'',audsampel:'p',audakses:'',audlaporan:'p',setdb:'',setkurir:'',lapkuartal:'',cc:'',pkongkir:'',kualdata:'',gajatah:'',gaminta:'',gastok:'q',gariwayat:'pq',gakeluar:'',gamasuk:'',rekonnon:'',inputcepat:'',setlaporan:'',pjtier:'',kasskenario:'',crm:'',labapesanan:'p',aturanalert:'',mgtpic:'',mprekon:'',mgtarget:'',grafiklaba:'p',kalbisnis:'p',lapdivisi:'p',saldoiklan:'',pkpeta:'p',pelanggan:'q',bandingan:'p',matchpo:'',prakiraan:'',jurnalberulang:'',apatur:'',budgetdiv:'p',penagihan:'',rekoncod:'',rekonbank:'',margin:'p',opnjadwal:'q',returbeli:'',pengingat:'',audit:'',audtemuan:'',auditlog:'q',invoice:'pq',terimaretur:'',asetdata:'q',asetfiskal:'',agenda:'',jualpic:'p',pkretur:'px',pkclaim:'pq',petty:'pq',gudanglap:'p',spt:'',mpsemua:'',settoko:'',mplazada:'',mpshopee:'',mptiktok:'',mpcair:'',mpmutasi:'',exec:'p',fpdaftar:'q',fpproses:'',fpcetak:'',setlog:'q',saldobank:'p',kasbank:'p',pindahkas:'p',pjbuat:'',pjdaftar:'pq',pjcair:'',setperusahaan:'',setpengesahan:'',setumum:'',setpajak:'',pkplg:'pq',jualbrand:'px',alur:'',ringkasan:'pcq',penjualan:'pcqx',stok:'cq',kas:'pq',piutang:'q',hutang:'q',anggaran:'p',proyeksi:'',jurnal:'pq',bukubesar:'p',saldo:'p',aset:'q',akun:'q',ppn:'p',pph:'pq',faktur:'pq',kalender:'',laporan:'p',gudang:'p',stokgudang:'cq',terima:'pqx',keluar:'pqx',transfer:'pqx',opname:'pqx',kartu:'',reorder:'q',alur:'',antrean:'',riwayat:'pq',pengguna:'q',beli:'p',po:'pq',terimapo:'',pemasok:'q',rekom:'q',pkdash:'px',pkdaftar:'pqx',pklacak:'',pkkurir:'px',pkkirim:'pqx',pkcair:'pqx',pksaldo:'p',pkimpor:'',mdhome:'',tutupbuku:'',setbackup:'',mdagregator:'q',mdekspor:'',rekap:'p',mkdash:'px',mktarget:'px',mkiklan:'pqx',mkkinerja:'px',mkbrand:'qx'};
function groupOf(tab){tab=tabAl(tab);for(var i=0;i<GROUPS.length;i++)for(var j=0;j<GROUPS[i].tabs.length;j++)if(GROUPS[i].tabs[j][0]===tab)return GROUPS[i];return GROUPS[0]}

function loadTax(){
  var t={};Object.keys(TAXDEF).forEach(function(k){t[k]=TAXDEF[k]});
  try{var j=JSON.parse(lsGet('dasbor.tax','{}'));Object.keys(t).forEach(function(k){if(typeof j[k]==='number'&&isFinite(j[k]))t[k]=j[k]})}catch(_){}
  return t;
}
function loadDone(){try{var j=JSON.parse(lsGet('dasbor.done','{}'));return j&&typeof j==='object'?j:{}}catch(_){return{}}}
var S={
  data:emptyData(),demo:true,conn:{state:'demo'},
  rekapGran:'bulanan',fx:{brand:'',kurir:'',gudang:'',platform:''},period:'bulan',from:lsGet('dasbor.from',''),to:lsGet('dasbor.to',''),cat:'',q:'',tab:'exec',last:{},
  sort:{penjualan:{k:'tgl',d:-1},piutang:{k:'umur',d:-1},hutang:{k:'umur',d:-1},stok:{k:'rasio',d:1},kas:{k:'tgl',d:-1},aset:{k:'kode',d:1},akun:{k:'kode',d:1},pajak:{k:'tgl',d:-1},fpk:{k:'tgl',d:-1},fpm:{k:'tgl',d:-1}},
  limit:{},idx:{},titleMap:{},sheetId:'',title:'',confirmSeed:false,confirmClear:false,busy:false,missing:[],problems:[],connMsg:'',
  tax:loadTax(),company:lsGet('dasbor.set.perusahaan',lsGet('dasbor.company','')),signBuat:lsGet('dasbor.signBuat',''),signMgr:lsGet('dasbor.signMgr',''),signGm:lsGet('dasbor.signGm',''),signAcc:lsGet('dasbor.signAcc',''),signFin:lsGet('dasbor.signFin',''),done:loadDone(),
  fpMode:'keluar',rpt:'labarugi',rptAkun:'all',glAkun:'1200',pjkJournal:true,msg:{},
  jf:{tgl:iso(TODAY),ket:'',lines:[{akun:'',debit:'',kredit:''},{akun:'',debit:'',kredit:''}]}
};

/* ---------- koneksi Google Sheets ---------- */
var mcpP=null,dlP=null;
S.token='';try{S.token=sessionStorage.getItem('dasbor.token')||''}catch(_){}
function appsShim(url,key){
  var o={};
  o.many=async function(ranges){var r=await o.callTool('x','get_many',{ranges:ranges});return payloadOf(r)||{}};
  o.version=async function(){return payloadOf(await o.callTool('x','get_version',{}))||{}};
  o.batch=async function(ops,reads){return payloadOf(await o.callTool('x','batch',{ops:ops,reads:reads||[]}))||{}};
  o.callTool=async function(sv,tool,input){
    var r,j;
    var sb=/^https:\/\/[a-z0-9]+\.supabase\.co/i.test(url),ac=new AbortController(),tm=setTimeout(function(){ac.abort()},/^(get_|auth_)/.test(tool)?30000:60000);
    try{
      if(sb){var hd={'Content-Type':'application/json',apikey:key||''};if(/^eyJ/.test(key||''))hd.Authorization='Bearer '+key;
        r=await fetch(url.replace(/\/+$/,'')+'/rest/v1/rpc/dasbor_api',{method:'POST',headers:hd,body:JSON.stringify({req:{token:S.token||'',tool:tool,input:input}}),signal:ac.signal})}
      else r=await fetch(url,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({key:key||'',token:S.token||'',tool:tool,input:input}),signal:ac.signal})}
    catch(e){clearTimeout(tm);throw{code:'server_unavailable',message:e&&e.name==='AbortError'?'Koneksi terlalu lama (timeout). Periksa internet lalu coba lagi.':String(e&&e.message||e)}}
    try{j=await r.json()}catch(e){clearTimeout(tm);throw{code:'upstream_error',message:sb?'Jawaban Supabase tidak terbaca. Pastikan alamat proyek dan kunci benar.':'Jawaban bukan JSON. Pastikan Web App di-deploy dengan akses Siapa saja.'}}
    clearTimeout(tm);
    if(sb&&j&&j.message&&j.ok===undefined)throw{code:'tool_error',message:'Supabase: '+j.message}
    if(j&&j.code==='login_wajib')throw{code:'login_wajib',message:j.message};
    if(!j||!j.ok)throw{code:'tool_error',message:(j&&j.message)||'ditolak'};
    return{payload:j.payload}
  };
  return o;
}
function parseApps(s){
  var m=String(s||'').trim().match(/^(https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec|https:\/\/[a-z0-9]+\.supabase\.co)\/?(?:\?(.*))?$/);
  if(!m)return null;
  var k=(m[2]||'').match(/(?:^|&)key=([^&]*)/);
  return{url:m[1],key:k?decodeURIComponent(k[1]):''};
}
function getMcp(){
  if(S.apps)return Promise.resolve(appsShim(S.apps.url,S.apps.key));
  if(!mcpP)mcpP=(window.claude&&window.claude.use)?window.claude.use('mcp').catch(function(){return null}):Promise.resolve(null);
  return mcpP;
}
function browserSave(o){
  return new Promise(function(res,rej){
    try{
      var d=o.data,blob;
      if(typeof d==='string'){
        if(/\.(pdf|xlsx)$/i.test(o.filename)){var b=new Uint8Array(d.length);for(var i=0;i<d.length;i++)b[i]=d.charCodeAt(i)&255;blob=new Blob([b],{type:/\.pdf$/i.test(o.filename)?'application/pdf':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})}
        else blob=new Blob([d.charCodeAt(0)===65279?d:'\ufeff'+d],{type:'text/csv;charset=utf-8'});
      }else blob=new Blob([d]);
      var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=o.filename;a.style.display='none';document.body.appendChild(a);a.click();
      setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},4000);res();
    }catch(e){rej(e)}
  });
}
function getDl(){
  if(!dlP)dlP=((window.claude&&window.claude.use)?window.claude.use('downloads').catch(function(){return null}):Promise.resolve(null)).then(function(d){return d||{save:browserSave}});
  return dlP;
}
function payloadOf(res){
  var p=res&&(res.payload!==undefined?res.payload:res.structuredContent);
  if(typeof p==='string'){try{p=JSON.parse(p)}catch(_){p=null}}
  if((p==null)&&res&&Array.isArray(res.content)){
    var t=res.content.find(function(b){return b&&b.type==='text'});
    if(t){try{p=JSON.parse(t.text)}catch(_){p=null}}
  }
  return p;
}
function rowsOf(res){var p=payloadOf(res),v=p&&(p.values||(p.valueRange&&p.valueRange.values));return Array.isArray(v)?v:[]}
function shortMsg(m){m=String(m||'').replace(/\s+/g,' ');return m.length>160?m.slice(0,160)+'…':m}
function errMsg(e){
  var c=e&&e.code;
  switch(c){
    case 'needs_reauth':return 'Sambungan Google Sheets perlu diperbarui. Hubungkan ulang di Pengaturan, bagian Konektor di claude.ai.';
    case 'server_not_connected':case 'server_not_found':return 'Konektor Google Sheets belum terpasang. Tambahkan di Pengaturan, bagian Konektor di claude.ai.';
    case 'selection_required':return 'Ada lebih dari satu konektor Google Sheets. Pilih salah satu saat diminta.';
    case 'not_in_manifest':case 'consent_required':case 'approval_required':return 'Halaman ini belum diizinkan mengakses Google Sheets. Izinkan saat diminta, lalu klik Muat ulang.';
    case 'login_wajib':return 'Masuk dulu dengan User ID dan sandi.';
    case 'blocked_by_policy':return 'Organisasi kamu memblokir akses ke Google Sheets dari halaman ini.';
    case 'server_unavailable':case 'upstream_error':case 'rate_limited':return 'Google Sheets tidak merespons. Coba lagi sebentar lagi.';
    case 'not_granted':case 'capability_disabled':case 'capability_removed':return 'Belum ada koneksi data. Tempel tautan Web App Apps Script (…/exec) di kolom tautan.';
    case 'tool_error':return 'Google Sheets menolak permintaan ('+shortMsg(e.message)+'). Periksa ID atau tautan, hak akses, dan nama sheet.';
    default:return 'Gagal terhubung ('+(c||'kesalahan tidak dikenal')+').';
  }
}
function isAmbiguous(e){var c=e&&e.code;return c==='server_unavailable'||c==='upstream_error'||c==='cancelled'}
function call(m,tool,input){return m.callTool(SERVER,tool,input,{cache:false})}
function parseId(s){s=String(s||'').trim();var m=s.match(/\/d\/([a-zA-Z0-9_-]+)/);if(m)return m[1];return/^[a-zA-Z0-9_-]{20,}$/.test(s)?s:''}
function sheetRef(n){return S.titleMap[n]||n}

function tickUI(){return new Promise(function(r){setTimeout(r,0)})}
/* Tanda pengenal isi sheet tanpa membangun satu teks raksasa (JSON.stringify seluruh data membuat halaman berat). */
function sigOf(results){
  var h=0,out=[];
  results.forEach(function(r){
    h=0;var v=r.v;
    for(var i=0;i<v.length;i++){var t=v[i].join('\u0001');for(var k=0;k<t.length;k+=7)h=(h*31+t.charCodeAt(k))|0;h=(h*17+t.length)|0}
    out.push(r.n+':'+v.length+':'+h);
  });
  return out.join(';');
}
async function loadAll(silent,only,pre){
  if(S.busy)return;
  S.busy=true;
  var part=!!(only&&only.length&&S.conn.state==='ok'&&S.titleMap&&S.idx);
  if(!silent){S.conn={state:'loading'};S.connMsg='';renderSource()}
  var skip=false;
  try{
    var m=await getMcp();
    if(!m)throw{code:'capability_disabled'};
    var title,titleMap,missing,have,results,v0=null,v0p=null;
    if(!part&&m.version&&!S.noVer){try{v0p=await m.version();v0=v0p&&v0p.ver||null;if(v0p&&v0p.secure)S.secure=true}catch(_){v0=null;if(S.apps&&/tidak dikenal/i.test(String(_&&_.message||'')))S.noVer=true}}
    var rangeOf=function(n){return(titleMap?titleMap[n]:n)+'!A1:'+colLetter(SCHEMA[n].cols.length+6)+ROWCAP};
    var mapTitles=function(titles){
      titleMap={};missing=[];
      SHEETS.forEach(function(n){var t=titles.find(function(x){return norm(x)===norm(n)});if(t)titleMap[n]=t;else missing.push(n)});
      have=SHEETS.filter(function(n){return titleMap[n]});
    };
    if(part){
      titleMap=S.titleMap;title=S.title;missing=S.missing;
      have=SHEETS.filter(function(n){return only.indexOf(n)>=0&&titleMap[n]});
    }
    if(m.many&&!part){
      /* Baca bertahap agar master besar tidak membuat Apps Script kehabisan waktu atau halaman macet: tahap pertama
         memuat sampai FIRST baris per sheet, sheet yang masih berlanjut dibaca per CH baris sambil memberi jeda ke layar. */
      var FIRST=3000,CH=5000;
      var all=await m.many(SHEETS.map(function(n){return(titleMap?titleMap[n]:n)+'!A1:'+colLetter(SCHEMA[n].cols.length+6)+FIRST}));
      title=all.title||'Google Sheets';mapTitles(all.titles||[]);
      results=have.map(function(n){return{n:n,v:(all.values||[])[SHEETS.indexOf(n)]||[]}});
      for(var bi=0;bi<results.length;bi++){
        var br=results[bi];
        while(br.v.length>=FIRST&&(br.v.length-FIRST)%CH===0){
          S.loadNote=br.n+' '+nf.format(br.v.length)+' baris…';renderStatus();await tickUI();
          var st=br.v.length+1,more=await m.many([titleMap[br.n]+'!A'+st+':'+colLetter(SCHEMA[br.n].cols.length+6)+(st+CH-1)]);
          var mv=(more.values||[])[0]||[];
          br.v=br.v.concat(mv);
          if(mv.length<CH)break;
        }
      }
      S.loadNote='';
    }else{
      if(!part){
        var meta=payloadOf(await call(m,'get_spreadsheet',{spreadsheetId:S.sheetId,fields:['properties.title','sheets.properties.title']}));
        title=(meta&&meta.properties&&meta.properties.title)||'Google Sheets';
        mapTitles(((meta&&meta.sheets)||[]).map(function(s){return s.properties&&s.properties.title}).filter(Boolean));
      }
      if(part&&pre&&pre.values){
        results=have.map(function(n){return{n:n,v:pre.values[n]||[]}});
      }else if(m.many){
        var got=await m.many(have.map(rangeOf));
        results=have.map(function(n,i){return{n:n,v:(got.values||[])[i]||[]}});
      }else results=await Promise.all(have.map(function(n){
        return call(m,'get_values',{spreadsheetId:S.sheetId,range:rangeOf(n)}).then(function(r){return{n:n,v:rowsOf(r)}});
      }));
    }
    var sig=part?'':sigOf(results);
    if(!part)S.lastFull=Date.now();
    if(silent&&!part&&S.sig===sig&&S.conn.state==='ok'){S.conn.at=new Date();S.conn.stale=undefined;skip=true;if(v0){S.ver=verMap(v0);S.upd=verMap(v0p.upd||{})}}
    else{
      var changedSrc=silent&&!part&&S.sig&&S.sig!==sig&&S.conn.state==='ok';
      var next=part?S.data:emptyData(),idx=part?S.idx:{},problems=part?S.problems:[];
      results.forEach(function(r){
        var o=toObjects(r.n,r.v);
        if(o.missing.length){if(!part)problems.push('Sheet '+r.n+': kolom tidak ditemukan ('+o.missing.join(', ')+')')}
        else if(o.empty){if(!part)problems.push('Sheet '+r.n+' masih kosong');else next[SCHEMA[r.n].key]=[]}
        else{next[SCHEMA[r.n].key]=o.objs;idx[r.n]=o.idx}
        if(o.skipped&&!part)problems.push('Sheet '+r.n+': '+o.skipped+' baris dilewati karena tanggal tidak terbaca');
      });
      if(changedSrc)S._srcChanged=true;
      S.data=next;S.idx=idx;S.titleMap=titleMap;S.missing=missing;S.problems=problems;S.sig=part?'':sig;
      S.demo=false;S.title=title;S.conn={state:'ok',at:new Date()};S.connMsg='';
      if(v0){S.ver=verMap(v0);S.upd=verMap(v0p.upd||{})}
      S.rowEnd=part?(S.rowEnd||{}):{};results.forEach(function(r){S.rowEnd[r.n]=r.v.length});
      if(part&&pre&&pre.ver){var vm=verMap(pre.ver);S.ver=S.ver||{};have.forEach(function(n){if(vm[n]!==undefined)S.ver[n]=vm[n]});if(pre.upd){var um=verMap(pre.upd);S.upd=S.upd||{};have.forEach(function(n){if(um[n]!==undefined)S.upd[n]=um[n]})}}
      if(!silent){$('srcDetails').open=!!(missing.length||problems.length);if((missing.length||problems.length)&&(access().admin||(S.auth&&S.auth.isOwner)))toast('Ada sheet yang perlu disiapkan atau diperiksa. Buka Pengaturan > Database.',true)}
    }
  }catch(e){
    if(e&&e.code==='login_wajib'){S.token='';ssSet('dasbor.token','');if(S.conn.state==='ok'||S.who){S.who=null;ssSet('dasbor.who','')}S.conn={state:'locked'};S.connMsg='';S._gateHtml='';S.secure=true}
    else if(silent&&S.conn.state==='ok'){S.conn.stale=errMsg(e)}
    else{S.conn={state:'error'};S.connMsg=errMsg(e)}
  }finally{S.busy=false}
  if(!skip)renderAll();
  if(S._srcChanged){S._srcChanged=false;toast('Data diperbarui dari spreadsheet.')}
}
/* ---------- sinkron otomatis antar pengguna ---------- */
function verMap(raw){
  var low={},o={};Object.keys(raw||{}).forEach(function(k){low[norm(k)]=raw[k]});
  SHEETS.forEach(function(n){var t=(S.titleMap&&S.titleMap[n])||n,x=low[norm(t)];if(x!==undefined)o[n]=x});
  return o;
}
function userBusy(){
  var ae=document.activeElement;
  return !!(S.ed||(ae&&/^(INPUT|SELECT|TEXTAREA)$/.test(ae.tagName)&&ae.closest&&ae.closest('form'))||Date.now()-(S.typeAt||0)<8000);
}
/* Ambil hanya baris baru di bawah sheet (tanpa membaca ulang puluhan ribu baris lama). */
async function syncTail(m,tail){
  var rg=tail.map(function(n){return S.titleMap[n]+'!A'+(S.rowEnd[n]+1)+':'+colLetter(SCHEMA[n].cols.length+6)+ROWCAP});
  var got=await m.many(rg),changed=false;
  tail.forEach(function(n,i){
    var vals=(got.values||[])[i]||[],start=S.rowEnd[n]+1;
    if(!vals.length)return;
    var sc=SCHEMA[n],head=[];sc.cols.forEach(function(c){if(S.idx[n][c[1]]!==undefined)head[S.idx[n][c[1]]]=c[0]});
    for(var k=0;k<head.length;k++)if(head[k]===undefined)head[k]='';
    var o=toObjects(n,[head].concat(vals));
    o.objs.forEach(function(x){x._row=start+(x._row-2);S.data[sc.key].push(x)});
    S.rowEnd[n]=start-1+vals.length;changed=true;
  });
  return changed;
}
async function syncTick(){
  if(S.demo||!S.apps||S.noVer||S.busy||S.syncing||document.hidden||S.conn.state!=='ok')return;
  S.syncing=true;
  try{
    var m=await getMcp();if(!m||!m.version)return;
    var pl=await m.version(),v=verMap(pl.ver),u=verMap(pl.upd||{});
    if(!S.ver){S.syncing=false;await loadAll(true);return}
    var ch=Object.keys(v).filter(function(n){return S.ver[n]!==v[n]});
    if(!ch.length)return;
    if(userBusy())return;
    if(S.busy)return;
    var known=ch.every(function(n){return S.titleMap&&S.titleMap[n]&&S.idx[n]});
    var tail=[],full=[];
    ch.forEach(function(n){
      if(known&&S.upd&&u[n]!==undefined&&S.upd[n]===u[n]&&S.rowEnd&&S.rowEnd[n]!==undefined)tail.push(n);else full.push(n);
    });
    S.ver=Object.assign({},S.ver,v);S.upd=Object.assign({},S.upd||{},u);
    S.syncing=false;
    if(tail.length&&known){
      var tc=false;
      try{tc=await syncTail(m,tail)}catch(te){tail.forEach(function(n){full.push(n)})}
      if(tc&&!full.length)renderAll();
    }
    if(full.length)await loadAll(true,known?full:null);
    if(S.conn.state==='ok')toast('Data diperbarui dari pengguna lain.');
  }catch(e){if(/tidak dikenal/i.test(String(e&&e.message)))S.noVer=true}
  finally{S.syncing=false}
}
(function(){
  function act(){S.actAt=Date.now()}
  ['pointerdown','keydown','scroll'].forEach(function(ev){document.addEventListener(ev,act,{passive:true,capture:true})});
  document.addEventListener('input',function(){S.typeAt=Date.now()},true);
  function segarkan(){
    if(document.hidden||S.demo||S.conn.state!=='ok'||S.busy||S.syncing)return;
    syncTick().then(function(){
      if(S.busy||userBusy()||S.demo)return;
      if(Date.now()-(S.lastFull||0)>((S.apps&&!S.noVer&&S.ver)?600000:30000))loadAll(true);
    });
  }
  document.addEventListener('visibilitychange',function(){if(!document.hidden)segarkan()});
  window.addEventListener('focus',segarkan);
  (function loop(){
    var idle=Date.now()-(S.actAt||Date.now())>120000;
    setTimeout(function(){syncTick().then(loop,loop)},idle?20000:5000);
  })();
})();
function connect(raw){
  var ap=parseApps(raw);
  if(ap){S.apps=ap;S.sheetId='apps';S.confirmSeed=false;lsSet('dasbor.apps',JSON.stringify(ap));loadAll(false);return}
  var id=parseId(raw);
  if(!id){S.conn={state:'error'};S.connMsg='Tautan tidak dikenali. Tempel alamat Supabase (https://xxxx.supabase.co?key=…), tautan Web App Apps Script (…/exec), atau tautan Google Sheets.';renderAll();return}
  S.sheetId=id;S.confirmSeed=false;lsSet('dasbor.sheetId',id);loadAll(false);
}
function disconnect(){
  S.apps=null;lsDel('dasbor.apps');S.sheetId='';S.title='';S.demo=true;S.data=emptyData();S.idx={};S.titleMap={};S.missing=[];S.problems=[];S.conn={state:'demo'};S.connMsg='';S.confirmSeed=false;
  lsDel('dasbor.sheetId');$('sheetUrl').value='';$('srcDetails').open=true;renderAll();if(access().admin||(S.auth&&S.auth.isOwner))location.hash='#setdb';
}
async function writeChunks(m,title,rows){
  var CH=2000;
  for(var i=0;i<rows.length;i+=CH)await call(m,'update_values',{spreadsheetId:S.sheetId,range:title+'!A'+(i+1),values:rows.slice(i,i+CH)});
}
function isAdm(){var A=access();return!!(A.admin||(S.auth&&S.auth.isOwner))}
function needAdmin(){if(isAdm())return false;toast('Hanya Admin yang dapat melakukan ini.',true);return true}
async function clearData(){
  if(S.busy||needAdmin())return;
  if(String(($('clrWord')||{}).value||'').trim().toUpperCase()!=='KOSONGKAN'){toast('Ketik KOSONGKAN untuk melanjutkan.',true);return}
  S.busy=true;S.confirmClear=false;S.connMsg='Mengosongkan data…';renderSource();
  try{
    var m=await getMcp();if(!m)throw{code:'capability_disabled'};
    var rs=SHEETS.filter(function(n){return n!=='Pengguna'&&n!=='Akun'&&S.titleMap[n]}).map(function(n){return sheetRef(n)+'!A2:AZ'});
    for(var i=0;i<rs.length;i+=6)await call(m,'batch_clear_values',{spreadsheetId:S.sheetId,ranges:rs.slice(i,i+6)});
    S.connMsg='Selesai. Isi '+rs.length+' sheet dikosongkan. Pengguna dan Bagan Akun dipertahankan.';
  }catch(e){S.connMsg=(isAmbiguous(e)?'Hasil belum pasti, periksa sheet. ':'')+errMsg(e)}
  finally{S.busy=false}
  var keep=S.connMsg;await loadAll(true);S.connMsg=keep;renderSource();
}
async function seedSheet(){
  if(S.busy||(S.idx.Pengguna&&needAdmin()))return;
  S.busy=true;S.confirmSeed=false;S.connMsg='Menyiapkan sheet kosong…';renderSource();
  var done=[],skipped=[];
  try{
    var m=await getMcp();
    if(!m)throw{code:'capability_disabled'};
    var meta=payloadOf(await call(m,'get_spreadsheet',{spreadsheetId:S.sheetId,fields:['sheets.properties.title']}));
    var titles=((meta&&meta.sheets)||[]).map(function(s){return s.properties&&s.properties.title}).filter(Boolean);
    var map={},toAdd=[];
    SHEETS.forEach(function(n){var t=titles.find(function(x){return norm(x)===norm(n)});if(t)map[n]=t;else toAdd.push(n)});
    if(toAdd.length){
      await call(m,'update_spreadsheet',{spreadsheetId:S.sheetId,requests:toAdd.map(function(n){return{addSheet:{properties:{title:n}}}})});
      toAdd.forEach(function(n){map[n]=n});
    }
    var demo=emptyData();demo.akun=defaultAkun();
    for(var i=0;i<SHEETS.length;i++){
      var n=SHEETS[i];
      if(toAdd.indexOf(n)<0){
        var chk=rowsOf(await call(m,'get_values',{spreadsheetId:S.sheetId,range:map[n]+'!A1:B2'}));
        if(chk.length){skipped.push(n);continue}
      }
      await writeChunks(m,map[n],rowsFor(n,demo[SCHEMA[n].key]));
      done.push(n);
    }
    S.connMsg='Selesai. Sheet kosong siap: '+(done.join(', ')||'tidak ada')+(skipped.length?'. Dilewati karena sudah berisi: '+skipped.join(', '):'')+'. Bagan akun standar sudah diisi; data lain kosong.';
  }catch(e){
    S.connMsg=(isAmbiguous(e)?'Hasil penyimpanan belum pasti. Periksa isi sheet sebelum mengulang. ':'')+errMsg(e)+(done.length?' Sudah terisi: '+done.join(', ')+'.':'');
  }finally{S.busy=false}
  var keep=S.connMsg;
  await loadAll(true);
  S.connMsg=keep;renderSource();
}

/* ---------- penyimpanan data (demo: lokal, terhubung: tulis ke sheet) ---------- */
function setMsg(fid,t,err){
  S.msg[fid]={t:t,err:!!err};
  var el=document.querySelector('[data-for="'+fid+'"]');
  if(el){el.textContent=t;el.className='msg'+(err?' err':'')}
}
function toast(t,err){
  var el=$('toast');el.textContent=t;el.className='toast'+(err?' err':'');el.hidden=false;
  clearTimeout(toast.t);toast.t=setTimeout(function(){el.hidden=true},4500);
}
async function appendObjs(m,name,objs){
  var sc=SCHEMA[name],idx=S.idx[name];
  if(!idx)throw{code:'tool_error',message:'Sheet '+name+' belum siap. Pilih "Siapkan sheet kosong" atau buat sheet dengan judul kolom yang sesuai.'};
  var rows=appendRows(name,objs);
  for(var q=0;q<rows.length;q+=2000)await call(m,'append_values',{spreadsheetId:S.sheetId,range:sheetRef(name)+'!A1',values:rows.slice(q,q+2000)});
}
function appendRows(name,objs){
  var sc=SCHEMA[name],idx=S.idx[name];
  if(!idx)throw{code:'tool_error',message:'Sheet '+name+' belum siap. Pilih "Siapkan sheet kosong" atau buat sheet dengan judul kolom yang sesuai.'};
  return objs.map(function(o){
    var row=[];
    sc.cols.forEach(function(c){if(idx[c[1]]!==undefined)row[idx[c[1]]]=cellOut(c[2],o[c[1]])});
    for(var i=0;i<row.length;i++)if(row[i]===undefined)row[i]='';
    return row;
  });
}
/* Semua penulisan satu transaksi dikirim dalam SATU panggilan (batch), hasil baca ulang ikut dalam jawaban yang sama. */
async function commitBatch(m,spec,done){
  var ops=[],touched=[];
  function t(n){if(touched.indexOf(n)<0)touched.push(n)}
  spec.appends.forEach(function(a){
    var rows=appendRows(a[0],a[1]);
    for(var q=0;q<rows.length;q+=2000)ops.push({tool:'append_values',input:{spreadsheetId:S.sheetId,range:sheetRef(a[0])+'!A1',values:rows.slice(q,q+2000)},_n:Math.min(2000,rows.length-q)});
    t(a[0]);
  });
  spec.updates.forEach(function(u){
    var ix=S.idx[u.sheet];
    if(!ix||!u.obj._row)throw{code:'tool_error',message:'Baris di sheet '+u.sheet+' tidak ditemukan'};
    if(ix[u.field]===undefined)throw{code:'tool_error',message:'Kolom untuk '+u.field+' belum ada di sheet '+u.sheet+'. Tambahkan judul kolomnya di baris 1.'};
    ops.push({tool:'update_values',input:{spreadsheetId:S.sheetId,range:sheetRef(u.sheet)+'!'+colLetter(ix[u.field])+u.obj._row,values:[[cellOut(SCHEMA[u.sheet].cols.filter(function(c){return c[1]===u.field})[0][2],u.value)]]}});
    t(u.sheet);
  });
  spec.deletes.forEach(function(dd){
    var ix2=S.idx[dd.sheet];
    if(!ix2)throw{code:'tool_error',message:'Sheet '+dd.sheet+' belum siap.'};
    var cs=Object.keys(ix2).map(function(f){return ix2[f]}),lo=Math.min.apply(null,cs),hi=Math.max.apply(null,cs);
    dd.objs.forEach(function(o){
      if(!o._row)throw{code:'tool_error',message:'Baris di sheet '+dd.sheet+' tidak ditemukan'};
      var blank=[];for(var z=lo;z<=hi;z++)blank.push('');
      ops.push({tool:'update_values',input:{spreadsheetId:S.sheetId,range:sheetRef(dd.sheet)+'!'+colLetter(lo)+o._row+':'+colLetter(hi)+o._row,values:[blank]}});
    });
    t(dd.sheet);
  });
  var rd=touched.filter(function(n){return S.titleMap&&S.titleMap[n]});
  var reads=rd.map(function(n){return S.titleMap[n]+'!A1:'+colLetter(SCHEMA[n].cols.length+6)+ROWCAP});
  /* Penulisan besar dipecah per ~8000 baris per panggilan agar tidak melewati batas waktu 6 menit Apps Script dan ukuran kiriman. */
  var groups=[],cur=[],cnt=0;
  ops.forEach(function(o){var w=o._n||1;if(cur.length&&cnt+w>8000){groups.push(cur);cur=[];cnt=0}cur.push({tool:o.tool,input:o.input});cnt+=w});
  if(cur.length)groups.push(cur);
  var r=null,doneOps=0;
  for(var gi=0;gi<groups.length;gi++){
    try{r=await m.batch(groups[gi],gi===groups.length-1?reads:[])}
    catch(ge){if(gi>0)ge.message=String(ge&&ge.message||'')+' ('+doneOps+' dari '+ops.length+' langkah sudah tersimpan sebelum galat ini)';throw ge}
    doneOps+=groups[gi].length;
  }
  var pre={values:{},ver:r&&r.ver,upd:r&&r.upd};
  rd.forEach(function(n,i){pre.values[n]=((r&&r.read&&r.read.values)||[])[i]||[]});
  touched.forEach(function(n){done.push(n)});
  return pre;
}
function waitIdle(ms){return new Promise(function(res){var t0=Date.now();(function chk(){if(!S.busy)return res(true);if(Date.now()-t0>ms)return res(false);setTimeout(chk,80)})()})}
async function commit(fid,spec){
  if(S.busy){
    /* Penyimpanan lain sedang jalan: abaikan klik ganda agar tidak tercatat dua kali. Bila yang jalan hanya muat data di latar, tunggu sebentar lalu simpan. */
    if(S._inCommit){setMsg(fid,'Sedang menyimpan, mohon tunggu sebentar…',false);return}
    setMsg(fid,'Menunggu pembaruan data selesai, lalu menyimpan…',false);
    while(S.busy){if(S._inCommit)return;if(!(await waitIdle(25000))){setMsg(fid,'Pembaruan data belum selesai. Klik Simpan sekali lagi.',true);return}}
  }
  spec.appends=spec.appends||[];spec.updates=spec.updates||[];spec.deletes=spec.deletes||[];
  custNormSpec(spec);
  var lk=lockViolation(S.data,spec);
  if(lk){setMsg(fid,'Periode '+ymLabel(lk)+' sudah ditutup buku, jadi transaksi pada tanggal itu tidak bisa ditambah, diubah, atau dihapus. Admin dapat membukanya di Accounting > Tutup Buku, atau ubah tanggal transaksi.',true);toast('Periode '+ymLabel(lk)+' sudah ditutup buku.',true);return}
  var sg=sensGuard(fid,spec);if(sg===null)return;if(sg.length)spec.updates=spec.updates.concat(sg);
  if(!S.demo){
    var OPT={PembelianItem:1,Karyawan:1,SerahTerima:1,Toko:1,MpPesanan:1,MpCair:1,MpMutasi:1,Pesanan:1,Log:1,TutupBuku:1,Agregator:1,Mutasi:1,PO:1,Pemasok:1,Paket:1,Lacak:1,Brand:1,Target:1,Iklan:1,DepositIklan:1,Reseller:1,HargaReseller:1,PenjualanReseller:1,KolData:1,KolKampanye:1,KolBiaya:1,RencanaBulan:1,Tugas:1,BriefCreative:1,BankKonten:1,CatatanLaporan:1,CutiIzin:1,Rekrutmen:1,Penggantian:1,KirimUlang:1,GaStok:1,GaMutasi:1,GaMinta:1};
    spec.appends=spec.appends.filter(function(a){return!OPT[a[0]]||S.idx[a[0]]});
    spec.updates=spec.updates.filter(function(u){return!OPT[u.sheet]||S.idx[u.sheet]});
  }
  (function(){
    var need={};spec.appends.forEach(function(a){if(a[0]==='Jurnal')a[1].forEach(function(l){need[l.akun]=1})});
    if(!S.data.akun.length||(!S.demo&&!S.idx.Akun))return;
    var have={};S.data.akun.forEach(function(a){have[String(a.kode)]=1});
    var add=defaultAkun().filter(function(a){return need[a.kode]&&!have[a.kode]});
    if(add.length)spec.appends.push(['Akun',add]);
  })();
  if(S.demo){
    spec.appends.forEach(function(a){var key=SCHEMA[a[0]].key;a[1].forEach(function(o){S.data[key].push(o)})});
    spec.updates.forEach(function(u){u.obj[u.field]=u.value});
    spec.deletes.forEach(function(d){var a=S.data[SCHEMA[d.sheet].key];d.objs.forEach(function(o){var i=a.indexOf(o);if(i>=0)a.splice(i,1)})});
    setMsg(fid,spec.ok+' (belum terhubung ke Google Sheets, hanya tersimpan sementara).',false);
    logCommit(spec);
    if(spec.after)spec.after();
    renderAll();return;
  }
  S.busy=true;S._inCommit=true;
  /* Responsif: ubah data lokal dan tampilkan hasilnya seketika, lalu simpan ke Google Sheets di latar. Bila gagal, perubahan lokal dibatalkan. */
  var undo=[];
  try{
    spec.appends.forEach(function(a){var arr=S.data[SCHEMA[a[0]].key];a[1].forEach(function(o){arr.push(o);undo.push(function(){var i=arr.lastIndexOf(o);if(i>=0)arr.splice(i,1)})})});
    spec.updates.forEach(function(u){var old=u.obj[u.field];u.obj[u.field]=u.value;undo.push(function(){u.obj[u.field]=old})});
    spec.deletes.forEach(function(d){var arr=S.data[SCHEMA[d.sheet].key];d.objs.forEach(function(o){var i=arr.indexOf(o);if(i>=0){arr.splice(i,1);undo.push(function(){arr.splice(Math.min(i,arr.length),0,o)})}})});
  }catch(oe){undo.reverse().forEach(function(f){try{f()}catch(e){}});undo=[]}
  setMsg(fid,'Menyimpan ke penyimpanan online...',false);
  renderAll();
  var done=[];
  try{
    var m=await getMcp();
    if(!m)throw{code:'capability_disabled'};
    var pre=null;
    if(m.batch&&!S.noBatch){
      try{pre=await commitBatch(m,spec,done)}
      catch(be){if(/tidak dikenal/i.test(String(be&&be.message))){S.noBatch=true;pre=null;done.length=0}else throw be}
    }
    if(!pre){
    for(var i=0;i<spec.appends.length;i++){await appendObjs(m,spec.appends[i][0],spec.appends[i][1]);done.push(spec.appends[i][0])}
    for(var j=0;j<spec.updates.length;j++){
      var u=spec.updates[j],ix=S.idx[u.sheet];
      if(!ix||!u.obj._row)throw{code:'tool_error',message:'Baris di sheet '+u.sheet+' tidak ditemukan'};
      if(ix[u.field]===undefined)throw{code:'tool_error',message:'Kolom untuk '+u.field+' belum ada di sheet '+u.sheet+'. Tambahkan judul kolomnya di baris 1.'};
      await call(m,'update_values',{spreadsheetId:S.sheetId,range:sheetRef(u.sheet)+'!'+colLetter(ix[u.field])+u.obj._row,values:[[cellOut(SCHEMA[u.sheet].cols.filter(function(c){return c[1]===u.field})[0][2],u.value)]]});
      if(done.indexOf(u.sheet)<0)done.push(u.sheet);
    }
    for(var k=0;k<spec.deletes.length;k++){
      var dd=spec.deletes[k],ix2=S.idx[dd.sheet];
      if(!ix2)throw{code:'tool_error',message:'Sheet '+dd.sheet+' belum siap.'};
      var cs=Object.keys(ix2).map(function(f){return ix2[f]}),lo=Math.min.apply(null,cs),hi=Math.max.apply(null,cs);
      for(var q=0;q<dd.objs.length;q++){
        if(!dd.objs[q]._row)throw{code:'tool_error',message:'Baris di sheet '+dd.sheet+' tidak ditemukan'};
        var blank=[];for(var z=lo;z<=hi;z++)blank.push('');
        await call(m,'update_values',{spreadsheetId:S.sheetId,range:sheetRef(dd.sheet)+'!'+colLetter(lo)+dd.objs[q]._row+':'+colLetter(hi)+dd.objs[q]._row,values:[blank]});
      }
      if(done.indexOf(dd.sheet)<0)done.push(dd.sheet);
    }
    }
    setMsg(fid,spec.ok+' Tersimpan di sheet '+done.join(', ')+'.',false);
    logCommit(spec);
    if(spec.after)spec.after();
  }catch(err){
    undo.reverse().forEach(function(f){try{f()}catch(e){}});
    setMsg(fid,(isAmbiguous(err)?'Hasil penyimpanan belum pasti, periksa sheet sebelum mencoba lagi. ':'')+errMsg(err)+(done.length?' Sudah tersimpan: '+done.join(', ')+'.':''),true);
  }finally{S.busy=false;S._inCommit=false}
  var keep=S.msg[fid];
  var touched=[];spec.appends.forEach(function(a){touched.push(a[0])});spec.updates.forEach(function(u){touched.push(u.sheet)});spec.deletes.forEach(function(d){touched.push(d.sheet)});
  await loadAll(true,touched.filter(function(n,i){return touched.indexOf(n)===i}),pre);
  S.msg[fid]=keep;renderAll();
}
function nextNo(list,field,defPrefix,w){
  var max=0,prefix=defPrefix,width=w;
  list.forEach(function(x){var m=String(x[field]).match(/^(.*?)(\d+)$/);if(m){var n=parseInt(m[2],10);if(n>=max){max=n;prefix=m[1];width=m[2].length}}});
  return prefix+pad(max+1,width);
}
function jLines(tgl,ket,lines){
  var no=nextNo(S.data.jurnal,'no','JU-',4);
  return lines.filter(function(l){return l[1]||l[2]}).map(function(l){return{tgl:tgl,no:no,ket:ket,akun:l[0],debit:l[1],kredit:l[2]}});
}

/* ---------- akuntansi: bantuan tampilan ---------- */
function akunList(){return(S.data.akun.length?S.data.akun:defaultAkun()).slice().sort(function(a,b){return a.kode<b.kode?-1:a.kode>b.kode?1:0})}
function accName(k){return acct(acctMap(S.data.akun),k).nama}
function acctOptions(sel,filter){return akunList().filter(filter||function(){return true}).map(function(a){return'<option value="'+esc(a.kode)+'"'+(a.kode===sel?' selected':'')+'>'+esc(a.kode+' - '+a.nama)+'</option>'}).join('')}
function cashOptions(){return cashAccts(S.data.akun).map(function(a){return'<option value="'+esc(a.kode)+'">'+esc(a.nama)+'</option>'}).sort(function(x,y){return/value="1200"/.test(x)?-1:/value="1200"/.test(y)?1:0}).join('')}
function balAll(){return glBal(S.data.jurnal,null,addDays(TODAY,1))}
function balOf(b,k){return b[k]?b[k].d-b[k].k:0}
function plBetween(from,to){
  var am=acctMap(S.data.akun),b=glBal(S.data.jurnal,from,to),p=0,h=0,x=0;
  Object.keys(b).forEach(function(k){var a=acct(am,k),v=nat(a,b[k]);if(a.tipe==='Pendapatan')p+=v;else if(a.tipe==='HPP')h+=v;else if(a.tipe==='Beban')x+=v});
  return{pend:p,hpp:h,beban:x,laba:p-h-x};
}

/* ---------- periode dan filter ---------- */
function range(){
  var y=TODAY.getFullYear(),m=TODAY.getMonth(),end=addDays(TODAY,1);
  if(S.period==='bulan')return[new Date(y,m,1),end];
  if(S.period==='bulanlalu')return[new Date(y,m-1,1),new Date(y,m,1)];
  if(S.period==='3bulan')return[new Date(y,m-2,1),end];
  if(S.period==='tahun')return[new Date(y,0,1),end];
  if(S.period==='kustom'){
    var a=pdate(S.from)||new Date(y,m,1),b=pdate(S.to)||TODAY;
    if(b<a){var tmp=a;a=b;b=tmp}
    return[a,addDays(b,1)];
  }
  return[null,end];
}
function prevRange(){
  if(S.period==='kustom'){var rc=range(),len=diffDays(rc[1],rc[0]);return[addDays(rc[0],-len),rc[0]]}
  var r=range(),n=S.period==='bulan'||S.period==='bulanlalu'?1:S.period==='3bulan'?3:S.period==='tahun'?12:0;
  if(!n)return null;
  return[shiftM(r[0],-n),shiftM(r[1],-n)];
}
function periodName(){if(S.period==='kustom'){var r=range();return fd(r[0])+' s.d. '+fd(addDays(r[1],-1))}return{bulan:'Bulan ini',bulanlalu:'Bulan lalu',"3bulan":'3 bulan terakhir',tahun:'Tahun ini',semua:'Semua data'}[S.period]}
function inR(d,r){return(!r[0]||d>=r[0])&&(!r[1]||d<r[1])}
function qmatch(){var q=S.q.trim().toLowerCase();if(!q)return true;var s=Array.prototype.slice.call(arguments).join(' ').toLowerCase();return s.indexOf(q)>=0}
function salesIn(r,ignoreCat,withRetur){return S.data.penjualan.filter(function(x){return(withRetur||x.status!=='Retur')&&inR(x.tgl,r)&&(ignoreCat||!S.cat||x.kategori===S.cat)&&qmatch(x.faktur,x.pelanggan,x.produk,x.kategori)})}
function kasIn(r){return S.data.kas.filter(function(x){return inR(x.tgl,r)&&qmatch(x.ket,x.akun,x.jenis)})}
function sum(a,f){return sumArr(a,f)}
function hppMap(){var m={};S.data.stok.forEach(function(s){m[s.nama]=s.hpp});return m}
function margin(sales){var h=hppMap(),rev=0,cost=0;sales.forEach(function(x){if(h[x.produk]!=null){rev+=x.total;cost+=x.qty*h[x.produk]}});return rev>0?(rev-cost)/rev:null}
function late(p){return diffDays(TODAY,p.jatuhTempo)}
function categories(){var set={};S.data.penjualan.concat(S.data.stok).forEach(function(x){if(x.kategori)set[x.kategori]=1});return Object.keys(set).sort()}
function catColor(c){var i=categories().indexOf(c);return'var(--c'+((i<0?0:i)%3+1)+')'}
function stokStatus(s){return s.stok<=0?['Habis','crit']:s.stok<=s.min?['Menipis','warn']:['Aman','ok']}
function repOpts(kind){var r=range();return{rek:S.kbRek||'all',from:r[0],to:r[1],today:TODAY,tax:S.tax,akun:kind==='bukubesar'&&S.tab==='bukubesar'?S.glAkun:S.rptAkun,kode:S.kartuKode||(S.data.stok[0]&&S.data.stok[0].kode)||'',gudang:S.kartuGud||'all',gran:S.rekapGran,brand:(groupOf(S.tab).id==='marketing'||S.tab==='jualbrand')?S.fx.brand:'',platform:groupOf(S.tab).id==='marketing'?S.fx.platform:'',kurir:groupOf(S.tab).id==='paket'?S.fx.kurir:''}}

/* ---------- komponen ---------- */
function chip(t,c){return'<span class="chip '+(c||'')+'">'+esc(t)+'</span>'}
function deltaChip(cur,prev,label){
  if(prev==null||prev<=0)return'<span>'+esc(label||'')+'</span>';
  var d=(cur-prev)/prev,up=d>=0;
  return'<span class="chip '+(up?'ok':'crit')+'">'+(up?'+':'−')+dec(Math.abs(d)*100)+'%</span><span>'+esc(label)+'</span>';
}
function vchart(buckets,o){
  o=o||{};
  var h=o.h||190,every=o.every||1;
  var max=niceMax(Math.max.apply(null,buckets.map(function(b){return b.v}).concat([0])));
  var cols=buckets.map(function(b){return'<button type="button" class="col'+(b.neg?' n':'')+'" style="--v:'+(b.v/max*100).toFixed(2)+'%" data-tip="'+esc(b.tip+' · '+rp(b.real!=null?b.real:b.v))+'" aria-label="'+esc(b.tip+', '+rp(b.real!=null?b.real:b.v))+'"></button>'}).join('');
  var xs=buckets.map(function(b,i){return'<span>'+((i%every===0||i===buckets.length-1)&&(buckets.length-1-i>=every/2||i===buckets.length-1)?esc(b.label):'')+'</span>'}).join('');
  var total=sum(buckets,function(b){return b.v});
  return'<div class="vchart" style="--h:'+h+'px;--gap:'+(buckets.length>20?2:4)+'px">'+
    '<div class="yaxis"><span style="top:0">'+axisFmt(max)+'</span><span style="top:50%">'+axisFmt(max/2)+'</span><span style="top:100%">0</span></div>'+
    '<div class="plot"><div class="gl" style="top:0"></div><div class="gl" style="top:50%"></div><div class="gl" style="top:100%"></div><div class="cols">'+cols+'</div></div>'+
    '<div class="xaxis">'+xs+'</div>'+
    '<p class="readout" aria-live="polite" data-default="'+esc(o.readout||'')+'">'+esc(o.readout||('Total '+rp(total)))+'</p></div>';
}
function hbars(items,o){
  o=o||{};
  if(!items.length)return'<p class="empty">'+esc(o.empty||'Belum ada data pada filter ini.')+'</p>';
  var max=Math.max.apply(null,items.map(function(i){return i.v}).concat([1]));
  return'<ul class="hbars">'+items.map(function(i){
    var inner='<span class="hl">'+esc(i.l)+'</span><span class="hv">'+esc(i.t)+'</span><span class="track"><i style="width:'+Math.max(0,i.v/max*100).toFixed(1)+'%;background:'+(i.c||'var(--c1)')+'"></i></span>';
    return'<li>'+(o.click?'<button type="button" class="hrow'+(S.cat===i.l?' on':'')+'" data-cat="'+esc(i.l)+'" aria-pressed="'+(S.cat===i.l)+'">'+inner+'</button>':'<div class="hrow">'+inner+'</div>')+'</li>';
  }).join('')+'</ul>';
}
function table(tbl,cols,rows,opt){
  opt=opt||{};
  var st=S.sort[tbl]||(S.sort[tbl]={k:cols[0].k,d:1}),col=cols.find(function(c){return c.k===st.k})||cols[0];
  var sorted=opt.nosort?rows:rows.map(function(r){var k=col.v(r);return{r:r,k:(k instanceof Date||typeof k==='number')?+k:String(k)}}).sort(function(x,y){
    var c=(typeof x.k==='number'&&typeof y.k==='number')?x.k-y.k:TBLCOL.compare(String(x.k),String(y.k));
    return c*st.d;
  }).map(function(z){return z.r});
  var lim=S.limit[tbl]||50,shown=sorted.slice(0,lim);
  var head=cols.map(function(c){
    if(opt.nosort||c.ns)return'<th scope="col" class="ns '+(c.al||'')+'">'+esc(c.l)+'</th>';
    var on=c.k===st.k;
    return'<th scope="col" class="'+(c.al||'')+'" aria-sort="'+(on?(st.d>0?'ascending':'descending'):'none')+'"><button type="button" class="thb" data-sort="'+tbl+'|'+c.k+'">'+esc(c.l)+'<span aria-hidden="true">'+(on?(st.d>0?'↑':'↓'):'')+'</span></button></th>';
  }).join('');
  var body=shown.map(function(r){
    return'<tr'+(opt.rowCls&&opt.rowCls(r)?' class="'+opt.rowCls(r)+'"':'')+'>'+cols.map(function(c){return'<td class="'+(c.al||'')+(c.n?' n':'')+(c.nw?' nw':'')+(c.dim?' dim':'')+'">'+(c.f?c.f(r):esc(c.v(r)))+'</td>'}).join('')+'</tr>';
  }).join('');
  if(!body)body='<tr><td colspan="'+cols.length+'" class="empty">'+esc(opt.empty||'Tidak ada data yang cocok dengan filter.')+'</td></tr>';
  return'<div class="tbl"><table><thead><tr>'+head+'</tr></thead><tbody>'+body+'</tbody></table></div>'+
    (sorted.length>lim?'<button type="button" class="btn more" data-more="'+tbl+'">Tampilkan '+Math.min(50,sorted.length-lim)+' lagi ('+(sorted.length-lim)+' tersisa)</button>':'');
}
function inp(id,label,attrs,cls){return'<label for="'+id+'"'+(cls?' class="'+cls+'"':'')+'>'+esc(label)+'<input id="'+id+'" '+(attrs||'')+'></label>'}
function sel(id,label,opts,cls){return'<label for="'+id+'"'+(cls?' class="'+cls+'"':'')+'>'+esc(label)+'<select id="'+id+'">'+opts+'</select></label>'}
function formCard(id,title,inner,btn,hint,cls){
  var m=S.msg[id];
  return'<section class="card '+(cls||'s12')+'"><h2>'+esc(title)+'</h2><form class="form-grid" id="'+id+'" data-form="'+id+'">'+inner+(btn===null?'':'<button class="btn primary" type="submit"'+(S.busy?' disabled':'')+'>'+esc(btn)+'</button>')+'</form>'+
    (hint?'<p class="hint" style="margin-top:8px">'+esc(hint)+'</p>':'')+'<p class="msg'+(m&&m.err?' err':'')+'" data-for="'+id+'" style="margin-top:8px">'+esc(m?m.t:'')+'</p></section>';
}
function dlBtns(kind){return'<div class="actions"><button type="button" class="btn sm" data-dl="pdf|'+kind+'">Unduh PDF</button><button type="button" class="btn sm" data-dl="csv|'+kind+'">Unduh CSV</button></div>'}
function signMeta(){return{logo:getSet('logo'),company:S.company,addr:companyAddr(),printedAt:fd(TODAY)+' '+hhmm(new Date()),sign:{buat:S.signBuat,mgr:S.signMgr,gm:S.signGm}}}
function signHtml(rep){
  return'<div class="sign"><div class="signh">Pengesahan</div><div class="signg">'+signLabels(rep,signMeta()).map(function(x){return'<div class="signb"><span>'+esc(x.lbl)+'</span><b>'+esc(x.role)+'</b><i></i><em>'+(x.name?esc(x.name):'(&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;)')+'</em><small>'+(x.tgl?'Tanggal: '+esc(x.tgl):'Tanggal: ____ / ____ / ________')+'</small></div>'}).join('')+'</div></div>';
}
function reportHtml(rep){
  return'<div class="paper"><div class="pkop"><img class="phlogo" alt="" src="'+esc(getSet('logo')||LOGO_BAWAAN)+'"><div class="pkt"><div class="ph" id="phName">'+esc(S.company)+'</div>'+(companyAddr().length?'<p class="sub">'+esc(companyAddr().join('  |  '))+'</p>':'')+'</div></div><div class="ptitle"><h2 class="rt">'+esc(rep.title)+'</h2><p class="sub">'+esc(rep.subtitle)+'</p></div>'+rkHtml(rep)+(rep.charts||[]).map(function(c){return'<div class="rchart"><h3 style="margin:10px 0 4px">'+esc(c.title)+'</h3>'+chartHtml(c)+'</div>'}).join('')+
    rep.sections.map(function(sec){
      return'<div>'+(sec.heading?'<h3 style="margin-bottom:6px">'+esc(sec.heading)+'</h3>':'')+'<div class="tbl"><table class="rtbl"><thead><tr>'+sec.head.map(function(h,i){return'<th class="'+(sec.align[i]==='r'?'r':'')+'">'+esc(h)+'</th>'}).join('')+'</tr></thead><tbody>'+
      sec.rows.map(function(r){return'<tr class="'+(r.b?'b ':'')+(r.rule?'rule ':'')+(r.fill?'fill':'')+'">'+r.c.map(function(c,i){return'<td class="'+(sec.align[i]==='r'?'r':'')+'"'+(i===0&&r.ind?' style="padding-left:'+(10+r.ind*14)+'px"':'')+'>'+esc(c)+'</td>'}).join('')+'</tr>'}).join('')+'</tbody></table></div></div>';
    }).join('')+(rep.notes.length?'<div class="notes">'+rep.notes.map(function(n){return'<p>'+esc(n)+'</p>'}).join('')+'</div>':'')+clHtml(rep)+signHtml(rep)+'</div>';
}
function kpi(l,v,s,neg){return'<div class="kpi"><div class="l">'+esc(l)+'</div><div class="v'+(neg?' neg':'')+'">'+v+'</div><div class="s">'+(s||'')+'</div></div>'}

/* ---------- navigasi dan kerangka ---------- */
function renderStatus(){
  var c=S.conn,h;
  if(c.state==='loading')h='<span class="chip"><span class="dot"></span>Memuat…'+(S.loadNote?' '+esc(S.loadNote):'')+'</span>';
  else if(c.state==='ok')h='<span class="chip ok" title="'+esc(S.title)+'"><span class="dot"></span>Terhubung · '+hhmmss(c.at)+'</span>'+(c.stale?' <span class="chip warn">Gagal menyegarkan</span>':'');
  else if(c.state==='error')h='<span class="chip crit"><span class="dot"></span>Gagal terhubung</span>';
  else h='<span class="chip warn"><span class="dot"></span>Belum terhubung</span>';
  if(access().admin||(S.auth&&S.auth.isOwner))h='<a href="#setdb" class="srclink" title="Buka Pengaturan > Database">'+h+'</a>';
  $('srcChip').innerHTML=h;
  renderUserChip();
  $('srcSummary').textContent=c.state==='ok'?'Dibaca dari '+S.title:'Hubungkan Google Sheets untuk memakai data sendiri';
}
function renderSource(){
  renderStatus();
  var c=S.conn,a='';
  if(c.state==='ok'||(c.state==='error'&&S.sheetId)){
    a+='<button type="button" class="btn" data-act="reload"'+(S.busy?' disabled':'')+'>Muat ulang</button>';
    if(c.state==='ok'){
      if(S.confirmSeed)a+='<span class="hint">Membuat sheet yang belum ada beserta judul kolomnya, tanpa data. Sheet yang sudah berisi tidak ditimpa. Lanjutkan?</span><button type="button" class="btn primary" data-act="seed-yes"'+(S.busy?' disabled':'')+'>Ya, siapkan</button><button type="button" class="btn" data-act="seed-no">Batal</button>';
      else a+='<button type="button" class="btn" data-act="seed"'+(S.busy?' disabled':'')+'>Siapkan sheet kosong</button>';
      if(S.confirmClear)a+='<span class="hint">Menghapus ISI semua sheet data (judul kolom, Pengguna, dan Akun tetap). Ketik KOSONGKAN untuk melanjutkan.</span><input id="clrWord" class="clrw" autocomplete="off" placeholder="KOSONGKAN"><button type="button" class="btn crit" data-act="clear-yes"'+(S.busy?' disabled':'')+'>Hapus isi</button><button type="button" class="btn" data-act="clear-no">Batal</button>';
      else a+='<button type="button" class="btn" data-act="clear"'+(S.busy?' disabled':'')+'>Kosongkan data</button>';
    }
    a+='<button type="button" class="btn" data-act="disconnect">Putuskan</button>';
    a+=migrasiBtn();
  }
  $('connActions').innerHTML=a;
  var msg='';
  if(S.connMsg)msg+='<p class="'+(c.state==='error'?'err':'')+'">'+esc(S.connMsg)+'</p>';
  if(c.state==='demo'&&!S.connMsg)msg+='<p>Belum terhubung, jadi dasbor kosong. Buat Google Sheets kosong, tempel tautannya di atas, lalu pilih "Siapkan sheet kosong" untuk membuat sheet Penjualan, Piutang, Stok, Kas, Pembelian, Akun, Jurnal, Aset, Anggaran, Pajak, Mutasi, Pemasok, PO, Persetujuan, Pengguna, Paket, Lacak, Brand, Target, dan Iklan.</p>';
  if(c.state==='ok'&&c.stale)msg+='<p class="err">'+esc(c.stale)+' Data yang tampil adalah hasil muat terakhir.</p>';
  if(c.state==='ok'&&S.missing.length)msg+='<p>Sheet belum ada: <b>'+esc(S.missing.join(', '))+'</b>. Pilih "Siapkan sheet kosong" untuk membuatnya.</p>';
  if(c.state==='ok'&&S.problems.length)msg+='<ul>'+S.problems.map(function(p){return'<li>'+esc(p)+'</li>'}).join('')+'</ul>';
  $('connMsg').innerHTML=msg;
  $('connBtn').disabled=S.busy;
}
function fillControls(){
  var cats=categories(),s=$('fCat'),cur=S.cat;
  s.innerHTML='<option value="">Semua kategori</option>'+cats.map(function(c){return'<option value="'+esc(c)+'">'+esc(c)+'</option>'}).join('');
  if(cats.indexOf(cur)<0){S.cat='';cur=''}
  s.value=cur;
}
function xDefs(tab){
  var g=groupOf(tab).id,d=[];
  if(g==='marketing'){d.push({k:'brand',l:'Brand',all:'Semua brand',o:brandNames()});if(tab==='mkiklan'||tab==='mkkinerja')d.push({k:'platform',l:'Platform',all:'Semua platform',o:PLATFORM})}
  else if(tab==='pkkirim'){var pgr=S.data.pengiriman||[],cl2={};pgr.forEach(function(x){if(x.cs)cl2[x.cs]=1});d.push({k:'cs',l:'CS',all:'Semua CS',o:Object.keys(cl2).sort()},{k:'stp',l:'Status paket',all:'Semua status',o:PK_ST})}
  else if(tab==='pkcair'){var pcr=S.data.pencairan||[],pkm=kabMap(pcr),cl={};pcr.forEach(function(x){if(x.cs)cl[x.cs]=1});d.push({k:'cs',l:'CS',all:'Semua CS',o:Object.keys(cl).sort()},{k:'kab',l:'Kabupaten',all:'Semua kabupaten',o:Object.keys(pkm).map(function(k){return pkm[k]}).sort()})}
  else if(g==='paket'&&['pkdash','pkdaftar','pkkurir','pkretur'].indexOf(tab)>=0){var kl=KURIR_AKTIF.slice();S.data.paket.forEach(function(p){if(p.kurir&&kl.indexOf(p.kurir)<0)kl.push(p.kurir)});d.push({k:'kurir',l:'Kurir',all:'Semua kurir',o:kl})}
  else if(g==='warehouse'&&['terima','keluar','transfer','opname'].indexOf(tab)>=0)d.push({k:'gudang',l:'Gudang',all:'Semua gudang',o:gudangList(S.data)});
  else if(tab==='penjualan'||tab==='jualbrand')d.push({k:'brand',l:'Brand',all:'Semua brand',o:brandNames()});
  return d;
}
function renderNav(){
  var g=groupOf(S.tab);
  var A0=access(),VG=visibleGroups();
  var cb=$('crumb');if(cb){var tl=(g.tabs.find(function(t){return t[0]===S.tab})||g.tabs[0])[1];cb.innerHTML='<small>'+esc(g.l)+'</small><h2>'+esc(tl)+'</h2>'}
  $('groups').innerHTML=sbHtml(VG,g,false);
  renderBnav(VG,g);
  if(!canGroup(g.id)){$('groups').innerHTML=sbHtml(VG,g,true);$('tabs').innerHTML='';$('tabs').hidden=true;$('filters').hidden=true;return}
  $('tabs').innerHTML=tabsHtml(g,S.tab);
  $('tabs').hidden=gtabs(g).length<2;
  var f=TF[S.tab]||'';
  $('segPer').hidden=f.indexOf('p')<0;
  var cr=$('customRange');cr.hidden=!(f.indexOf('p')>=0&&S.period==='kustom');
  if(!cr.hidden){var rr=range();if(document.activeElement!==$('fFrom'))$('fFrom').value=iso(rr[0]);if(document.activeElement!==$('fTo'))$('fTo').value=iso(addDays(rr[1],-1))}
  var xd=f.indexOf('x')>=0?xDefs(S.tab):[];
  $('xFilters').innerHTML=xd.map(function(d){if(d.o.indexOf(S.fx[d.k])<0)S.fx[d.k]='';return'<label for="fx_'+d.k+'">'+esc(d.l)+'<select id="fx_'+d.k+'"><option value="">'+esc(d.all)+'</option>'+d.o.map(function(o){return'<option'+(o===S.fx[d.k]?' selected':'')+'>'+esc(o)+'</option>'}).join('')+'</select></label>'}).join('');
  $('lblCat').hidden=f.indexOf('c')<0;$('lblQ').hidden=f.indexOf('q')<0;$('filters').hidden=!f;
  Array.prototype.forEach.call(document.querySelectorAll('[data-period]'),function(b){b.setAttribute('aria-pressed',String(b.dataset.period===S.period))});
}

/* Isi dengan ID Google Sheets perusahaan agar semua pengguna langsung ke layar masuk. */
var SHEET_TETAP='';
/* Isi dengan alamat Web App Apps Script (…/exec) untuk versi GitHub Pages. */
var OLD_APPS_URL='https://script.google.com/macros/s/AKfycbzdQVCjhcEFgHPyDNQutQV3QPTSUVshCBvnNrZVZ-nMi6RPGefAsU4uzNFOMLpq8jMJ/exec';
/* Penyimpanan utama: Supabase (kunci publik 'publishable', aman ditaruh di halaman; data dilindungi login server). */
var APPS_URL='https://hfauegzslitcvkptvcek.supabase.co',APPS_KEY='sb_publishable_tR39Hc7cmbj1aG8Q7w7zWg_WBn2XdGb';
var TETAP=SHEET_TETAP||APPS_URL;
/* ---------- Tampilan aplikasi HP ---------- */
var BN_PRI=['executive','umum','finance','pengajuan','persetujuan','accounting','warehouse','purchasing','paket','marketing','pajak','laporan'];
var BN_ICON={sdm:'M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19M10 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM20 19v-1.5a3.5 3.5 0 0 0-2.5-3.35M15 5.2a3 3 0 0 1 0 5.6',ga:'M4 20V8l8-5 8 5v12zM9 20v-6h6v6M8 11h2M14 11h2',mgtarget:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 12.5a.5.5 0 1 0 0-1 .5.5 0 0 0 0 1z',audit:'M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6l8-3zM8.5 12l2.5 2.5 4.5-5',executive:'M3 3h8v10H3zM13 3h8v5h-8zM13 11h8v10h-8zM3 16h8v5H3z',agenda:'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM3 10h18M8 3v4M16 3v4M8 14h2M12 14h2M8 17.5h2',marketplace:'M4 9l1.5-5h13L20 9M4 9v11h16V9M4 9c0 1.7 1.3 2.5 2.7 2.5S9.3 10.7 9.3 9c0 1.7 1.3 2.5 2.7 2.5s2.7-.8 2.7-2.5c0 1.7 1.3 2.5 2.7 2.5S20 10.7 20 9M9.5 20v-5h5v5',fulfillment:'M9 4h6a1 1 0 0 1 1 1v1H8V5a1 1 0 0 1 1-1zM8 6H6a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V7a1 1 0 0 0-1-1h-2M9 13l2 2 4-4M9 18h6',master:'M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6',accounting:'M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2zM5 18a2 2 0 0 1 2-2h12M9 8h6',warehouse:'M3 21V9l9-5 9 5v12M7 21v-7h10v7M7 17.5h10',purchasing:'M3 4h2l2.5 11h10l2-8H7M9 20.2v.01M17 20.2v.01',paket:'M3 8l9-5 9 5v8l-9 5-9-5zM3 8l9 5 9-5M12 13v8',marketing:'M4 10v4h3l7 4V6L7 10zM17 9a4 4 0 0 1 0 6',pajak:'M19 5L5 19M7 8v.01M17 16v.01',pengguna:'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c.5-3.5 3-5 6.5-5s6 1.5 6.5 5M17 5.5a3 3 0 0 1 0 5.5M18 15c2 .4 3.3 1.8 3.5 4',pengaturan:'M4 7h9M17 7h3M4 17h3M11 17h9M15 4v6M9 14v6',laporan:'M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-3',umum:'M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',finance:'M3 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 7l2-3h12v3M16 13.5h2',pengajuan:'M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7',persetujuan:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 12l3 3 5-6',menu:'M4 6h16M4 12h16M4 18h16',x:'M5 5l14 14M19 5L5 19',def:'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z'};
var SB_SEC=[['Ringkasan',['executive','agenda']],['Penjualan dan Marketing',['umum','marketplace','marketing','creative','kol','mgtarget']],['Keuangan, Akuntansi dan Pajak',['finance','accounting','pajak']],['Gudang, Pembelian dan Pengiriman',['purchasing','warehouse','fulfillment','paket']],['Umum dan SDM',['ga','hr','sdm']],['Persetujuan dan Audit',['pengajuan','persetujuan','audit']],['Laporan dan Alat Bantu',['laporan','kalk','ai']],['Sistem',['master','pengguna','pengaturan']]];
function sbHtml(VG,g,plain){
  var out='',used={};
  SB_SEC.forEach(function(sec){
    var L=sec[1].map(function(id){return VG.find(function(x){return x.id===id})}).filter(Boolean);
    if(!L.length)return;out+='<div class="sbsec" aria-hidden="true">'+esc(sec[0])+'</div>';
    L.forEach(function(x){used[x.id]=1;out+=sbLink(x,g,plain)});
  });
  VG.forEach(function(x){if(!used[x.id])out+=sbLink(x,g,plain)});
  return out;
}
function sbLink(x,g,plain){
  var n=x.id==='persetujuan'?S.data.persetujuan.filter(apAktif).length:0;
  return'<a href="#'+(S.last[x.id]||gtabs(x)[0][0])+'"'+(!plain&&x===g?' aria-current="true"':'')+'><i class="sbic">'+bnIcon(x.id)+'</i><span>'+esc(x.l)+'</span>'+(!plain&&n?' <span class="cnt">'+n+'</span>':'')+'</a>';
}
function bnIcon(id){return'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+(BN_ICON[id]||BN_ICON.def)+'"/></svg>'}
function renderBnav(VG,g){
  var el=$('bnav');if(!el)return;
  var pick=BN_PRI.map(function(id){return VG.find(function(x){return x.id===id})}).filter(Boolean).slice(0,4);
  VG.forEach(function(x){if(pick.length<4&&pick.indexOf(x)<0)pick.push(x)});
  var inPick=pick.indexOf(g)>=0;
  el.innerHTML=pick.map(function(x){return'<a href="#'+(S.last[x.id]||gtabs(x)[0][0])+'"'+(x===g?' aria-current="true"':'')+'>'+bnIcon(x.id)+'<span>'+esc(x.id==='pengajuan'?'Pengajuan':x.l)+'</span></a>'}).join('')+
    '<button type="button" data-act="menu-open"'+(!inPick?' aria-current="true"':'')+'>'+bnIcon('menu')+'<span>Menu</span></button>';
}
function renderSheet(){
  var el=$('msheet');if(!el)return;
  if(!S.menuOpen){el.hidden=true;el.innerHTML='';document.body.classList.remove('msopen');return}
  var VG=visibleGroups(),A=access(),nm=A.nama||roleLabel(A)||'';
  el.innerHTML='<div class="msh"><b>Menu</b><button type="button" class="btn sm" data-act="menu-close" aria-label="Tutup menu">Tutup</button></div>'+
    VG.map(function(x){return'<section class="msg2"><a class="mgt" href="#'+(S.last[x.id]||gtabs(x)[0][0])+'">'+bnIcon(x.id)+'<b>'+esc(x.l)+'</b></a><div class="mtabs">'+gtabs(x).map(function(t){return'<a href="#'+t[0]+'"'+(t[0]===S.tab?' aria-current="page"':'')+'>'+esc(t[1])+'</a>'}).join('')+'</div></section>'}).join('')+
    '<section class="msg2"><p class="hint">Pasang seperti aplikasi: buka halaman ini di browser HP, lalu pilih menu browser dan Tambahkan ke layar utama.</p>'+(A.mode==='ok'?'<button type="button" class="btn" data-act="gate-out">Keluar'+(nm?' ('+esc(nm)+')':'')+'</button>':'')+'</section>';
  el.hidden=false;document.body.classList.add('msopen');
}
function labelTables(){
  Array.prototype.forEach.call(document.querySelectorAll('#view .tbl>table:not(.rtbl)'),function(t){
    var hs=Array.prototype.map.call(t.querySelectorAll('thead th'),function(th){return th.textContent.replace(/[\u2191\u2193]/g,'').trim()});
    Array.prototype.forEach.call(t.querySelectorAll('tbody tr'),function(tr){Array.prototype.forEach.call(tr.children,function(td,i){if(hs[i]&&!td.classList.contains('empty'))td.setAttribute('data-label',hs[i])})});
  });
}

/* ---------- Umum ---------- */
function renderKpis(){
  if(!canTab(S.tab)){$('kpis').innerHTML='';return}
  if(S.tab!=='ringkasan'){$('kpis').innerHTML='';return}
  var r=range(),pr=prevRange(),sales=salesIn(r),cur=sum(sales,function(x){return x.total});
  var prev=pr?sum(salesIn(pr),function(x){return x.total}):null,mg=margin(sales);
  var out=S.data.piutang.filter(function(p){return sisaPiut(p)>0}),tot=sum(out,sisaPiut),od=out.filter(function(p){return late(p)>0}),odSum=sum(od,sisaPiut);
  var hut=S.data.pembelian.filter(function(b){return sisaHut(b)>0}),hTot=sum(hut,sisaHut),hOd=hut.filter(function(b){return late(b)>0});
  var inv=sum(S.data.stok,function(s){return s.stok*s.hpp}),low=S.data.stok.filter(function(s){return s.stok<=s.min}).length;
  var k=kasIn(r),masuk=sum(k.filter(function(x){return x.jenis==='Masuk'}),function(x){return x.jumlah}),keluar=sum(k.filter(function(x){return x.jenis==='Keluar'}),function(x){return x.jumlah}),net=masuk-keluar;
  var pl=S.data.jurnal.length?plBetween(r[0],r[1]):null;
  var plabel={bulan:'vs bulan lalu',bulanlalu:'vs bulan sebelumnya',"3bulan":'vs 3 bulan sebelumnya',tahun:'vs tahun lalu',kustom:'vs periode sebelumnya',semua:''}[S.period];
  $('kpis').innerHTML='<div class="kpis">'+
    kpi('Penjualan',rpShort(cur),deltaChip(cur,prev,plabel)+(mg!=null?'<span>Margin kotor '+dec(mg*100)+'%</span>':''))+
    (pl?kpi('Laba sebelum pajak',rpShort(pl.laba),'<span>Dari jurnal · '+(pl.pend?dec(pl.laba/pl.pend*100)+'% pendapatan':'belum ada pendapatan')+'</span>',pl.laba<0):'')+
    kpi('Piutang beredar',rpShort(tot),od.length?'<span class="chip crit">'+rpShort(odSum)+' lewat jatuh tempo</span>':'<span class="chip ok">Tidak ada yang terlambat</span>')+
    kpi('Hutang usaha',rpShort(hTot),hOd.length?'<span class="chip crit">'+hOd.length+' faktur lewat jatuh tempo</span>':'<span class="chip ok">Tidak ada yang terlambat</span>')+
    kpi('Nilai persediaan',rpShort(inv),low?'<span class="chip warn">'+low+' barang perlu diisi</span>':'<span class="chip ok">Semua di atas minimum</span>')+
    kpi('Kas bersih',rpShort(net),'<span>Masuk '+rpShort(masuk)+'</span><span>Keluar '+rpShort(keluar)+'</span>',net<0)+
  '</div>';
}
function trendBuckets(sales,r){
  var b=[],map={},y,m;
  if(r[0]&&(r[1]-r[0])/864e5<=32){
    for(var d=new Date(r[0]);d<r[1];d=addDays(d,1)){var o={key:iso(d),label:String(d.getDate()),tip:d.getDate()+' '+MONTHS[d.getMonth()],v:0};b.push(o);map[o.key]=o}
    sales.forEach(function(x){var o=map[iso(x.tgl)];if(o)o.v+=x.total});
    return b;
  }
  var start=r[0]||S.data.penjualan.reduce(function(mn,x){return!mn||x.tgl<mn?x.tgl:mn},null)||TODAY;
  y=start.getFullYear();m=start.getMonth();
  var ey=TODAY.getFullYear(),em=TODAY.getMonth();
  while(y<ey||(y===ey&&m<=em)){
    var key=y+'-'+pad(m+1),o2={key:key,label:MONTHS[m],tip:MONTHS[m]+' '+y+(y===ey&&m===em?' (berjalan)':''),v:0};
    b.push(o2);map[key]=o2;m++;if(m>11){m=0;y++}
  }
  if(b.length>18)b=b.slice(-18);
  sales.forEach(function(x){var o=map[x.tgl.getFullYear()+'-'+pad(x.tgl.getMonth()+1)];if(o)o.v+=x.total});
  return b;
}
function cashBuckets(){
  var b=[],map={},y=TODAY.getFullYear(),m=TODAY.getMonth()-5;
  for(var i=0;i<6;i++){var d=new Date(y,m+i,1),key=d.getFullYear()+'-'+pad(d.getMonth()+1),o={key:key,label:MONTHS[d.getMonth()],tip:MONTHS[d.getMonth()]+' '+d.getFullYear(),masuk:0,keluar:0};b.push(o);map[key]=o}
  S.data.kas.forEach(function(x){var o=map[x.tgl.getFullYear()+'-'+pad(x.tgl.getMonth()+1)];if(!o)return;if(x.jenis==='Masuk')o.masuk+=x.jumlah;else if(x.jenis==='Keluar')o.keluar+=x.jumlah});
  return b;
}
function cashChart(){
  var b=cashBuckets(),h=170;
  var max=niceMax(Math.max.apply(null,b.map(function(x){return Math.max(x.masuk,x.keluar)}).concat([0])));
  var cols=b.map(function(x){
    var tip=x.tip+' · Masuk '+rp(x.masuk)+' · Keluar '+rp(x.keluar);
    return'<div class="grp"><button type="button" class="col" style="--v:'+(x.masuk/max*100).toFixed(2)+'%" data-tip="'+esc(tip)+'" aria-label="'+esc(x.tip+' masuk '+rp(x.masuk))+'"></button><button type="button" class="col b" style="--v:'+(x.keluar/max*100).toFixed(2)+'%" data-tip="'+esc(tip)+'" aria-label="'+esc(x.tip+' keluar '+rp(x.keluar))+'"></button></div>';
  }).join('');
  var def='Arahkan kursor atau fokus ke batang untuk melihat nilainya.';
  return'<div class="vchart" style="--h:'+h+'px;--gap:10px"><div class="yaxis"><span style="top:0">'+axisFmt(max)+'</span><span style="top:50%">'+axisFmt(max/2)+'</span><span style="top:100%">0</span></div>'+
    '<div class="plot"><div class="gl" style="top:0"></div><div class="gl" style="top:50%"></div><div class="gl" style="top:100%"></div><div class="cols">'+cols+'</div></div>'+
    '<div class="xaxis">'+b.map(function(x){return'<span>'+esc(x.label)+'</span>'}).join('')+'</div><p class="readout" aria-live="polite" data-default="'+def+'">'+def+'</p></div>'+
    '<div class="legend"><span><i style="background:var(--c1)"></i>Masuk</span><span><i style="background:var(--c3)"></i>Keluar</span></div>';
}
function agingBars(items){
  var ag=[0,0,0,0];
  items.forEach(function(x){var l=x.l;ag[l<=0?0:l<=30?1:l<=60?2:3]+=x.s});
  return hbars([{l:'Belum jatuh tempo',c:'var(--ok)'},{l:'Terlambat 1-30 hari',c:'var(--warn)'},{l:'Terlambat 31-60 hari',c:'var(--crit)'},{l:'Terlambat > 60 hari',c:'var(--crit)'}].map(function(x,i){x.v=ag[i];x.t=rpShort(ag[i]);return x}));
}
/* ---------- Ringkasan Executive: skor kesehatan, insight otomatis, ringkasan per divisi ---------- */
function exCtx(){
  var D=S.data,r=range(),pr=prevRange();
  function tot(a){return sum(a,function(x){return x.total})}
  var sl=D.penjualan.filter(function(x){return x.status!=='Retur'&&inR(x.tgl,r)}),cur=tot(sl);
  var slP=pr?D.penjualan.filter(function(x){return x.status!=='Retur'&&inR(x.tgl,pr)}):null,prev=slP?tot(slP):null;
  var fk={};sl.forEach(function(x){fk[x.faktur]=1});
  var hasGL=D.jurnal.length>0,pl=hasGL?plBetween(r[0],r[1]):null,plP=(hasGL&&pr)?plBetween(pr[0],pr[1]):null;
  var bl=balAll(),kas=sum(cashAccts(D.akun),function(a){return balOf(bl,a.kode)});
  var out=D.piutang.filter(function(p){return sisaPiut(p)>0}),pTot=sum(out,sisaPiut),pOd=out.filter(function(p){return late(p)>0}),pOdT=sum(pOd,sisaPiut);
  var hut=D.pembelian.filter(function(b){return sisaHut(b)>0}),hTot=sum(hut,sisaHut),hOd=hut.filter(function(b){return late(b)>0});
  var h30=sum(hut.filter(function(b){return b.jatuhTempo&&diffDays(b.jatuhTempo,TODAY)<=30}),sisaHut);
  var inv=sum(D.stok,function(s){return s.stok*s.hpp}),low=D.stok.filter(function(s){return s.min>0&&s.stok<=s.min});
  var kasP=D.kas.filter(function(x){return inR(x.tgl,r)}),kIn=sum(kasP.filter(function(x){return x.jenis==='Masuk'}),function(x){return x.jumlah}),kOut=sum(kasP.filter(function(x){return x.jenis==='Keluar'}),function(x){return x.jumlah});
  var k90=sum(D.kas.filter(function(x){return x.jenis==='Keluar'&&x.tgl>addDays(TODAY,-90)&&x.tgl<=TODAY}),function(x){return x.jumlah}),burn=k90/3;
  var rtX=glCalc(D,{from:r[0],to:r[1]}),rate=rtX.tS?rtX.tR/rtX.tS:0;
  var byK={},byC={},byS={};sl.forEach(function(x){byK[x.kategori]=(byK[x.kategori]||0)+x.total;byC[x.pelanggan]=(byC[x.pelanggan]||0)+x.total;var k=x.sales||'Tanpa nama sales';byS[k]=(byS[k]||0)+x.total});
  function top(m){var k=Object.keys(m).sort(function(a,b){return m[b]-m[a]})[0];return k?{n:k,v:m[k],p:cur?m[k]/cur:0}:null}
  var ik=D.iklan.filter(function(x){return inR(x.tgl,r)}),ikS=sum(ik,function(x){return x.spend}),ikO=sum(ik,function(x){return x.omz});
  var saldoIk=sum(PLATFORM,function(p){var o=saPlat(p);return o.dep>0?o.saldo:0});
  var mg=margin(sl),mgP=slP?margin(slP):null;
  return{D:D,r:r,pr:pr,sl:sl,cur:cur,prev:prev,nFak:Object.keys(fk).length,pl:pl,plP:plP,kas:kas,out:out,pTot:pTot,pOd:pOd,pOdT:pOdT,hut:hut,hTot:hTot,hOd:hOd,h30:h30,inv:inv,low:low,kIn:kIn,kOut:kOut,burn:burn,rtX:rtX,rate:rate,tK:top(byK),tC:top(byC),tS:top(byS),byS:byS,ikS:ikS,ikO:ikO,saldoIk:saldoIk,mg:mg,mgP:mgP,hasGL:hasGL};
}
function exScore(c){
  function cl(x){return Math.max(0,Math.min(1,x))}
  var parts=[];
  if(c.pl&&c.pl.pend>0)parts.push({n:'Profitabilitas',w:25,s:cl((c.pl.laba/c.pl.pend)/0.12)});
  if(c.hTot>0||c.kas!==0)parts.push({n:'Likuiditas',w:25,s:c.hTot>0?cl(c.kas/c.hTot):(c.kas>0?1:0)});
  if(c.pTot>0)parts.push({n:'Penagihan',w:20,s:cl(1-(c.pOdT/c.pTot)*2)});
  if(c.D.stok.length)parts.push({n:'Persediaan',w:15,s:cl(1-(c.low.length/c.D.stok.length)*2.5)});
  if(c.rtX.tS>0)parts.push({n:'Pengiriman',w:15,s:cl(1-c.rate/0.1)});
  var w=sum(parts,function(p){return p.w}),sc=w?Math.round(sum(parts,function(p){return p.s*p.w})/w*100):null;
  return{score:sc,parts:parts};
}
function exInsights(c){
  var L=[];function add(lv,t,x,tab){L.push({lv:lv,t:t,x:x,tab:tab})}
  var pn=periodName();
  if(c.prev!=null&&c.prev>0){
    var d=(c.cur-c.prev)/c.prev;
    if(d<=-0.1)add('crit','Penjualan turun '+dec(Math.abs(d)*100)+'%','Total '+rpShort(c.cur)+' dibanding '+rpShort(c.prev)+' pada periode pembanding. Tinjau kategori dan sales yang melemah.','jualbrand');
    else if(d>=0.1)add('ok','Penjualan naik '+dec(d*100)+'%','Total '+rpShort(c.cur)+' dibanding '+rpShort(c.prev)+' pada periode pembanding.','penjualan');
    else add('info','Penjualan stabil ('+(d>=0?'+':'−')+dec(Math.abs(d)*100)+'%)','Total '+rpShort(c.cur)+' dari '+c.nFak+' faktur.','penjualan');
  }else if(c.cur>0)add('info','Penjualan '+rpShort(c.cur),c.nFak+' faktur pada '+pn+'. Belum ada periode pembanding.','penjualan');
  if(S.period==='bulan'&&c.cur>0){
    var dm=new Date(TODAY.getFullYear(),TODAY.getMonth()+1,0).getDate(),el=TODAY.getDate();
    if(el<dm&&el>=3){var pj=c.cur/el*dm;add('info','Proyeksi akhir bulan '+rpShort(pj),'Berdasarkan rata-rata '+rpShort(c.cur/el)+' per hari selama '+el+' hari berjalan'+(c.prev>0?', '+(pj>=c.prev?'di atas':'di bawah')+' bulan lalu ('+rpShort(c.prev)+').':'.'),'penjualan')}
  }
  if(c.mg!=null&&c.mgP!=null){
    var dm2=(c.mg-c.mgP)*100;
    if(dm2<=-2)add('warn','Margin kotor turun '+dec(Math.abs(dm2))+' poin','Sekarang '+dec(c.mg*100)+'% dari '+dec(c.mgP*100)+'%. Cek harga pokok atau diskon besar.','margin');
    else if(dm2>=2)add('ok','Margin kotor membaik '+dec(dm2)+' poin','Sekarang '+dec(c.mg*100)+'% dari '+dec(c.mgP*100)+'%.','margin');
  }
  if(c.pl&&c.pl.pend>0){
    var lm=c.pl.laba/c.pl.pend;
    if(c.pl.laba<0)add('crit','Usaha merugi pada periode ini','Rugi '+rpShort(-c.pl.laba)+' (beban dan HPP melebihi pendapatan). Periksa beban terbesar di Laba Rugi.','labarugi');
    else if(lm<0.05)add('warn','Laba tipis ('+dec(lm*100)+'% dari pendapatan)','Laba sebelum pajak '+rpShort(c.pl.laba)+'. Ruang untuk guncangan biaya sangat kecil.','labarugi');
    else add('ok','Laba sehat ('+dec(lm*100)+'% dari pendapatan)','Laba sebelum pajak '+rpShort(c.pl.laba)+'.','labarugi');
  }
  if(c.tK&&c.tK.p>=0.5&&c.cur>0)add('warn','Penjualan terkonsentrasi di satu kategori','Kategori '+c.tK.n+' menyumbang '+dec(c.tK.p*100)+'% penjualan. Pertimbangkan diversifikasi.','jualbrand');
  if(c.tC&&c.tC.p>=0.3&&c.cur>0)add('warn','Ketergantungan pada satu pelanggan','Pelanggan '+c.tC.n+' menyumbang '+dec(c.tC.p*100)+'% penjualan.','pelanggan');
  if(c.pTot>0){
    var sh=c.pOdT/c.pTot;
    if(sh>=0.25)add('crit','Piutang terlambat '+dec(sh*100)+'% dari total','Terlambat '+rpShort(c.pOdT)+' dari '+rpShort(c.pTot)+' ('+c.pOd.length+' faktur). Jalankan penagihan di menu Penagihan.','penagihan');
    else if(c.pOd.length)add('warn','Ada '+c.pOd.length+' piutang terlambat','Nilai '+rpShort(c.pOdT)+'. Kirim pengingat sebelum menumpuk.','penagihan');
    else add('ok','Tidak ada piutang terlambat','Piutang beredar '+rpShort(c.pTot)+' masih dalam jatuh tempo.','piutang');
  }
  if(c.h30>0){
    if(c.kas<c.h30)add('crit','Kas tidak cukup untuk hutang 30 hari ke depan','Kas '+rpShort(c.kas)+' sedangkan hutang jatuh tempo '+rpShort(c.h30)+'. Percepat penagihan atau jadwalkan ulang pembayaran.','hutang');
    else add('info','Hutang jatuh tempo 30 hari: '+rpShort(c.h30),'Kas '+rpShort(c.kas)+' cukup menutupnya, menyisakan '+rpShort(c.kas-c.h30)+'.','hutang');
  }
  if(c.burn>0&&c.kas>0){
    var bln=c.kas/c.burn;
    if(bln<2)add('warn','Kas hanya cukup sekitar '+dec(bln)+' bulan','Pengeluaran kas rata-rata '+rpShort(c.burn)+' per bulan (3 bulan terakhir).','kasbank');
  }
  if(c.D.stok.length&&c.low.length)add(c.low.length/c.D.stok.length>=0.3?'crit':'warn',c.low.length+' barang di bawah stok minimum','Buka Prakiraan Stok atau Perlu Dipesan untuk saran jumlah pesan.','prakiraan');
  if(c.rtX.tS>0){
    if(c.rate>0.05)add('crit','Retur paket '+dec(c.rate*100)+'%','Di atas batas wajar 5%. Lihat penyebab dan kurir di Analisis Retur dan Peta Area.','pkretur');
    else if(c.rtX.tR>0)add('info','Retur paket '+dec(c.rate*100)+'%','Masih di bawah 5% dari '+nf.format(c.rtX.tS)+' kiriman.','pkretur');
  }
  if(c.ikS>0){
    var roas=c.ikO/c.ikS;
    add(roas<2?'warn':'ok','ROAS iklan '+dec(roas)+'x','Spending '+rpShort(c.ikS)+' menghasilkan omzet iklan '+rpShort(c.ikO)+'.','mkkinerja');
  }
  if(c.saldoIk>0&&c.ikS>0){
    var hr=c.saldoIk/(c.ikS/Math.max(1,diffDays(c.r[1]||TODAY,c.r[0]||addDays(TODAY,-29))+1));
    if(hr<7)add('warn','Saldo iklan tinggal sekitar '+Math.max(0,Math.floor(hr))+' hari','Sisa saldo '+rpShort(c.saldoIk)+'. Top up agar iklan tidak berhenti.','saldoiklan');
  }
  try{var bad=integritas(c.D,TODAY).filter(function(t){return!t.ok&&t.level==='crit'});if(bad.length)add('crit',bad.length+' tes integritas data gagal','Contoh: '+bad[0].judul+'. Periksa sebelum menutup buku.','audit')}catch(e){}
  var ord={crit:0,warn:1,info:2,ok:3};L.sort(function(a,b){return ord[a.lv]-ord[b.lv]});
  return L;
}
function exSummaryText(c,sc,ins){
  var t=['RINGKASAN EKSEKUTIF - '+periodName(),''];
  t.push('Penjualan: '+rp(c.cur)+(c.prev>0?' ('+(c.cur>=c.prev?'+':'-')+dec(Math.abs((c.cur-c.prev)/c.prev)*100)+'% vs pembanding)':''));
  if(c.pl)t.push('Laba sebelum pajak: '+rp(c.pl.laba));
  t.push('Kas dan bank: '+rp(c.kas),'Piutang beredar: '+rp(c.pTot)+(c.pOdT?' (terlambat '+rp(c.pOdT)+')':''),'Hutang usaha: '+rp(c.hTot),'Persediaan: '+rp(c.inv));
  if(sc.score!=null)t.push('Skor kesehatan usaha: '+sc.score+'/100');
  t.push('','Catatan utama:');
  ins.slice(0,8).forEach(function(i){t.push('- '+i.t+'. '+i.x)});
  return t.join('\n');
}
function viewExec(){
  var c=exCtx(),D=c.D,sc=exScore(c),ins=exInsights(c),MX=exMonths(D);
  S.execText=exSummaryText(c,sc,ins);
  var ps=function(s){return D.pesanan.filter(function(p){return p.status===s}).length};
  var inflow=ps('Perlu Dikemas')+ps('Validasi Pesanan')+ps('Siap Dikirim');
  var pk=D.paket.filter(function(p){return inR(p.tgl,c.r)}),pkBad=D.paket.filter(function(p){return p.status==='Bermasalah'}).length,pkJalan=D.paket.filter(function(p){return p.status==='Dikirim'||p.status==='Transit'}).length;
  var poN=D.po.filter(poOpen).length,plabel={bulan:'vs bulan lalu',bulanlalu:'vs bulan sebelumnya',"3bulan":'vs 3 bulan sebelumnya',tahun:'vs tahun lalu',kustom:'vs periode sebelumnya',semua:''}[S.period];
  function row(l,v,tab){return'<li><div class="a">'+(tab&&canTab(tab)?'<a href="#'+tab+'"><b>'+esc(l)+'</b></a>':'<b>'+esc(l)+'</b>')+'</div><span class="mono">'+v+'</span></li>'}
  function box(t,cls,rows){return'<section class="card '+cls+'"><h2>'+esc(t)+'</h2><ul class="lst">'+rows.join('')+'</ul></section>'}
  var lv=sc.score==null?'':sc.score>=75?'ok':sc.score>=50?'warn':'crit',lbl=sc.score==null?'Belum cukup data':sc.score>=75?'Sehat':sc.score>=50?'Perlu perhatian':'Perlu tindakan';
  var scoreBox='<div class="xscore"><div class="xring '+lv+'" style="--p:'+(sc.score||0)+'"><b>'+(sc.score==null?'-':sc.score)+'</b><span>dari 100</span></div><div class="xparts"><div class="xl">Kesehatan usaha: <b>'+lbl+'</b></div>'+
    sc.parts.map(function(p){var q=Math.round(p.s*100);return'<div class="xp"><span>'+esc(p.n)+'</span><div class="tr"><i class="'+(q>=75?'ok':q>=50?'warn':'crit')+'" style="width:'+Math.max(3,q)+'%"></i></div><em>'+q+'</em></div>'}).join('')+'</div></div>';
  var hero='<div class="kpis" style="--cols:4">'+
    kpi('Penjualan',rpShort(c.cur),exSpark(MX.map(function(m){return m.jual}),'var(--c1)')+deltaChip(c.cur,c.prev,plabel)+(c.mg!=null?'<span>Margin kotor '+dec(c.mg*100)+'%</span>':''))+
    (c.pl?kpi('Laba sebelum pajak',rpShort(c.pl.laba),(c.plP&&c.plP.laba>0?deltaChip(c.pl.laba,c.plP.laba,plabel):'<span>'+(c.pl.pend?dec(c.pl.laba/c.pl.pend*100)+'% dari pendapatan':'belum ada pendapatan')+'</span>'),c.pl.laba<0):kpi('Laba sebelum pajak','-','<span>Belum ada jurnal</span>'))+
    kpi('Kas dan bank',rpShort(c.kas),exSpark(MX.map(function(m){return m.kas}),'var(--c2)')+'<span>Masuk '+rpShort(c.kIn)+' · keluar '+rpShort(c.kOut)+'</span>',c.kas<0)+
    kpi('Faktur / rata-rata',nf.format(c.nFak),'<span>Rata-rata '+rpShort(c.nFak?c.cur/c.nFak:0)+' per faktur</span>')+'</div>';
  var kp2='<div class="kpis" style="--cols:4;margin-top:12px">'+
    kpi('Piutang beredar',rpShort(c.pTot),c.pOd.length?'<span class="chip crit">'+rpShort(c.pOdT)+' terlambat</span>':'<span class="chip ok">Tidak ada yang terlambat</span>')+
    kpi('Hutang usaha',rpShort(c.hTot),c.hOd.length?'<span class="chip crit">'+rpShort(sum(c.hOd,sisaHut))+' terlambat</span>':'<span class="chip ok">Tidak ada yang terlambat</span>')+
    kpi('Persediaan',rpShort(c.inv),'<span>'+c.low.length+' barang di bawah minimum</span>')+
    kpi('Paket retur',nf.format(c.rtX.tR),c.rtX.tS?'<span class="chip '+(c.rate>0.05?'crit':c.rtX.tR?'warn':'ok')+'">'+dec(c.rate*100)+'% retur</span><span>dari '+nf.format(c.rtX.tS)+' kiriman</span>':'<span>Belum ada kiriman</span>',c.rate>0.05)+'</div>';
  var tb=trendBuckets(c.sl,c.r),every=tb.length>20?5:tb.length>12?2:1,unit=tb.length&&c.r[0]&&(c.r[1]-c.r[0])/864e5<=32?'hari':'bulan';
  var trend=c.sl.length?vchart(tb,{every:every,readout:'Total '+rp(c.cur)+' · '+c.nFak+' faktur'}):'<p class="empty">Belum ada penjualan pada periode ini.</p>';
  function items(m,col){return Object.keys(m).map(function(k){return{l:k,v:m[k],t:rpShort(m[k]),c:col}}).sort(function(a,b){return b.v-a.v}).slice(0,6)}
  var byK={};c.sl.forEach(function(x){byK[x.kategori]=(byK[x.kategori]||0)+x.total});
  var sItems=items(c.byS,'var(--c2)'),kItems=Object.keys(byK).map(function(k){return{l:k,v:byK[k],t:rpShort(byK[k])+' ('+dec(c.cur?byK[k]/c.cur*100:0)+'%)',c:catColor(k)}}).sort(function(a,b){return b.v-a.v}).slice(0,6);
  var insAll=!!S.exIns,insMore=ins.length>6;if(!insAll)ins=ins.slice(0,6);var insHtml=ins.length?'<ul class="xin">'+ins.map(function(i){return'<li class="'+i.lv+'"><span class="xdot"></span><div><b>'+(i.tab&&canTab(i.tab)?'<a href="#'+i.tab+'">'+esc(i.t)+'</a>':esc(i.t))+'</b><span>'+esc(i.x)+'</span></div></li>'}).join('')+'</ul>'+(insMore||insAll?'<div class="actions" style="margin-top:8px"><button type="button" class="btn sm" data-act="ex-ins">'+(insAll?'Tampilkan lebih sedikit':'Tampilkan semua insight')+'</button></div>':''):'<p class="empty">Belum ada cukup data untuk membuat insight.</p>';
  var nl=notifList();
  var attn=nl.length?'<ul class="lst">'+nl.map(function(x){return'<li><div class="a"><a href="#'+x.tab+'"><b>'+esc(x.txt)+'</b></a></div>'+chip(x.lv==='crit'?'Segera':x.lv==='warn'?'Perhatian':'Info',x.lv==='crit'?'crit':x.lv==='warn'?'warn':'')+'</li>'}).join('')+'</ul>':'<p class="empty">Tidak ada hal yang perlu perhatian.</p>';
  var upd=S.conn&&S.conn.at?'Data per '+pad(S.conn.at.getHours())+':'+pad(S.conn.at.getMinutes())+(S.conn.state==='ok'?' · tersinkron':''):(S.demo?'Data contoh (demo)':'');
  return'<div class="grid">'+
    exHero(c,sc,lbl,lv,upd,plabel)+
    '<section class="card s12">'+hero+kp2+'</section>'+
    '<section class="card s4"><h2>Skor kesehatan usaha</h2>'+scoreBox+'<p class="hint" style="margin-top:8px">Gabungan profitabilitas, likuiditas, penagihan, persediaan, dan pengiriman.</p></section>'+
    '<section class="card s8"><div class="cardhead"><h2>Insight otomatis</h2><span class="note">Aturan tetap atas data Anda, bukan model AI generatif</span></div>'+insHtml+'</section>'+
    exTrendCard(c)+exGaugeCard(c)+
    exDonutCard('Komposisi penjualan per kategori',periodName(),kItems2(c),rpShort(c.cur),'total penjualan')+exTopCard(c)+exFunnelCard(c)+
    '<section class="card s6"><h2>Arus kas 6 bulan terakhir</h2>'+cashChart()+'</section>'+chartCard(budChartData(8,true),'s6')+chartCard((function(w){w.compact=true;return w})(plChartData(D,c.r[0],c.r[1],'Alur laba rugi sampai Net Profit')),'s6')+
    '<section class="card s6"><div class="cardhead"><h2>Umur piutang</h2><span class="note">Total '+rpShort(c.pTot)+'</span></div>'+agingBars(c.out.map(function(p){return{s:sisaPiut(p),l:late(p)}}))+'</section>'+
    exDonutCard('Status paket','Semua paket',pkItems(c),nf.format(c.D.paket.length),'paket','s6')+exDonutCard('Metode dan pelunasan','Penjualan periode ini',payItems(c),rpShort(c.cur),'omzet','s6')+
    box('Sales dan Marketing','s4',[row('Faktur pada periode',nf.format(c.nFak),'penjualan'),row('Pesanan draft',nf.format(ps('Draft')),'fpdaftar'),row('Spending iklan',rpShort(c.ikS),'mkiklan'),row('ROAS iklan',c.ikS?dec(c.ikO/c.ikS)+'x':'-','mkkinerja'),row('Saldo iklan',rpShort(c.saldoIk),'saldoiklan')])+
    box('Fulfillment dan Paket','s4',[row('Perlu dikemas',nf.format(ps('Perlu Dikemas')),'fpproses'),row('Siap dikirim',nf.format(ps('Siap Dikirim')),'fpproses'),row('Paket dalam perjalanan',nf.format(pkJalan),'pkdaftar'),row('Paket bermasalah',nf.format(pkBad),'pkdaftar'),row('Retur pada periode',nf.format(c.rtX.tR)+' ('+(c.rtX.tS?dec(c.rate*100):'0')+'%)','pkretur')])+
    box('Finance dan Gudang','s4',[row('Saldo kas dan bank',rpShort(c.kas),'kas'),row('Piutang beredar',rpShort(c.pTot),'piutang'),row('Hutang usaha',rpShort(c.hTot),'hutang'),row('PO terbuka',nf.format(poN),'po'),row('Nilai persediaan',rpShort(c.inv),'stok')])+
    picBoardCard('s12')+'<section class="card s12"><h2>Perlu perhatian</h2>'+attn+'</section></div>';
}
function viewRingkasan(){
  var r=range(),sales=salesIn(r),sAll=salesIn(r,true);
  var tb=trendBuckets(sales,r),every=tb.length>20?5:tb.length>12?2:1;
  var unit=tb.length&&r[0]&&(r[1]-r[0])/864e5<=32?'hari':'bulan',tot=sum(sales,function(x){return x.total});
  var readout='Total '+rp(tot)+' · rata-rata '+rpShort(tb.length?tot/tb.length:0)+' per '+unit+' · '+sales.length+' faktur';
  var trend=sales.length?vchart(tb,{every:every,readout:readout}):'<p class="empty">Belum ada penjualan pada periode dan filter ini.</p>';
  var byCat={};sAll.forEach(function(x){byCat[x.kategori]=(byCat[x.kategori]||0)+x.total});
  var catItems=Object.keys(byCat).map(function(k){return{l:k,v:byCat[k],t:rpShort(byCat[k]),c:catColor(k)}}).sort(function(a,b){return b.v-a.v});
  var byC={};sales.forEach(function(x){byC[x.pelanggan]=(byC[x.pelanggan]||0)+x.total});
  var cust=Object.keys(byC).map(function(k){return{l:k,v:byC[k],t:rpShort(byC[k]),c:'var(--c2)'}}).sort(function(a,b){return b.v-a.v}).slice(0,5);
  var out=S.data.piutang.filter(function(p){return sisaPiut(p)>0});
  var lowStock=S.data.stok.filter(function(s){return s.stok<=s.min}).sort(function(a,b){return(a.min?a.stok/a.min:9)-(b.min?b.stok/b.min:9)}).slice(0,5);
  var overdue=out.filter(function(p){return late(p)>0}).sort(function(a,b){return late(b)-late(a)}).slice(0,5);
  var lowHtml=lowStock.length?'<ul class="lst">'+lowStock.map(function(s){var st=stokStatus(s);return'<li><div class="a"><b>'+esc(s.nama)+'</b><span>Stok '+nf.format(s.stok)+' dari minimum '+nf.format(s.min)+'</span></div>'+chip(st[0],st[1])+'</li>'}).join('')+'</ul>':'<p class="empty">Semua barang di atas stok minimum.</p>';
  var odHtml=overdue.length?'<ul class="lst">'+overdue.map(function(p){return'<li><div class="a"><b>'+esc(p.pelanggan)+'</b><span>'+esc(p.faktur)+' · terlambat '+late(p)+' hari</span></div><span class="mono">'+rpShort(sisaPiut(p))+'</span></li>'}).join('')+'</ul>':'<p class="empty">Tidak ada piutang yang lewat jatuh tempo.</p>';
  return'<div class="grid">'+
    '<section class="card s8"><div class="cardhead"><h2>Tren penjualan per '+unit+'</h2><span class="note">'+periodName()+(S.cat?' · '+esc(S.cat):'')+'</span></div>'+trend+'</section>'+
    '<section class="card s4"><div class="cardhead"><h2>Penjualan per kategori</h2><span class="note">Klik untuk memfilter</span></div>'+hbars(catItems,{click:true})+'</section>'+
    '<section class="card s4"><h2>Pelanggan terbesar</h2>'+hbars(cust)+'</section>'+
    '<section class="card s4"><div class="cardhead"><h2>Umur piutang</h2><span class="note">Total '+rpShort(sum(out,sisaPiut))+'</span></div>'+agingBars(out.map(function(p){return{s:sisaPiut(p),l:late(p)}}))+'</section>'+
    '<section class="card s4"><h2>Arus kas 6 bulan terakhir</h2>'+cashChart()+'</section>'+
    '<section class="card s6"><h2>Stok perlu diisi</h2>'+lowHtml+'</section>'+
    '<section class="card s6"><h2>Piutang terlambat</h2>'+odHtml+'</section>'+
  '</div>';
}
var PROVINSI=['Aceh','Sumatera Utara','Sumatera Barat','Riau','Kepulauan Riau','Jambi','Sumatera Selatan','Bangka Belitung','Bengkulu','Lampung','DKI Jakarta','Banten','Jawa Barat','Jawa Tengah','DI Yogyakarta','Jawa Timur','Bali','Nusa Tenggara Barat','Nusa Tenggara Timur','Kalimantan Barat','Kalimantan Tengah','Kalimantan Selatan','Kalimantan Timur','Kalimantan Utara','Sulawesi Utara','Gorontalo','Sulawesi Tengah','Sulawesi Barat','Sulawesi Selatan','Sulawesi Tenggara','Maluku','Maluku Utara','Papua','Papua Barat','Papua Selatan','Papua Tengah','Papua Pegunungan','Papua Barat Daya'];
var PJ_NEW=['sales','divisi','hp','prov','kota','kec','kodepos','alamat','metode','ekspedisi','ongkir','diskon','catatan'];
function salesInfo(){
  var A=access();
  if(A.mode==='ok')return{nama:A.nama||'',divisi:divisiOf(A.peran),peran:A.peran||''};
  return{nama:A.mode==='open'?'Admin':'',divisi:A.mode==='open'?'Admin':'',peran:A.peran||''};
}
function pjColsMissing(){
  if(S.demo||!S.idx||!S.idx.Penjualan)return[];
  var ix=S.idx.Penjualan;return PJ_NEW.filter(function(f){return ix[f]===undefined});
}
function saleCartHtml(){
  var c=S.cart||[],sub=0;
  var rows=c.map(function(x,i){var t=x.qty*x.harga;if(!x.bonus)sub+=t;return'<tr><td><b>'+esc(x.kode)+'</b>'+(x.bonus?' '+chip(BN_SHORT[x.bonus],'acc'):'')+'<br><span class="dim">'+esc(x.nama)+'</span></td><td class="r">'+nf.format(x.qty)+'</td><td class="r">'+(x.bonus?(x.bonus==='V'?'nilai '+rp(x.harga):'gratis'):rp(x.harga))+'</td><td class="r">'+(x.bonus?'<span class="dim">Bonus</span>':rp(t))+'</td><td class="r"><button type="button" class="btn sm" data-act="sale-rm" data-i="'+i+'" aria-label="Hapus">Hapus</button></td></tr>'}).join('');
  return'<div class="posw"><table class="posl"><thead><tr><th>SKU / Produk</th><th class="r">Qty</th><th class="r">Harga Satuan</th><th class="r">Subtotal</th><th></th></tr></thead><tbody>'+(rows||'<tr><td colspan="5" class="empty">Belum ada produk dipilih. Silakan pilih produk di atas.</td></tr>')+'</tbody></table></div>';
}
function saleFormHtml(){
  var pel={},kt={};S.data.penjualan.forEach(function(x){if(x.pelanggan)pel[x.pelanggan]=1;if(x.kota)kt[x.kota]=1});S.data.paket.forEach(function(x){if(x.tujuan)kt[x.tujuan]=1});
  var si=salesInfo(),m=S.msg.saleForm,miss=pjColsMissing(),c0=S.data.stok[0];
  var ekspOpts='<option>Ambil sendiri / kurir toko</option>'+KURIR_AKTIF.map(function(k){return'<option>'+esc(k)+'</option>'}).join('');
  var warn=miss.length?'<div class="banner warn" style="margin-bottom:12px"><span>Sheet Penjualan belum punya kolom: <b>'+esc(miss.join(', '))+'</b>. Tanpa kolom itu nama Sales dan data pengiriman tidak tersimpan.</span><button type="button" class="btn sm" data-act="pj-cols">Tambah kolom otomatis</button></div>':'';
  var prodOpts=S.data.stok.map(function(s){var out=!(s.stok>0);return'<option value="'+esc(s.kode)+'"'+(out?' disabled':'')+'>'+esc(s.kode+' - '+s.nama)+(out?' (STOK HABIS)':' ('+nf.format(s.stok)+')')+'</option>'}).join('');
  var left='<section class="card pcard"><h2>1. Pilih Produk <small>(bisa lebih dari 1 barang, harga bisa diedit)</small></h2>'+
    (S.data.stok.some(function(s){return!(s.stok>0)})?'<p class="hint" style="margin-bottom:8px">Barang berstok 0 ditandai STOK HABIS dan tidak bisa dipilih.</p>':'')+scanInputHtml()+'<div class="pos3"><label for="fProd" class="pf">Nama Produk<select id="fProd">'+(prodOpts||'<option value="">Belum ada barang di sheet Stok</option>')+'</select></label>'+
    '<label for="fQty" class="pf">Qty<input id="fQty" type="number" min="1" step="1" value="1"></label>'+
    '<label for="fHarga" class="pf">Harga Jual (bisa edit)<input id="fHarga" type="number" min="0" step="1" value="'+(c0?c0.hjual:'')+'"></label></div>'+
    '<p class="msg err" id="fStokWarn" style="margin-top:8px" hidden></p><button type="button" class="btn primary" data-act="sale-add" style="margin-top:12px">+ Tambah ke Daftar Belanja</button></section>'+
    '<section class="card pcard"><h2>Bonus <small>(tidak masuk jumlah penjualan, stok tetap berkurang)</small></h2>'+
    '<div class="pos3"><label for="fBJenis" class="pf">Jenis bonus<select id="fBJenis"><option value="B">'+BN_JENIS.B+'</option><option value="P">'+BN_JENIS.P+'</option><option value="V">'+BN_JENIS.V+'</option></select></label>'+
    '<label for="fBQty" class="pf">Qty<input id="fBQty" type="number" min="1" step="1" value="1"></label>'+
    '<label for="fBProd" class="pf" id="bnStok">Barang / produk bonus<select id="fBProd">'+(prodOpts||'<option value="">Belum ada barang di sheet Stok</option>')+'</select></label>'+
    '<label for="fBNama" class="pf" id="bnVcr" hidden>Nama voucher<input id="fBNama" autocomplete="off" placeholder="mis. Voucher Loyalty Card Rp50.000"></label>'+
    '<label for="fBNom" class="pf" id="bnVcr2" hidden>Nilai voucher (Rp)<input id="fBNom" type="number" min="0" step="1" value="0"></label></div>'+
    '<button type="button" class="btn" data-act="bonus-add" style="margin-top:12px">+ Tambah Bonus</button>'+
    '<p class="hint" style="margin-top:8px">HPP bonus dijurnal sebagai beban promosi sesuai divisi pembuat pesanan (Penjualan dan Marketing 6810, Customer Service dan CRM 6820, lainnya 6890), bukan HPP penjualan. Voucher dicatat sebagai beban promosi dan hutang voucher (2600).</p></section>'+
    '<section class="card pcard"><h2>Daftar Barang Pesanan <small id="fCnt"></small></h2><div id="saleCart">'+saleCartHtml()+'</div></section>';
  var right='<section class="card pcard"><h2>2. Identitas Pembeli, Pengiriman &amp; Pajak</h2>'+(S.saleEdit?'<div class="banner warn" style="margin-bottom:12px"><span>Mengubah draft <b>'+esc(S.saleEdit)+'</b>.</span><button type="button" class="btn sm" data-act="sale-cancel">Batal ubah</button></div>':'')+warn+
    '<form class="posf" id="saleForm" data-form="saleForm">'+
    '<label for="fTgl" class="pf">Tanggal Transaksi<input id="fTgl" type="date" required value="'+iso(TODAY)+'"></label>'+
    '<label for="fSales" class="pf">Nama Sales (otomatis dari akun)<input id="fSales" value="'+esc(si.nama)+'" readonly class="ro"></label>'+
    '<label for="fDiv" class="pf">Divisi (otomatis dari akun)<input id="fDiv" value="'+esc(si.divisi)+'" readonly class="ro"></label>'+
    '<label for="fGud" class="pf">Gudang asal<select id="fGud">'+gudOpts(GUDANG0)+'</select></label>'+
    '<label for="fPel" class="pf">Nama Customer *<input id="fPel" list="dlPel" required autocomplete="off" placeholder="Nama lengkap pembeli"><datalist id="dlPel">'+Object.keys(pel).sort().map(function(p){return'<option value="'+esc(p)+'">'}).join('')+'</datalist></label>'+
    '<label for="fHp" class="pf">No. HP / WhatsApp *<input id="fHp" type="tel" inputmode="tel" required autocomplete="off" placeholder="0812-xxxx-xxxx"></label>'+
    '<label for="fProv" class="pf">Provinsi<select id="fProv"><option value="">- pilih -</option>'+PROVINSI.map(function(p){return'<option>'+esc(p)+'</option>'}).join('')+'</select></label>'+
    '<label for="fKota" class="pf">Kota / Kab.<input id="fKota" list="dlKota" autocomplete="off" placeholder="Kota atau kabupaten"><datalist id="dlKota">'+Object.keys(kt).sort().map(function(p){return'<option value="'+esc(p)+'">'}).join('')+'</datalist></label>'+
    '<label for="fKec" class="pf">Kecamatan<input id="fKec" autocomplete="off" placeholder="Kecamatan"></label>'+'<label for="fPos" class="pf">Kode Pos<input id="fPos" inputmode="numeric" maxlength="5" pattern="[0-9]{5}" title="5 digit angka" autocomplete="off" placeholder="Contoh: 40115"></label>'+
    '<label for="fAlamat" class="pf full">Alamat Lengkap<input id="fAlamat" autocomplete="off" placeholder="Nama jalan, nomor rumah, RT/RW..."></label>'+
    '<label for="fCatatan" class="pf full">Keterangan / Catatan<textarea id="fCatatan" rows="2" maxlength="500" placeholder="Opsional: pesan untuk gudang atau kurir, permintaan pembeli, kesepakatan khusus..."></textarea></label>'+
    '<label for="fMetode" class="pf">Metode Pembayaran<select id="fMetode"><option value="rekon">Non COD - Transfer / marketplace (direkon Finance)</option><option value="lunas">Tunai di kasir (langsung lunas)</option><option value="tempo">Non COD - Belum lunas (tempo 30 hari)</option><option value="cod">COD (dibayar saat paket diterima)</option></select></label>'+
    '<label for="fEksp" class="pf">Ekspedisi<select id="fEksp">'+ekspOpts+'</select></label>'+
    '<label for="fOngkir" class="pf">Ongkir (Rp)<input id="fOngkir" type="number" min="0" step="1" value="0"></label>'+
    '<label for="fDiskon" class="pf">Diskon (Rp)<input id="fDiskon" type="number" min="0" step="1" value="0"></label>'+
    '<label for="fPpn" class="pf">PPN<select id="fPpn"><option value="Ya"'+(ppnDef()==='Ya'?' selected':'')+'>Tambah PPN ('+dec(ppnEff(S.tax)*100)+'% efektif)</option><option value="Tidak"'+(ppnDef()==='Tidak'?' selected':'')+'>Tanpa PPN</option></select></label>'+
    '<label for="fFeeCod" class="pf" id="fFeeL" hidden>Fee COD<select id="fFeeCod"><option value="0.02">2% dari (nilai barang + ongkir, sebelum diskon)</option><option value="0.03">3% dari (nilai barang + ongkir, sebelum diskon)</option></select></label>'+
    '<label for="fBulat" class="pf" id="fBulatL" hidden>Pembulatan total (Rp, boleh minus)<input id="fBulat" type="number" step="1" value="0"><button type="button" class="btn sm" data-act="cod-round">Bulatkan ke Rp 100 terdekat</button></label>'+
    '<label for="fAkun" class="pf" id="fAkunL"'+(S.saleFill&&S.saleFill.fMetode==='lunas'?'':' hidden')+'>Diterima di (tunai lunas)<select id="fAkun">'+cashOptions()+'</select></label>'+
    '<div class="calc posc full" id="fCalc"></div>'+
    '<div class="full salebtns"><button class="btn" type="submit" formnovalidate data-act="sale-mode" data-m="draft"'+(S.busy?' disabled':'')+'>'+(S.saleEdit?'Simpan Perubahan Draft':'Simpan sebagai Draft')+'</button><button class="btn primary" type="submit" data-act="sale-mode" data-m="pesan"'+(S.busy?' disabled':'')+'>Masuk ke Daftar Pesanan</button></div><div class="full"><button class="btn sm linkish" type="submit" data-act="sale-mode" data-m="langsung"'+(S.busy?' disabled':'')+'>Catat penjualan langsung (tanpa fulfillment)</button></div></form>'+
    '<p class="hint" style="margin-top:8px">Draft hanya tersimpan sebagai pesanan. Pesanan yang masuk ke daftar diproses divisi Fulfillment (Perlu Dikemas, Validasi Pesanan, Siap Dikirim, Dikirim). Faktur, piutang atau kas, PPN, HPP, jurnal, mutasi gudang, dan paket tercatat otomatis saat pesanan Dikirim. Ongkir yang ditagihkan ke pembeli dijurnal sebagai pengganti biaya transportasi (akun 6400).</p>'+
    '<p class="msg'+(m&&m.err?' err':'')+'" data-for="saleForm" style="margin-top:8px">'+esc(m?m.t:'')+'</p></section>';
  return'<div class="posgrid" id="saleBox"><div class="posl1">'+left+'</div><div class="posr1">'+right+'</div></div>';
}
function shipMap(){
  var m={};
  (S.data.pesanan||[]).forEach(function(q){if(q.faktur)m[q.faktur]={resi:q.resi||'',kirim:q.tglKirim||null,terima:null,st:q.status||''}});
  (S.data.paket||[]).forEach(function(p){if(!p.faktur)return;var e=m[p.faktur]||(m[p.faktur]={resi:'',kirim:null,terima:null,st:''});if(p.resi)e.resi=p.resi;if(p.tgl)e.kirim=p.tgl;e.st=p.status||e.st;e.terima=p.status==='Diterima'?(p.tglTerima||null):null});
  return m;
}
function shipCell(e){
  if(!e)return'<span class="dim">Belum dikirim</span>';
  var t=[];if(e.resi)t.push('<span class="mono">'+esc(e.resi)+'</span>');
  t.push('Kirim '+(e.kirim?esc(fd(e.kirim)):'-')+' &middot; Terima '+(e.terima?esc(fd(e.terima)):'<span class="dim">-</span>'));
  return t.join('<br>');
}
function viewPenjualan(){
  var r=range(),all=salesIn(r,false,true).filter(function(x){return!S.fx.brand||brandOfKat(S.data,x.kategori)===S.fx.brand}),sales=all.filter(function(x){return x.status!=='Retur'}),tot=sum(sales,function(x){return x.total}),mg=margin(sales);
  var SM=shipMap();
  var cols=[
    {k:'tgl',l:'Tanggal',v:function(x){return x.tgl},f:function(x){return esc(fd(x.tgl))},nw:1},
    {k:'faktur',l:'No Faktur',v:function(x){return x.faktur},nw:1},
    {k:'pelanggan',l:'Pelanggan',v:function(x){return x.pelanggan},f:function(x){return esc(x.pelanggan)+(x.catatan?'<br><small class="dim" title="'+esc(x.catatan)+'">Catatan: '+esc(x.catatan.length>60?x.catatan.slice(0,60)+'…':x.catatan)+'</small>':'')}},
    {k:'produk',l:'Produk',v:function(x){return x.produk}},
    {k:'kategori',l:'Kategori',v:function(x){return x.kategori}},
    {k:'brand',l:'Brand',v:function(x){return brandOfKat(S.data,x.kategori)},f:function(x){var b=brandOfKat(S.data,x.kategori);return b?esc(b):'<span class="dim">-</span>'}},
    {k:'sales',l:'Sales',v:function(x){return x.sales||''},f:function(x){return x.sales?esc(x.sales):'<span class="dim">-</span>'}},
    {k:'metode',l:'Metode',v:function(x){return x.metode||''},f:function(x){return x.metode?chip(x.metode,x.metode==='COD'?'warn':''):'<span class="dim">-</span>'}},
    {k:'ship',l:'Pengiriman',v:function(x){var e=SM[x.faktur];return e&&e.kirim?+e.kirim:0},f:function(x){return shipCell(SM[x.faktur])}},
    {k:'qty',l:'Jml',al:'r',n:1,v:function(x){return x.qty},f:function(x){return nf.format(x.qty)}},
    {k:'total',l:'Total (DPP)',al:'r',n:1,v:function(x){return x.total},f:function(x){return rp(x.total)}},
    {k:'status',l:'Status',v:function(x){return x.status},f:function(x){return chip(x.status,x.status==='Lunas'?'ok':x.status==='Retur'?'crit':'warn')+(x.kenaPpn==='Tidak'?' '+chip('Tanpa PPN',''):'')}}
  ];
  return'<div class="grid">'+saleFormHtml()+islCardHtml()+'<section class="card s12"><div class="sumline"><span><b>'+nf.format(dgGroup(sales,'faktur').length)+'</b> faktur ('+nf.format(sales.length)+' baris produk)</span><span>Total sebelum PPN <b>'+rp(tot)+'</b></span>'+(mg!=null?'<span>Margin kotor <b>'+dec(mg*100)+'%</b></span>':'')+'</div>'+table('penjualan',salesGroupCols(),dgGroup(all,'faktur'))+'</section></div>';
}
function viewStok(){
  var rows=S.data.stok.filter(function(s){return(!S.cat||s.kategori===S.cat)&&qmatch(s.kode,s.nama,s.kategori)});
  var cols=[
    {k:'kode',l:'Kode',v:function(s){return s.kode},nw:1},{k:'nama',l:'Nama Barang',v:function(s){return s.nama}},{k:'kategori',l:'Kategori',v:function(s){return s.kategori}},
    {k:'stok',l:'Stok',al:'r',n:1,v:function(s){return s.stok},f:function(s){return nf.format(s.stok)}},
    {k:'min',l:'Minimum',al:'r',n:1,v:function(s){return s.min},f:function(s){return nf.format(s.min)}},
    {k:'hpp',l:'Harga Pokok',al:'r',n:1,v:function(s){return s.hpp},f:function(s){return rp(s.hpp)}},
    {k:'nilai',l:'Nilai',al:'r',n:1,v:function(s){return s.stok*s.hpp},f:function(s){return rp(s.stok*s.hpp)}},
    {k:'rasio',l:'Status',v:function(s){return s.min>0?s.stok/s.min:99},f:function(s){var t=stokStatus(s);return chip(t[0],t[1])}}
  ];
  var low=rows.filter(function(s){return s.stok<=s.min}).length;
  return'<section class="card"><div class="sumline"><span><b>'+rows.length+'</b> barang</span><span>Nilai persediaan <b>'+rp(sum(rows,function(s){return s.stok*s.hpp}))+'</b></span><span>Perlu diisi <b>'+low+'</b></span></div>'+table('stok',cols.concat([editCol('Stok')]),rows)+'</section>';
}

