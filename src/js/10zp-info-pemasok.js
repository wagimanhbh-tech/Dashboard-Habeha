/* ===== Ringkasan hutang pada jendela Rincian pemasok (hanya baca) ===== */
function supHutangInfo(nama){
  var B=(S.data.pembelian||[]).filter(function(b){return b.pemasok===nama}),open=B.filter(function(b){return sisaHut(b)>0}),
    late=open.filter(function(b){return b.jatuhTempo&&b.jatuhTempo<TODAY}),next=open.filter(function(b){return b.jatuhTempo&&b.jatuhTempo>=TODAY}).sort(function(a,b){return a.jatuhTempo-b.jatuhTempo})[0];
  return{beli:sum(B,function(b){return b.dpp+b.ppn}),bayar:sum(B,function(b){return b.dibayar}),sisa:sum(B,sisaHut),nOpen:open.length,nFaktur:B.length,telat:sum(late,sisaHut),nTelat:late.length,next:next,
    po:poCount((S.data.po||[]).filter(function(p){return p.pemasok===nama&&poOpen(p)}))};
}
function edInfoHtml(){
  if(!S.ed||S.ed.sheet!=='Pemasok')return'';
  var nm=S.ed.obj.nama,h=supHutangInfo(nm);
  function it(l,val,cls){return'<div><dt>'+esc(l)+'</dt><dd'+(cls?' class="'+cls+'"':'')+'>'+val+'</dd></div>'}
  return'<fieldset class="supinfo"><legend>Data hutang ke pemasok ini (otomatis dari faktur pembelian)</legend><dl class="dg-meta">'+
    it('Sisa hutang',esc(rp(h.sisa)),h.sisa>0?'supsisa':'')+it('Faktur belum lunas',h.nOpen+' dari '+h.nFaktur+' faktur')+it('Total pembelian',esc(rp(h.beli)))+it('Sudah dibayar',esc(rp(h.bayar)))+
    it('Hutang terlambat',h.nTelat?esc(rp(h.telat))+' ('+h.nTelat+' faktur)':'Tidak ada',h.nTelat?'supsisa':'')+it('Jatuh tempo terdekat',h.next?esc(fd(h.next.jatuhTempo))+' ('+esc(rp(sisaHut(h.next)))+')':'-')+it('PO masih terbuka',String(h.po))+
    '</dl></fieldset>';
}
