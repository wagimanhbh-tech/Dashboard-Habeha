/* ---------- Selisih ongkir: ongkir ditagih ke pelanggan vs tagihan kurir (Monitoring Paket > Selisih Ongkir) ---------- */
var SO_TOL=500;
function soCompute(){
  var f=nxS().so,c=nxCsv(f&&f.txt);if(!c)return null;
  var ci={resi:c.col('noresi','resi','awb','nomorresi','nomorawb'),tag:c.col('tagihan','totaltagihan','biayakirim','ongkir','totalbiaya','biaya','total','jumlah'),kurir:c.col('kurir','ekspedisi','courier'),tgl:c.col('tanggal','tgl','tglkirim','tanggalkirim'),berat:c.col('beratditagih','berat','weight','beratkg')};
  if(ci.resi<0||ci.tag<0)return{err:'Berkas harus punya kolom No Resi dan Tagihan (atau Biaya Kirim / Total).'};
  var pk={},ps={},pf={},seen={},rows=[],dupe=0,dmin=null,dmax=null,kur={};
  S.data.paket.forEach(function(p){if(p.resi)pk[String(p.resi).toUpperCase()]=p});
  (S.data.pesanan||[]).forEach(function(x){if(x.resi)ps[String(x.resi).toUpperCase()]=x;if(x.faktur&&!pf[x.faktur])pf[x.faktur]=x});
  c.rows.forEach(function(r){
    var resi=nxG(r,ci.resi).toUpperCase();if(!resi)return;
    if(seen[resi]){dupe++;return}seen[resi]=1;
    var tag=Math.round(num(nxG(r,ci.tag))),p=pk[resi]||null,o=ps[resi]||(p&&p.faktur?pf[p.faktur]:null)||null,tgl=nxDate(nxG(r,ci.tgl)),kr=(nxG(r,ci.kurir)||(p&&p.kurir)||'-'),brt=num(nxG(r,ci.berat));
    if(tgl){if(!dmin||tgl<dmin)dmin=tgl;if(!dmax||tgl>dmax)dmax=tgl}
    kur[String(kr).toUpperCase()]=1;
    var cat,tcat=p?Math.round(p.ongkir||0):0,chg=o?Math.round(o.ongkir||0):0,tg=p?p.tanggung:'';
    var selTag=p?tag-tcat:0,bocor=0;
    if(!p){cat='Tagihan tanpa paket'}
    else{
      bocor=tg==='Pelanggan'?Math.max(0,tag-chg):0;
      if(selTag>SO_TOL)cat='Tagihan di atas catatan';
      else if(bocor>SO_TOL)cat='Ongkir tidak tertagih penuh';
      else cat='Sesuai';
    }
    rows.push({resi:resi,kurir:kr,tgl:tgl,tag:tag,cat:cat,tcat:tcat,chg:chg,tg:tg,selTag:selTag,bocor:bocor,brt:brt,pel:p?p.pelanggan:'',faktur:p?p.faktur:'',pkBrt:p?p.berat:0});
  });
  var miss=[];
  if(dmin&&dmax)S.data.paket.forEach(function(p){if(p.resi&&!seen[String(p.resi).toUpperCase()]&&kur[String(p.kurir||'').toUpperCase()]&&p.tgl>=dmin&&p.tgl<=dmax&&p.status!=='Dikemas')miss.push(p)});
  var T={n:rows.length,tag:0,cat:0,chg:0,sel:0,bocor:0,diatas:0,tanpa:0,tidak:0,dupe:dupe,miss:miss.length,missNilai:0},K={};
  miss.forEach(function(p){T.missNilai+=p.ongkir||0});
  rows.forEach(function(x){
    T.tag+=x.tag;T.cat+=x.tcat;T.chg+=x.chg;T.bocor+=x.bocor;if(x.cat==='Tagihan di atas catatan'){T.diatas++;T.sel+=x.selTag}if(x.cat==='Tagihan tanpa paket')T.tanpa++;if(x.cat==='Ongkir tidak tertagih penuh')T.tidak++;
    var k=K[x.kurir]||(K[x.kurir]={kurir:x.kurir,n:0,tag:0,cat:0,chg:0,sel:0,bocor:0,diatas:0});k.n++;k.tag+=x.tag;k.cat+=x.tcat;k.chg+=x.chg;k.bocor+=x.bocor;if(x.cat==='Tagihan di atas catatan'){k.diatas++;k.sel+=x.selTag}
  });
  return{rows:rows,T:T,K:Object.keys(K).map(function(k){return K[k]}),miss:miss};
}
function viewSelisihOngkir(){
  var R=soCompute(),sample='No Resi;Kurir;Tanggal;Berat;Tagihan',
    up=nxFileCard('so','soFile','Impor tagihan kurir','Kolom wajib: No Resi dan Tagihan (boleh juga bernama Biaya Kirim atau Total). Kolom opsional: Kurir, Tanggal, Berat. Contoh header: '+sample+'. Setiap resi dicocokkan dengan Monitoring Paket. Ongkir yang ditagih ke pelanggan diambil dari Pesanan. Halaman ini hanya menganalisis dan tidak mengubah data atau jurnal.');
  if(!R)return'<div class="grid">'+up+'</div>';
  if(R.err)return'<div class="grid">'+up+'<section class="card s12"><p class="msg err">'+esc(R.err)+'</p></section></div>';
  var T=R.T,o=nxS(),flt=o.soCat||'';
  var kp=kpi('Total tagihan kurir',rp(T.tag),'<span>'+nf.format(T.n)+' resi'+(T.dupe?', '+T.dupe+' baris ganda diabaikan':'')+'</span>')+
    kpi('Tagihan di atas catatan',rp(T.sel),'<span>'+nf.format(T.diatas)+' resi, kurir menagih lebih</span>',T.diatas>0)+
    kpi('Ongkir tidak tertagih',rp(T.bocor),'<span>'+nf.format(T.tidak)+' resi yang seharusnya dibayar pelanggan</span>',T.bocor>0)+
    kpi('Paket belum ditagih',nf.format(T.miss),'<span>Estimasi '+rp(T.missNilai)+'</span>',T.miss>0);
  var kc=[{k:'kurir',l:'Kurir',v:function(x){return x.kurir}},{k:'n',l:'Resi',al:'r',n:1,v:function(x){return x.n},f:function(x){return nf.format(x.n)}},
    {k:'tag',l:'Tagihan kurir',al:'r',n:1,v:function(x){return x.tag},f:function(x){return rp(x.tag)}},{k:'cat',l:'Tercatat di sistem',al:'r',n:1,v:function(x){return x.cat},f:function(x){return rp(x.cat)}},
    {k:'sel',l:'Selisih di atas catatan',al:'r',n:1,v:function(x){return x.sel},f:function(x){return x.sel?'<b>'+rp(x.sel)+'</b> <span class="dim">('+x.diatas+' resi)</span>':'-'}},
    {k:'chg',l:'Ditagih ke pelanggan',al:'r',n:1,v:function(x){return x.chg},f:function(x){return rp(x.chg)}},{k:'bocor',l:'Tidak tertagih',al:'r',n:1,v:function(x){return x.bocor},f:function(x){return x.bocor?'<b>'+rp(x.bocor)+'</b>':'-'}}];
  var CATS=['Tagihan di atas catatan','Ongkir tidak tertagih penuh','Tagihan tanpa paket','Sesuai'];
  var seg='<div class="seg" role="group" aria-label="Filter">'+[''].concat(CATS).map(function(c){return'<button type="button" class="'+(c===flt?'on':'')+'" data-act="so-cat" data-m="'+esc(c)+'" aria-pressed="'+(c===flt)+'">'+esc(c||'Semua')+' <i>'+(c?R.rows.filter(function(x){return x.cat===c}).length:R.rows.length)+'</i></button>'}).join('')+'</div>';
  var L=R.rows.filter(function(x){return!flt||x.cat===flt}),
  rc=[{k:'resi',l:'No Resi',v:function(x){return x.resi},nw:1},{k:'kurir',l:'Kurir',v:function(x){return x.kurir},nw:1},{k:'pel',l:'Pelanggan',v:function(x){return x.pel},f:function(x){return esc(x.pel||'-')+(x.faktur?'<br><span class="dim">'+esc(x.faktur)+'</span>':'')}},
    {k:'tag',l:'Tagihan kurir',al:'r',n:1,v:function(x){return x.tag},f:function(x){return rp(x.tag)}},{k:'tc',l:'Tercatat',al:'r',n:1,v:function(x){return x.tcat},f:function(x){return x.cat==='Tagihan tanpa paket'?'-':rp(x.tcat)}},
    {k:'sel',l:'Selisih',al:'r',n:1,v:function(x){return x.selTag},f:function(x){return x.cat==='Tagihan tanpa paket'?'-':(x.selTag>0?'+':'')+rp(x.selTag)}},
    {k:'tg',l:'Ditanggung',v:function(x){return x.tg},f:function(x){return esc(x.tg||'-')},nw:1},{k:'chg',l:'Ditagih ke pelanggan',al:'r',n:1,v:function(x){return x.chg},f:function(x){return rp(x.chg)}},
    {k:'cat',l:'Hasil',v:function(x){return CATS.indexOf(x.cat)},f:function(x){return chip(x.cat,x.cat==='Sesuai'?'ok':x.cat==='Tagihan tanpa paket'?'':'crit')},nw:1}];
  var mc=[{k:'resi',l:'No Resi',v:function(x){return x.resi},nw:1},{k:'tgl',l:'Tanggal',v:function(x){return x.tgl},f:function(x){return esc(fd(x.tgl))},nw:1},{k:'kurir',l:'Kurir',v:function(x){return x.kurir}},{k:'pel',l:'Pelanggan',v:function(x){return x.pelanggan}},{k:'ong',l:'Ongkir tercatat',al:'r',n:1,v:function(x){return x.ongkir},f:function(x){return rp(x.ongkir||0)}},{k:'st',l:'Status',v:function(x){return x.status}}];
  return'<div class="grid">'+up+'<div class="s12"><div class="kpis">'+kp+'</div></div>'+
    '<section class="card s12"><h2>Per kurir</h2>'+table('soK',kc,R.K,{nosort:true})+'<p class="hint" style="margin-top:8px">Selisih di atas catatan: tagihan kurir lebih besar dari ongkir di Monitoring Paket lebih dari '+rp(SO_TOL)+' (biasanya selisih berat atau biaya tambahan). Tidak tertagih: paket yang ongkirnya ditanggung pelanggan, tetapi ongkir di Pesanan lebih kecil dari tagihan kurir.</p></section>'+
    '<section class="card s12"><div class="cardhead ctl"><h2>Rincian per resi</h2><span class="actions"><button type="button" class="btn sm" data-act="so-csv">Unduh CSV</button></span></div>'+seg+table('soR',rc,L,{empty:'Tidak ada resi pada filter ini.'})+'</section>'+
    (R.miss.length?'<section class="card s12"><h2>Paket belum ada di tagihan</h2><p class="hint">Paket dari kurir dan rentang tanggal yang sama dengan berkas, tetapi resinya tidak ada di tagihan. Bisa belum ditagih, atau resi salah ketik.</p>'+table('soM',mc,R.miss,{nosort:true})+'</section>':'')+'</div>';
}
async function onSoCsv(){
  var R=soCompute();if(!R||R.err)return;
  var rows=[['No Resi','Kurir','Pelanggan','Faktur','Tagihan Kurir','Tercatat','Selisih','Ditanggung','Ditagih ke Pelanggan','Tidak Tertagih','Hasil']];
  R.rows.forEach(function(x){rows.push([x.resi,x.kurir,x.pel,x.faktur,x.tag,x.tcat,x.selTag,x.tg,x.chg,x.bocor,x.cat])});
  await saveFile('selisih-ongkir-'+iso(TODAY)+'.csv',rowsToCsv(rows));
}
