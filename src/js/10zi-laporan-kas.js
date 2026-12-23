/* ===== Rekap Pemasukan dan Pengeluaran kas dan bank: per kategori (akun lawan) dan per bulan ===== */
function rRekapKas(D,o){
  var rep=R('rekapkas','Rekap Pemasukan dan Pengeluaran',perLabel(o)+' (dalam Rupiah)');rep.divisi='Finance';
  var K=kbCalc(D,o),am=acctMap(D.akun),cash={};cashAccts(D.akun).forEach(function(a){cash[a.kode]=1});
  var inn={},out={},byG={};
  D.jurnal.forEach(function(l){(byG[l.no]||(byG[l.no]={tgl:l.tgl,ket:l.ket,lines:[]})).lines.push(l)});
  Object.keys(byG).forEach(function(n){
    var g=byG[n];if(isOpenKet(g.ket)||(o.from&&g.tgl<o.from)||(o.to&&g.tgl>=o.to))return;
    var cl=g.lines.filter(function(l){return cash[l.akun]}),nc=g.lines.filter(function(l){return!cash[l.akun]});if(!cl.length||!nc.length)return;
    var net=cl.reduce(function(s,l){return s+l.debit-l.kredit},0);
    nc.forEach(function(l){
      if(net>0){var v=l.kredit-l.debit;if(v>0)inn[l.akun]=(inn[l.akun]||0)+v}
      else if(net<0){var w=l.debit-l.kredit;if(w>0)out[l.akun]=(out[l.akun]||0)+w}
    });
  });
  var tM=sumArr(K.list,function(r){return r.masuk}),tK=sumArr(K.list,function(r){return r.keluar}),awal=sumArr(K.list,function(r){return r.awal}),akhir=sumArr(K.list,function(r){return r.akhir});
  function build(map,total){
    var ks=Object.keys(map).sort(function(a,b){return map[b]-map[a]}),sub=sumArr(ks,function(k){return map[k]}),rows=ks.map(function(k){var a=acct(am,k);return{c:[k,a&&a.nama?a.nama:'Akun '+k,fmtN(map[k]),total>0?dec(map[k]/total*100)+'%':'-']}});
    var rest=total-sub;if(Math.abs(rest)>=1)rows.push({c:['','Lain-lain (jurnal campuran)',fmtN(rest),total>0?dec(rest/total*100)+'%':'-']});
    rows.push({c:['','TOTAL',fmtN(total),total>0?'100%':'-'],b:1,rule:1,fill:1});return rows;
  }
  rep.kpis=[['Saldo kas dan bank awal',fmtN(awal)],['Total pemasukan',fmtN(tM)],['Total pengeluaran',fmtN(tK)],['Saldo kas dan bank akhir',fmtN(akhir)]];
  rep.sections.push(SEC('Ringkasan',['Uraian','Jumlah'],['l','r'],[4,2],[{c:['Saldo awal kas dan bank',fmtN(awal)]},{c:['Pemasukan',fmtN(tM)]},{c:['Pengeluaran',fmtN(-tK)]},{c:['Surplus atau defisit kas',fmtN(tM-tK)],b:1,rule:1},{c:['Pemindahan antar rekening (netto)',fmtN(sumArr(K.list,function(r){return r.pm-r.pk}))]},{c:['Saldo akhir kas dan bank',fmtN(akhir)],b:1,rule:1,fill:1}]));
  rep.sections.push(SEC('Pemasukan menurut kategori',['Kode akun','Kategori (akun lawan)','Jumlah','Porsi'],['l','l','r','r'],[1.2,3.8,2,1],build(inn,tM)));
  rep.sections.push(SEC('Pengeluaran menurut kategori',['Kode akun','Kategori (akun lawan)','Jumlah','Porsi'],['l','l','r','r'],[1.2,3.8,2,1],build(out,tK)));
  var mon={};K.list.forEach(function(r){Object.keys(r.days).forEach(function(k){var d=r.days[k],key=d.tgl.getFullYear()*100+d.tgl.getMonth(),m=mon[key]||(mon[key]={y:d.tgl.getFullYear(),m:d.tgl.getMonth(),i:0,o:0});m.i+=d.m;m.o+=d.k})});
  var ms=Object.keys(mon).sort(),cum=awal,BL=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
  var mr=ms.map(function(k){var m=mon[k];cum+=m.i-m.o;return{c:[BL[m.m]+' '+m.y,fmtN(m.i),fmtN(m.o),fmtN(m.i-m.o),fmtN(cum)]}});
  if(mr.length>1){mr.push({c:['TOTAL',fmtN(tM),fmtN(tK),fmtN(tM-tK),''],b:1,rule:1,fill:1});rep.sections.push(SEC('Rekap per bulan',['Bulan','Pemasukan','Pengeluaran','Selisih','Saldo Kumulatif*'],['l','r','r','r','r'],[2.2,1.9,1.9,1.9,2],mr));rep.notes.push('*Saldo kumulatif dihitung dari saldo awal ditambah selisih tiap bulan, tanpa pemindahan antar rekening.')}
  rep.notes.push('Pemasukan dan pengeluaran dibaca dari jurnal yang menyentuh akun kas dan bank (1100 sampai 1249). Kategori mengikuti akun lawannya, misalnya Penjualan, Piutang (pelunasan pelanggan), Hutang (pembayaran pemasok), atau akun beban. Pemindahan antar rekening dan saldo awal tidak dihitung sebagai pemasukan atau pengeluaran.');
  return rep;
}
rxAdd('rekapkas','Rekap Pemasukan dan Pengeluaran','Finance','Finance','Rekap uang masuk dan keluar kas dan bank menurut kategori dan bulan, lengkap dengan saldo awal dan akhir.',rRekapKas);
