/* ===== Tampilan ringkas: satu baris per nomor dokumen (PO, mutasi gudang, faktur penjualan). Rincian barang muncul saat nomor diklik. ===== */
function dgGroup(rows,field){
  var m={},o=[];
  rows.forEach(function(r){var k=r[field];if(k===''||k==null){o.push({key:'',lines:[r],first:r});return}var g=m[k];if(!g){g=m[k]={key:k,lines:[],first:r};o.push(g)}g.lines.push(r)});
  return o;
}
function dgLink(sheet,key){return'<button type="button" class="dglink" data-dg="'+sheet+'|'+esc(key)+'" title="Lihat rincian barang">'+esc(key)+'</button>'}
function dgItems(g,nameFn){
  var n=g.lines.length,a=nameFn(g.first);
  return esc(a)+(n>1?'<br><small class="dim">+'+(n-1)+' barang lainnya</small>':'');
}
function dgSum(L,f){return sum(L,f)}
function poGroupStatus(L){
  var act=L.filter(function(p){return p.status!=='Dibatalkan'});
  if(!act.length)return'Dibatalkan';
  if(act.every(function(p){return p.status==='Diterima'}))return'Diterima';
  if(act.some(function(p){return p.diterima>0||p.status==='Diterima Sebagian'}))return'Diterima Sebagian';
  return'Dipesan';
}
function poGroupCols(){
  return[
    {k:'tgl',l:'Tanggal',v:function(g){return g.first.tgl},f:function(g){return esc(fd(g.first.tgl))},nw:1},
    {k:'no',l:'No PO',v:function(g){return g.first.no},f:function(g){return dgLink('PO',g.first.no)},nw:1},
    {k:'pemasok',l:'Pemasok',v:function(g){return g.first.pemasok}},
    {k:'brg',l:'Barang',v:function(g){return g.lines.length},f:function(g){return dgItems(g,function(x){return brgName(x.kode)||x.kode})}},
    {k:'qty',l:'Total Qty',al:'r',n:1,v:function(g){return dgSum(g.lines,function(x){return x.qty})},f:function(g){return nf.format(dgSum(g.lines,function(x){return x.qty}))}},
    {k:'nilai',l:'Nilai',al:'r',n:1,v:function(g){return dgSum(g.lines,function(x){return x.qty*x.harga})},f:function(g){return rp(dgSum(g.lines,function(x){return x.qty*x.harga}))}},
    {k:'dt',l:'Diterima',al:'r',n:1,v:function(g){return dgSum(g.lines,function(x){return x.diterima})},f:function(g){return nf.format(dgSum(g.lines,function(x){return x.diterima}))+' / '+nf.format(dgSum(g.lines,function(x){return x.qty}))}},
    {k:'kirim',l:'Tgl Kirim',v:function(g){return g.first.tglKirim||g.first.tgl},f:function(g){var k=g.first.tglKirim;return k?esc(fd(k))+(g.lines.some(poLate)?' '+chip('Terlambat','crit'):''):''},nw:1},
    {k:'st',l:'Status',v:function(g){return poGroupStatus(g.lines)},f:function(g){return poStatusChip({status:poGroupStatus(g.lines)})}},
    editCol('PO',function(g){return g.first})
  ];
}
function poGroups(list){return dgGroup(list,'no')}
function mutGroupCols(extra){
  var sgn=function(g){var L=g.lines,pos=dgSum(L.filter(function(x){return x.qty>0}),function(x){return x.qty}),neg=dgSum(L.filter(function(x){return x.qty<0}),function(x){return x.qty});return pos&&neg?pos:pos+neg};
  var c=[
    {k:'tgl',l:'Tanggal',v:function(g){return g.first.tgl},f:function(g){return esc(fd(g.first.tgl))},nw:1},
    {k:'no',l:'No Dokumen',v:function(g){return g.first.no},f:function(g){return g.key?dgLink('Mutasi',g.key):esc(g.first.no||'')},nw:1},
    {k:'jenis',l:'Jenis',v:function(g){return g.first.jenis},f:function(g){var u=[];g.lines.forEach(function(x){if(u.indexOf(x.jenis)<0)u.push(x.jenis)});return u.length>1?chip(/^Transfer/.test(u[0])?'Transfer':u.join(' / '),''):chip(g.first.jenis,g.first.qty>0?'ok':g.first.qty<0?'warn':'')},nw:1},
    {k:'brg',l:'Barang',v:function(g){return g.lines.length},f:function(g){return dgItems(g,function(x){return x.kode+' '+brgName(x.kode)})}},
    {k:'gudang',l:'Gudang',v:function(g){return g.first.gudang},f:function(g){var u=[];g.lines.forEach(function(x){if(x.gudang&&u.indexOf(x.gudang)<0)u.push(x.gudang)});return esc(u.join(', '))}},
    {k:'qty',l:'Total Qty',al:'r',n:1,v:sgn,f:function(g){var q=sgn(g);return(q>0?'+':'')+nf.format(q)}},
    {k:'ket',l:'Keterangan',v:function(g){return g.first.ket},dim:1}
  ];
  return c.concat(extra||[],[editCol('Mutasi',function(g){return g.first})]);
}
function salesGroupCols(){
  var SM=shipMap();
  var tot=function(g){return dgSum(g.lines,function(x){return x.total})};
  return[
    {k:'tgl',l:'Tanggal',v:function(g){return g.first.tgl},f:function(g){return esc(fd(g.first.tgl))},nw:1},
    {k:'faktur',l:'No Faktur',v:function(g){return g.first.faktur},f:function(g){return g.key?dgLink('Penjualan',g.key):esc(g.first.faktur||'')},nw:1},
    {k:'pelanggan',l:'Pelanggan',v:function(g){return g.first.pelanggan},f:function(g){var x=g.first;return esc(x.pelanggan)+(x.catatan?'<br><small class="dim" title="'+esc(x.catatan)+'">Catatan: '+esc(x.catatan.length>60?x.catatan.slice(0,60)+'…':x.catatan)+'</small>':'')}},
    {k:'produk',l:'Produk',v:function(g){return g.first.produk},f:function(g){return dgItems(g,function(x){return x.produk})}},
    {k:'brand',l:'Brand',v:function(g){return brandOfKat(S.data,g.first.kategori)},f:function(g){var u=[];g.lines.forEach(function(x){var b=brandOfKat(S.data,x.kategori);if(b&&u.indexOf(b)<0)u.push(b)});return u.length?esc(u.join(', ')):'<span class="dim">-</span>'}},
    {k:'sales',l:'Sales',v:function(g){return g.first.sales||''},f:function(g){return g.first.sales?esc(g.first.sales):'<span class="dim">-</span>'}},
    {k:'metode',l:'Metode',v:function(g){return g.first.metode||''},f:function(g){return g.first.metode?chip(g.first.metode,g.first.metode==='COD'?'warn':''):'<span class="dim">-</span>'}},
    {k:'ship',l:'Pengiriman',v:function(g){var e=SM[g.first.faktur];return e&&e.kirim?+e.kirim:0},f:function(g){return shipCell(SM[g.first.faktur])}},
    {k:'qty',l:'Jml',al:'r',n:1,v:function(g){return dgSum(g.lines,function(x){return x.qty})},f:function(g){return nf.format(dgSum(g.lines,function(x){return x.qty}))}},
    {k:'total',l:'Total (DPP)',al:'r',n:1,v:tot,f:function(g){return rp(tot(g))}},
    {k:'status',l:'Status',v:function(g){return g.first.status},f:function(g){var x=g.first;return chip(x.status,x.status==='Lunas'?'ok':x.status==='Retur'?'crit':'warn')+(x.kenaPpn==='Tidak'?' '+chip('Tanpa PPN',''):'')}},
    editCol('Penjualan',function(g){return g.first})
  ];
}
/* ---------- jendela rincian ---------- */
function dgTable(head,rows,foot){
  return'<div class="tbl"><table><thead><tr>'+head.map(function(h){return'<th class="ns '+(h[1]||'')+'">'+esc(h[0])+'</th>'}).join('')+'</tr></thead><tbody>'+rows.map(function(r){return'<tr>'+r.map(function(c,i){return'<td class="'+(head[i][1]||'')+(head[i][1]==='r'?' n':'')+'">'+c+'</td>'}).join('')+'</tr>'}).join('')+(foot?'<tr class="dgfoot">'+foot.map(function(c,i){return'<td class="'+(head[i][1]||'')+(head[i][1]==='r'?' n':'')+'"><b>'+c+'</b></td>'}).join('')+'</tr>':'')+'</tbody></table></div>';
}
function dgBody(sheet,L){
  var f=L[0],head,rows,foot,meta,title,btn='';
  if(sheet==='PO'){
    title='Purchase Order';meta=[['Tanggal',fd(f.tgl)],['Pemasok',f.pemasok],['Tgl kirim',f.tglKirim?fd(f.tglKirim):'-'],['Status',poGroupStatus(L)],['Keterangan',f.ket||'-']];
    head=[['Kode'],['Barang'],['Qty','r'],['Harga','r'],['Nilai','r'],['Diterima','r'],['Status']];
    rows=L.map(function(x){return[esc(x.kode),esc(brgName(x.kode)),nf.format(x.qty),rp(x.harga),rp(x.qty*x.harga),nf.format(x.diterima)+' / '+nf.format(x.qty),poStatusChip(x)]});
    foot=['','Total ('+L.length+' barang)',nf.format(dgSum(L,function(x){return x.qty})),'',rp(dgSum(L,function(x){return x.qty*x.harga})),nf.format(dgSum(L,function(x){return x.diterima}))+' / '+nf.format(dgSum(L,function(x){return x.qty})),''];
  }else if(sheet==='Mutasi'){
    title='Dokumen Gudang';meta=[['Tanggal',fd(f.tgl)],['Jenis',f.jenis],['Keterangan',f.ket||'-']];
    head=[['Kode'],['Barang'],['Gudang'],['Qty','r']];
    rows=L.map(function(x){return[esc(x.kode),esc(brgName(x.kode)),esc(x.gudang||''),(x.qty>0?'+':'')+nf.format(x.qty)]});
    foot=['','Total ('+L.length+' barang)','',nf.format(dgSum(L,function(x){return x.qty}))];
    if(f.jenis==='Penerimaan'||f.jenis==='Pengeluaran')btn='<button type="button" class="btn sm" data-sg-cetak="'+esc(f.no)+'">Cetak surat A5</button> ';
  }else{
    title='Faktur Penjualan';meta=[['Tanggal',fd(f.tgl)],['Pelanggan',f.pelanggan],['Sales',f.sales||'-'],['Metode',f.metode||'-'],['Status',f.status]];
    head=[['Produk'],['Kategori'],['Qty','r'],['Harga','r'],['Diskon','r'],['Total (DPP)','r']];
    rows=L.map(function(x){return[esc(x.produk),esc(x.kategori||''),nf.format(x.qty),rp(x.harga),rp(x.diskon||0),rp(x.total)]});
    foot=['Total ('+L.length+' baris)','',nf.format(dgSum(L,function(x){return x.qty})),'','',rp(dgSum(L,function(x){return x.total}))];
  }
  return{title:title,meta:meta,table:dgTable(head,rows,foot),btn:btn};
}
function dgOpen(z){
  var a=z.split('|'),sheet=a[0],key=a.slice(1).join('|'),d=DOCS[sheet];if(!d)return;
  var L=S.data[keyOf(sheet)].filter(function(r){return r[d.g]===key});if(!L.length)return;
  var B=dgBody(sheet,L),ed=editCol(sheet).f(L[0]);
  var el=document.getElementById('dgDlg');if(!el){el=document.createElement('div');el.id='dgDlg';el.className='modal';document.body.appendChild(el)}
  el.hidden=false;
  el.innerHTML='<div class="modal-back" data-dg-close="1"></div><section class="modal-card wide" role="dialog" aria-modal="true" aria-label="Rincian '+esc(key)+'"><div class="cardhead"><div><h2 style="margin:0">'+esc(B.title)+' <span class="mono">'+esc(key)+'</span></h2></div><button type="button" class="btn sm" data-dg-close="1" aria-label="Tutup">&times;</button></div>'+
    '<dl class="mpd-g dg-meta">'+B.meta.map(function(m){return'<div><dt>'+esc(m[0])+'</dt><dd>'+esc(m[1])+'</dd></div>'}).join('')+'</dl>'+B.table+'<div class="actions" style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap" data-dg-close-on-click="1">'+B.btn+ed+'</div></section>';
  var c=el.querySelector('[data-dg-close]');if(c)c.focus();
}
function dgClose(){var el=document.getElementById('dgDlg');if(el){el.hidden=true;el.innerHTML=''}}
document.addEventListener('click',function(e){
  var t=e.target;if(!t.closest)return;
  var b=t.closest('[data-dg]');if(b){dgOpen(b.getAttribute('data-dg'));return}
  if(t.closest('[data-dg-close]')){dgClose();return}
  if(t.closest('[data-dg-close-on-click]')&&t.closest('button'))setTimeout(dgClose,0);
});
document.addEventListener('keydown',function(e){var el=document.getElementById('dgDlg');if(e.key==='Escape'&&el&&!el.hidden)dgClose()});
