/* ===== Penjualan Reseller: harga reseller, data reseller, dan database penjualan terpisah (sheet PenjualanReseller) ===== */
['reseller','hargareseller','resmaster'].forEach(function(t){TF[t]=''});
var RES_ROWS=10;
function resD(k){return S.data[k]||(S.data[k]=[])}
function resMissing(names){return!S.demo&&names.some(function(n){return!S.idx[n]})}
function resAktif(){return resD('reseller').filter(function(r){return String(r.status||'Aktif').toLowerCase()!=='nonaktif'})}
function resFind(nama){var n=String(nama||'').trim().toLowerCase();return resD('reseller').find(function(r){return String(r.nama).trim().toLowerCase()===n})||null}
/* Harga reseller: baris dengan Min Qty terbesar yang tidak melebihi qty; bila sama, baris terbawah (terbaru) yang dipakai. */
function resHarga(kode,qty){
  var best=null;resD('hargares').forEach(function(h){
    if(h.kode!==kode)return;var mq=h.minQty>0?h.minQty:1;if(qty<mq)return;
    if(!best||mq>=best.mq)best={mq:mq,harga:h.harga}});
  return best?best.harga:null;
}
function resPrice(kode,qty){var h=resHarga(kode,qty||1);if(h!=null)return{harga:h,ada:true};var s=stokOf(kode);return{harga:s?s.hjual||0:0,ada:false}}
function resInvList(){
  var seen={},out=[],r=range();
  resD('pnjres').forEach(function(x){
    if(!x.faktur||seen[x.faktur]||!inR(x.tgl,r)||!qmatch(x.faktur,x.pelanggan))return;
    seen[x.faktur]=1;
    var N=notaData(x.faktur),pi=S.data.piutang.find(function(z){return z.faktur===x.faktur}),sisa=pi?Math.max(0,pi.jumlah-pi.dibayar):0;
    out.push({faktur:x.faktur,tgl:x.tgl,pelanggan:x.pelanggan,n:N?N.items.length:0,total:N?N.total:0,sisa:sisa,status:sisa>0.5?'Belum Lunas':'Lunas'});
  });
  return out.sort(function(a,b){return b.tgl-a.tgl||(a.faktur<b.faktur?1:-1)});
}
/* notaData dan invoicePdf membaca sheet Penjualan; untuk faktur RSL- dibacakan dari PenjualanReseller. */
var notaDataAsliRes=notaData;
notaData=function(f){
  var r=notaDataAsliRes(f);if(r||!/^RSL-/.test(String(f)))return r;
  var keep=S.data.penjualan;S.data.penjualan=resD('pnjres');
  try{r=notaDataAsliRes(f)}finally{S.data.penjualan=keep}
  return r;
};
function resRowsHtml(){
  var opts='<option value="">- pilih barang -</option>'+S.data.stok.map(function(s){return'<option value="'+esc(s.kode)+'">'+esc(s.nama)+' (stok '+nf.format(s.stok)+')</option>'}).join(''),h='';
  for(var i=0;i<RES_ROWS;i++)h+='<div class="wide" style="display:grid;grid-template-columns:3fr 1fr 1.4fr;gap:8px"><select class="rsk" data-i="'+i+'" aria-label="Barang '+(i+1)+'">'+opts+'</select><input class="rsq" data-i="'+i+'" type="number" min="1" step="1" placeholder="Qty" aria-label="Qty '+(i+1)+'"><input class="rsh" data-i="'+i+'" type="number" min="0" step="1" placeholder="Harga reseller (Rp)" aria-label="Harga '+(i+1)+'"></div>';
  return h;
}
function resTotals(){
  var ks=[].slice.call(document.querySelectorAll('.rsk')),qs=[].slice.call(document.querySelectorAll('.rsq')),hs=[].slice.call(document.querySelectorAll('.rsh')),sub=0,n=0;
  ks.forEach(function(k,i){var q=Math.floor(+qs[i].value),h=Math.round(+hs[i].value);if(k.value&&q>0&&h>=0){sub+=q*h;n++}});
  var dp=Math.max(0,Math.min(100,parseFloat(v('rsDis'))||0)),dis=Math.round(sub*dp/100),dpp=sub-dis,noPpn=v('rsPpn')!=='Ya',ppn=noPpn?0:Math.round(dpp*ppnEff(S.tax));
  return{n:n,sub:sub,dis:dis,dpp:dpp,ppn:ppn,gross:dpp+ppn};
}
function resShowTot(){var o=$('rsTot');if(!o)return;var t=resTotals();o.innerHTML=t.n?'Subtotal <b>'+rp(t.sub)+'</b>'+(t.dis?' | Diskon <b>- '+rp(t.dis)+'</b>':'')+(t.ppn?' | PPN <b>'+rp(t.ppn)+'</b>':'')+' | Total <b>'+rp(t.gross)+'</b>':'<span class="dim">Pilih barang dan isi qty. Harga reseller terisi otomatis.</span>'}
function viewReseller(){
  var ban=resMissing(['Reseller','HargaReseller','PenjualanReseller'])?'<section class="card s12"><h2>Sheet Reseller belum ada</h2><p class="hint">Data reseller disimpan terpisah dari penjualan biasa di sheet <b>Reseller</b>, <b>HargaReseller</b>, dan <b>PenjualanReseller</b>. Sheet lain tidak diubah.</p><div class="actions"><button type="button" class="btn primary" data-act="mk-sheets" data-n="Reseller,HargaReseller,PenjualanReseller"'+(S.busy?' disabled':'')+'>Buat sheet Reseller</button></div></section>':'';
  var list=resInvList(),m0=new Date(TODAY.getFullYear(),TODAY.getMonth(),1),bulan=0;
  resD('pnjres').forEach(function(x){if(x.tgl>=m0&&x.status!=='Retur')bulan+=x.total});
  var piut=0;S.data.piutang.forEach(function(p){if(/^RSL-/.test(p.faktur))piut+=sisaPiut(p)});
  var kp='<div class="s12"><div class="kpis">'+kpi('Reseller aktif',String(resAktif().length),'<span>Data Reseller</span>')+kpi('Penjualan reseller bulan ini',rp(bulan),'<span>Sebelum PPN</span>')+kpi('Piutang reseller',rp(piut),'<span>Belum dibayar</span>',piut>0)+kpi('Faktur reseller',String(list.length),'<span>Periode terpilih</span>')+'</div></div>';
  var dl=resAktif().map(function(r){return'<option value="'+esc(r.nama)+'">'}).join('');
  var form=formCard('resForm','Penjualan reseller (harga dan database terpisah)',
    '<label for="rsPel" class="wide">Reseller<input id="rsPel" list="rsPelList" required autocomplete="off" placeholder="Ketik atau pilih nama reseller"><datalist id="rsPelList">'+dl+'</datalist></label>'+
    inp('rsHp','No HP','autocomplete="off"')+inp('rsTgl','Tanggal','type="date" required value="'+iso(TODAY)+'"')+inp('rsAlamat','Alamat','autocomplete="off"','wide')+inp('rsKota','Kota','autocomplete="off"')+
    sel('rsGud','Gudang',gudangList(S.data).map(function(g){return'<option>'+esc(g)+'</option>'}).join(''))+
    sel('rsMet','Pembayaran','<option value="tempo">Tempo 30 hari (piutang)</option><option value="lunas">Lunas / tunai</option>')+
    sel('rsAkun','Diterima di (bila lunas)',cashAccts(S.data.akun).map(function(a){return'<option value="'+esc(a.kode)+'">'+esc(a.nama)+'</option>'}).join(''))+
    inp('rsDis','Diskon tambahan (%)','type="number" min="0" max="100" step="0.5" value="0"')+
    sel('rsPpn','PPN','<option value="Ya"'+(ppnDef()==='Ya'?' selected':'')+'>Kena PPN</option><option value="Tidak"'+(ppnDef()==='Tidak'?' selected':'')+'>Tanpa PPN</option>')+
    '<p class="hint wide" style="margin:6px 0 0">Rincian barang. Harga reseller mengikuti menu Harga Reseller dan berubah otomatis menurut jumlah (harga grosir). Harga masih bisa diubah manual.</p>'+resRowsHtml()+
    '<div class="wide sumline" id="rsTot"></div>',
    'Simpan penjualan reseller','Tercatat di sheet PenjualanReseller (terpisah dari penjualan biasa). Stok berkurang, HPP dan penjualan masuk jurnal (1300 atau kas, 4100, 2200, 5100, 1400), dan piutang tercatat bila tempo. Faktur berawalan RSL-. Retur reseller belum tersedia.','s12');
  var cols=[{k:'f',l:'No Faktur',v:function(x){return x.faktur},nw:1},{k:'t',l:'Tanggal',v:function(x){return x.tgl},f:function(x){return esc(fd(x.tgl))},nw:1},{k:'p',l:'Reseller',v:function(x){return x.pelanggan}},{k:'n',l:'Barang',al:'r',n:1,v:function(x){return x.n},f:function(x){return nf.format(x.n)}},
    {k:'tt',l:'Total Tagihan',al:'r',n:1,v:function(x){return x.total},f:function(x){return rp(x.total)}},{k:'s',l:'Sisa',al:'r',n:1,v:function(x){return x.sisa},f:function(x){return x.sisa>0.5?rp(x.sisa):'<span class="dim">-</span>'}},
    {k:'st',l:'Status',v:function(x){return x.status},f:function(x){return chip(x.status,x.status==='Lunas'?'ok':'warn')}},
    {k:'a',l:'',ns:1,v:function(){return 0},f:function(x){return'<button type="button" class="btn sm primary" data-act="inv-print" data-f="'+esc(x.faktur)+'">Buat Invoice</button>'}}];
  setTimeout(resShowTot,0);
  return'<div class="grid">'+ban+kp+form+'<section class="card s12"><h2>Daftar penjualan reseller</h2>'+table('reslist',cols,list,{empty:'Belum ada penjualan reseller pada periode ini.'})+'<p class="hint" style="margin-top:8px">Pelunasan dicatat di menu Piutang seperti biasa. Tombol Buat Invoice mengunduh invoice PDF.</p></section></div>';
}
function onReseller(){
  var nama=v('rsPel').trim(),tgl=pdate(v('rsTgl'));
  if(!nama||!tgl)return fail('resForm','Isi nama reseller dan tanggal.');
  if(!mkReady('resForm',['PenjualanReseller']))return;
  var ks=[].slice.call(document.querySelectorAll('.rsk')),qs=[].slice.call(document.querySelectorAll('.rsq')),hs=[].slice.call(document.querySelectorAll('.rsh')),items=[];
  for(var i=0;i<ks.length;i++){
    if(!ks[i].value&&!qs[i].value)continue;
    var q=Math.floor(+qs[i].value),h=Math.round(+hs[i].value);
    if(!ks[i].value)return fail('resForm','Pilih barang pada baris '+(i+1)+'.');
    if(!(q>0))return fail('resForm','Qty baris '+(i+1)+' harus lebih dari 0.');
    if(!(h>=0)||!hs[i].value)return fail('resForm','Harga baris '+(i+1)+' tidak valid.');
    items.push({kode:ks[i].value,qty:q,harga:h});
  }
  if(!items.length)return fail('resForm','Isi minimal satu barang.');
  var sub=sum(items,function(x){return x.qty*x.harga}),dp=Math.max(0,Math.min(100,parseFloat(v('rsDis'))||0)),si=salesInfo();
  var o={tgl:tgl,pel:nama,hp:v('rsHp').trim(),prov:'',kota:v('rsKota').trim(),kec:'',pos:'',alamat:v('rsAlamat').trim(),cat:'Reseller',met:v('rsMet'),eksp:'',ong:0,fee:0,bul:0,dis:Math.round(sub*dp/100),noPpn:v('rsPpn')!=='Ya',ak:v('rsAkun')||'1100',gud:v('rsGud')||GUDANG0,items:items,sales:si.nama||'',divisi:si.divisi||''};
  var sp=saleSpec(o);if(sp.err)return fail('resForm',sp.err);
  var nf0=nextNo(resD('pnjres'),'faktur','RSL-'+TODAY.getFullYear()+'-',4),old=sp.faktur,apps=[];
  sp.apps.forEach(function(a){
    var rows=a[1];
    if(a[0]==='Penjualan'){
      apps.push(['PenjualanReseller',rows.map(function(r,i){return{tgl:r.tgl,faktur:nf0,pelanggan:r.pelanggan,kategori:r.kategori,kode:items[i]?items[i].kode:'',produk:r.produk,qty:r.qty,harga:r.harga,total:r.total,diskon:r.diskon,status:r.status,kenaPpn:r.kenaPpn,hp:r.hp,alamat:r.alamat,kota:r.kota,metode:o.met==='lunas'?'Lunas':'Tempo',gudang:o.gud,sales:r.sales,catatan:'Reseller'}})]);return;
    }
    rows.forEach(function(r){['faktur','ket','no'].forEach(function(f){if(typeof r[f]==='string')r[f]=r[f].split(old).join(nf0)})});
    apps.push(a);
  });
  var ex=resFind(nama),extra=[];
  if(!ex&&!S.demo&&!S.idx.Reseller){}else if(!ex){extra.push(['Reseller',[{kode:nextNo(resD('reseller'),'kode','RS-',3),nama:nama,hp:o.hp,alamat:o.alamat,kota:o.kota,diskon:dp,status:'Aktif',cat:'Ditambahkan dari penjualan'}]])}
  commit('resForm',{appends:apps.concat(extra),updates:sp.ups,ok:'Penjualan reseller '+nf0+' tersimpan (total '+rp(sp.T.gross)+').',after:function(){renderView()}});
}
/* harga otomatis saat memilih barang, mengubah qty, atau memilih reseller */
document.addEventListener('change',function(e){
  var t=e.target;if(!t||!t.classList&&t.id!=='rsPel')return;
  if(t.id==='rsPel'){var r=resFind(t.value);if(r){var set=function(id,val){var el=$(id);if(el&&!el.value)el.value=val};set('rsHp',r.hp||'');set('rsAlamat',r.alamat||'');set('rsKota',r.kota||'');if($('rsDis'))$('rsDis').value=r.diskon||0;resShowTot()}return}
  if(t.classList.contains('rsk')||t.classList.contains('rsq'))resAuto(t.getAttribute('data-i'));
});
document.addEventListener('input',function(e){
  var t=e.target;if(!t||!t.classList)return;
  if(t.classList.contains('rsq'))resAuto(t.getAttribute('data-i'));
  else if(t.classList.contains('rsh')){t.setAttribute('data-man','1');resShowTot()}
  else if(t.id==='rsDis')resShowTot();
});
function resAuto(i){
  var k=document.querySelector('.rsk[data-i="'+i+'"]'),q=document.querySelector('.rsq[data-i="'+i+'"]'),h=document.querySelector('.rsh[data-i="'+i+'"]');
  if(k&&k.value&&h&&!h.getAttribute('data-man')){var p=resPrice(k.value,Math.floor(+q.value)||1);h.value=p.harga;h.title=p.ada?'Harga reseller':'Belum ada harga reseller, memakai harga eceran'}
  if(k&&!k.value&&h){h.value='';h.removeAttribute('data-man')}
  resShowTot();
}
/* ---------- Harga Reseller ---------- */
function viewHargaReseller(){
  var ban=resMissing(['HargaReseller'])?'<section class="card s12"><h2>Sheet HargaReseller belum ada</h2><div class="actions"><button type="button" class="btn primary" data-act="mk-sheets" data-n="Reseller,HargaReseller,PenjualanReseller"'+(S.busy?' disabled':'')+'>Buat sheet Reseller</button></div></section>':'';
  var rows=[];S.data.stok.forEach(function(s){
    var tiers=resD('hargares').filter(function(h){return h.kode===s.kode}).sort(function(a,b){return(a.minQty||1)-(b.minQty||1)});
    rows.push({s:s,tiers:tiers,h:tiers.length?tiers[0].harga:null});
  });
  var cols=[{k:'k',l:'Kode',v:function(r){return r.s.kode},nw:1},{k:'n',l:'Barang',v:function(r){return r.s.nama}},
    {k:'hpp',l:'HPP',al:'r',n:1,v:function(r){return r.s.hpp},f:function(r){return rp(r.s.hpp)}},
    {k:'ec',l:'Harga eceran',al:'r',n:1,v:function(r){return r.s.hjual||0},f:function(r){return rp(r.s.hjual||0)}},
    {k:'rs',l:'Harga reseller',al:'r',n:1,v:function(r){return r.h||0},f:function(r){return r.tiers.length?r.tiers.map(function(t){return(t.minQty>1?'mulai '+nf.format(t.minQty)+': ':'')+'<b>'+rp(t.harga)+'</b>'}).join('<br>'):'<span class="dim">belum diatur</span>'}},
    {k:'mg',l:'Margin reseller',al:'r',n:1,v:function(r){return r.h?(r.h-r.s.hpp)/r.h:-1},f:function(r){if(!r.tiers.length)return'-';return r.tiers.map(function(t){var m=t.harga?(t.harga-r.s.hpp)/t.harga*100:0;return'<span style="'+(m<5?'color:var(--crit)':'')+'">'+dec(m)+'%</span>'}).join('<br>')}}];
  var form=formCard('resHrgForm','Atur harga reseller',
    sel('rhKode','Barang',S.data.stok.map(function(s){return'<option value="'+esc(s.kode)+'">'+esc(s.nama)+' (eceran '+rp(s.hjual||0)+')</option>'}).join(''),'wide')+
    inp('rhHarga','Harga reseller (Rp)','type="number" min="0" step="1" required')+inp('rhMin','Berlaku mulai qty','type="number" min="1" step="1" value="1"')+inp('rhKet','Keterangan','autocomplete="off"'),
    'Simpan harga','Boleh membuat beberapa tingkat untuk satu barang, misalnya qty 1 dan qty 12 dengan harga lebih murah. Menyimpan harga yang sama (barang dan qty awal) menggantikan harga lama.','s12');
  return'<div class="grid">'+ban+form+'<section class="card s12"><h2>Daftar harga reseller</h2>'+table('hargares',cols,rows,{empty:'Belum ada barang di sheet Stok.'})+'</section></div>';
}
function onResHarga(){
  var k=v('rhKode'),h=Math.round(num(v('rhHarga'))),mq=Math.max(1,Math.floor(+v('rhMin')||1));
  if(!k||!(h>=0)||!v('rhHarga'))return fail('resHrgForm','Pilih barang dan isi harga.');
  if(!mkReady('resHrgForm',['HargaReseller']))return;
  var ex=resD('hargares').find(function(x){return x.kode===k&&(x.minQty||1)===mq});
  if(ex)return commit('resHrgForm',{updates:[{sheet:'HargaReseller',obj:ex,field:'harga',value:h},{sheet:'HargaReseller',obj:ex,field:'ket',value:v('rhKet').trim()}],ok:'Harga reseller diperbarui.'});
  commit('resHrgForm',{appends:[['HargaReseller',[{kode:k,harga:h,minQty:mq,ket:v('rhKet').trim()}]]],ok:'Harga reseller tersimpan.'});
}
/* ---------- Data Reseller ---------- */
function viewResMaster(){
  var ban=resMissing(['Reseller'])?'<section class="card s12"><h2>Sheet Reseller belum ada</h2><div class="actions"><button type="button" class="btn primary" data-act="mk-sheets" data-n="Reseller,HargaReseller,PenjualanReseller"'+(S.busy?' disabled':'')+'>Buat sheet Reseller</button></div></section>':'';
  var tot={};resD('pnjres').forEach(function(x){if(x.status!=='Retur'){var k=String(x.pelanggan).toLowerCase();tot[k]=(tot[k]||0)+x.total}});
  var rows=resD('reseller').slice();
  var cols=[{k:'k',l:'Kode',v:function(r){return r.kode},nw:1},{k:'n',l:'Reseller',v:function(r){return r.nama},f:function(r){return'<b>'+esc(r.nama)+'</b>'}},{k:'h',l:'HP',v:function(r){return r.hp}},{k:'c',l:'Kota',v:function(r){return r.kota}},
    {k:'d',l:'Diskon',al:'r',n:1,v:function(r){return r.diskon||0},f:function(r){return dec(r.diskon||0)+'%'}},
    {k:'t',l:'Total pembelian',al:'r',n:1,v:function(r){return tot[String(r.nama).toLowerCase()]||0},f:function(r){return rp(tot[String(r.nama).toLowerCase()]||0)}},
    {k:'s',l:'Status',v:function(r){return r.status},f:function(r){return chip(r.status||'Aktif',String(r.status||'Aktif').toLowerCase()==='nonaktif'?'warn':'ok')}}];
  var form=formCard('resMstForm','Tambah reseller',inp('rmNama','Nama reseller','required autocomplete="off"','wide')+inp('rmHp','No HP','autocomplete="off"')+inp('rmKota','Kota','autocomplete="off"')+inp('rmAlamat','Alamat','autocomplete="off"','wide')+inp('rmDis','Diskon tetap (%)','type="number" min="0" max="100" step="0.5" value="0"')+inp('rmCat','Catatan','autocomplete="off"'),'Simpan reseller','Diskon tetap otomatis terisi saat reseller dipilih di form penjualan.','s12');
  return'<div class="grid">'+ban+form+'<section class="card s12"><h2>Daftar reseller</h2>'+table('resmst',cols,rows,{empty:'Belum ada reseller. Tambahkan di atas atau langsung dari form penjualan reseller.'})+'</section></div>';
}
function onResMaster(){
  var nama=v('rmNama').trim();if(!nama)return fail('resMstForm','Isi nama reseller.');
  if(!mkReady('resMstForm',['Reseller']))return;
  if(resFind(nama))return fail('resMstForm','Reseller dengan nama itu sudah ada.');
  commit('resMstForm',{appends:[['Reseller',[{kode:nextNo(resD('reseller'),'kode','RS-',3),nama:nama,hp:v('rmHp').trim(),alamat:v('rmAlamat').trim(),kota:v('rmKota').trim(),diskon:Math.max(0,Math.min(100,parseFloat(v('rmDis'))||0)),status:'Aktif',cat:v('rmCat').trim()}]]],ok:'Reseller '+nama+' tersimpan.'});
}
VIEWS.reseller=viewReseller;VIEWS.hargareseller=viewHargaReseller;VIEWS.resmaster=viewResMaster;
/* data contoh untuk mode demo */
var genDataAsliRes=genData;
genData=function(){
  var d=genDataAsliRes.apply(this,arguments);
  d.reseller=[{kode:'RS-001',nama:'Toko Maju Jaya',hp:'081234567890',alamat:'Jl. Pasar Baru 12',kota:'Semarang',diskon:0,status:'Aktif',cat:''},{kode:'RS-002',nama:'Berkah Online Shop',hp:'081298765432',alamat:'Jl. Melati 5',kota:'Yogyakarta',diskon:2,status:'Aktif',cat:''}];
  d.hargares=[];(d.stok||[]).forEach(function(s){var hj=s.hjual||Math.round(s.hpp*1.3);d.hargares.push({kode:s.kode,harga:Math.round(hj*0.85/100)*100,minQty:1,ket:''});d.hargares.push({kode:s.kode,harga:Math.round(hj*0.8/100)*100,minQty:12,ket:'Grosir'})});
  d.pnjres=[];
  return d;
};
