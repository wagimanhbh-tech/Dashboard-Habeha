/* ---------- Status PKP: perusahaan sudah atau belum Pengusaha Kena Pajak ---------- */
function isPkp(){return String(getSet('pkp','PKP')).trim()!=='Non PKP'}
function ppnDef(){return(!isPkp()||S.ppnDefault==='Tidak')?'Tidak':'Ya'}
var PKP_BATAS=TAX_BATAS_UMKM;
/* omzet bruto tahun berjalan (tanpa PPN) untuk memantau batas pengukuhan PKP */
function pkpOmzet(D,yr){
  D=D||S.data;var s=0,m={};
  (D.penjualan||[]).forEach(function(x){if(x.status==='Retur'||x.tgl.getFullYear()!==yr)return;s+=x.total;m[x.tgl.getMonth()]=(m[x.tgl.getMonth()]||0)+x.total});
  var cum=0,over=null;for(var i=0;i<12;i++){cum+=m[i]||0;if(over===null&&cum>PKP_BATAS)over=i}
  return{total:s,over:over};
}
function pkpBatasInfo(){
  var yr=TODAY.getFullYear(),o=pkpOmzet(null,yr),pct=o.total/PKP_BATAS*100;
  if(o.over!==null){var due=new Date(yr,o.over+2,0);return{lvl:due<TODAY?'crit':'warn',o:o,pct:pct,txt:'Peredaran bruto tahun '+yr+' sudah melewati Rp4,8 miliar sejak bulan '+BULAN[o.over]+'. Pengusaha wajib melaporkan usahanya untuk dikukuhkan sebagai PKP paling lambat akhir bulan berikutnya, yaitu '+fd(due)+'.'+(due<TODAY?' Batas itu sudah lewat, segera ajukan pengukuhan.':'')}}
  if(pct>=80)return{lvl:'warn',o:o,pct:pct,txt:'Peredaran bruto tahun '+yr+' sebesar '+rp(o.total)+' ('+pctS(pct)+' dari batas Rp4,8 miliar). Siapkan pengukuhan PKP sebelum batas terlampaui.'};
  return{lvl:'ok',o:o,pct:pct,txt:'Peredaran bruto tahun '+yr+' sebesar '+rp(o.total)+' ('+pctS(pct)+' dari batas Rp4,8 miliar).'};
}
function pkpBanner(){
  if(isPkp()){var t=getSet('pkpTgl','');return'<section class="card"><p class="hint"><b>Status: PKP</b>'+(t?' (dikukuhkan '+esc(fd(pdate(t)))+')':'')+'. PPN keluaran dipungut pada penjualan dan PPN masukan dikreditkan dengan faktur pajak. Ubah di Pengaturan > Perusahaan.</p></section>'}
  var b=pkpBatasInfo();
  return'<section class="card"><h2>Perusahaan belum PKP</h2><p class="hint">PPN tidak dipungut pada penjualan baru, tidak ada faktur pajak keluaran, dan PPN dari pemasok tidak bisa dikreditkan sehingga menjadi bagian harga perolehan. Kewajiban SPT Masa PPN tidak berlaku. Ubah status di Pengaturan > Perusahaan setelah dikukuhkan sebagai PKP. Transaksi lama tetap seperti saat dicatat.</p><p class="msg'+(b.lvl==='ok'?'':' err')+'" style="margin-top:8px">'+esc(b.txt)+'</p></section>';
}
var PKP_KINDS={ppn:1,ppnkeluar:1,ppnmasuk:1,ppnrekon:1,fakjualspt:1,fakbelispt:1};
var buildReportAsli=buildReport;
buildReport=function(kind,D,o){
  var rep=buildReportAsli(kind,D,o);
  if(!isPkp()&&PKP_KINDS[kind])rep.notes.unshift('Perusahaan berstatus belum PKP: tidak ada PPN keluaran maupun PPN masukan yang dikreditkan untuk periode setelah perubahan status. Data di bawah hanya transaksi yang dicatat saat berstatus PKP.');
  return rep;
};
