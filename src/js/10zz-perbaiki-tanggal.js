/* ===== Perbaikan massal tanggal bertahun 2001 (tanggal tanpa tahun yang dulu terbaca salah) ===== */
function tgFixYear(d){
  var y=TODAY.getFullYear(),n=new Date(y,d.getMonth(),d.getDate());
  if(n-TODAY>40*864e5)n=new Date(y-1,d.getMonth(),d.getDate());
  return n;
}
function tgFixScan(){
  var out=[],tot=0;
  SHEETS.forEach(function(name){
    var sc=SCHEMA[name],rows=S.data[sc.key];if(!rows||!rows.length)return;
    if(!S.demo&&!S.idx[name])return;
    var fs=sc.cols.filter(function(c){return c[2]==='date'&&(S.demo||(S.idx[name]&&S.idx[name][c[1]]!==undefined))}).map(function(c){return c[1]});
    if(!fs.length)return;
    var ups=[],rn=0;
    rows.forEach(function(o){var hit=false;fs.forEach(function(f){var d=o[f];if(d instanceof Date&&!isNaN(d)&&d.getFullYear()<2015){ups.push({sheet:name,obj:o,field:f,value:tgFixYear(d)});hit=true}});if(hit)rn++});
    if(ups.length){out.push({sheet:name,baris:rn,sel:ups.length,ups:ups});tot+=ups.length}
  });
  return{list:out,tot:tot};
}
function tgFixCard(){
  var F=tgFixScan();
  if(!F.tot)return'<section class="card s12"><h2>Perbaikan tanggal tahun 2001</h2><p class="hint">Tidak ada tanggal bertahun sebelum 2015 di data Anda. Semuanya sudah benar.</p></section>';
  return'<section class="card s12"><h2>Perbaikan tanggal tahun 2001</h2><p class="hint">Ditemukan <b>'+F.tot+'</b> tanggal yang tahunnya salah (sebelum 2015), biasanya 2001 karena file sumber hanya berisi tanggal dan bulan. Tombol di bawah mengganti tahunnya menjadi tahun berjalan ('+TODAY.getFullYear()+'), atau tahun lalu bila hasilnya masih jauh di depan. Tanggal dan bulannya tidak diubah.</p>'+
    '<div class="tbl"><table><thead><tr><th class="ns">Sheet</th><th class="ns r">Baris</th><th class="ns r">Sel tanggal</th><th class="ns">Contoh perbaikan</th></tr></thead><tbody>'+F.list.map(function(z){var u=z.ups[0];return'<tr><td>'+esc(z.sheet)+'</td><td class="r n">'+z.baris+'</td><td class="r n">'+z.sel+'</td><td class="dim">'+esc(fd(u.obj[u.field])+' menjadi '+fd(u.value))+'</td></tr>'}).join('')+'</tbody></table></div>'+
    '<div class="actions" style="margin-top:10px"><button type="button" class="btn primary" data-act="tg-fix"'+(S.busy||roHere()?' disabled':'')+'>Perbaiki semua tanggal</button></div><p class="msg'+(S.msg.tgFix&&S.msg.tgFix.err?' err':'')+'" data-for="tgFix" style="margin-top:8px">'+esc(S.msg.tgFix?S.msg.tgFix.t:'')+'</p></section>';
}
function onTgFix(){
  var F=tgFixScan();if(!F.tot)return setMsg('tgFix','Tidak ada yang perlu diperbaiki.',false);
  var ups=[];F.list.forEach(function(z){ups=ups.concat(z.ups)});
  commit('tgFix',{updates:ups,ok:F.tot+' tanggal di '+F.list.length+' sheet diperbaiki tahunnya.'});
}

/* ===== Perbaikan satu klik: faktur penjualan tanpa jurnal ===== */
function audNoJurnal(){
  var jk=S.data.jurnal.map(function(l){return l.ket}).join('|'),seen={},out=[];
  S.data.penjualan.forEach(function(x){if(!x.faktur||seen[x.faktur])return;seen[x.faktur]=1;if(!hasRef(jk,x.faktur))out.push(x.faktur)});
  return out;
}
function onAudFix(){
  var fl=audNoJurnal();if(!fl.length)return setMsg('audFix','Semua faktur sudah punya jurnal.',false);
  if(!confirm('Buat jurnal pendapatan untuk '+fl.length+' faktur yang belum terjurnal?\n\nContoh: '+fl.slice(0,3).join(', ')+'\nFaktur tanpa data piutang dicatat sebagai piutang (Belum Lunas) atau diterima di Kas (Lunas).'))return;
  var apps={Jurnal:[],Piutang:[]},ppnR=ppnEff(S.tax);
  fl.forEach(function(fk){
    var rows=S.data.penjualan.filter(function(r){return r.faktur===fk}),r0=rows[0];
    var dpp=sum(rows,function(r){return r.total}),ppn=rows.some(function(r){return r.kenaPpn==='Tidak'})?0:Math.round(dpp*ppnR);
    var ong=sum(rows,function(r){return+r.ongkir||0}),fee=sum(rows,function(r){return+r.feeCod||0}),bul=sum(rows,function(r){return+r.bulat||0});
    var pi=S.data.piutang.find(function(p){return p.faktur===fk});
    var gross=pi?pi.jumlah:dpp+ppn+ong+fee+bul,tr=gross-dpp-ppn,lunas=!pi&&r0.status==='Lunas';
    if(!pi&&!lunas)apps.Piutang.push({faktur:fk,pelanggan:r0.pelanggan,tglFaktur:r0.tgl,jatuhTempo:addDays(r0.tgl,14),jumlah:gross,dibayar:0});
    var jn=jLines(r0.tgl,'Penjualan '+fk+' - '+r0.pelanggan,[[lunas?'1100':'1300',gross,0],['4100',0,dpp],['2200',0,ppn],['6400',tr<0?-tr:0,tr>0?tr:0]]),no=nextNo(S.data.jurnal.concat(apps.Jurnal),'no','JU-',4);
    jn.forEach(function(l){l.no=no});apps.Jurnal=apps.Jurnal.concat(jn);
  });
  var ap=[['Jurnal',apps.Jurnal]];if(apps.Piutang.length)ap.push(['Piutang',apps.Piutang]);
  commit('audFix',{appends:ap,ok:fl.length+' faktur dibuatkan jurnal pendapatan.',after:function(){renderView()}});
}
