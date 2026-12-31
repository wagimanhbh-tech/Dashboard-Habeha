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
