/* ===== Rekonsiliasi Pencairan: Pengiriman COD vs Pencairan (paket cair, Uang COD, JNE) vs Saldo Kurir (KiriminAja) ===== */
function rcpData(){
  var D=S.data,M=pgMaps(D),pg=(D.pengiriman||[]).filter(function(x){return x.jenis==='COD'}),pc=D.pencairan||[],sk=D.saldok||[];
  var resiPg={};pg.forEach(function(x){if(x.resi)resiPg[String(x.resi).toLowerCase()]=x});
  var paketR={};(D.paket||[]).forEach(function(p){if(p.resi)paketR[String(p.resi).toLowerCase()]=p});
  var rows=pg.map(function(x){
    var c=pgCair(x,M),exp=Math.round((x.cod||0)-(x.tagihan||0)-(x.fee||0)),dif=(c.k==='cair'&&c.nom!=null&&x.cod>0&&x.tagihan>0)?Math.round(exp-c.nom):0;
    var umur=(x.stPaket==='Diterima'&&x.tglStatus)?diffDays(TODAY,x.tglStatus):0,st;
    if(c.k==='cair')st=Math.abs(dif)>1?'Nilai beda':'Cocok';
    else if(c.k==='tunggu')st='Menunggu cair';
    else if(c.k==='belum')st=umur>7?'Belum cair > 7 hari':'Belum cair';
    else if(c.k==='gagal')st='Ditolak / dikembalikan';
    else st=c.t;
    return{x:x,c:c,exp:exp,dif:dif,umur:umur,st:st};
  });
  var orphan=pc.filter(function(p){var k=String(p.resi).toLowerCase();return!resiPg[k]&&!paketR[k]});
  var skO={};sk.forEach(function(x){if(x.kat==='Pencairan COD')(skO[x.st||'-']=skO[x.st||'-']||{n:0,nom:0}),skO[x.st||'-'].n++,skO[x.st||'-'].nom+=x.nom});
  return{rows:rows,pc:pc,orphan:orphan,sk:skO,skAll:sk};
}
function viewRekonPencairan(){
  var P=S.rcp||(S.rcp={f:'masalah'}),R=rcpData(),D=S.data;
  if(!R.rows.length&&!R.pc.length&&!R.skAll.length)return'<div class="grid"><section class="card s12"><h2>Rekonsiliasi Pencairan</h2><p class="empty">Belum ada data. Impor file pengiriman dan pencairan di <a href="#pkimpor">Master Data > Impor Pencairan</a>. Format yang dikenali: Paket Cair, Uang COD kurir, JNE, dan Riwayat Saldo KiriminAja.</p></section></div>';
  var cnt=function(s){return R.rows.filter(function(r){return r.st===s}).length},sm=function(arr,f){return arr.reduce(function(a,r){return a+f(r)},0)};
  var pcT=sm(R.pc,function(p){return p.total}),pcF=sm(R.pc,function(p){return p.fee}),pcO=sm(R.pc,function(p){return p.ongkir}),pcB=sm(R.pc,pcBersih);
  var cair=R.rows.filter(function(r){return r.c.k==='cair'}),belum=R.rows.filter(function(r){return r.st==='Belum cair > 7 hari'});
  var kp='<div class="kpis">'+kpi('Paket COD',nf.format(R.rows.length),'<span>Pada data pengiriman</span>')+kpi('Sudah cair',nf.format(cair.length),'<span>'+rp(sm(cair,function(r){return r.c.nom||0}))+'</span>')+kpi('Menunggu cair',nf.format(cnt('Menunggu cair')),'<span>Status Pending kurir</span>')+kpi('Belum cair > 7 hari',nf.format(belum.length),'<span>'+rp(sm(belum,function(r){return r.x.cod}))+' tertahan</span>',belum.length>0)+kpi('Nilai beda',nf.format(cnt('Nilai beda')),'<span>Cair tidak sesuai hitungan</span>',cnt('Nilai beda')>0)+'</div>';
  var src=[['Pencairan (Paket Cair, Uang COD, JNE)',R.pc.length,pcT,pcF+pcO,pcB]];
  ['Release','Pending','Return','Cancel'].forEach(function(s){if(R.sk[s])src.push(['Saldo KiriminAja: '+s,R.sk[s].n,'','',R.sk[s].nom])});
  var sTbl='<div class="tablewrap"><table class="rtbl2"><thead><tr><th>Sumber</th><th class="r">Baris</th><th class="r">Nominal COD</th><th class="r">Potongan (ongkir dan biaya COD)</th><th class="r">Diterima bersih</th></tr></thead><tbody>'+src.map(function(r){return'<tr><td>'+esc(r[0])+'</td><td class="r">'+nf.format(r[1])+'</td><td class="r">'+(r[2]===''?'-':rp(r[2]))+'</td><td class="r">'+(r[3]===''?'-':rp(r[3]))+'</td><td class="r"><b>'+rp(r[4])+'</b></td></tr>'}).join('')+'</tbody></table></div>';
  var opt=[['masalah','Perlu ditindaklanjuti'],['all','Semua paket COD'],['Cocok','Cocok'],['Nilai beda','Nilai beda'],['Menunggu cair','Menunggu cair'],['Belum cair > 7 hari','Belum cair > 7 hari'],['Belum cair','Belum cair (baru)'],['Ditolak / dikembalikan','Ditolak / dikembalikan']];
  var L=R.rows.filter(function(r){return P.f==='all'||(P.f==='masalah'?(r.st==='Nilai beda'||r.st==='Belum cair > 7 hari'||r.st==='Ditolak / dikembalikan'):r.st===P.f)}).sort(function(a,b){return(b.umur-a.umur)||(Math.abs(b.dif)-Math.abs(a.dif))});
  var cols=[{k:'r',l:'No Resi',nw:1,v:function(r){return r.x.resi},f:function(r){return esc(r.x.resi)}},{k:'p',l:'Penerima',v:function(r){return r.x.penerima},f:function(r){return esc(r.x.penerima||'-')+'<br><small class="dim">'+esc(r.x.sumber||'')+(r.x.eks?' · '+esc(r.x.eks):'')+'</small>'}},{k:'t',l:'Tgl status',v:function(r){return+(r.x.tglStatus||0)},f:function(r){return r.x.tglStatus?esc(fd(r.x.tglStatus)):'-'}},
    {k:'c',l:'COD',al:'r',n:1,v:function(r){return r.x.cod},f:function(r){return rp(r.x.cod)}},{k:'e',l:'Seharusnya bersih',al:'r',n:1,v:function(r){return r.exp},f:function(r){return r.x.tagihan>0||r.x.fee>0?rp(r.exp):'<span class="dim">-</span>'}},{k:'n',l:'Diterima',al:'r',n:1,v:function(r){return r.c.nom||0},f:function(r){return r.c.nom!=null?rp(r.c.nom):'<span class="dim">-</span>'}},{k:'d',l:'Selisih',al:'r',n:1,v:function(r){return r.dif},f:function(r){return r.dif?'<span class="neg">'+rp(r.dif)+'</span>':'-'}},
    {k:'s',l:'Status',nw:1,v:function(r){return r.st},f:function(r){return chip(r.st+(r.umur>7&&r.c.k==='belum'?' ('+r.umur+' hari)':''),r.st==='Cocok'?'ok':r.st==='Nilai beda'||r.st==='Belum cair > 7 hari'||r.st==='Ditolak / dikembalikan'?'crit':'warn')}}];
  var orp=R.orphan.length?'<section class="card s12"><h2>Pencairan tanpa data pengiriman ('+R.orphan.length+')</h2><p class="hint">Resi ini sudah cair tetapi tidak ditemukan di data Pengiriman maupun Paket. Impor file pengirimannya atau periksa nomor resinya.</p>'+table('rcporp',[{k:'r',l:'No Resi',v:function(p){return p.resi}},{k:'t',l:'Tgl cair',v:function(p){return+p.tglCair},f:function(p){return esc(fd(p.tglCair))}},{k:'c',l:'Penerima',v:function(p){return p.penerima},f:function(p){return esc(p.penerima||'-')}},{k:'n',l:'Diterima bersih',al:'r',n:1,v:pcBersih,f:function(p){return rp(pcBersih(p))}}],R.orphan.slice(0,200),{empty:''})+'</section>':'';
  return'<div class="grid"><div class="s12">'+kp+'</div><section class="card s12"><h2>Ringkasan menurut sumber</h2>'+sTbl+'<p class="hint">Diterima bersih = nominal COD dikurangi ongkir dan biaya COD. Saldo KiriminAja dibaca per status mutasi: Release sudah masuk saldo, Pending masih menunggu.</p></section>'+
    '<section class="card s12"><div class="cardhead ctl"><h2>Rekonsiliasi per paket COD</h2>'+sel('rcpF','Tampilkan',opt.map(function(o){return'<option value="'+esc(o[0])+'"'+(P.f===o[0]?' selected':'')+'>'+esc(o[1])+'</option>'}).join(''))+'</div><p class="hint">Seharusnya bersih = COD dikurangi tagihan ongkir dan biaya COD pada data pengiriman. Selisih muncul bila yang diterima berbeda dari hitungan itu.</p>'+table('rcptbl',cols,L.slice(0,500),{nosort:true,empty:'Tidak ada paket pada filter ini.'})+(L.length>500?'<p class="hint">Menampilkan 500 dari '+L.length+' baris. Persempit dengan filter.</p>':'')+'</section>'+orp+'</div>';
}
VIEWS.pkrekonc=viewRekonPencairan;TF.pkrekonc='';
document.addEventListener('change',function(e){if(e.target&&e.target.id==='rcpF'){(S.rcp||(S.rcp={})).f=e.target.value;renderView()}});
