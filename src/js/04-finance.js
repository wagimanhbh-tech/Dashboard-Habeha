/* ---------- Finance ---------- */
function viewKas(){
  var r=range(),rows=kasIn(r),masuk=sum(rows.filter(function(x){return x.jenis==='Masuk'}),function(x){return x.jumlah}),keluar=sum(rows.filter(function(x){return x.jenis==='Keluar'}),function(x){return x.jumlah});
  var b=balAll(),has=S.data.jurnal.length>0,cs=cashAccts(S.data.akun),kt=sum(cs,function(a){return balOf(b,a.kode)});
  var bal=has?'<div class="kpis">'+cs.map(function(a){var x=balOf(b,a.kode);return kpi(a.nama,rpShort(x),'<span>Saldo per hari ini, dari jurnal</span>',x<0)}).join('')+kpi('Total kas dan bank',rpShort(kt),dlBtns('aruskas'),kt<0)+'</div>':'<section class="card"><p class="hint">Isi sheet Jurnal untuk melihat saldo kas dan bank. Daftar transaksi di bawah tetap dibaca dari sheet Kas.</p></section>';
  var cols=[
    {k:'tgl',l:'Tanggal',v:function(x){return x.tgl},f:function(x){return esc(fd(x.tgl))},nw:1},{k:'ket',l:'Keterangan',v:function(x){return x.ket}},
    {k:'jenis',l:'Jenis',v:function(x){return x.jenis},f:function(x){return chip(x.jenis,x.jenis==='Masuk'?'ok':'warn')}},{k:'akun',l:'Akun',v:function(x){return x.akun}},
    {k:'jumlah',l:'Jumlah',al:'r',n:1,v:function(x){return x.jenis==='Keluar'?-x.jumlah:x.jumlah},f:function(x){return rp(x.jenis==='Keluar'?-x.jumlah:x.jumlah)}}
  ];
  var form=formCard('kasForm','Catat kas masuk atau keluar',
    inp('kTgl','Tanggal','type="date" required value="'+iso(TODAY)+'"')+
    sel('kJenis','Jenis','<option>Keluar</option><option>Masuk</option>')+
    sel('kAkun','Akun kas',cashOptions())+
    sel('kLawan','Akun lawan',acctOptions('6400',function(a){return!CASHK[a.kode]}),'wide')+
    inp('kJml','Jumlah (Rp)','type="number" min="1" step="1" required')+
    inp('kKet','Keterangan','required autocomplete="off"','wide'),
    'Simpan','Keluar: akun lawan didebit dan kas dikredit. Masuk: kas didebit dan akun lawan dikredit. Jurnalnya ikut tercatat.','s4');
  return'<div class="grid"><div class="s12">'+bal+'</div><section class="card s8"><h2>Arus kas 6 bulan terakhir</h2>'+cashChart()+'</section>'+form+
    '<section class="card s12"><div class="sumline"><span>Masuk <b>'+rp(masuk)+'</b></span><span>Keluar <b>'+rp(keluar)+'</b></span><span>Bersih <b>'+rp(masuk-keluar)+'</b></span></div>'+table('kas',cols.concat([kasAksiCol()]),rows)+'</section></div>';
}
function piutangCols(){return[
  {k:'faktur',l:'No Faktur',v:function(p){return p.faktur},nw:1},{k:'pelanggan',l:'Pelanggan',v:function(p){return p.pelanggan}},
  {k:'tglFaktur',l:'Tgl Faktur',v:function(p){return p.tglFaktur||p.jatuhTempo},f:function(p){return esc(fd(p.tglFaktur))},nw:1},
  {k:'jatuhTempo',l:'Jatuh Tempo',v:function(p){return p.jatuhTempo},f:function(p){return esc(fd(p.jatuhTempo))},nw:1},
  {k:'jumlah',l:'Jumlah',al:'r',n:1,v:function(p){return p.jumlah},f:function(p){return rp(p.jumlah)}},
  {k:'dibayar',l:'Dibayar',al:'r',n:1,v:function(p){return p.dibayar},f:function(p){return rp(p.dibayar)}},
  {k:'sisa',l:'Sisa',al:'r',n:1,v:sisaPiut,f:function(p){return rp(sisaPiut(p))}},
  {k:'umur',l:'Umur',v:late,f:function(p){var l=late(p);return l>0?chip('Terlambat '+l+' hari',l>30?'crit':'warn'):chip('Jatuh tempo '+(-l)+' hari lagi','')}}
]}
function viewPiutang(){
  var all=S.data.piutang.filter(function(p){return sisaPiut(p)>0}),rows=all.filter(function(p){return qmatch(p.faktur,p.pelanggan)});
  var od=rows.filter(function(p){return late(p)>0});
  var opts=all.slice().sort(function(a,b){return a.jatuhTempo-b.jatuhTempo}).map(function(p){return'<option value="'+esc(p.faktur)+'">'+esc(p.faktur+' - '+p.pelanggan+' (sisa '+rp(sisaPiut(p))+')')+'</option>'}).join('');
  var form=formCard('pelForm','Catat pelunasan piutang',
    sel('pelFak','Faktur',opts||'<option value="">Tidak ada piutang terbuka</option>','wide')+inp('pelTgl','Tanggal bayar','type="date" required value="'+iso(TODAY)+'"')+
    inp('pelJml','Jumlah (Rp)','type="number" min="1" step="1" placeholder="Kosongkan untuk melunasi sisa"')+sel('pelAkun','Diterima di',cashOptions()),
    'Simpan','Menambah kolom Dibayar, mencatat kas masuk dan jurnal (debit kas, kredit piutang). Faktur yang lunas ditandai Lunas di sheet Penjualan.','s4');
  return'<div class="grid"><section class="card s8"><div class="cardhead ctl"><h2>Umur piutang</h2>'+dlBtns('piutang')+'</div>'+agingBars(all.map(function(p){return{s:sisaPiut(p),l:late(p)}}))+'</section>'+form+
    '<section class="card s12"><div class="sumline"><span><b>'+rows.length+'</b> faktur belum lunas</span><span>Sisa <b>'+rp(sum(rows,sisaPiut))+'</b></span><span>Terlambat <b>'+rp(sum(od,sisaPiut))+'</b> ('+od.length+' faktur)</span></div>'+table('piutang',piutangCols().concat([editCol('Piutang')]),rows)+'</section></div>';
}
function viewHutang(){
  var all=S.data.pembelian.filter(function(b){return sisaHut(b)>0}),rows=all.filter(function(b){return qmatch(b.faktur,b.pemasok,b.ket)});
  var od=rows.filter(function(b){return late(b)>0});
  var cols=[
    {k:'faktur',l:'No Faktur',v:function(b){return b.faktur},nw:1},{k:'pemasok',l:'Pemasok',v:function(b){return b.pemasok}},
    {k:'tgl',l:'Tanggal',v:function(b){return b.tgl},f:function(b){return esc(fd(b.tgl))},nw:1},
    {k:'jt',l:'Jatuh Tempo',v:function(b){return b.jatuhTempo},f:function(b){return esc(fd(b.jatuhTempo))},nw:1},
    {k:'total',l:'Total',al:'r',n:1,v:function(b){return b.dpp+b.ppn},f:function(b){return rp(b.dpp+b.ppn)}},
    {k:'dibayar',l:'Dibayar',al:'r',n:1,v:function(b){return b.dibayar},f:function(b){return rp(b.dibayar)}},
    {k:'sisa',l:'Sisa',al:'r',n:1,v:sisaHut,f:function(b){return rp(sisaHut(b))}},
    {k:'rin',l:'Rincian (qty x HPP)',v:function(b){return pbRincianTxt(b.faktur)},f:function(b){return'<small>'+esc(pbRincianTxt(b.faktur)||'-')+'</small>'}},
    {k:'umur',l:'Umur',v:late,f:function(b){var l=late(b);return l>0?chip('Terlambat '+l+' hari',l>30?'crit':'warn'):chip('Jatuh tempo '+(-l)+' hari lagi','')}}
  ];
  var opts=all.slice().sort(function(a,b){return a.jatuhTempo-b.jatuhTempo}).map(function(b){return'<option value="'+esc(b.faktur)+'">'+esc(b.faktur+' - '+b.pemasok+' (sisa '+rp(sisaHut(b))+')')+'</option>'}).join('');
  var sup={};S.data.pembelian.forEach(function(x){if(x.pemasok)sup[x.pemasok]=1});(S.data.pemasok||[]).forEach(function(x){if(x.nama)sup[x.nama]=1});
  var pay=formCard('hutForm','Catat pembayaran hutang',
    sel('hutFak','Faktur',opts||'<option value="">Tidak ada hutang terbuka</option>','wide')+inp('hutTgl','Tanggal bayar','type="date" required value="'+iso(TODAY)+'"')+
    inp('hutJml','Jumlah (Rp)','type="number" min="1" step="1" placeholder="Kosongkan untuk melunasi sisa"')+sel('hutAkun','Dibayar dari',cashOptions()),
    'Simpan','Menambah kolom Dibayar, mencatat kas keluar dan jurnal (debit hutang usaha, kredit kas atau bank).','s6');
  var buy=formCard('pbForm','Catat pembelian baru',
    inp('pbTgl','Tanggal','type="date" required value="'+iso(TODAY)+'"')+
    '<label for="pbSup" class="wide">Pemasok<input id="pbSup" list="dlSup" required autocomplete="off"><datalist id="dlSup">'+Object.keys(sup).sort().map(function(p){return'<option value="'+esc(p)+'">'}).join('')+'</datalist></label>'+
    inp('pbKet','Keterangan','value="Pembelian barang dagang" required autocomplete="off"','wide')+
    '<p class="hint wide" id="pbSisa" style="margin:0">Ketik nama pemasok untuk melihat sisa hutang saat ini.</p>'+pbRincianHtml()+
    inp('pbDpp','Nilai sebelum PPN (Rp)','type="number" min="1" step="1" required')+sel('pbPpn','PPN pembelian','<option value="Ya"'+(ppnDef()==='Ya'?' selected':'')+'>Tambah PPN ('+dec(ppnEff(S.tax)*100)+'% efektif)</option><option value="Tidak"'+(ppnDef()==='Tidak'?' selected':'')+'>Tanpa PPN</option>')+inp('pbTempo','Tempo (hari)','type="number" min="0" step="1" value="30" required')+
    inp('pbFp','No Faktur Pajak (jika ada)','autocomplete="off"')+sel('pbAkun','Akun yang didebit',acctOptions('1400',function(a){return a.tipe==='Aset'&&a.kode!=='1790'||a.tipe==='Beban'||a.tipe==='HPP'||a.kode==='2150'}),'wide'),
    'Simpan','Pilih "Tambah PPN" bila pemasok menagih PPN, atau "Tanpa PPN" bila tidak ada. '+(isPkp()?'':'Perusahaan belum PKP: bila ada PPN dari pemasok, PPN itu tidak dapat dikreditkan. ')+' Jurnal: debit akun pilihan (persediaan, atau 2150 bila barang sudah diterima lewat menu Penerimaan) dan PPN masukan, kredit hutang usaha.','s6');
  return'<div class="grid">'+(nxColMissingSheet('PembelianItem')?nxBanner(['PembelianItem'],'Rincian qty x HPP pembelian memakai sheet baru PembelianItem.'):'')+'<section class="card s12"><div class="cardhead ctl"><h2>Umur hutang</h2>'+dlBtns('hutang')+'</div>'+agingBars(all.map(function(b){return{s:sisaHut(b),l:late(b)}}))+'</section>'+pay+buy+
    '<section class="card s12"><div class="sumline"><span><b>'+rows.length+'</b> faktur belum lunas</span><span>Sisa <b>'+rp(sum(rows,sisaHut))+'</b></span><span>Terlambat <b>'+rp(sum(od,sisaHut))+'</b> ('+od.length+' faktur)</span></div>'+table('hutang',cols.concat([editCol('Pembelian')]),rows)+'</section></div>';
}
function budgetRows(){
  var r=range(),am=acctMap(S.data.akun),b=glBal(S.data.jurnal,r[0],r[1]);
  var first=S.data.jurnal.reduce(function(m,l){return!m||l.tgl<m?l.tgl:m},null),mo=monthsSpan(r[0],r[1],first,TODAY);
  return{mo:mo,rows:S.data.anggaran.slice().sort(function(a,b){return a.akun<b.akun?-1:1}).map(function(x){
    var a=acct(am,x.akun),bud=x.jumlah*mo,real=nat(a,b[x.akun]);
    return{kode:x.akun,nama:a.nama,bud:bud,real:real,pct:bud?real/bud*100:0};
  })};
}
function viewAnggaran(){
  var form=formCard('angForm','Tambah anggaran',sel('anAkun','Akun biaya',acctOptions('',function(a){return a.tipe==='Beban'||a.tipe==='HPP'}))+inp('anJml','Anggaran bulanan (Rp)','type="number" min="1" step="1" required'),'Simpan','Satu akun satu anggaran. Untuk mengubah atau menghapus, pakai tombol Ubah di tabel.','s12');
  return'<div class="grid">'+chartCard(budChartData(12,true),'s12')+'<div class="s12">'+viewAnggaran0()+'</div>'+form+'</div>';
}
function viewAnggaran0(){
  var B=budgetRows(),rows=B.rows,tb=sum(rows,function(x){return x.bud}),tr=sum(rows,function(x){return x.real});
  var cols=[
    {k:'kode',l:'Kode',v:function(x){return x.kode},nw:1},{k:'nama',l:'Akun',v:function(x){return x.nama}},
    {k:'bud',l:'Anggaran',al:'r',n:1,v:function(x){return x.bud},f:function(x){return rp(x.bud)}},
    {k:'real',l:'Realisasi',al:'r',n:1,v:function(x){return x.real},f:function(x){return rp(x.real)}},
    {k:'sisa',l:'Sisa',al:'r',n:1,v:function(x){return x.bud-x.real},f:function(x){return rp(x.bud-x.real)}},
    {k:'pct',l:'Terpakai',v:function(x){return x.pct},f:function(x){var c=x.pct>100?'var(--crit)':x.pct>=85?'var(--warn)':'var(--ok)';return'<div class="bar"><div class="tr"><i style="width:'+Math.min(100,x.pct).toFixed(1)+'%;background:'+c+'"></i></div><span>'+dec(x.pct)+'%</span></div>'}},
    {k:'st',l:'Status',v:function(x){return x.pct},f:function(x){return x.pct>100?chip('Melebihi','crit'):x.pct>=85?chip('Hampir habis','warn'):chip('Aman','ok')}}
  ];
  if(!rows.length)return'<section class="card"><p class="empty">Belum ada anggaran. Isi sheet Anggaran dengan kolom Kode Akun dan Anggaran Bulanan.</p></section>';
  return'<section class="card"><div class="cardhead ctl"><div class="sumline" style="margin:0"><span>'+periodName()+': anggaran <b>'+rp(tb)+'</b> ('+B.mo+' bulan)</span><span>Realisasi <b>'+rp(tr)+'</b></span><span>Terpakai <b>'+(tb?dec(tr/tb*100):0)+'%</b></span></div>'+dlBtns('anggaran')+'</div><div style="margin-top:12px">'+table('anggaran',cols.concat([editCol('Anggaran',function(x){return S.data.anggaran.find(function(a){return a.akun===x.kode})})]),rows,{nosort:true})+'</div><p class="hint" style="margin-top:10px">Anggaran bulanan dikali jumlah bulan pada periode. Realisasi diambil dari sheet Jurnal. Ubah anggaran langsung di sheet Anggaran.</p></section>';
}
function projection(){
  var b=balAll(),open=balOf(b,'1100')+balOf(b,'1200'),wk=8,am=acctMap(S.data.akun),b84=glBal(S.data.jurnal,addDays(TODAY,-84),addDays(TODAY,1)),opex=0;
  Object.keys(b84).forEach(function(k){var a=acct(am,k);if(a.tipe==='Beban'&&k!=='6500')opex+=nat(a,b84[k])});
  var weekly=opex/12,inc=[],out=[],i;
  for(i=0;i<wk;i++){inc.push(0);out.push(0)}
  S.data.piutang.forEach(function(p){var s=sisaPiut(p);if(s<=0)return;var d=p.jatuhTempo<TODAY?addDays(TODAY,7):p.jatuhTempo,w=Math.floor(diffDays(d,TODAY)/7);if(w>=0&&w<wk)inc[w]+=s});
  S.data.pembelian.forEach(function(x){var s=sisaHut(x);if(s<=0)return;var d=x.jatuhTempo<TODAY?TODAY:x.jatuhTempo,w=Math.floor(diffDays(d,TODAY)/7);if(w>=0&&w<wk)out[w]+=s});
  var rows=[],run=open;
  for(i=0;i<wk;i++){var a=addDays(TODAY,i*7),z=addDays(a,6);run=run+inc[i]-out[i]-weekly;rows.push({w:i+1,label:fd(a)+' - '+fd(z),short:a.getDate()+' '+MONTHS[a.getMonth()],inc:inc[i],out:out[i],opex:weekly,end:run})}
  return{open:open,rows:rows,weekly:weekly};
}
function viewProyeksi(){
  if(!S.data.jurnal.length)return'<section class="card"><p class="empty">Proyeksi kas memerlukan sheet Jurnal untuk saldo awal dan biaya rutin.</p></section>';
  var P=projection(),low=P.rows.reduce(function(m,r){return r.end<m.end?r:m},P.rows[0]);
  var buckets=P.rows.map(function(r){return{label:'M'+r.w,tip:'Minggu '+r.w+' ('+r.label+')',v:Math.max(0,r.end),real:r.end,neg:r.end<0}});
  var cols=[
    {k:'w',l:'Minggu',v:function(r){return r.w},f:function(r){return'<b>'+r.w+'</b> <span class="hint">'+esc(r.label)+'</span>'},nw:1},
    {k:'inc',l:'Piutang jatuh tempo',al:'r',n:1,v:function(r){return r.inc},f:function(r){return rp(r.inc)}},
    {k:'out',l:'Hutang jatuh tempo',al:'r',n:1,v:function(r){return r.out},f:function(r){return rp(-r.out)}},
    {k:'opex',l:'Biaya operasional rata-rata',al:'r',n:1,v:function(r){return r.opex},f:function(r){return rp(-r.opex)}},
    {k:'end',l:'Saldo akhir',al:'r',n:1,v:function(r){return r.end},f:function(r){return r.end<0?'<span style="color:var(--crit)">'+rp(r.end)+'</span>':rp(r.end)}}
  ];
  return'<div class="grid"><div class="s12"><div class="kpis">'+kpi('Saldo kas dan bank sekarang',rpShort(P.open),'<span>Kas Besar dan Bank, dari jurnal</span>',P.open<0)+
    kpi('Saldo terendah 8 minggu',rpShort(low.end),low.end<0?'<span class="chip crit">Kas negatif minggu '+low.w+'</span>':'<span class="chip ok">Tetap positif</span>',low.end<0)+
    kpi('Biaya operasional per minggu',rpShort(P.weekly),'<span>Rata-rata 12 minggu terakhir, tanpa penyusutan</span>')+'</div></div>'+
    '<section class="card s12"><h2>Saldo kas dan bank per akhir minggu</h2>'+vchart(buckets,{h:170,readout:'Arahkan kursor ke batang untuk melihat saldo tiap minggu.'})+'</section>'+
    '<section class="card s12">'+table('proyeksi',cols,P.rows,{nosort:true})+'<p class="hint" style="margin-top:10px">Perkiraan sederhana. Piutang yang sudah lewat jatuh tempo diasumsikan tertagih minggu kedua, hutang yang lewat jatuh tempo dibayar minggu pertama. Penjualan baru, pembelian baru, dan setoran pajak belum dihitung.</p></section></div>';
}

/* ---------- Accounting ---------- */
function jEntries(){
  var from=range()[0],to=range()[1],g={},order=[];
  var am=acctMap(S.data.akun);
  S.data.jurnal.forEach(function(l){
    if(!inR(l.tgl,[from,to]))return;
    var e=g[l.no];if(!e){e=g[l.no]={no:l.no,tgl:l.tgl,ket:l.ket,lines:[]};order.push(e)}
    e.lines.push(l);
  });
  return order.filter(function(e){return qmatch(e.no,e.ket,e.lines.map(function(l){return l.akun+' '+acct(am,l.akun).nama}).join(' '))}).sort(function(a,b){return b.tgl-a.tgl||(a.no<b.no?1:a.no>b.no?-1:0)});
}
function jrnFormHtml(){
  var jf=S.jf,td=0,tk=0;
  jf.lines.forEach(function(l){td+=num(l.debit);tk+=num(l.kredit)});
  var ok=Math.abs(td-tk)<0.5&&td>0,m=S.msg.jrnForm;
  return'<section class="card s12"><h2>Jurnal manual</h2><form id="jrnForm" data-form="jrnForm"><div class="form-grid" style="margin-top:12px">'+
    inp('jTgl','Tanggal','type="date" required data-jf="tgl" value="'+esc(jf.tgl)+'"','wide')+inp('jKet','Keterangan','required autocomplete="off" data-jf="ket" value="'+esc(jf.ket)+'"','wide')+'</div>'+
    '<div class="jl"><span class="h a">Akun</span><span class="h">Debit (Rp)</span><span class="h">Kredit (Rp)</span><span></span>'+
    jf.lines.map(function(l,i){
      return'<select aria-label="Akun baris '+(i+1)+'" data-jl="'+i+'|akun"><option value="">Pilih akun</option>'+acctOptions(l.akun)+'</select>'+
        '<input aria-label="Debit baris '+(i+1)+'" inputmode="decimal" data-jl="'+i+'|debit" value="'+esc(l.debit)+'">'+
        '<input aria-label="Kredit baris '+(i+1)+'" inputmode="decimal" data-jl="'+i+'|kredit" value="'+esc(l.kredit)+'">'+
        '<button type="button" class="btn x" data-act="jl-del" data-i="'+i+'" aria-label="Hapus baris '+(i+1)+'"'+(jf.lines.length<=2?' disabled':'')+'>×</button>';
    }).join('')+'</div>'+
    '<div class="jtot"><button type="button" class="btn sm" data-act="jl-add">Tambah baris</button><span>Debit <b class="mono" id="jTd">'+rp(td)+'</b></span><span>Kredit <b class="mono" id="jTk">'+rp(tk)+'</b></span><span id="jOk">'+(ok?chip('Seimbang','ok'):chip(td||tk?'Selisih '+rp(td-tk):'Belum diisi',td||tk?'crit':''))+'</span><button class="btn primary" type="submit"'+(S.busy?' disabled':'')+'>Simpan jurnal</button></div></form>'+
    '<p class="msg'+(m&&m.err?' err':'')+'" data-for="jrnForm" style="margin-top:8px">'+esc(m?m.t:'')+'</p></section>';
}
function viewJurnal(){
  var ents=jEntries(),tot=sum(ents,function(e){return sum(e.lines,function(l){return l.debit})});
  var am=acctMap(S.data.akun),lines=[];
  ents.forEach(function(e){e.lines.forEach(function(l,i){lines.push({l:l,first:i===0})})});
  var cols=[
    {k:'tgl',l:'Tanggal',v:function(x){return x.l.tgl},f:function(x){return x.first?esc(fd(x.l.tgl)):''},nw:1},
    {k:'no',l:'No Jurnal',v:function(x){return x.l.no},f:function(x){return x.first?esc(x.l.no):''},nw:1},
    {k:'ket',l:'Keterangan',v:function(x){return x.l.ket},f:function(x){return x.first?esc(x.l.ket):''}},
    {k:'akun',l:'Akun',v:function(x){return x.l.akun},f:function(x){var a=acct(am,x.l.akun);return'<span style="padding-left:'+(x.l.kredit&&!x.l.debit?18:0)+'px">'+esc(x.l.akun+' '+a.nama)+'</span>'}},
    {k:'debit',l:'Debit',al:'r',n:1,v:function(x){return x.l.debit},f:function(x){return x.l.debit?nf.format(x.l.debit):''}},
    {k:'kredit',l:'Kredit',al:'r',n:1,v:function(x){return x.l.kredit},f:function(x){return x.l.kredit?nf.format(x.l.kredit):''}}
  ];
  return'<div class="grid">'+jrnFormHtml()+'<section class="card s12"><div class="sumline"><span><b>'+nf.format(ents.length)+'</b> jurnal</span><span>Total debit <b>'+rp(tot)+'</b></span><span>'+periodName()+'</span></div>'+table('jurnal',cols.concat([editCol('Jurnal',function(x){return x.l})]),lines,{nosort:true,rowCls:function(x){return x.first?'sep':''},empty:'Belum ada jurnal pada periode ini.'})+'</section></div>';
}
function viewBuku(){
  var opts='<option value="all">Semua akun</option>'+acctOptions(S.glAkun);
  var rep=buildReport('bukubesar',S.data,repOpts('bukubesar'));
  return'<section class="card" style="margin-bottom:16px"><div class="cardhead ctl"><div style="min-width:240px;flex:1;max-width:420px">'+sel('glAkun','Akun',opts)+'</div>'+dlBtns('bukubesar')+'</div></section>'+reportHtml(rep);
}
function viewSaldo(){
  return'<section class="card" style="margin-bottom:16px"><div class="cardhead ctl"><h2>Neraca saldo</h2>'+dlBtns('saldo')+'</div></section>'+reportHtml(buildReport('saldo',S.data,repOpts('saldo')));
}
function lastPostInfo(){
  var i=lastPostIdx(TODAY),y=Math.floor(i/12),m=i%12,ket='Penyusutan '+MONTHS[m]+' '+y;
  var posted=S.data.jurnal.some(function(l){return l.ket===ket});
  var amt=sum(S.data.aset,function(a){return(deprM(a,i)-deprM(a,i-1))*perBulan(a)});
  return{y:y,m:m,ket:ket,posted:posted,amt:amt};
}
function viewAset(){
  var rows=S.data.aset.filter(function(a){return asLive(a)&&qmatch(a.kode,a.nama)}),T=[0,0,0];
  rows.forEach(function(a){T[0]+=a.harga;T[1]+=asetAkum(a,TODAY);T[2]+=a.harga-asetAkum(a,TODAY)});
  var cols=[
    {k:'kode',l:'Kode',v:function(a){return a.kode},nw:1},{k:'nama',l:'Nama Aset',v:function(a){return a.nama}},
    {k:'tgl',l:'Perolehan',v:function(a){return a.tgl},f:function(a){return esc(fd(a.tgl))},nw:1},
    {k:'harga',l:'Harga',al:'r',n:1,v:function(a){return a.harga},f:function(a){return rp(a.harga)}},
    {k:'umur',l:'Umur',al:'r',n:1,v:function(a){return a.umur},f:function(a){return a.umur+' bln'}},
    {k:'bln',l:'Susut per bulan',al:'r',n:1,v:perBulan,f:function(a){return rp(perBulan(a))}},
    {k:'ak',l:'Akumulasi',al:'r',n:1,v:function(a){return asetAkum(a,TODAY)},f:function(a){return rp(asetAkum(a,TODAY))}},
    {k:'nb',l:'Nilai buku',al:'r',n:1,v:function(a){return a.harga-asetAkum(a,TODAY)},f:function(a){return rp(a.harga-asetAkum(a,TODAY))}},
    {k:'pct',l:'Tersusut',v:function(a){return a.harga?asetAkum(a,TODAY)/(a.harga-a.residu||1):0},f:function(a){var p=Math.min(100,a.harga?asetAkum(a,TODAY)/((a.harga-a.residu)||1)*100:0);return'<div class="bar"><div class="tr"><i style="width:'+p.toFixed(1)+'%;background:var(--c2)"></i></div><span>'+dec(p)+'%</span></div>'}}
  ];
  var lp=lastPostInfo(),post=S.data.jurnal.length&&S.data.aset.length&&lp.amt>0?(lp.posted?'<p class="hint">Penyusutan '+MONTHS[lp.m]+' '+lp.y+' sudah diposting ke jurnal.</p>':'<div class="actions"><button type="button" class="btn primary" data-act="post-depr">Posting penyusutan '+MONTHS[lp.m]+' '+lp.y+' ('+rp(lp.amt)+')</button></div>'):'';
  return'<div class="grid"><section class="card s12"><div class="cardhead ctl"><div class="sumline" style="margin:0"><span><b>'+rows.length+'</b> aset</span><span>Harga perolehan <b>'+rp(T[0])+'</b></span><span>Akumulasi <b>'+rp(T[1])+'</b></span><span>Nilai buku <b>'+rp(T[2])+'</b></span></div>'+dlBtns('aset')+'</div><div style="margin-top:12px">'+table('aset',cols.concat([editCol('Aset')]),rows)+'</div>'+post+'<p class="msg'+(S.msg.asetPost&&S.msg.asetPost.err?' err':'')+'" data-for="asetPost" style="margin-top:6px">'+esc(S.msg.asetPost?S.msg.asetPost.t:'')+'</p><p class="hint" style="margin-top:8px">Metode garis lurus. Penyusutan buku diposting tanggal 28 tiap bulan, mulai dari bulan perolehan. Tambah, ubah, atau lepas aset lewat menu Pendataan Aset.</p></section></div>';
}
function viewAkun(){
  var b=balAll(),am=acctMap(S.data.akun);
  var rows=akunList().filter(function(a){return qmatch(a.kode,a.nama,a.tipe)});
  var cols=[
    {k:'kode',l:'Kode',v:function(a){return a.kode},nw:1},{k:'nama',l:'Nama Akun',v:function(a){return a.nama}},{k:'tipe',l:'Tipe',v:function(a){return a.tipe}},{k:'normal',l:'Saldo normal',v:function(a){return a.normal}},
    {k:'saldo',l:'Saldo sekarang',al:'r',n:1,v:function(a){return nat(a,b[a.kode])},f:function(a){return rp(nat(a,b[a.kode]))}}
  ];
  var form=formCard('akunForm','Tambah akun',
    inp('akKode','Kode','required autocomplete="off" placeholder="mis. 6700"')+inp('akNama','Nama akun','required autocomplete="off"','wide')+
    sel('akTipe','Tipe','<option>Aset</option><option>Liabilitas</option><option>Ekuitas</option><option>Pendapatan</option><option>HPP</option><option selected>Beban</option>')+sel('akNormal','Saldo normal','<option>Debit</option><option>Kredit</option>'),
    'Simpan','Pendapatan, liabilitas, dan ekuitas biasanya bersaldo normal kredit. Aset, HPP, dan beban bersaldo normal debit.','s12');
  var seed=S.data.akun.length?'':'<section class="card s12"><h2>Bagan akun masih bawaan</h2><p class="hint">Akun di bawah adalah bagan bawaan dan belum tersimpan sebagai data, jadi belum bisa diubah. Simpan dulu agar setiap akun bisa diedit.</p><div class="actions" style="margin-top:10px"><button type="button" class="btn primary" data-act="akun-seed"'+(S.busy?' disabled':'')+'>Simpan bagan akun agar bisa diedit</button></div></section>';
  return'<div class="grid">'+seed+'<section class="card s12"><div class="sumline"><span><b>'+rows.length+'</b> akun</span></div>'+table('akun',cols.concat([editCol('Akun')]),rows)+'</section>'+form+'</div>';
}

/* ---------- Rekening kas dan bank ---------- */
function kbRekOpts(selv,all){return(all?'<option value="all">Semua rekening</option>':'')+cashAccts(S.data.akun).map(function(a){return'<option value="'+esc(a.kode)+'"'+(a.kode===selv?' selected':'')+'>'+esc(a.kode+' '+a.nama)+'</option>'}).join('')}
/* ---------- Saldo awal kas dan bank (input dan ubah) ---------- */
var SAB_PREF='Saldo awal kas dan bank';
function isOpenKet(k){return k==='Saldo awal'||String(k||'').indexOf(SAB_PREF)===0}
function sabInfo(kode){
  var mine=S.data.jurnal.filter(function(l){return String(l.ket||'').indexOf(SAB_PREF+': '+kode+' ')===0});
  var cash=mine.find(function(l){return l.akun===kode&&l.debit>0}),eq=cash?mine.find(function(l){return l.no===cash.no&&l!==cash}):null;
  var other=S.data.jurnal.filter(function(l){return l.akun===kode&&l.ket==='Saldo awal'});
  return{cash:cash,eq:eq,lines:mine,jml:cash?cash.debit:0,tgl:cash?cash.tgl:null,other:sum(other,function(l){return l.debit-l.kredit}),otherNo:other.length?other[0].no:''};
}
function sabDefaultTgl(){
  var first=S.data.jurnal.reduce(function(m,l){return!m||l.tgl<m?l.tgl:m},null),y=(first||TODAY).getFullYear();
  return new Date(y,first?first.getMonth():0,1);
}
function sabCard(){
  var cs=cashAccts(S.data.akun),ro=roHere(),kode=S.sab&&cs.some(function(a){return a.kode===S.sab})?S.sab:(cs[0]&&cs[0].kode)||'',inf=kode?sabInfo(kode):null;
  var rows=cs.map(function(a){var i=sabInfo(a.kode);
    return'<tr><td><b>'+esc(a.nama)+'</b><br><small class="dim">'+esc(a.kode)+'</small></td><td>'+(i.tgl?esc(fd(i.tgl)):'<span class="dim">-</span>')+'</td><td class="r n">'+(i.cash?rp(i.jml):'<span class="dim">belum diisi</span>')+'</td><td class="r n">'+(i.other?rp(i.other)+'<br><small class="dim">dari jurnal Saldo awal '+esc(i.otherNo)+'</small>':'<span class="dim">-</span>')+'</td><td class="r n"><b>'+rp(i.jml+i.other)+'</b></td><td>'+(ro?'':'<button type="button" class="btn sm" data-act="sab-edit" data-k="'+esc(a.kode)+'">'+(i.cash?'Ubah':'Isi')+'</button>')+'</td></tr>'}).join('');
  var m=S.msg.sabForm;
  var form=ro||!kode?'':'<form class="form-grid" id="sabForm" data-form="sabForm" style="margin-top:14px">'+sel('sabRek','Rekening',cs.map(function(a){return'<option value="'+esc(a.kode)+'"'+(a.kode===kode?' selected':'')+'>'+esc(a.kode+' '+a.nama)+'</option>'}).join(''))+
    inp('sabTgl','Tanggal saldo awal','type="date" required value="'+iso(inf.tgl||sabDefaultTgl())+'"')+inp('sabJml','Saldo awal (Rp)','type="number" min="0" step="1" required value="'+(inf.cash?inf.jml:(inf.other>0?inf.other:''))+'" placeholder="0"')+
    '<button class="btn primary" type="submit"'+(S.busy?' disabled':'')+'>'+(inf.cash||inf.other>0?'Simpan perubahan':'Simpan saldo awal')+'</button></form><p class="msg'+(m&&m.err?' err':'')+'" data-for="sabForm" style="margin-top:8px">'+esc(m?m.t:'')+'</p>';
  return'<section class="card" style="margin-bottom:16px"><div class="cardhead"><h2>Saldo awal kas dan bank</h2></div><div class="tbl"><table><thead><tr><th class="ns">Rekening</th><th class="ns">Tanggal</th><th class="ns r">Saldo awal (form ini)</th><th class="ns r">Saldo awal jurnal lain</th><th class="ns r">Total saldo awal</th><th class="ns"></th></tr></thead><tbody>'+(rows||'<tr><td colspan="6" class="empty">Belum ada akun kas dan bank.</td></tr>')+'</tbody></table></div>'+form+
    '<p class="hint" style="margin-top:8px">Saldo awal dicatat sebagai satu jurnal: debit rekening, kredit Modal Disetor (3100). Isi 0 untuk menghapus saldo awal rekening. Tanggalnya sebaiknya sebelum atau tepat di awal periode laporan supaya muncul di kolom Saldo Awal, bukan sebagai penerimaan. Saldo awal yang sudah ada di jurnal dengan keterangan "Saldo awal" (dua baris) juga bisa diubah di sini; pilih rekeningnya, ganti angkanya, lalu simpan.</p></section>';
}
function onSab(){
  var kode=v('sabRek'),tgl=pdate(v('sabTgl')),jml=Math.round(num(v('sabJml')));
  if(!kode||!tgl)return fail('sabForm','Pilih rekening dan tanggal.');
  if(!(jml>=0))return fail('sabForm','Saldo awal harus berupa angka 0 atau lebih.');
  if(!S.data.akun.some(function(a){return a.kode==='3100'})&&S.data.akun.length)return fail('sabForm','Akun Modal Disetor (3100) tidak ada di Bagan Akun.');
  var inf=sabInfo(kode),ket=SAB_PREF+': '+kode+' '+accName(kode);
  if(inf.cash){
    if(jml===0)return commit('sabForm',{deletes:[{sheet:'Jurnal',objs:inf.lines}],ok:'Saldo awal '+accName(kode)+' dihapus.'});
    var ups=[];
    inf.lines.forEach(function(l){if(+l.tgl!==+tgl)ups.push({sheet:'Jurnal',obj:l,field:'tgl',value:tgl})});
    if(inf.cash.debit!==jml)ups.push({sheet:'Jurnal',obj:inf.cash,field:'debit',value:jml});
    if(inf.eq&&inf.eq.kredit!==jml)ups.push({sheet:'Jurnal',obj:inf.eq,field:'kredit',value:jml});
    if(!ups.length)return setMsg('sabForm','Tidak ada perubahan.');
    return commit('sabForm',{updates:ups,ok:'Saldo awal '+accName(kode)+' diperbarui menjadi '+rp(jml)+'.'});
  }
  var ol=S.data.jurnal.filter(function(l){return l.akun===kode&&l.ket==='Saldo awal'});
  if(ol.length){
    var jl=S.data.jurnal.filter(function(l){return l.no===ol[0].no});
    if(ol.length>1||jl.length!==2||!(ol[0].debit>0)||ol[0].kredit>0)return fail('sabForm','Saldo awal rekening ini ada di jurnal yang rumit (lebih dari dua baris). Ubah lewat menu Jurnal.');
    var ct=jl.find(function(l){return l!==ol[0]});
    if(jml===0)return commit('sabForm',{deletes:[{sheet:'Jurnal',objs:jl}],ok:'Saldo awal '+accName(kode)+' dihapus.'});
    var u2=[];
    jl.forEach(function(l){if(+l.tgl!==+tgl)u2.push({sheet:'Jurnal',obj:l,field:'tgl',value:tgl})});
    if(ol[0].debit!==jml)u2.push({sheet:'Jurnal',obj:ol[0],field:'debit',value:jml});
    if(ct.kredit!==ol[0].debit&&ct.debit===0)return fail('sabForm','Jurnal saldo awal ini tidak seimbang dua baris. Ubah lewat menu Jurnal.');
    if(ct.kredit!==jml)u2.push({sheet:'Jurnal',obj:ct,field:'kredit',value:jml});
    if(!u2.length)return setMsg('sabForm','Tidak ada perubahan.');
    return commit('sabForm',{updates:u2,ok:'Saldo awal '+accName(kode)+' diperbarui menjadi '+rp(jml)+'.'});
  }
  if(jml===0)return fail('sabForm','Isi saldo awal lebih dari 0.');
  commit('sabForm',{appends:[['Jurnal',jLines(tgl,ket,[[kode,jml,0],['3100',0,jml]])]],ok:'Saldo awal '+accName(kode)+' sebesar '+rp(jml)+' tercatat.'});
}
function viewSaldoBank(){
  var o=repOpts('saldobank'),K=kbCalc(S.data,o),rep=buildReport('saldobank',S.data,o);
  var tot=sum(K.list,function(r){return r.akhir});
  var kp='<div class="kpis">'+K.list.map(function(r){return kpi(r.a.nama,rpShort(r.akhir),'<span>'+esc(r.a.kode)+' · saldo akhir periode</span>',r.akhir<0)}).join('')+kpi('Total kas dan bank',rpShort(tot),'<span>'+K.list.length+' rekening</span>',tot<0)+'</div>';
  var ch=hbars(K.list.map(function(r,i){return{l:r.a.nama,v:Math.max(0,r.akhir),t:rpShort(r.akhir),c:'var(--c'+(i%3+1)+')'}}),{empty:'Belum ada rekening.'});
  return'<div class="grid"><div class="s12">'+kp+'</div><div class="s12">'+sabCard()+'</div><section class="card s12"><div class="cardhead ctl"><h2>Saldo akhir per rekening</h2>'+dlBtns('saldobank')+'</div>'+ch+'</section></div><div style="margin-top:16px">'+reportHtml(rep)+'</div>';
}
function viewKasBank(){
  var cur=S.kbRek&&(S.kbRek==='all'||cashAccts(S.data.akun).some(function(a){return a.kode===S.kbRek}))?S.kbRek:'all';S.kbRek=cur;
  var rep=buildReport('kasbank',S.data,repOpts('kasbank'));
  return sabCard()+'<section class="card" style="margin-bottom:16px"><div class="cardhead ctl"><div style="min-width:240px;flex:1;max-width:420px">'+sel('kbRek','Rekening',kbRekOpts(cur,true))+'</div>'+dlBtns('kasbank')+'</div></section>'+reportHtml(rep);
}
function pindahList(){
  var g={},ord=[],cs=cashAccts(S.data.akun).map(function(a){return a.kode});
  S.data.jurnal.forEach(function(l){if(!g[l.no]){g[l.no]={no:l.no,tgl:l.tgl,ket:l.ket,lines:[]};ord.push(g[l.no])}g[l.no].lines.push(l)});
  var out=[];
  ord.forEach(function(e){
    if(isOpenKet(e.ket)||!e.lines.length||!e.lines.every(function(l){return cs.indexOf(l.akun)>=0}))return;
    var de=e.lines.filter(function(l){return l.debit>0}),kr=e.lines.filter(function(l){return l.kredit>0});
    if(de.length!==1||kr.length!==1||de[0].akun===kr[0].akun)return;
    out.push({tgl:e.tgl,no:e.no,ket:e.ket,dari:kr[0].akun,ke:de[0].akun,jml:de[0].debit,l:e.lines[0]});
  });
  return out.sort(function(a,b){return b.tgl-a.tgl||(a.no<b.no?1:-1)});
}
function viewPindah(){
  var cs=cashAccts(S.data.akun),b=balAll(),r=range();
  var form=formCard('pindahForm','Pemindahan kas antar rekening',
    inp('pkTgl','Tanggal','type="date" required value="'+iso(TODAY)+'"')+sel('pkDari','Dari rekening',kbRekOpts(cs[0]&&cs[0].kode))+sel('pkKe','Ke rekening',kbRekOpts(cs[1]&&cs[1].kode||cs[0]&&cs[0].kode))+
    inp('pkJml','Jumlah (Rp)','type="number" min="1" step="1" required')+inp('pkKet','Keterangan (opsional)','autocomplete="off"','wide'),
    'Pindahkan','Mendebit rekening tujuan dan mengkredit rekening asal. Di Laporan Kas dan Bank tercatat sebagai Pindah Keluar dan Pindah Masuk, tidak dihitung sebagai penerimaan atau pengeluaran.','s4');
  var kp='<div class="kpis">'+cs.map(function(a){var v=balOf(b,a.kode);return kpi(a.nama,rpShort(v),'<span>'+esc(a.kode)+' · saldo hari ini</span>',v<0)}).join('')+'</div>';
  var rows=pindahList().filter(function(x){return inR(x.tgl,r)});
  var cols=[{k:'tgl',l:'Tanggal',v:function(x){return x.tgl},f:function(x){return esc(fd(x.tgl))},nw:1},{k:'no',l:'No Jurnal',v:function(x){return x.no},nw:1},{k:'dari',l:'Dari',v:function(x){return x.dari},f:function(x){return esc(x.dari+' '+accName(x.dari))}},{k:'ke',l:'Ke',v:function(x){return x.ke},f:function(x){return esc(x.ke+' '+accName(x.ke))}},
    {k:'jml',l:'Jumlah',al:'r',n:1,v:function(x){return x.jml},f:function(x){return rp(x.jml)}},{k:'ket',l:'Keterangan',v:function(x){return x.ket},dim:1},editCol('Jurnal',function(x){return x.l})];
  return'<div class="grid"><div class="s12">'+kp+'</div>'+form+'<section class="card s8"><div class="sumline"><span><b>'+rows.length+'</b> pemindahan</span><span>Total <b>'+rp(sum(rows,function(x){return x.jml}))+'</b></span><span>'+periodName()+'</span></div>'+table('pindah',cols,rows,{nosort:true,empty:'Belum ada pemindahan kas pada periode ini.'})+'</section></div>';
}
function onPindah(){
  var tgl=pdate(v('pkTgl')),dr=v('pkDari'),ke=v('pkKe'),jml=Math.round(num(v('pkJml'))),ket=v('pkKet').trim();
  if(!tgl||!dr||!ke||!(jml>0))return fail('pindahForm','Lengkapi tanggal, rekening, dan jumlah.');
  if(dr===ke)return fail('pindahForm','Rekening asal dan tujuan harus berbeda.');
  var sal=balOf(balAll(),dr);
  if(jml>sal+0.5)return fail('pindahForm','Saldo '+accName(dr)+' hari ini '+rp(sal)+', tidak cukup untuk memindahkan '+rp(jml)+'.');
  var k='Pemindahan kas dari '+accName(dr)+' ke '+accName(ke)+(ket?' - '+ket:'');
  commit('pindahForm',{appends:[['Jurnal',jLines(tgl,k,[[ke,jml,0],[dr,0,jml]])]],ok:'Pemindahan '+rp(jml)+' dari '+accName(dr)+' ke '+accName(ke)+' tercatat.'});
}
function akunLocked(o){
  if(!o)return false;
  return defaultAkun().some(function(a){return a.kode===o.kode})||S.data.jurnal.some(function(l){return l.akun===o.kode});
}

/* ---------- Pajak ---------- */
function taxParamsHtml(open){
  var t=S.tax;
  function f(k,l,v){return'<label for="tx-'+k+'">'+esc(l)+'<input id="tx-'+k+'" data-tax="'+k+'" value="'+esc(v)+'" inputmode="decimal"></label>'}
  return'<details class="card"'+(open?' open':'')+'><summary><h2>Parameter pajak</h2><span class="hint">Dipakai di menu Pajak dan formulir. Tersimpan di Pengaturan.</span></summary><div class="form-grid" style="margin-top:12px">'+
    f('ppn','Tarif PPN (%)',t.ppn)+f('dpp','DPP nilai lain',fracStr(t.dpp))+f('pph23','PPh 23 jasa (%)',t.pph23)+f('pph42','PPh 4(2) sewa (%)',t.pph42)+f('pphBadan','PPh Badan (%)',t.pphBadan)+f('umkm','PPh final UMKM (%)',t.umkm)+f('tglSetorPph','Tanggal setor PPh',t.tglSetorPph)+f('tglLaporPph','Tanggal lapor SPT Masa PPh',t.tglLaporPph)+
    '<button class="btn" type="button" data-act="tax-reset">Kembalikan bawaan</button></div><p class="hint" style="margin-top:8px">Bawaan: PPN 12% dengan DPP nilai lain 11/12 (tarif efektif 11%), PPh 23 jasa 2%, PPh 4(2) sewa 10%, PPh Badan 22% dengan pengurangan 50% sesuai Pasal 31E, PPh final UMKM 0,5%. Setor PPh paling lambat tanggal 15 dan lapor tanggal 20 bulan berikutnya, PPN setor dan lapor paling lambat akhir bulan berikutnya. Jadwal yang jatuh pada hari libur belum disesuaikan. Periksa ketentuan terbaru sebelum dipakai untuk pelaporan.</p></details>';
}
function nextPpnDue(){
  var d=deadlines(S.tax,TODAY).filter(function(x){return x.label==='Setor dan lapor PPN'&&x.date>=TODAY})[0];
  return d?'<span>Jatuh tempo masa '+esc(d.masa)+': <b>'+esc(fd(d.date))+'</b> ('+diffDays(d.date,TODAY)+' hari lagi)</span>':'';
}
function viewPpn(){
  var r=range(),o=repOpts('ppn'),rows=ppnRows(S.data,o),T=[0,0,0,0];
  rows.forEach(function(x){T[0]+=x.e.pk;T[1]+=x.e.pm;T[2]+=x.e.dk;T[3]+=x.e.dm});
  var net=T[0]-T[1];
  return'<div class="grid"><div class="s12"><div class="kpis">'+kpi('PPN keluaran',rpShort(T[0]),'<span>'+periodName()+' · DPP '+rpShort(T[2])+'</span>')+kpi('PPN masukan',rpShort(T[1]),'<span>DPP '+rpShort(T[3])+'</span>')+
    kpi(net>=0?'Kurang bayar':'Lebih bayar',rpShort(Math.abs(net)),nextPpnDue(),false)+'</div></div>'+
    '<section class="card s12"><div class="cardhead ctl"><h2>Rekap PPN per masa</h2>'+dlBtns('ppn')+'</div><div style="margin-top:12px">'+reportHtml(buildReport('ppn',S.data,o)).replace('class="paper"','class="paper" style="border:0;padding:0"')+'</div></section>'+
    '<div class="s12">'+taxParamsHtml()+'</div></div>';
}
function jenisTarif(j){return j==='PPh 23'?S.tax.pph23:j==='PPh 4(2)'?S.tax.pph42:j==='PPh 21'?3:0}
function statusChip(s){return chip(s,s==='Sudah Dilapor'?'ok':s==='Sudah Disetor'?'acc':'warn')}
function viewPph(){
  S.data.pajak.forEach(function(p,i){p._i=i});
  var r=range(),rows=S.data.pajak.filter(function(p){return inR(p.tgl,r)&&qmatch(p.jenis,p.ket,p.status)});
  var belum=sum(rows.filter(function(p){return p.status==='Belum Disetor'}),function(p){return p.jumlah}),setor=sum(rows.filter(function(p){return p.status!=='Belum Disetor'}),function(p){return p.jumlah});
  var tk=taksirPph(S.data,{today:TODAY,tax:S.tax});
  var cols=[
    {k:'tgl',l:'Tanggal',v:function(p){return p.tgl},f:function(p){return esc(fd(p.tgl))},nw:1},{k:'jenis',l:'Jenis',v:function(p){return p.jenis},nw:1},
    {k:'masa',l:'Masa',v:function(p){return p.masaT*12+p.masaB},f:function(p){return esc(MONTHS[(p.masaB||1)-1]+' '+p.masaT)},nw:1},
    {k:'dasar',l:'Dasar',al:'r',n:1,v:function(p){return p.dasar},f:function(p){return p.dasar?rp(p.dasar):''}},
    {k:'tarif',l:'Tarif',al:'r',n:1,v:function(p){return p.tarif},f:function(p){return p.tarif?dec(p.tarif)+'%':''}},
    {k:'jumlah',l:'Jumlah',al:'r',n:1,v:function(p){return p.jumlah},f:function(p){return rp(p.jumlah)}},
    {k:'ket',l:'Keterangan',v:function(p){return p.ket},dim:1},
    {k:'status',l:'Status',v:function(p){return p.status},f:function(p){return statusChip(p.status)}},
    {k:'aksi',l:'',v:function(p){return p.status},f:function(p){return p.status==='Belum Disetor'?'<button type="button" class="btn sm" data-pj="setor|'+p._i+'">Setor</button>':p.status==='Sudah Disetor'?'<button type="button" class="btn sm" data-pj="lapor|'+p._i+'">Tandai dilapor</button>':''}}
  ];
  var now=new Date(TODAY.getFullYear(),TODAY.getMonth()-1,1);
  var form=formCard('pjkForm','Catat PPh',
    sel('pjJenis','Jenis pajak','<option>PPh 21</option><option selected>PPh 23</option><option>PPh 4(2)</option><option>PPh 25</option><option>PPN</option><option>'+PPH_PLG+'</option>')+
    sel('pjBulan','Masa pajak',MONTHS.map(function(m,i){return'<option value="'+(i+1)+'"'+(i===now.getMonth()?' selected':'')+'>'+BULAN[i]+'</option>'}).join(''))+
    inp('pjTahun','Tahun','type="number" min="2000" step="1" required value="'+now.getFullYear()+'"')+
    inp('pjDasar','Dasar pengenaan (Rp)','type="number" min="0" step="1"')+inp('pjTarif','Tarif (%)','type="number" min="0" step="0.01" placeholder="Otomatis dari parameter"')+
    inp('pjJml','Jumlah (Rp)','type="number" min="0" step="1" placeholder="Kosongkan untuk dihitung"')+inp('pjKet','Keterangan','autocomplete="off"','wide'),
    'Simpan','Mencatat register pajak dengan status Belum Disetor. Jumlah dihitung dari dasar dikali tarif bila dikosongkan. Jurnal beban dan hutang pajaknya dicatat lewat menu Jurnal.','s12');
  var jchk='<label class="row"><input type="checkbox" id="pjJ"'+(S.pjkJournal?' checked':'')+'>Saat menekan Setor, catat juga kas keluar dan jurnalnya (debit hutang pajak atau uang muka, kredit Bank)</label>';
  var tkHtml='<section class="card s12"><div class="cardhead ctl"><h2>Taksiran PPh Badan tahun '+tk.tahun+'</h2>'+dlBtns('pajak')+'</div><div class="kpis" style="margin-top:12px">'+
    kpi('Peredaran bruto',rpShort(tk.omzet),'<span>Dari jurnal, tahun berjalan</span>')+kpi('Laba sebelum pajak',rpShort(tk.laba),'<span>Tanpa koreksi fiskal</span>',tk.laba<0)+
    kpi('Taksiran PPh Badan',rpShort(tk.pph),'<span>Tarif '+S.tax.pphBadan+'%</span>')+kpi(tk.kurang>=0?'Taksiran kurang bayar':'Taksiran lebih bayar',rpShort(Math.abs(tk.kurang)),'<span>Angsuran PPh 25 '+rpShort(tk.angsuran)+'</span>')+'</div>'+
    '<p class="hint" style="margin-top:10px">'+esc(tk.cara)+'. Pembanding PPh final UMKM '+S.tax.umkm+'% dari peredaran: '+rp(tk.umkm)+' (hanya jika memenuhi syarat). Ini perkiraan dari data yang tercatat, bukan pengganti perhitungan SPT Tahunan.</p></section>';
  return'<div class="grid"><div class="s12"><div class="kpis">'+kpi('Belum disetor',rpShort(belum),'<span>'+periodName()+'</span>',false)+kpi('Sudah disetor',rpShort(setor),'<span>'+rows.filter(function(p){return p.status==='Sudah Dilapor'}).length+' sudah dilapor</span>')+kpi('Catatan pajak',String(rows.length),'<span>Register PPh pada periode ini</span>')+'</div></div>'+tkHtml+
    '<section class="card s12"><div class="cardhead ctl"><h2>Register PPh</h2>'+jchk+'</div><div style="margin-top:12px">'+table('pajak',cols.concat([editCol('Pajak')]),rows)+'</div></section>'+form+'<div class="s12">'+taxParamsHtml()+'</div></div>';
}
function viewFaktur(){
  var r=range(),eff=ppnEff(S.tax),keluar=S.fpMode==='keluar',tgl,rows,cols,tot;
  var seg='<div class="seg" role="group" aria-label="Jenis faktur"><button type="button" data-fp="keluar" aria-pressed="'+keluar+'">Faktur keluaran</button><button type="button" data-fp="masuk" aria-pressed="'+!keluar+'">Faktur masukan</button></div>';
  if(keluar){
    rows=S.data.penjualan.filter(function(x){return x.kenaPpn!=='Tidak'&&x.status!=='Retur'&&inR(x.tgl,r)&&qmatch(x.faktur,x.pelanggan)});
    cols=[
      {k:'tgl',l:'Tanggal',v:function(x){return x.tgl},f:function(x){return esc(fd(x.tgl))},nw:1},{k:'faktur',l:'No Faktur',v:function(x){return x.faktur},nw:1},{k:'pelanggan',l:'Pelanggan',v:function(x){return x.pelanggan}},
      {k:'dpp',l:'DPP',al:'r',n:1,v:function(x){return x.total},f:function(x){return rp(x.total)}},
      {k:'ppn',l:'PPN',al:'r',n:1,v:function(x){return Math.round(x.total*eff)},f:function(x){return rp(Math.round(x.total*eff))}},
      {k:'tot',l:'Total',al:'r',n:1,v:function(x){return x.total+Math.round(x.total*eff)},f:function(x){return rp(x.total+Math.round(x.total*eff))}}
    ];
    tot='<span><b>'+rows.length+'</b> faktur keluaran</span><span>DPP <b>'+rp(sum(rows,function(x){return x.total}))+'</b></span><span>PPN keluaran <b>'+rp(sum(rows,function(x){return Math.round(x.total*eff)}))+'</b></span>';
  }else{
    rows=S.data.pembelian.filter(function(x){return inR(x.tgl,r)&&qmatch(x.faktur,x.pemasok,x.fp)});
    cols=[
      {k:'tgl',l:'Tanggal',v:function(x){return x.tgl},f:function(x){return esc(fd(x.tgl))},nw:1},{k:'faktur',l:'No Faktur',v:function(x){return x.faktur},nw:1},{k:'pemasok',l:'Pemasok',v:function(x){return x.pemasok}},
      {k:'fp',l:'No Faktur Pajak',v:function(x){return x.fp||''},f:function(x){return x.fp?esc(x.fp):chip('Belum ada nomor','crit')},nw:1},
      {k:'dpp',l:'DPP',al:'r',n:1,v:function(x){return x.dpp},f:function(x){return rp(x.dpp)}},{k:'ppn',l:'PPN',al:'r',n:1,v:function(x){return x.ppn},f:function(x){return rp(x.ppn)}}
    ];
    var nofp=rows.filter(function(x){return!x.fp&&x.ppn>0}).length;
    tot='<span><b>'+rows.length+'</b> faktur masukan</span><span>DPP <b>'+rp(sum(rows,function(x){return x.dpp}))+'</b></span><span>PPN masukan <b>'+rp(sum(rows,function(x){return x.ppn}))+'</b></span>'+(nofp?'<span class="chip crit">'+nofp+' belum ada nomor faktur pajak</span>':'');
  }
  return'<section class="card"><div class="cardhead ctl">'+seg+'</div><div class="sumline" style="margin-top:12px">'+tot+'</div>'+table(keluar?'fpk':'fpm',cols.concat([editCol(keluar?'Penjualan':'Pembelian')]),rows)+
    '<p class="hint" style="margin-top:10px">'+(keluar?'Faktur keluaran dihitung dari sheet Penjualan dengan tarif efektif '+dec(eff*100)+'%. Nomor seri faktur pajak diterbitkan lewat Coretax.':'PPN masukan hanya dapat dikreditkan bila faktur pajak sudah memiliki nomor. Lengkapi kolom No Faktur Pajak di sheet Pembelian.')+'</p></section>';
}
function viewKalender(){
  var list=deadlines(S.tax,TODAY);
  var cols=[
    {k:'date',l:'Tanggal',v:function(x){return x.date},f:function(x){return esc(fd(x.date))},nw:1},
    {k:'label',l:'Kewajiban',v:function(x){return x.label}},{k:'masa',l:'Masa',v:function(x){return x.masa},nw:1},{k:'lib',l:'Catatan hari',ns:1,v:function(){return''},f:function(x){var h=holOf(x.date);if(!hlOffDay(x.date))return'';return'<span class="dim">Jatuh pada '+(h?esc(h.n):'akhir pekan')+'. Setor dan lapor dapat dilakukan pada hari kerja berikutnya, '+esc(fd(hlNextWork(x.date)))+'.</span>'}},{k:'jenis',l:'Jenis',v:function(x){return x.jenis},nw:1},
    {k:'sisa',l:'Waktu',v:function(x){return x.date},f:function(x){
      if(S.done[x.id])return chip('Selesai','ok');
      var d=diffDays(x.date,TODAY);
      return d<0?chip('Terlewat '+(-d)+' hari','crit'):d===0?chip('Hari ini','crit'):d<=7?chip(d+' hari lagi','warn'):chip(d+' hari lagi','');
    },nw:1},
    {k:'done',l:'Selesai',v:function(x){return S.done[x.id]?1:0},f:function(x){return'<input type="checkbox" data-done="'+esc(x.id)+'" aria-label="Tandai selesai: '+esc(x.label+' '+x.masa)+'"'+(S.done[x.id]?' checked':'')+'>'}}
  ];
  var open=list.filter(function(x){return!S.done[x.id]}),over=open.filter(function(x){return x.date<TODAY}).length,soon=open.filter(function(x){var d=diffDays(x.date,TODAY);return d>=0&&d<=7}).length;
  return'<div class="grid"><div class="s12"><div class="kpis">'+kpi('Terlewat',String(over),over?'<span class="chip crit">Periksa dan tandai bila sudah dikerjakan</span>':'<span class="chip ok">Tidak ada</span>',over>0)+kpi('Jatuh tempo 7 hari ke depan',String(soon),'<span>Hari ini sampai '+esc(fd(addDays(TODAY,7)))+'</span>')+kpi('Belum selesai',String(open.length),'<span>Dalam jendela jadwal ini</span>')+'</div></div>'+
    '<section class="card s12">'+table('kalender',cols,list,{nosort:true,empty:'Tidak ada jadwal.'})+'<p class="hint" style="margin-top:10px">Jadwal dihitung dari parameter pajak. Tanda selesai tersimpan di browser ini saja dan tidak dibagikan ke orang lain atau ke Google Sheets. Tanggal yang jatuh pada hari libur belum digeser.</p></section><div class="s12">'+taxParamsHtml()+'</div></div>';
}

/* ---------- Laporan ---------- */
function viewLaporan(){
  if(!allowedReport(S.rpt)){var rl=reportsAllowed();if(rl.length)S.rpt=rl[0][0]}
  var kind=S.rpt,rep=buildReport(kind,S.data,repOpts(kind));
  var akunSel=kind==='kartustok'?kartuSel():kind==='bukubesar'?sel('rptAkun','Akun','<option value="all">Semua akun</option>'+acctOptions(S.rptAkun)):'';
  return'<div class="grid">'+rptCatalog(kind)+'<section class="card s12"><div class="cardhead"><h2>Laporan terpilih: '+esc(rptName(kind))+'</h2><span class="note">'+periodName()+'</span></div>'+
    '<div class="form-grid" style="margin-top:12px">'+sel('rptKind','Jenis laporan',rptOptions(kind),'wide')+akunSel+inp('rptCo','Nama perusahaan di kop','value="'+esc(S.company)+'" autocomplete="off"','wide')+inp('rptBuat','Nama pembuat (opsional)','value="'+esc(S.signBuat)+'" autocomplete="off"')+inp('rptMgr','Nama Manager Operasional','value="'+esc(S.signMgr)+'" autocomplete="off" placeholder="Disetujui oleh"')+inp('rptGm','Nama General Manager','value="'+esc(S.signGm)+'" autocomplete="off" placeholder="Diketahui oleh"')+
    '<div class="actions"><button type="button" class="btn primary" data-dl="pdf|'+kind+'">Unduh PDF</button><button type="button" class="btn" data-dl="csv|'+kind+'">Unduh CSV</button></div></div>'+
    '<p class="hint" style="margin-top:10px">Setiap laporan dan form memuat kolom pengesahan: dibuat oleh staf divisi, disetujui Manager Operasional, dan diketahui General Manager. Nama boleh dikosongkan untuk ditulis tangan. Pilih periode di atas. Neraca dan Neraca Saldo dihitung sampai akhir periode. Tombol cetak langsung tidak tersedia di halaman ini, jadi unduh PDF lalu cetak dari penampil PDF. CSV memakai pemisah titik koma dan bisa dibuka di Excel.</p></section>'+clCard(rep)+'<div class="s12">'+reportHtml(rep)+'</div></div>';
}
async function downloadReport(kind,fmt){
  if(!allowedReport(kind)){toast('Laporan ini di luar akses Anda.',true);return}
  var dl=await getDl();
  if(!dl){toast('Unduhan hanya tersedia saat halaman ini dibuka di Claude.',true);return}
  var rep=buildReport(kind,S.data,repOpts(kind)),name='laporan-'+kind+'-'+iso(TODAY)+'.'+fmt,data;
  try{data=fmt==='pdf'?pdfFromReport(rep,signMeta()):reportToCsv(rep,S.company,companyAddr())}
  catch(e){toast('Laporan gagal disusun: '+shortMsg(e&&e.message),true);return}
  try{await dl.save({filename:name,data:data});toast('File siap: '+name)}
  catch(e){
    var c=e&&e.code;
    toast(c==='declined'?'Unduhan dibatalkan.':c==='rate_limited'?'Ada permintaan unduhan lain yang terbuka. Tunggu sebentar lalu coba lagi.':'Unduhan tidak bisa dilakukan di tampilan ini ('+(c||'galat')+').',c!=='declined');
  }
}

/* ---------- render ---------- */
var VIEWS={claimkirim:viewClaimKirim,struktur:viewStruktur,kryimport:viewKryImport,kryserah:viewKrySerah,karyawan:viewKaryawan,buktikas:viewBuktiKas,setpsak:viewSetPsak,taxplan:viewTaxPlan,taxcomp:viewTaxComp,taxmasa:viewTaxMasa,audprogram:viewAudProgram,audsampel:viewAudSampel,audakses:viewAudAkses,audlaporan:viewAudLaporan,setdb:viewSetDb,setkurir:viewSetKurir,lapkuartal:viewLapKuartal,cc:viewCommandCenter,pkongkir:viewSelisihOngkir,kualdata:viewKualData,returjual:viewReturJual,gajatah:viewGaJatah,gaminta:viewGaMinta,gastok:viewGaStok,gariwayat:viewGaRiwayat,gakeluar:viewGaKeluar,gamasuk:viewGaMasuk,rekonnon:viewRekonNon,inputcepat:viewInputCepat,setlaporan:viewLapJadwal,pjtier:viewPjTier,kasskenario:viewKasSkenario,crm:viewCrm,labapesanan:viewLabaPesanan,aturanalert:viewAlert,mgtpic:viewMgtPic,mprekon:viewMpRekon,mgtarget:viewMgTarget,grafiklaba:viewGrafikLaba,kalbisnis:viewKalBisnis,lapdivisi:viewLapDivisi,saldoiklan:viewSaldoIklan,pkpeta:viewPkPeta,pelanggan:viewPelanggan,bandingan:viewBandingan,matchpo:viewMatchPo,prakiraan:viewPrakiraan,jurnalberulang:viewJurnalBerulang,apatur:viewApAtur,budgetdiv:viewBudgetDiv,penagihan:viewPenagihan,rekoncod:viewRekonCod,rekonbank:viewRekonBank,margin:viewMargin,opnjadwal:viewOpnJadwal,returbeli:viewReturBeli,pengingat:viewPengingat,audit:viewAudit,audtemuan:viewAudTemuan,auditlog:viewLog,invoice:viewInvoice,terimaretur:viewRetur,asetdata:viewAsetData,asetfiskal:viewAsetFiskal,spt:viewSpt,mpsemua:viewMpSemua,settoko:viewSetToko,mpshopee:viewMpShopee,mptiktok:viewMpTiktok,mplazada:viewMpLazada,mpcair:viewMpCair,mpmutasi:viewMpMutasi,exec:viewExec,fpdaftar:viewFpDaftar,fpproses:viewFpProses,fpcetak:viewFpCetak,setlog:viewLog,tutupbuku:viewTutupBuku,setbackup:viewBackup,mdhome:viewMdHome,mdagregator:viewMdAgregator,mdekspor:viewMdEkspor,saldobank:viewSaldoBank,kasbank:viewKasBank,pindahkas:viewPindah,pjbuat:viewPaBuat,pjdaftar:viewPaDaftar,pjcair:viewPaCair,setperusahaan:viewSetPerusahaan,setpengesahan:viewSetPengesahan,setumum:viewSetUmum,setpajak:viewSetPajak,pkplg:viewPkPlg,jualbrand:viewJualBrand,ringkasan:viewRingkasan,penjualan:viewPenjualan,stok:viewStok,kas:viewKas,piutang:viewPiutang,hutang:viewHutang,anggaran:viewAnggaran,proyeksi:viewProyeksi,jurnal:viewJurnal,bukubesar:viewBuku,saldo:viewSaldo,aset:viewAset,akun:viewAkun,ppn:viewPpn,pph:viewPph,faktur:viewFaktur,kalender:viewKalender,laporan:viewLaporan,gudang:viewGudang,stokgudang:viewStokGudang,terima:viewTerima,keluar:viewKeluar,transfer:viewTransfer,opname:viewOpname,kartu:viewKartu,reorder:viewReorder,alur:viewAlur,antrean:viewAntrean,pengguna:viewPengguna,riwayat:viewRiwayat,beli:viewBeli,po:viewPo,terimapo:viewTerimaPo,pemasok:viewPemasok,rekom:viewRekom,pkdash:viewPkDash,pkdaftar:viewPkDaftar,pkclaim:viewPkClaim,pkretur:viewPkRetur,jualpic:viewJualPic,agenda:viewAgenda,petty:viewPetty,gudanglap:viewGudangLap,pklacak:viewPkLacak,pkkurir:viewPkKurir,pkkirim:viewPkKirim,pkcair:viewPkCair,pksaldo:viewPkSaldo,pkimpor:viewPkImpor,rekap:viewRekap,mkdash:viewMkDash,mktarget:viewMkTarget,mkiklan:viewMkIklan,mkkinerja:viewMkKinerja,mkbrand:viewMkBrand};
function renderView(){
  if(S._rv){S._rvAgain=1;return}
  S._rv=1;
  try{renderView0()}finally{S._rv=0;balanceKpis()}
  if(S._rvAgain){S._rvAgain=0;renderView()}
}
/* Kartu input (formulir dan impor berkas) selalu di posisi paling atas halaman, di bawah banner setup sheet. */
function inputsFirst(){
  var root=$('view'),g=root&&root.querySelector(':scope > .grid');if(!g)return;
  var kids=Array.prototype.slice.call(g.children);
  var isBan=function(el){var h=el.querySelector('h2');return el.tagName==='SECTION'&&h&&/belum ada|belum tersedia|belum lengkap/i.test(h.textContent)};
  var isIn=function(el){return el.tagName==='SECTION'&&el.classList.contains('card')&&!isBan(el)&&(el.querySelector('form[data-form]')||el.querySelector('input[type=file]'))&&(!el.querySelector('.tbl')||el.id==='islBox')};
  var ins=[],ref=null;
  for(var i=0;i<kids.length;i++){if(!ref&&!isBan(kids[i])){ref=kids[i];break}}
  if(!ref)return;
  kids.forEach(function(el){if(isIn(el)&&el!==ref)ins.push(el)});
  if(isIn(ref)){ins=ins.filter(function(el){return el!==ref})}
  var row=0,last=null,lastRow=0;
  ins.forEach(function(el){
    var m=/\bs(4|6|8|12)\b/.exec(el.className),w=m?+m[1]:12;
    if(row+w>12)row=0;
    lastRow=row;row=(row+w)%12;last={el:el,w:w};
    g.insertBefore(el,ref);
  });
  if(last&&row!==0){var nw=12-lastRow;if([4,6,8,12].indexOf(nw)<0)nw=12;last.el.className=last.el.className.replace(/\bs(4|6|8|12)\b/,'s'+nw)}
  fillRows(g);
}
/* Isi baris yang belum penuh: kartu terakhir di baris itu dilebarkan agar tidak ada ruang kosong di kanan. */
function fillRows(g){
  if(window.innerWidth<=880)return;
  var kids=Array.prototype.slice.call(g.children).filter(function(e){return e.offsetParent!==null||e.hidden===false&&e.style.display!=='none'});
  var wOf=function(el){var m=/\bs(4|6|8|12)\b/.exec(el.className);return m?+m[1]:12};
  var setW=function(el,n){if(/\bs(4|6|8|12)\b/.test(el.className))el.className=el.className.replace(/\bs(4|6|8|12)\b/,'s'+n);else el.className+=' s'+n};
  var row=0,lastEl=null;
  kids.forEach(function(el){
    if(el.hidden)return;
    var w=wOf(el);
    if(row+w>12){if(lastEl&&row<12)setW(lastEl,wOf(lastEl)+12-row);row=0}
    row+=w;lastEl=el;
    if(row>=12){row=0;lastEl=null}
  });
  if(lastEl&&row>0&&row<12)setW(lastEl,wOf(lastEl)+12-row);
}
function renderView0(){
  srcStash();
  var h,A=access();
  if(A.mode==='wait'||A.mode==='login'){$('view').innerHTML=blockedHtml(A);return}
  if(!canTab(S.tab)){var ft=firstTab();if(ft&&ft!==S.tab){S.tab=ft;renderNav()}else{$('view').innerHTML='<section class="card"><p class="empty">Anda tidak memiliki akses ke menu apa pun. Hubungi Admin.</p></section>';return}}
  try{h=VIEWS[S.tab]()}catch(e){h='<section class="card"><p class="msg err">Menu ini gagal ditampilkan: '+esc(shortMsg(e&&e.message))+'</p></section>';if(window.console)console.error(e)}
  $('view').innerHTML=accessNote()+((S.tab==='ppn'||S.tab==='faktur'||S.tab==='setpajak')?pkpBanner():'')+h;
  srcPlace();
  try{inputsFirst()}catch(_){}
  try{scanButtons()}catch(_){}
  applyReadOnly();
  try{rowClickify()}catch(_){}
  try{kryHook()}catch(_){}
  labelTables();
  calcSale();calcOp();fillSale();
}
function renderAll(){applyTheme();document.body.classList.toggle('fixedsrc',!!TETAP);document.body.classList.toggle('isadm',!!(access().admin||(S.auth&&S.auth.isOwner)));S.menuOpen=false;renderSheet();refreshCash(S.data.akun);applySettings();renderBrand();syncGate();fillControls();renderNav();renderSource();renderKpis();renderView();balanceKpis();renderNotif()}
function setTab(t){
  if(TAB_ALIAS[t]){t=TAB_ALIAS[t];history.replaceState(null,'','#'+t)}
  S.tab=TABS.indexOf(t)>=0?t:(firstTab()||'ringkasan');
  if(!canTab(S.tab)&&firstTab()){S.tab=firstTab();history.replaceState(null,'','#'+S.tab)}
  S.last[groupOf(S.tab).id]=S.tab;S.menuOpen=false;renderSheet();
  renderNav();renderKpis();renderView();balanceKpis();
}

/* ---------- formulir ---------- */
function v(id){var e=$(id);return e?e.value:''}
function saleTotals(){
  var c=S.cart||[],sub=0;c.forEach(function(x){if(!x.bonus)sub+=x.qty*x.harga});
  var dis=Math.max(0,Math.min(Math.round(num(v('fDiskon'))),sub)),dpp=sub-dis,noPpn=v('fPpn')!=='Ya',ppn=noPpn?0:Math.round(dpp*ppnEff(S.tax)),ong=Math.max(0,Math.round(num(v('fOngkir'))));
  var cod=v('fMetode')==='cod',base=dpp+ppn+ong,pct=cod?(parseFloat(v('fFeeCod'))||0):0,fb=sub+ong,fee=Math.round(fb*pct),bul=cod?Math.round(num(v('fBulat'))):0;
  bul=Math.max(bul,-(base+fee));
  return{sub:sub,dis:dis,dpp:dpp,ppn:ppn,ong:ong,noPpn:noPpn,cod:cod,pct:pct,fb:fb,fee:fee,bul:bul,base:base,gross:base+fee+bul};
}
function calcSale(){
  var el=$('fCalc');if(!el)return;
  var t=saleTotals(),cc=$('fCnt');
  if(cc)cc.textContent='('+(S.cart||[]).length+' item)';
  var sc=$('saleCart');var sg=JSON.stringify(S.cart||[]);if(sc&&sc.dataset.n!==sg){sc.innerHTML=saleCartHtml();sc.dataset.n=sg;labelTables()}
  el.innerHTML='<div class="cl"><span>Subtotal barang</span><b>'+rp(t.sub)+'</b></div>'+(t.dis?'<div class="cl"><span>Diskon</span><b>-'+rp(t.dis)+'</b></div>':'')+'<div class="cl"><span>DPP</span><b>'+rp(t.dpp)+'</b></div><div class="cl"><span>PPN</span><b>'+rp(t.ppn)+'</b></div>'+(t.ong?'<div class="cl"><span>Ongkir</span><b>'+rp(t.ong)+'</b></div>':'')+(t.fee?'<div class="cl"><span>Fee COD ('+dec(t.pct*100)+'% dari barang + ongkir '+rp(t.fb)+')</span><b>'+rp(t.fee)+'</b></div>':'')+(t.bul?'<div class="cl"><span>Pembulatan</span><b>'+(t.bul<0?'-':'')+rp(Math.abs(t.bul))+'</b></div>':'')+'<div class="cl tot"><span>Total tagihan</span><b>'+rp(t.gross)+'</b></div>';
}
function cartStokCek(p,q){
  var di=sum((S.cart||[]).filter(function(x){return x.kode===p.kode}),function(x){return x.qty});
  if(!(p.stok>0))return p.nama+' stok habis, tidak bisa dijual.';
  if(di+q>p.stok)return'Stok '+p.nama+' tersisa '+nf.format(p.stok)+(di?', '+nf.format(di)+' sudah ada di daftar':'')+'. Qty melebihi stok.';
  return''
}
function stokWarn(){
  var el=$('fStokWarn');if(!el)return;
  var p=S.data.stok.find(function(x){return x.kode===v('fProd')}),q=Math.floor(+v('fQty'))||0,t='';
  if(p)t=cartStokCek(p,q>0?q:1);
  el.textContent=t;el.hidden=!t
}
function saleAdd(){
  var p=S.data.stok.find(function(s){return s.kode===v('fProd')}),q=Math.floor(+v('fQty'))||0,h=Math.round(num(v('fHarga')));
  if(!p||!(q>0))return fail('saleForm','Pilih produk dan isi Qty.');
  if(!(h>=0))return fail('saleForm','Harga jual tidak valid.');
  var sk=cartStokCek(p,q);if(sk)return fail('saleForm',sk);
  setMsg('saleForm','',false);
  S.cart=S.cart||[];
  var ex=S.cart.find(function(x){return!x.bonus&&x.kode===p.kode&&x.harga===h});
  if(ex)ex.qty+=q;else S.cart.push({kode:p.kode,nama:p.nama,kategori:p.kategori,qty:q,harga:h});
  $('fQty').value=1;calcSale();
}
function bonusAdd(){
  var j=v('fBJenis'),q=Math.floor(+v('fBQty'))||0;
  if(!(q>0))return fail('saleForm','Isi jumlah bonus.');
  S.cart=S.cart||[];setMsg('saleForm','',false);
  if(j==='V'){
    var nm=bnClean(v('fBNama')),nom=Math.round(num(v('fBNom')));
    if(!nm)return fail('saleForm','Isi nama voucher, mis. Voucher Loyalty Card Rp50.000.');
    if(!(nom>0))return fail('saleForm','Isi nilai voucher (Rp).');
    S.cart.push({kode:'VCR',nama:nm,kategori:'Voucher',qty:q,harga:nom,bonus:'V',lbl:nm});
  }else{
    var p=stokOf(v('fBProd'));if(!p)return fail('saleForm','Pilih barang atau produk bonus.');
    var sk=cartStokCek(p,q);if(sk)return fail('saleForm',sk);
    var ex=S.cart.find(function(x){return x.bonus===j&&x.kode===p.kode});
    if(ex)ex.qty+=q;else S.cart.push({kode:p.kode,nama:p.nama,kategori:p.kategori,qty:q,harga:0,bonus:j,lbl:''});
  }
  $('fBQty').value=1;calcSale();
}
function bonusToggle(){var vv=v('fBJenis')==='V';[['bnStok',vv],['bnVcr',!vv],['bnVcr2',!vv]].forEach(function(z){var e=$(z[0]);if(e)e.hidden=z[1]})}
function fail(fid,t){setMsg(fid,t,true)}
function noPpn0(){return v('fPpn')!=='Ya'}
/* ===== Log aktivitas, notifikasi, tema ===== */
function nowStamp(){var n=new Date();return fd(n)+' '+pad(n.getHours())+':'+pad(n.getMinutes())+':'+pad(n.getSeconds())}
function logAdd(aksi,rinci){
  try{
    var A=access(),rec=(S.who&&S.who.u)?findUser(S.who.u):null;
    var o={waktu:nowStamp(),user:(S.who&&S.who.u)||(A.mode==='open'?'pemilik':''),nama:(rec&&rec.nama)||A.nama||(A.mode==='open'?'Admin':''),peran:A.peran||'',aksi:String(aksi||''),rinci:String(rinci||'')};
    if(!o.user&&!o.nama)return;
    S.data.log.push(o);
    if(!S.demo&&S.idx.Log)getMcp().then(function(m){if(m)return appendObjs(m,'Log',[o])}).catch(function(){});
  }catch(_){}
}
function logCommit(spec){
  var names=[];['appends','updates','deletes'].forEach(function(k){(spec[k]||[]).forEach(function(x){var n=Array.isArray(x)?x[0]:x.sheet;if(n&&n!=='Log'&&n!=='Akun'&&names.indexOf(n)<0)names.push(n)})});
  if(!names.length)return;
  var verb=(spec.deletes||[]).length?'Hapus':(spec.appends||[]).length?'Tambah':'Ubah';
  logAdd(verb+' '+(names.length>3?names.slice(0,2).join(', ')+' +'+(names.length-2)+' sheet':names.join(', ')),spec.ok||'');
}
function logMissing(){return!S.demo&&!S.idx.Log}
function viewLog(){
  var rows=S.data.log.map(function(x,i){x._i=i;return x}).filter(function(x){return qmatch(x.user,x.nama,x.aksi,x.rinci,x.peran)}).reverse();
  var cols=[
    {k:'i',l:'Waktu',v:function(x){return x._i},f:function(x){return esc(x.waktu)},nw:1},
    {k:'nama',l:'Pengguna',v:function(x){return x.nama},f:function(x){return'<b>'+esc(x.nama||x.user)+'</b>'+(x.user?'<br><span class="dim">'+esc(x.user)+'</span>':'')}},
    {k:'peran',l:'Jabatan',v:function(x){return x.peran}},
    {k:'aksi',l:'Aksi',v:function(x){return x.aksi},f:function(x){return chip(x.aksi,/^Hapus|Reset/.test(x.aksi)?'crit':/^Login|^Logout/.test(x.aksi)?'':'acc')}},
    {k:'rinci',l:'Rincian',v:function(x){return x.rinci}}
  ];
  if(!S.sort.log)S.sort.log={k:'i',d:-1};
  var ban=logMissing()?'<section class="card s12"><h2>Sheet Log belum ada</h2><p class="hint">Log aktivitas disimpan di sheet <b>Log</b>. Sheet lain tidak diubah.</p><div class="actions"><button type="button" class="btn primary" data-act="mk-sheets" data-n="Log"'+(S.busy?' disabled':'')+'>Buat sheet Log</button></div></section>':'';
  return'<div class="grid">'+ban+'<section class="card s12"><div class="sumline"><span><b>'+nf.format(rows.length)+'</b> catatan</span><span>Setiap tambah, ubah, hapus, login, dan backup tercatat otomatis: siapa, kapan, apa.</span></div>'+table('log',cols,rows,{empty:'Belum ada aktivitas tercatat.'})+'</section></div>';
}
async function makeSheets(names){
  if(S.busy)return;
  if(!isAdm()&&!(S.who&&S.who.u&&access().mode==='ok'&&!roHere())){toast('Minta Admin atau pengguna dengan akses Edit untuk membuat sheet ini.',true);return}
  S.busy=true;renderSource();renderView();
  try{
    var m=await getMcp();if(!m)throw{code:'capability_disabled'};
    var meta=payloadOf(await call(m,'get_spreadsheet',{spreadsheetId:S.sheetId,fields:['sheets.properties.title']}));
    var titles=((meta&&meta.sheets)||[]).map(function(s){return s.properties&&s.properties.title}).filter(Boolean);
    for(var i=0;i<names.length;i++){
      var n=names[i];
      if(!titles.some(function(t){return norm(t)===norm(n)}))await call(m,'update_spreadsheet',{spreadsheetId:S.sheetId,requests:[{addSheet:{properties:{title:n}}}]});
      await writeChunks(m,n,rowsFor(n,[]));
    }
    toast('Sheet '+names.join(', ')+' siap.');
  }catch(e){toast((isAmbiguous(e)?'Hasil belum pasti, periksa sheet. ':'')+errMsg(e),true)}
  finally{S.busy=false}
  await loadAll(true);renderAll();
}
/* tema */
function themeNow(){var t=lsGet('dasbor.theme','');if(t==='light'||t==='dark')return t;try{return window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}catch(_){return'light'}}
function applyTheme(){var t=lsGet('dasbor.theme','');var r=document.documentElement;if(t==='light'||t==='dark')r.setAttribute('data-theme',t);else r.removeAttribute('data-theme');var b=$('btnTheme');if(b){var d=themeNow()==='dark';b.innerHTML=d?'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>':'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';b.title=d?'Ganti ke mode siang':'Ganti ke mode malam';b.setAttribute('aria-label',b.title)}}
function toggleTheme(){lsSet('dasbor.theme',themeNow()==='dark'?'light':'dark');applyTheme()}
/* notifikasi */
function notifKey(){return'dasbor.nr.'+((S.who&&S.who.u)||'x')}
function notifReadSet(){try{var a=JSON.parse(lsGet(notifKey(),'[]'));var o={};a.forEach(function(x){o[x]=1});return o}catch(_){return{}}}
function notifList(){
  var D=S.data,A=access(),out=[];
  if(A.mode!=='ok'&&A.mode!=='open')return out;
  function add(id,lv,txt,tab){if(canTab(tab))out.push({id:id,lv:lv,txt:txt,tab:tab})}
  try{
    var od=D.piutang.filter(function(p){return sisaPiut(p)>0&&late(p)>0});
    if(od.length)add('pi|'+od.length+'|'+Math.round(sum(od,sisaPiut)),'crit',od.length+' piutang lewat jatuh tempo, total '+rp(sum(od,sisaPiut)),'piutang');
    var hd=D.pembelian.filter(function(b){return sisaHut(b)>0&&late(b)>-8});
    if(hd.length)add('hu|'+hd.length+'|'+Math.round(sum(hd,sisaHut)),'warn',hd.length+' hutang jatuh tempo dalam 7 hari atau terlambat, total '+rp(sum(hd,sisaHut)),'hutang');
    if(kuAcc()){var c1=(D.kirimulang||[]).filter(function(x){return x.status==='Diajukan'}).length;if(c1)add('kua|'+c1,'warn',c1+' claim customer menunggu pemeriksaan Accounting','kirimulang')}
    if(kuMgr()){var c2=(D.kirimulang||[]).filter(function(x){return x.status==='Diperiksa'}).length;if(c2)add('kum|'+c2,'warn',c2+' claim customer sudah diperiksa, menunggu persetujuan Manager Operasional','kirimulang')}
    if(canGroup('fulfillment')||access().admin){var c3=(D.kirimulang||[]).filter(function(x){return x.status==='Disetujui'}).length;if(c3)add('kuf|'+c3,'warn',c3+' claim customer disetujui, siap dikirim ulang','claimkirim')}
    if(kuAtasan()){var kq=0,pq=(D.penggantian||[]).filter(function(x){return x.status==='Diajukan'}).length;if(pq)add('pga|'+pq,'warn',pq+' klaim penggantian barang diajukan, menunggu keputusan pabrik','gantibrg')}
    var low=D.stok.filter(function(s){return s.stok<=s.min});
    if(low.length)add('st|'+low.length,'warn',low.length+' barang di bawah stok minimum','stok');
    var ag=agDue(D);
    if(ag.late.length)add('agl|'+ag.late.length,'crit',ag.late.length+' agenda terlambat belum selesai','agenda');
    if(ag.today.length)add('agt|'+ag.today.length,'warn',ag.today.length+' agenda hari ini: '+ag.today.slice(0,2).map(function(a){return a.judul}).join(', '),'agenda');
    if(ag.soon.length)add('ags|'+ag.soon.length,'','Pengingat: '+ag.soon.length+' agenda akan datang ('+ag.soon.slice(0,2).map(function(a){return a.judul+' '+fd(a.tgl)}).join(', ')+')','agenda');
    var tg=tgDue();
    if(tg.late.length)add('tgl|'+tg.late.length,'crit',tg.late.length+' tugas Anda terlambat: '+tg.late.slice(0,2).map(function(t){return t.judul}).join(', '),'tugassaya');
    if(tg.today.length)add('tgt|'+tg.today.length,'warn',tg.today.length+' tugas tenggat hari ini: '+tg.today.slice(0,2).map(function(t){return t.judul}).join(', '),'tugassaya');
    if(tg.soon.length)add('tgs|'+tg.soon.length,'','Pengingat tugas: '+tg.soon.length+' tugas mendekati tenggat ('+tg.soon.slice(0,2).map(function(t){return t.judul+' '+fd(t.tenggat)}).join(', ')+')','tugassaya');
    if(tg.baru.length)add('tgb|'+tg.baru.length,'warn',tg.baru.length+' tugas baru dari atasan belum Anda mulai','tugassaya');
    var cd=crDue();if(cd.late.length)add('crl|'+cd.late.length,'crit',cd.late.length+' brief Creative Anda terlambat','crbrief');if(cd.baru.length)add('crb|'+cd.baru.length,'warn',cd.baru.length+' brief Creative baru untuk Anda','crbrief');if(cd.unassigned.length)add('cru|'+cd.unassigned.length,'warn',cd.unassigned.length+' brief Creative belum ada PIC','crbrief');
    var hd=hrDue();if(hd.wait.length)add('hrw|'+hd.wait.length,'warn',hd.wait.length+' pengajuan cuti atau izin menunggu keputusan Anda','cutiku');if(hd.kon.length)add('hrk|'+hd.kon.length,'crit',hd.kon.length+' kontrak karyawan berakhir dalam 30 hari','hrdash');
    var stl=stTeamLate();if(stl)add('stl|'+stl,'crit',stl+' tugas anggota tim Anda terlambat','struktur');
    if(tg.given.length)add('tgg|'+tg.given.length,'crit',tg.given.length+' tugas yang Anda berikan terlambat dikerjakan PIC','tugastim');
    var ap=D.persetujuan.filter(apAktif);
    if(ap.length)add('ap|'+ap.length,'warn',ap.length+' dokumen menunggu persetujuan','antrean');
    var pa=D.pengajuan.filter(function(h){var s=paNextStep(h.status);return s&&paCan(s)});
    if(pa.length)add('pa|'+pa.length,'warn',pa.length+' pengajuan anggaran menunggu tindakan Anda','pjdaftar');
    var pb=D.paket.filter(function(p){return p.status==='Bermasalah'});
    if(pb.length)add('pk|'+pb.length,'crit',pb.length+' paket bermasalah perlu ditindaklanjuti','pkdaftar');
    var pmf=pkMasalah(D,null,null).filter(function(x){return x.hasil==='Masih gagal antar'&&!x.followed&&diffDays(TODAY,x.tglGagal)>=2});
    if(pmf.length)add('pkf|'+pmf.length,'crit',pmf.length+' paket gagal antar belum di-follow up lebih dari 1 hari','pklacak');
    var nnl=nnRows().filter(function(x){return x.ship&&x.ship.terima&&diffDays(TODAY,x.ship.terima)>=3});
    if(nnl.length)add('nnr|'+nnl.length+'|'+Math.round(sum(nnl,function(x){return x.sisa})),'warn',nnl.length+' faktur Non COD sudah diterima pelanggan lebih dari 2 hari tapi belum direkon Finance ('+rp(sum(nnl,function(x){return x.sisa}))+')','rekonnon');
    var gqn=(D.gaminta||[]).filter(function(x){return x.status==='Diajukan'}).length;
    if(gqn)add('gq|'+gqn,'info',gqn+' permintaan barang GA menunggu disetujui','gaminta');
    var gal=(D.gastok||[]).filter(function(x){return x.stok<=x.min}).length;
    if(gal)add('gal|'+gal,'warn',gal+' barang ATK atau seragam di bawah stok minimum','gastok');
    [['Perlu Dikemas','Perlu dikemas'],['Validasi Pesanan','Menunggu validasi'],['Siap Dikirim','Siap dikirim']].forEach(function(z){
      var n=D.pesanan.filter(function(p){return p.status===z[0]}).length;
      if(n)add('ps|'+z[0]+'|'+n,'info',n+' pesanan: '+z[1],'fpproses');
    });
    var me=(access().nama||''),dr=D.pesanan.filter(function(p){return p.status==='Draft'&&(!me||p.sales===me)});
    if(dr.length)add('dr|'+dr.length,'info',dr.length+' pesanan masih draft','fpdaftar');
    alertList().forEach(function(x){add(x.id,x.lv,x.txt,x.tab)});
    deadlines(S.tax,TODAY).filter(function(x){return x.date>=TODAY&&x.date<=addDays(TODAY,7)&&!S.done[x.id]}).forEach(function(x){add('tx|'+x.id,'warn','Tenggat pajak '+x.label+' ('+x.masa+') pada '+fd(x.date),'kalender')});
  }catch(e){}
  return out;
}
function renderNotif(){
  var b=$('btnNotif'),p=$('notifPanel');if(!b||!p)return;
  var A=access();
  b.hidden=!(A.mode==='ok'||A.mode==='open');
  var L=notifList(),rd=notifReadSet(),un=L.filter(function(x){return!rd[x.id]}).length;
  b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0"/></svg>'+(un?'<span class="nbadge">'+(un>9?'9+':un)+'</span>':'');
  b.title='Pusat notifikasi';b.setAttribute('aria-label','Pusat notifikasi'+(un?', '+un+' baru':''));
  p.hidden=!S.notifOpen;
  if(S.notifOpen)p.innerHTML='<div class="nh"><b>Pusat Notifikasi</b><button type="button" class="btn sm" data-act="notif-read">Tandai semua dibaca</button></div>'+(L.length?'<ul>'+L.map(function(x){return'<li class="'+x.lv+(rd[x.id]?' rd':'')+'"><a href="#'+x.tab+'" data-act="notif-go"><i></i><span>'+esc(x.txt)+'</span></a></li>'}).join('')+'</ul>':'<p class="empty">Tidak ada notifikasi. Semua beres.</p>');
}
/* ===== Akses menu dan sub menu ===== */
var TSUB={
 umum:[['Penjualan',['penjualan','invoice','pelanggan','crm','inputcepat','returjual','kirimulang']],['Reseller',['reseller','hargareseller','resmaster']],['Rekap',['jualbrand','jualpic','pkkirim']]],
 marketplace:[['Integrasi',['mphub']],['Pesanan',['mpsemua','mpshopee','mptiktok','mplazada']],['Keuangan',['mpcair','mpmutasi','mprekon','mpjurnal']]],
 finance:[['Kas dan Bank',['kas','buktikas','kasbank','pindahkas']],['Piutang',['piutang','penagihan','rekoncod','rekonnon']],['Hutang',['hutang']],['Anggaran dan Proyeksi',['anggaran','budgetdiv','kasskenario']],['Kurir COD',['pkcair','pksaldo']]],
 accounting:[['Pembukuan',['jurnal','jurnalbalik','jurnalberulang','bukubesar','saldo']],['Rekonsiliasi dan Kas',['rekonperiode','rekonbank','petty']],['Analisis',['bandingan','margin','labapesanan']],['Aset',['asetdata','aset']],['Data Akun',['akun']],['Tutup Buku',['tutupbuku']]],
 warehouse:[['Stok',['gudang','stokgudang','kartu']],['Barang Masuk dan Keluar',['terima','terimaretur','keluar','transfer']],['Stok Opname',['opname','opnjadwal']],['Laporan',['gudanglap']]],
 purchasing:[['Ringkasan',['beli']],['Pesanan',['po','terimapo','matchpo']],['Pemasok',['pemasok','returbeli']],['Perencanaan',['prakiraan','rekom']]],
 paket:[['Ringkasan',['pkdash']],['Paket',['pkpeta','pkdaftar','pkclaim','pklacak']],['Analisis',['pkretur','pkongkir','pkkurir','pkplg']],['Pencairan',['pkrekonc']]],
 creative:[['Brief',['crdash','crbrief']],['Pustaka',['crbank']]],
 marketing:[['Ringkasan',['mkdash']],['Iklan',['mkiklan','saldoiklan','mkkinerja']],['Brand dan Target',['mktarget','mkbrand']]],
 ga:[['Stok',['gastok']],['Barang Masuk dan Keluar',['gamasuk','gakeluar','gaminta']],['Riwayat dan Jatah',['gariwayat','gajatah']]],
 hr:[['Ringkasan',['hrdash']],['Cuti dan rekrutmen',['hrcuti','hrrekrut']]],
 sdm:[['Data',['karyawan','kryimport']],['Inventaris',['kryserah']]],
 mgtarget:[['Target',['mgtarget','mgtpic']]],
 pajak:[['Pajak Masa',['ppn','pph','faktur']],['Tahunan dan Fiskal',['spt','asetfiskal']],['Kalender',['kalender']]],
 pengaturan:[['Profil Usaha',['setperusahaan','setpengesahan','setumum','setpajak','settoko','setkurir','setpsak']],['Sistem',['setdb','alur','setlog','setbackup','setlaporan']]]
};
function tabLink(t,cur,menu){return'<a href="#'+t[0]+'"'+(t[0]===cur?' aria-current="page"':'')+(menu?' role="menuitem"':'')+'>'+esc(t[1])+'</a>'}
function tabsHtml(g,cur){
  var L=gtabs(g),sub=TSUB[g.id];
  if(!sub)return L.map(function(t){return tabLink(t,cur)}).join('');
  var by={},used={},out=[];L.forEach(function(t){by[t[0]]=t});
  sub.forEach(function(c){
    var items=c[1].filter(function(k){return by[k]}).map(function(k){used[k]=1;return by[k]});
    if(!items.length)return;
    if(items.length===1){out.push(tabLink(items[0],cur));return}
    var on=items.some(function(t){return t[0]===cur});
    out.push('<div class="tabdd'+(on?' cur':'')+'"><button type="button" class="tabbtn" data-act="tabdd" aria-haspopup="true" aria-expanded="false">'+esc(c[0])+'<svg viewBox="0 0 10 6" width="10" height="6" aria-hidden="true"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button><div class="tabmenu" role="menu">'+items.map(function(t){return tabLink(t,cur,true)}).join('')+'</div></div>');
  });
  L.forEach(function(t){if(!used[t[0]])out.push(tabLink(t,cur))});
  return out.join('');
}
function gtabs(g){var A=access(),r=A.tabs&&A.tabs[g.id];if(!r)return g.tabs;var f=g.tabs.filter(function(t){return r.indexOf(t[0])>=0});return f.length?f:g.tabs}
function aksGroups(){return GROUPS.filter(function(g){return g.id!=='pengguna'&&g.id!=='pengaturan'})}
function aksState(akses){
  var st={};
  splitAkses(akses).forEach(function(t){
    if(t.indexOf('/')>0)st[t]=1;
    else{var g=GROUPS.find(function(x){return x.id===t});if(g)g.tabs.forEach(function(tb){st[t+'/'+tb[0]]=1})}
  });
  return st;
}
function aksTree(idp,akses){
  var st=aksState(akses);
  return aksGroups().map(function(g){
    var on=g.tabs.filter(function(t){return st[g.id+'/'+t[0]]}).length;
    return'<div class="atg"><label class="chk atgh"><input type="checkbox" data-ag="'+g.id+'" id="'+idp+'G_'+g.id+'"'+(on===g.tabs.length?' checked':'')+(on>0&&on<g.tabs.length?' data-part="1"':'')+'> <b>'+esc(GROUP_LABEL[g.id]||g.l)+'</b></label><div class="ats">'+
      g.tabs.map(function(t){return'<label class="chk"><input type="checkbox" data-at="'+g.id+'" data-t="'+t[0]+'"'+(st[g.id+'/'+t[0]]?' checked':'')+'> '+esc(t[1])+'</label>'}).join('')+'</div></div>';
  }).join('');
}
function aksRead(root){
  var out=[];
  if(!root)return out;
  aksGroups().forEach(function(g){
    var subs=[].slice.call(root.querySelectorAll('input[data-at="'+g.id+'"]')),ck=subs.filter(function(x){return x.checked});
    if(subs.length&&ck.length===subs.length)out.push(g.id);else ck.forEach(function(x){out.push(g.id+'/'+x.dataset.t)});
  });
  return out;
}
function aksApply(root,akses){
  if(!root)return;
  var st=aksState(akses);
  [].forEach.call(root.querySelectorAll('input[data-at]'),function(x){x.checked=!!st[x.dataset.at+'/'+x.dataset.t]});
  aksSync(root);
}
function aksSync(root){
  [].forEach.call((root||document).querySelectorAll('input[data-ag]'),function(gb){
    var subs=[].slice.call(gb.closest('.atg').querySelectorAll('input[data-at]')),n=subs.filter(function(x){return x.checked}).length;
    gb.checked=n===subs.length&&n>0;gb.indeterminate=n>0&&n<subs.length;
  });
}
function onAcc(){
  var u=S.data.pengguna[+(S.accIdx||0)];
  if(!u)return fail('accForm','Pilih pengguna.');
  if(isAdm(u.peran))return fail('accForm','Admin selalu punya akses penuh. Ubah jabatannya lebih dulu bila perlu.');
  var tk=aksRead($('xTree'));
  if(!tk.length)return fail('accForm','Pilih minimal satu menu atau sub menu.');
  commit('accForm',{updates:[{sheet:'Pengguna',obj:u,field:'akses',value:tk.join(',')},{sheet:'Pengguna',obj:u,field:'mode',value:v('xMode')}],ok:'Akses '+(u.nama||u.userId)+' diperbarui.'});
}
function accCard(){
  var us=S.data.pengguna;
  if(!us.length)return'';
  if(S.accIdx==null||!us[S.accIdx])S.accIdx=0;
  var u=us[S.accIdx];
  var opts=us.map(function(x,i){return'<option value="'+i+'"'+(i===S.accIdx?' selected':'')+'>'+esc(x.nama+(x.userId?' ('+x.userId+')':'')+' - '+x.peran)+'</option>'}).join('');
  return formCard('accForm','Atur menu dan sub menu per pengguna',
    sel('xUser','Pengguna',opts,'wide')+
    sel('xMode','Mode','<option'+(String(u.mode).toLowerCase()==='lihat'?'':' selected')+'>Edit</option><option'+(String(u.mode).toLowerCase()==='lihat'?' selected':'')+'>Lihat</option>')+
    '<fieldset class="wide chks aks" id="xTree"><legend>Menu dan sub menu yang boleh dibuka</legend>'+(isAdm(u.peran)?'<p class="hint">Admin selalu punya akses penuh.</p>':aksTree('x',u.akses))+'</fieldset>',
    isAdm(u.peran)?null:'Simpan akses','Centang menu untuk membuka semua sub menunya, atau centang sub menu tertentu saja. Perubahan berlaku saat pengguna itu masuk kembali atau memuat ulang.','s12');
}

/* ===== Fulfillment ===== */
var PS=['Draft','Perlu Dikemas','Validasi Pesanan','Siap Dikirim','Dikirim'];
var PS_NEXT={'Perlu Dikemas':'Validasi Pesanan','Validasi Pesanan':'Siap Dikirim','Siap Dikirim':'Dikirim'};
var PS_PREV={'Validasi Pesanan':'Perlu Dikemas','Siap Dikirim':'Validasi Pesanan'};
var PS_ACT={'Perlu Dikemas':'Selesai dikemas','Validasi Pesanan':'Validasi lolos','Siap Dikirim':'Kirim'};
var PS_CLS={'Draft':'','Perlu Dikemas':'warn','Validasi Pesanan':'acc','Siap Dikirim':'acc','Dikirim':'ok'};
var MET_LBL={rekon:'Non COD - Rekon Finance',lunas:'Tunai - Lunas',tempo:'Non COD - Tempo',cod:'COD'};
function itemsOf(p){return String(p.item||'').split(';').filter(Boolean).map(function(z){var a=z.split('*');return{kode:a[0],qty:Math.floor(+a[1])||0,harga:Math.round(+a[2])||0,bonus:a[3]||'',lbl:a[4]||''}})}
function bnClean(t){return String(t||'').replace(/[;*|]/g,' ').trim()}
function itemsStr(c){return c.map(function(x){return x.kode+'*'+x.qty+'*'+x.harga+(x.bonus?'*'+x.bonus+'*'+bnClean(x.lbl):'')}).join(';')}
var BN_JENIS={B:'Barang (payung, kaos, mug, jam dinding, dll)',P:'Produk',V:'Voucher Loyalty Card'},BN_SHORT={B:'Bonus barang',P:'Bonus produk',V:'Voucher loyalty'};
function bnStock(x){return x.bonus&&x.bonus!=='V'}
function promoAkun(divisi){
  var d=String(divisi||'');
  if(/penjualan|sales|marketing/i.test(d))return'6810';
  if(/customer|crm|cs/i.test(d))return'6820';
  return'6890';
}
function psMissing(){return!S.demo&&!S.idx.Pesanan}
function stokOf(k){return S.data.stok.find(function(s){return s.kode===k})}
function itemText(p){return itemsOf(p).map(function(x){var s=stokOf(x.kode);return(x.bonus==='V'?'Voucher '+x.lbl:(s?s.nama:x.kode))+' x'+x.qty+(x.bonus?' (bonus)':'')}).join('; ')}
function ordT(p){
  var sub=0;itemsOf(p).forEach(function(x){if(!x.bonus)sub+=x.qty*x.harga});
  var dis=Math.max(0,Math.min(p.diskon||0,sub)),dpp=sub-dis,ppn=p.ppn==='Tidak'||(!p.ppn&&!isPkp())?0:Math.round(dpp*ppnEff(S.tax)),ong=p.ongkir||0,fee=p.feeCod||0,bul=p.bulat||0;
  return{sub:sub,dis:dis,dpp:dpp,ppn:ppn,ong:ong,fee:fee,bul:bul,gross:dpp+ppn+ong+fee+bul};
}
function alamatText(p){return[p.alamat,p.kec,p.kota,p.prov,p.kodepos].filter(Boolean).join(', ')}
function roBlock(){var A=access();if(A.mode==='ok'&&roHere()){toast('Mode lihat saja: tidak bisa mengubah data.',true);return true}return false}
function fpMsg(t,err){S.msg.fpForm={t:t,err:!!err}}
function fpMsgHtml(){var m=S.msg.fpForm;return'<p class="msg'+(m&&m.err?' err':'')+'" data-for="fpForm" style="margin-top:8px;white-space:pre-line">'+esc(m?m.t:'')+'</p>'}
function fpSetupCard(){
  if(!psMissing())return'';
  return'<section class="card s12"><h2>Sheet Pesanan belum ada</h2><p class="hint">Pesanan dan statusnya disimpan di sheet <b>Pesanan</b> (dan riwayat di sheet <b>Log</b>). Sheet lain tidak diubah.</p><div class="actions"><button type="button" class="btn primary" data-act="mk-sheets" data-n="Pesanan,Log"'+(S.busy?' disabled':'')+'>Buat sheet Pesanan dan Log</button></div></section>';
}
function pesananRow(o,status,no,tglKirim){
  return{no:no,tgl:o.tgl,sales:o.sales,divisi:o.divisi,pelanggan:o.pel,hp:o.hp,prov:o.prov,kota:o.kota,kec:o.kec,kodepos:o.pos||'',alamat:o.alamat,metode:o.met,ekspedisi:o.eksp,ongkir:o.ong,feeCod:o.fee||0,bulat:o.bul||0,diskon:o.dis,ppn:o.noPpn?'Tidak':'Ya',akun:o.ak,gudang:o.gud,item:itemsStr(o.items),status:status,resi:'',faktur:'',tglKirim:null,cat:o.cat||''};
}
function codToggle(){var c=v('fMetode')==='cod',a=$('fFeeL'),b=$('fBulatL');if(a)a.hidden=!c;if(b)b.hidden=!c;if(!c&&$('fBulat'))$('fBulat').value=0}
function fillSale(){
  var f=S.saleFill;if(!f)return;S.saleFill=null;
  Object.keys(f).forEach(function(k){var e=$(k);if(e)e.value=f[k]});
  var fl=$('fAkunL');if(fl&&$('fMetode'))fl.hidden=v('fMetode')!=='lunas';
  codToggle();calcSale();
}
function editDraft(no){
  var p=S.data.pesanan.find(function(x){return x.no===no});if(!p||p.status!=='Draft')return;
  S.cart=itemsOf(p).map(function(x){var s=stokOf(x.kode);return{kode:x.kode,nama:x.bonus==='V'?x.lbl:(s?s.nama:x.kode),kategori:s?s.kategori:'',qty:x.qty,harga:x.harga,bonus:x.bonus,lbl:x.lbl}});
  S.saleEdit=no;
  S.saleFill={fTgl:iso(p.tgl||TODAY),fPel:p.pelanggan,fHp:p.hp,fProv:p.prov,fKota:p.kota,fKec:p.kec,fPos:p.kodepos||'',fAlamat:p.alamat,fCatatan:p.cat||'',fMetode:p.metode||'rekon',fEksp:p.ekspedisi,fOngkir:p.ongkir,fFeeCod:((p.feeCod||0)/Math.max(1,ordT(p).sub+(p.ongkir||0))>0.025?'0.03':'0.02'),fBulat:p.bulat||0,fDiskon:p.diskon,fPpn:p.ppn||'Ya',fGud:p.gudang||GUDANG0,fAkun:p.akun||''};
  location.hash='#penjualan';
}
function saleSpec(o){
  o.pel=custUp(o.pel);
  var all=o.items,items=all.filter(function(x){return!x.bonus}),bons=all.filter(function(x){return x.bonus}),need={};
  if(!items.length)return{err:'Tidak ada produk yang dijual.'};
  all.forEach(function(x){if(x.bonus!=='V')need[x.kode]=(need[x.kode]||0)+x.qty});
  for(var k in need){
    var p=stokOf(k);
    if(!p)return{err:'Barang '+k+' tidak ada di sheet Stok.'};
    if(o.skipStok)continue;
    if(need[k]>p.stok)return{err:'Stok '+p.nama+' hanya '+nf.format(p.stok)+'. Kurangi jumlah.'};
    var hv=stokDi(k,o.gud);
    if(need[k]>hv)return{err:'Stok '+p.nama+' di '+o.gud+' hanya '+nf.format(hv)+'. Pilih gudang lain atau transfer dulu.'};
  }
  var sub=0;items.forEach(function(x){sub+=Math.round(x.qty*x.harga)});
  var dis=Math.max(0,Math.min(Math.round(o.dis||0),sub)),dpp=sub-dis,ppn=o.noPpn?0:Math.round(dpp*ppnEff(S.tax)),ong=Math.max(0,Math.round(o.ong||0)),fee=o.met==='cod'?Math.round(o.fee||0):0,bul=o.met==='cod'?Math.round(o.bul||0):0,gross=dpp+ppn+ong+fee+bul,tr=ong+fee+bul;
  var faktur=nextNo(S.data.penjualan,'faktur','INV-'+TODAY.getFullYear()+'-',4),paid=o.met==='lunas',ak=o.ak||'1100',cogs=0,left=dis,rows=[];
  items.forEach(function(x,i){
    var p=stokOf(x.kode),gl=Math.round(x.qty*x.harga),d=i===items.length-1?left:Math.round(dis*gl/(sub||1));
    if(d>left)d=left;left-=d;cogs+=x.qty*p.hpp;
    rows.push({tgl:o.tgl,faktur:faktur,pelanggan:o.pel,kategori:p.kategori,produk:p.nama,qty:x.qty,harga:x.harga,total:gl-d,status:paid?'Lunas':'Belum Lunas',kenaPpn:o.noPpn?'Tidak':'Ya',
      sales:o.sales,divisi:o.divisi,hp:o.hp,prov:o.prov,kota:o.kota,kec:o.kec,kodepos:o.pos||'',alamat:o.alamat,metode:o.met==='cod'?'COD':'Non COD',ekspedisi:o.eksp,ongkir:i===0?ong:0,feeCod:i===0?fee:0,bulat:i===0?bul:0,diskon:d,catatan:o.cat||''});
  });
  var ket='Penjualan '+faktur+' - '+o.pel,apps=[['Penjualan',rows]];
  if(paid)apps.push(['Kas',[{tgl:o.tgl,ket:'Penerimaan '+faktur+' - '+o.pel,jenis:'Masuk',akun:accName(ak),jumlah:gross}]]);
  else apps.push(['Piutang',[{faktur:faktur,pelanggan:o.pel,tglFaktur:o.tgl,jatuhTempo:addDays(o.tgl,o.met==='tempo'?30:14),jumlah:gross,dibayar:0}]]);
  apps.push(['Jurnal',jLines(o.tgl,ket,[[paid?ak:'1300',gross,0],['4100',0,dpp],['2200',0,ppn],['6400',tr<0?-tr:0,tr>0?tr:0],['5100',cogs,0],['1400',0,cogs]])]);
  var muts=[],ups=[],bStok=0,bVcr=0;
  items.forEach(function(x){muts.push(mutObj(faktur,'Pengeluaran',x.kode,o.gud,-x.qty,'Penjualan '+faktur+' - '+o.pel,o.tgl))});
  bons.forEach(function(x){
    if(x.bonus==='V'){bVcr+=x.qty*x.harga;return}
    var pb=stokOf(x.kode);bStok+=x.qty*pb.hpp;
    muts.push(mutObj(faktur,'Pengeluaran',x.kode,o.gud,-x.qty,'Bonus '+faktur+' - '+o.pel,o.tgl));
  });
  if(bStok||bVcr){
    var pa=promoAkun(o.divisi);
    var jb=jLines(o.tgl,'Bonus '+faktur+' - '+o.pel,[[pa,bStok+bVcr,0],['1400',0,bStok],['2600',0,bVcr]]),ja=apps.filter(function(z){return z[0]==='Jurnal'})[0],n0=ja[1][0].no,mm=/^(.*?)(\d+)$/.exec(n0),n1=mm[1]+String(+mm[2]+1).padStart(mm[2].length,'0');
    jb.forEach(function(l){l.no=n1;ja[1].push(l)});
  }
  for(var kk in need){var pq=stokOf(kk);ups.push({sheet:'Stok',obj:pq,field:'stok',value:pq.stok-need[kk]})}
  apps.push(['Mutasi',muts]);
  return{faktur:faktur,apps:apps,ups:ups,T:{sub:sub,dis:dis,dpp:dpp,ppn:ppn,ong:ong,fee:fee,bul:bul,gross:gross}};
}
function readOrder(){
  var si=salesInfo();
  return{tgl:pdate(v('fTgl')),pel:v('fPel').trim(),hp:v('fHp').trim(),prov:v('fProv'),kota:v('fKota').trim(),kec:v('fKec').trim(),pos:v('fPos').trim(),alamat:v('fAlamat').trim(),cat:v('fCatatan').trim(),met:v('fMetode'),eksp:v('fEksp'),ong:Math.max(0,Math.round(num(v('fOngkir')))),dis:Math.max(0,Math.round(num(v('fDiskon')))),noPpn:v('fPpn')==='Tidak',ak:v('fAkun')||'1100',gud:v('fGud')||GUDANG0,items:(S.cart||[]).map(function(x){return{kode:x.kode,qty:x.qty,harga:x.harga,bonus:x.bonus||'',lbl:x.lbl||''}}),sales:si.nama,divisi:si.divisi,fee:saleTotals().fee,bul:saleTotals().bul};
}
function onSale(){
  var mode=S.saleMode||'pesan';S.saleMode='pesan';
  if(!(S.cart&&S.cart.length)&&S.data.stok.length&&v('fProd')){var pp0=stokOf(v('fProd'));if(pp0&&Math.floor(+v('fQty'))>0)saleAdd()}
  var o=readOrder();
  if(!o.items.length||!o.items.some(function(x){return!x.bonus}))return fail('saleForm','Tambahkan minimal satu produk yang dijual (bonus saja tidak cukup).');
  if(!o.tgl||!o.pel)return fail('saleForm','Lengkapi tanggal dan nama customer.');
  if(mode!=='draft'&&String(o.hp).replace(/\D/g,'').length<8)return fail('saleForm','Isi No. HP / WhatsApp customer (minimal 8 angka).');
  if(!S.demo&&(o.fee||o.bul)){var sh=mode==='langsung'?'Penjualan':'Pesanan';if(S.idx[sh]&&S.idx[sh].feeCod===undefined)return fail('saleForm','Sheet '+sh+' belum punya kolom "Fee COD" dan "Pembulatan". Tambahkan judul kedua kolom itu di sebelah kanan kolom terakhir, lalu simpan lagi.')}
  var gt=[];if(mode!=='draft'){gt=gateSale(o);if(!gt)return}
  if(mode==='langsung'){
    if(!S.demo){
      var miss=pjColsMissing();
      if(S.idx.Penjualan&&S.idx.Penjualan.kenaPpn===undefined&&o.noPpn)return fail('saleForm','Sheet Penjualan belum punya kolom "Kena PPN". Tekan "Tambah kolom otomatis" di atas, lalu simpan lagi.');
      if(miss.indexOf('sales')>=0)return fail('saleForm','Sheet Penjualan belum punya kolom Sales dan data pengiriman. Tekan "Tambah kolom otomatis" di atas, lalu simpan lagi.');
    }
    var sp=saleSpec(o);if(sp.err)return fail('saleForm',sp.err);
    return commit('saleForm',{appends:sp.apps,updates:sp.ups.concat(gt),ok:'Tersimpan sebagai '+sp.faktur+' ('+o.items.length+' item, total '+rp(sp.T.gross)+').',after:function(){S.cart=[];S.saleEdit='';renderView()}});
  }
  if(psMissing())return fail('saleForm','Sheet Pesanan belum ada. Buka menu Fulfillment > Daftar Pesanan lalu tekan "Buat sheet Pesanan dan Log".');
  var status=mode==='draft'?'Draft':'Perlu Dikemas';
  if(S.saleEdit){
    var p=S.data.pesanan.find(function(x){return x.no===S.saleEdit});
    if(!p||p.status!=='Draft'){S.saleEdit='';return fail('saleForm','Draft tidak ditemukan atau sudah diproses.')}
    var nv=pesananRow(o,status,p.no),fl=['pelanggan','hp','prov','kota','kec','kodepos','alamat','cat','metode','ekspedisi','ongkir','diskon','ppn','akun','gudang','item','status','feeCod','bulat'],ups=[];
    fl.forEach(function(f){if(String(p[f]==null?'':p[f])!==String(nv[f]==null?'':nv[f]))ups.push({sheet:'Pesanan',obj:p,field:f,value:nv[f]})});
    if(!ups.length)ups.push({sheet:'Pesanan',obj:p,field:'status',value:status});
    return commit('saleForm',{updates:ups.concat(gt),ok:(mode==='draft'?'Draft ':'Pesanan ')+p.no+' diperbarui'+(mode==='draft'?'.':' dan masuk ke daftar pesanan (Perlu Dikemas).'),after:function(){S.cart=[];S.saleEdit='';renderView()}});
  }
  var no=nextNo(S.data.pesanan,'no','SO-'+TODAY.getFullYear()+'-',4);
  commit('saleForm',{appends:[['Pesanan',[pesananRow(o,status,no)]]],updates:gt,ok:mode==='draft'?'Tersimpan sebagai draft '+no+'.':'Pesanan '+no+' masuk ke daftar pesanan (Perlu Dikemas), total '+rp(ordT({item:itemsStr(o.items),diskon:o.dis,ppn:o.noPpn?'Tidak':'Ya',ongkir:o.ong,feeCod:o.fee,bulat:o.bul}).gross)+'.',after:function(){S.cart=[];renderView()}});
}
function validasiOrder(p){
  var it=itemsOf(p);
  if(!it.length)return'tidak ada barang';
  if(String(p.hp||'').replace(/\D/g,'').length<8)return'No. HP belum valid';
  if(!p.alamat&&!p.kota)return'alamat tujuan kosong';
  if(!p.ekspedisi)return'ekspedisi belum dipilih';
  var need={};it.forEach(function(x){if(x.bonus!=='V')need[x.kode]=(need[x.kode]||0)+x.qty});
  for(var k in need){var s=stokOf(k);if(!s)return'barang '+k+' tidak ada di Stok';if(need[k]>stokDi(k,p.gudang||GUDANG0))return'stok '+s.nama+' di '+(p.gudang||GUDANG0)+' kurang'}
  return'';
}
function shipSpec(p,resi){
  var o={tgl:TODAY,pel:p.pelanggan,hp:p.hp,prov:p.prov,kota:p.kota,kec:p.kec,pos:p.kodepos||'',alamat:p.alamat,met:p.metode,eksp:p.ekspedisi,ong:p.ongkir,fee:p.feeCod||0,bul:p.bulat||0,dis:p.diskon,noPpn:p.ppn==='Tidak',ak:p.akun||'1100',gud:p.gudang||GUDANG0,items:itemsOf(p),sales:p.sales,divisi:p.divisi,cat:p.cat||''};
  var sp=saleSpec(o);if(sp.err)return sp;
  var apps=sp.apps;
  if(KURIR.indexOf(p.ekspedisi)>=0&&resi){
    apps.push(['Paket',[{tgl:TODAY,resi:resi,faktur:sp.faktur,pelanggan:p.pelanggan,tujuan:p.kota||p.alamat,kurir:p.ekspedisi,layanan:LAYANAN[0],berat:0,ongkir:p.ongkir||0,status:'Dikirim',est:pkEst(TODAY,LAYANAN[0]),tglTerima:null,penerima:'',tanggung:(p.ongkir||0)>0?'Pelanggan':'Perusahaan',ket:'Dari pesanan '+p.no}]]);
    apps.push(['Lacak',[lcStamp({tgl:TODAY,resi:resi,status:'Dikirim',lokasi:'Fulfillment '+(p.gudang||GUDANG0),ket:'Pesanan '+p.no+' dikirim untuk faktur '+sp.faktur+'.'})]]);
  }
  var ups=sp.ups.concat([{sheet:'Pesanan',obj:p,field:'status',value:'Dikirim'},{sheet:'Pesanan',obj:p,field:'resi',value:resi},{sheet:'Pesanan',obj:p,field:'faktur',value:sp.faktur},{sheet:'Pesanan',obj:p,field:'tglKirim',value:TODAY}]);
  return{apps:apps,ups:ups,faktur:sp.faktur,T:sp.T};
}
async function fpAdvance(nos){
  if(S.busy||roBlock())return;
  var st=S.fpStage||'Perlu Dikemas',nx=PS_NEXT[st];if(!nx)return;
  var list=nos.map(function(n){return S.data.pesanan.find(function(p){return p.no===n&&p.status===st})}).filter(Boolean);
  if(!list.length){fpMsg('Centang minimal satu pesanan terlebih dulu.',true);renderView();return}
  if(psMissing()){fpMsg('Sheet Pesanan belum ada.',true);renderView();return}
  var ok=[],bad=[];
  if(nx==='Dikirim'){
    if(!S.demo){var mc=pjColsMissing();if(mc.indexOf('sales')>=0||(S.idx.Penjualan&&S.idx.Penjualan.kenaPpn===undefined)){fpMsg('Sheet Penjualan belum punya kolom baru. Buka menu Penjualan lalu tekan "Tambah kolom otomatis".',true);renderView();return}}
    var used={};S.data.paket.forEach(function(x){used[x.resi]=1});
    for(var i=0;i<list.length;i++){
      var p=list[i],resi=String(S.fpResi[p.no]||'').trim().toUpperCase().replace(/\s+/g,'');
      if(KURIR.indexOf(p.ekspedisi)>=0&&!resi){bad.push(p.no+': No. Resi / AWB belum diisi');continue}
      if(resi&&used[resi]){bad.push(p.no+': No. Resi '+resi+' sudah dipakai');continue}
      var sp=shipSpec(p,resi);
      if(sp.err){bad.push(p.no+': '+sp.err);continue}
      var no=p.no;
      await commit('fpForm',{appends:sp.apps,updates:sp.ups,ok:'Pesanan '+no+' dikirim sebagai '+sp.faktur+'.'});
      var now=S.data.pesanan.find(function(x){return x.no===no});
      if(now&&now.status==='Dikirim'){ok.push(no);if(resi)used[resi]=1;delete S.fpSel[no];delete S.fpResi[no]}
      else{var mm=S.msg.fpForm;bad.push(no+': '+(mm&&mm.t||'gagal disimpan'));break}
    }
  }else{
    list.forEach(function(p){var e=nx==='Siap Dikirim'?validasiOrder(p):'';if(e)bad.push(p.no+': '+e);else ok.push(p)});
    if(ok.length){
      await commit('fpForm',{updates:ok.map(function(p){return{sheet:'Pesanan',obj:p,field:'status',value:nx}}),ok:ok.length+' pesanan diproses ke '+nx+'.'});
      var okn=ok.map(function(p){return p.no});ok=[];okn.forEach(function(n){var q=S.data.pesanan.find(function(x){return x.no===n});if(q&&q.status===nx){ok.push(n);delete S.fpSel[n]}else bad.push(n+': gagal disimpan')});
    }
  }
  var t=(ok.length?ok.length+' pesanan berhasil diproses ke '+nx+'.':'')+(bad.length?(ok.length?'\n':'')+bad.length+' tidak diproses:\n- '+bad.join('\n- '):'');
  fpMsg(t||'Tidak ada yang diproses.',!ok.length||bad.length>0);renderView();
}
async function fpBack(nos){
  if(S.busy||roBlock())return;
  var st=S.fpStage,pv=PS_PREV[st];if(!pv)return;
  var list=nos.map(function(n){return S.data.pesanan.find(function(p){return p.no===n&&p.status===st})}).filter(Boolean);
  if(!list.length){fpMsg('Centang minimal satu pesanan terlebih dulu.',true);renderView();return}
  await commit('fpForm',{updates:list.map(function(p){return{sheet:'Pesanan',obj:p,field:'status',value:pv}}),ok:list.length+' pesanan dikembalikan ke '+pv+'.'});
  list.forEach(function(p){delete S.fpSel[p.no]});renderView();
}
function fpSubmitDraft(no){
  if(S.busy||roBlock())return;
  var p=S.data.pesanan.find(function(x){return x.no===no});if(!p||p.status!=='Draft')return;
  var e=validasiOrder(p);if(e&&/HP|alamat|ekspedisi|barang/.test(e)&&!/stok/.test(e)){fpMsg('Draft '+no+' belum lengkap: '+e+'. Tekan Ubah untuk melengkapi.',true);renderView();return}
  commit('fpForm',{updates:[{sheet:'Pesanan',obj:p,field:'status',value:'Perlu Dikemas'}],ok:'Pesanan '+no+' masuk ke daftar pesanan (Perlu Dikemas).'});
}
function fpDelDraft(no){
  if(S.busy||roBlock())return;
  var p=S.data.pesanan.find(function(x){return x.no===no});if(!p||p.status!=='Draft')return;
  if(S.fpDel!==no){S.fpDel=no;renderView();return}
  S.fpDel='';commit('fpForm',{deletes:[{sheet:'Pesanan',objs:[p]}],ok:'Draft '+no+' dihapus.'});
}
var PS_BTN={'Perlu Dikemas':'Proses Pengemasan','Validasi Pesanan':'Validasi Pesanan','Siap Dikirim':'Kirim Paket'};
function fpStageBar(){
  var D=S.data,cur=S.fpStage||'Perlu Dikemas';
  return'<div class="fpsteps" role="tablist">'+['Perlu Dikemas','Validasi Pesanan','Siap Dikirim','Dikirim'].map(function(s,i){
    var n=D.pesanan.filter(function(p){return p.status===s}).length;
    return(i?'<span class="fparr" aria-hidden="true">&#8594;</span>':'')+'<button type="button" role="tab" aria-selected="'+(s===cur)+'" class="fpstep'+(s===cur?' on':'')+'" data-act="fp-stage" data-v="'+s+'">'+(i+1)+'. '+s+(n?'<i>'+n+'</i>':'')+'</button>';
  }).join('')+'</div>';
}
function fpRows(){
  var st=S.fpStage||'Perlu Dikemas',q=String(S.fpQ||'').trim().toLowerCase();
  return S.data.pesanan.filter(function(p){
    if(p.status!==st)return false;
    if(S.fpGud&&(p.gudang||GUDANG0)!==S.fpGud)return false;
    if(S.fpEks&&p.ekspedisi!==S.fpEks)return false;
    if(q&&[p.no,p.pelanggan,p.resi,p.kota,p.sales,p.hp].join(' ').toLowerCase().indexOf(q)<0)return false;
    return true;
  }).sort(function(a,b){return String(a.no).localeCompare(String(b.no))});
}
function fpListHtml(){
  var st=S.fpStage||'Perlu Dikemas',rows=fpRows(),nx=PS_NEXT[st];S.fpSel=S.fpSel||{};S.fpResi=S.fpResi||{};
  var allOn=rows.length&&rows.every(function(p){return S.fpSel[p.no]});
  var head='<div class="fprow fphead"><div>'+(nx?'<input type="checkbox" data-act="fp-all" aria-label="Pilih semua"'+(allOn?' checked':'')+'>':'')+'</div><div>ID Pesanan &amp; Waktu</div><div>Daftar Barang (Isi Paket)</div><div>Ekspedisi &amp; Resi</div><div class="ac">Aksi</div></div>';
  var body=rows.map(function(p){
    var items=itemsOf(p).map(function(x){var s=stokOf(x.kode);return'<div class="fpitem"><b>'+nf.format(x.qty)+'x</b><div><span>'+esc(x.bonus==='V'?'Voucher '+x.lbl:(s?s.nama:x.kode))+(x.bonus?' <span class="fptag">BONUS</span>':'')+'</span><small>SKU: '+esc(x.kode)+(s&&s.kategori?' &middot; '+esc(s.kategori):'')+'</small></div></div>'}).join('');
    var resiCell=st==='Siap Dikirim'&&KURIR.indexOf(p.ekspedisi)>=0?'<input class="fresi" data-fresi="'+esc(p.no)+'" value="'+esc(S.fpResi[p.no]||'')+'" placeholder="Isi No. Resi / AWB" autocomplete="off">':(p.resi?'<b class="fpresi">'+esc(p.resi)+'</b>':(KURIR.indexOf(p.ekspedisi)>=0?'<span class="dim">Resi belum ada</span>':'<span class="dim">Tanpa resi</span>'));
    var t=ordT(p);
    return'<div class="fprow'+(S.fpSel[p.no]?' sel':'')+'"><div>'+(nx?'<input type="checkbox" data-act="fp-ck" data-no="'+esc(p.no)+'"'+(S.fpSel[p.no]?' checked':'')+' aria-label="Pilih '+esc(p.no)+'">':'')+'</div>'+
      '<div class="fpid"><div class="fptags"><span class="fptag g">'+esc(p.gudang||GUDANG0)+'</span><span class="fptag '+(p.metode==='cod'?'w':'n')+'">'+esc(MET_LBL[p.metode]||p.metode)+'</span></div><b class="mono">'+esc(p.no)+'</b><small>'+esc(fd(p.tgl))+' &middot; '+esc(p.sales||'-')+'</small></div>'+
      '<div class="fpitems">'+items+'<small class="dim">'+esc(p.pelanggan)+(p.hp?' ('+esc(p.hp)+')':'')+' &middot; '+esc(alamatText(p)||'-')+(p.metode==='cod'?' &middot; COD '+rp(t.gross):'')+'</small></div>'+
      '<div class="fpex"><span class="fptag e">'+esc(p.ekspedisi||'-')+'</span>'+resiCell+'</div>'+
      '<div class="ac">'+(nx?'<button type="button" class="btn sm fpact" data-act="fp-one" data-no="'+esc(p.no)+'"'+(S.busy?' disabled':'')+'>'+PS_BTN[st]+'</button>':'<span class="chip ok">'+esc(fd(p.tglKirim))+'</span>')+'</div></div>';
  }).join('');
  return head+(body||'<p class="empty" style="padding:24px">Tidak ada pesanan di tahap ini.</p>');
}

/* scan resi di Fulfillment */
function fpScanLog(t,lv){S.fpLog=S.fpLog||[];S.fpLog.unshift({t:t,lv:lv,at:new Date()});S.fpLog=S.fpLog.slice(0,8)}
function fpScanHtml(){
  if((S.fpStage||'Perlu Dikemas')!=='Siap Dikirim')return'';
  var a=S.fpActive?S.data.pesanan.find(function(x){return x.no===S.fpActive&&x.status==='Siap Dikirim'}):null;
  var st=a?'<div class="banner"><span>Pesanan <b class="mono">'+esc(a.no)+'</b> ('+esc(a.pelanggan)+', '+esc(a.ekspedisi||'-')+') cocok. <b>Scan No. Resi / AWB sekarang.</b></span><button type="button" class="btn sm" data-act="fp-scan-reset">Batal</button></div>':'';
  var lg=(S.fpLog||[]).map(function(x){return'<li><span class="chip '+(x.lv==='ok'?'ok':x.lv==='err'?'crit':'')+'">'+(x.lv==='ok'?'Berhasil':x.lv==='err'?'Gagal':'Info')+'</span> '+esc(x.t)+' <small class="dim">'+esc(x.at.toLocaleTimeString('id-ID'))+'</small></li>'}).join('');
  return'<div class="fpscan" style="margin-top:12px;padding:12px;border:1px solid var(--line);border-radius:12px"><label for="fpScan" style="font-weight:700">Scan resi</label>'+
    '<input id="fpScan" type="text" autocomplete="off" autocapitalize="characters" placeholder="Arahkan scanner lalu scan: ID pesanan, kemudian No. Resi / AWB" style="width:100%;margin-top:6px;font-size:16px"'+(S.busy?' disabled':'')+'>'+
    '<p class="hint" style="margin-top:6px">Scan ID pesanan yang ada di daftar (tahap Siap Dikirim), lalu scan resi pada label paket. Pesanan langsung berstatus Dikirim dengan resi tersebut dan jurnal, stok, serta paket tercatat otomatis. Ekspedisi tanpa resi (kurir toko) langsung dikirim saat ID pesanan di-scan. Scanner USB atau Bluetooth yang menekan Enter otomatis bisa dipakai.</p>'+st+(lg?'<ul class="lst" style="margin-top:8px">'+lg+'</ul>':'')+'</div>';
}
function fpFocusScan(){setTimeout(function(){var el=$('fpScan');if(el&&!el.disabled)el.focus()},0)}
async function fpScanDo(raw){
  var code=String(raw||'').trim().toUpperCase().replace(/\s+/g,'');if(!code)return;
  if(S.busy||roBlock())return;
  if((S.fpStage||'')!=='Siap Dikirim')return;
  var ord=S.data.pesanan.find(function(p){return String(p.no).toUpperCase()===code});
  if(ord){
    if(ord.status!=='Siap Dikirim'){
      fpScanLog(ord.no+(ord.status==='Dikirim'?' sudah dikirim'+(ord.resi?' (resi '+ord.resi+')':''):' masih berstatus '+ord.status+', proses dulu sampai Siap Dikirim'),'err');
    }else if(KURIR.indexOf(ord.ekspedisi)>=0){
      S.fpActive=ord.no;fpScanLog('Pesanan '+ord.no+' ditemukan ('+(ord.pelanggan||'-')+', '+ord.ekspedisi+'). Scan resi.','info');
    }else{
      S.fpResi[ord.no]='';S.fpActive='';
      await fpAdvance([ord.no]);
      var n1=S.data.pesanan.find(function(x){return x.no===ord.no});
      fpScanLog(n1&&n1.status==='Dikirim'?'Pesanan '+ord.no+' dikirim (tanpa resi).':'Pesanan '+ord.no+': '+String((S.msg.fpForm&&S.msg.fpForm.t)||'gagal').split('\n').slice(-1)[0].replace(/^- /,''),n1&&n1.status==='Dikirim'?'ok':'err');
    }
  }else{
    var act=S.fpActive?S.data.pesanan.find(function(x){return x.no===S.fpActive&&x.status==='Siap Dikirim'}):null;
    if(!act){fpScanLog('"'+code+'" bukan ID pesanan di tahap Siap Dikirim. Scan ID pesanan dulu, baru resinya.','err')}
    else{
      var no=act.no;S.fpResi[no]=code;
      await fpAdvance([no]);
      var n2=S.data.pesanan.find(function(x){return x.no===no});
      if(n2&&n2.status==='Dikirim'){fpScanLog('Pesanan '+no+' dikirim dengan resi '+code+'.','ok');S.fpActive=''}
      else{fpScanLog('Pesanan '+no+': '+String((S.msg.fpForm&&S.msg.fpForm.t)||'gagal').split('\n').slice(-1)[0].replace(/^- /,'')+' Scan ulang resi.','err');delete S.fpResi[no]}
    }
  }
  renderView();fpFocusScan();
}
function viewFpProses(){
  var D=S.data,st=S.fpStage||'Perlu Dikemas';S.fpSel=S.fpSel||{};S.fpResi=S.fpResi||{};
  var rows=fpRows(),nx=PS_NEXT[st],selN=rows.filter(function(p){return S.fpSel[p.no]}).length;
  var gOpts={};D.pesanan.forEach(function(p){gOpts[p.gudang||GUDANG0]=1});var eOpts={};D.pesanan.forEach(function(p){if(p.ekspedisi)eOpts[p.ekspedisi]=1});
  var tb='<div class="fptool"><label class="fpsearch"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input id="fpQ" type="search" placeholder="Cari ID / Resi / Pelanggan..." value="'+esc(S.fpQ||'')+'" autocomplete="off"></label>'+
    '<select id="fpGud" aria-label="Gudang"><option value="">Semua Gudang</option>'+Object.keys(gOpts).sort().map(function(k){return'<option'+(k===S.fpGud?' selected':'')+'>'+esc(k)+'</option>'}).join('')+'</select>'+
    '<select id="fpEks" aria-label="Ekspedisi"><option value="">Semua Ekspedisi</option>'+Object.keys(eOpts).sort().map(function(k){return'<option'+(k===S.fpEks?' selected':'')+'>'+esc(k)+'</option>'}).join('')+'</select>'+
    '<button type="button" class="btn" data-act="fp-refresh" title="Muat ulang data" aria-label="Muat ulang">&#8635;</button>'+
    '<button type="button" class="btn" data-act="fp-pick"'+(rows.length?'':' disabled')+'>Picking List</button>'+
    (nx?'<button type="button" class="btn primary" data-act="fp-bulk"'+(S.busy||!selN?' disabled':'')+'>'+PS_BTN[st]+(selN?' ('+selN+')':'')+' &#8594;</button>':'')+
    (PS_PREV[st]?'<button type="button" class="btn" data-act="fp-back"'+(S.busy||!selN?' disabled':'')+'>Kembalikan</button>':'')+'</div>';
  var hint={'Perlu Dikemas':'Siapkan dan kemas barang sesuai daftar isi paket.','Validasi Pesanan':'Cek isi paket, alamat, dan stok. Yang tidak lolos tidak dipindahkan dan alasannya ditampilkan.','Siap Dikirim':'Isi No. Resi / AWB lalu kirim. Faktur, piutang atau kas, jurnal, HPP, mutasi stok, dan paket Monitoring Paket tercatat otomatis.','Dikirim':'Paket yang sudah dikirim. Cetak manifes di tab Cetak Manifes.'}[st];
  return'<div class="grid">'+fpSetupCard()+'<section class="card s12 fpc"><div class="fphd"><span class="fpico" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3zM4 7.5l8 4.5 8-4.5M12 12v9"/></svg></span><div><h2>Fulfillment Center</h2><p class="hint">Alur logistik pesanan gudang. '+esc(hint)+'</p></div></div>'+fpStageBar()+tb+fpScanHtml()+fpMsgHtml()+'<div id="fpList" class="fplist">'+fpListHtml()+'</div><div class="sumline" style="margin-top:10px"><span><b>'+rows.length+'</b> pesanan</span><span>Total tagihan <b>'+rp(sum(rows,function(p){return ordT(p).gross}))+'</b></span>'+(nx?'<span><b>'+selN+'</b> dipilih</span>':'')+'</div></section></div>';
}
async function fpPickList(){
  var st=S.fpStage||'Perlu Dikemas',rows=fpRows(),sel=rows.filter(function(p){return S.fpSel&&S.fpSel[p.no]}),use=sel.length?sel:rows;
  if(!use.length){toast('Tidak ada pesanan untuk dibuat picking list.',true);return}
  var agg={};use.forEach(function(p){itemsOf(p).forEach(function(x){var a=agg[x.kode]||(agg[x.kode]={q:0,o:[]});a.q+=x.qty;a.o.push(p.no)})});
  var dl=await getDl();if(!dl){toast('Unduhan tidak tersedia di tampilan ini.',true);return}
  var rep=R('picking','Picking List Gudang','Tahap '+st+' | '+use.length+' pesanan | '+fd(TODAY)),n=0;
  rep.sections.push(SEC('',['No','Kode / SKU','Nama Barang','Qty Ambil','Untuk Pesanan','Cek'],['l','l','l','r','l','l'],[0.5,1.5,3.4,1,3.4,0.7],Object.keys(agg).sort().map(function(k){var s=stokOf(k);return{c:[String(++n),k,s?s.nama:k,nf.format(agg[k].q),agg[k].o.join(', '),'[   ]']}})));
  var A=access();rep.signers=[{lbl:'Disiapkan oleh',role:'Fulfillment',name:A.nama||'',tgl:''},{lbl:'Diperiksa oleh',role:'Supervisor',name:'',tgl:''}];rep.notes=[];
  var name='picking-list-'+iso(TODAY)+'.pdf',data;
  try{data=pdfFromReport(rep,signMeta())}catch(e){toast('Picking list gagal disusun: '+shortMsg(e&&e.message),true);return}
  try{await dl.save({filename:name,data:data});toast('File siap: '+name);logAdd('Cetak picking list',name+' ('+use.length+' pesanan)')}
  catch(e){var c=e&&e.code;toast(c==='declined'?'Unduhan dibatalkan.':'Unduhan tidak bisa dilakukan ('+(c||'galat')+').',c!=='declined')}
}
