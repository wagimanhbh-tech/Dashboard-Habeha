/* ===== Notifikasi WhatsApp ke penyetuju saat ada pengajuan. Nomor penyetuju diisi di Pengaturan > Pengesahan. ===== */
function waApprovers(){return[{peran:'Manager Operasional',hp:getSet('waMgr','')},{peran:'Accounting',hp:getSet('waAcc','')}]}
function waOpen(peran,text){
  var a=waApprovers().find(function(x){return x.peran===peran})||{hp:''};
  window.open(nxWa(a.hp,text),'_blank','noopener');
}
function waNotifHtml(text){
  var A=waApprovers(),kosong=A.filter(function(x){return!nxPhone(x.hp)}).length;
  return'<div class="wa-notif" style="margin-top:12px"><p class="hint" style="margin:0 0 6px">Kabari penyetuju lewat WhatsApp (pesan sudah terisi, tinggal tekan Kirim):</p><div class="actions" style="display:flex;gap:8px;flex-wrap:wrap">'+
    A.map(function(x){return'<a class="btn sm" href="'+esc(nxWa(x.hp,text))+'" target="_blank" rel="noopener" data-wa-notif="'+esc(x.peran)+'">WA ke '+esc(x.peran)+'</a>'}).join('')+'</div>'+
    (kosong?'<p class="hint" style="margin:6px 0 0">Nomor WhatsApp penyetuju belum diisi di Pengaturan, Pengesahan. Tanpa nomor, WhatsApp meminta Anda memilih kontak.</p>':'')+'</div>';
}
function kuWaText(no){
  var o=kuAll().find(function(x){return x.no===no})||{},s=kuStok(o.kode);
  return'*CLAIM CUSTOMER* '+no+'\nDiajukan oleh: '+(o.sales||'-')+'\nCustomer: '+(o.customer||'-')+'\nProduk: '+(s.nama||o.kode)+' x '+nf.format(o.qty||0)+'\nAlasan: '+(o.alasan||'-')+'\nOngkir ditanggung: '+(o.biaya||'-')+(o.ongkir?' ('+rp(o.ongkir)+')':'')+(lbCount(o)?'\nBukti foto: '+lbCount(o)+' (lihat di sistem)':'')+'\n\n'+(o.status==='Diperiksa'?'Sudah diperiksa Accounting'+(o.periksa?' ('+o.periksa+')':'')+'. Mohon persetujuan':'Mohon diperiksa')+' di Dasbor Usaha, menu Umum > Claim Customer. Terima kasih.';
}
function pgWaText(no){
  var o=pgAll().find(function(x){return x.no===no})||{},s=pgStok(o.kode);
  return'*KLAIM PENGGANTIAN BARANG* '+no+'\nPemasok: '+(o.pemasok||'-')+'\nBarang: '+(s.nama||o.kode)+' x '+nf.format(o.qty||0)+'\nMasalah: '+(o.masalah||'-')+(o.batch?'\nBatch: '+o.batch:'')+(lbCount(o)?'\nBukti foto: '+lbCount(o)+' (lihat di sistem)':'')+'\n\nMohon diotorisasi dan disetujui di Dasbor Usaha, menu Warehouse > Penggantian Barang. Terima kasih.';
}
