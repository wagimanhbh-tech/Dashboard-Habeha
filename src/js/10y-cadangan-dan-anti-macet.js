/* ===== Cadangan otomatis di Supabase ===== */
function cadMsg(t,err){S.cad=S.cad||{};S.cad.msg=t;S.cad.err=!!err;if(S.tab==='setbackup')renderView()}
async function cadMuat(){
  S.cad=S.cad||{};if(S.cad.loading)return;S.cad.loading=true;
  try{var m=await getMcp();var p=payloadOf(await m.callTool('x','cadangan_daftar',{}));S.cad.list=(p&&p.list)||[];S.cad.msg=''}
  catch(e){S.cad.list=[];S.cad.msg='Gagal membaca daftar cadangan: '+shortMsg(e&&e.message||e);S.cad.err=true}
  S.cad.loading=false;if(S.tab==='setbackup')renderView();
}
function cadanganCard(){
  if(!isSupabase()||S.demo)return'';
  S.cad=S.cad||{};
  if(!S.cad.list&&!S.cad.loading)setTimeout(cadMuat,0);
  var l=S.cad.list||[];
  var rows=l.length?'<div class="tbl"><table><thead><tr><th>Tanggal</th><th>Jenis</th><th class="num">Sheet</th><th class="num">Baris</th><th></th></tr></thead><tbody>'+l.map(function(x){
    var jenis=x.label==='harian'?'Otomatis harian':/^manual/.test(x.label)?'Manual':/^sebelum-pulih/.test(x.label)?'Sebelum pemulihan':esc(x.label);
    return'<tr><td>'+esc(fd(pdate(x.tgl)))+'</td><td>'+jenis+'</td><td class="num">'+nf.format(x.sheets)+'</td><td class="num">'+nf.format(x.baris||0)+'</td><td><button type="button" class="btn sm" data-act="cad-pulih" data-t="'+esc(x.tgl)+'" data-l="'+esc(x.label)+'"'+(S.busy?' disabled':'')+'>Pulihkan</button></td></tr>'}).join('')+'</tbody></table></div>':'<p class="hint">'+(S.cad.loading?'Memuat daftar cadangan…':'Belum ada cadangan. Cadangan pertama dibuat otomatis saat ada data yang disimpan.')+'</p>';
  return'<section class="card s12"><h2>Cadangan otomatis (Supabase)</h2><p class="hint">Setiap hari, sebelum perubahan pertama, seluruh data disalin otomatis ke cadangan di Supabase dan disimpan 30 hari. Memulihkan akan mengembalikan SEMUA data ke keadaan tanggal itu; keadaan saat ini disimpan dulu sebagai cadangan "Sebelum pemulihan".</p>'+
    '<div class="actions" style="margin:10px 0"><button type="button" class="btn primary" data-act="cad-buat"'+(S.busy?' disabled':'')+'>Buat cadangan sekarang</button><button type="button" class="btn" data-act="cad-muat">Muat ulang daftar</button></div>'+
    (S.cad.msg?'<p class="msg'+(S.cad.err?' err':'')+'">'+esc(S.cad.msg)+'</p>':'')+rows+'</section>';
}
async function cadAksi(tool,input,ok){
  if(S.busy)return;S.busy=true;
  try{var m=await getMcp();await m.callTool('x',tool,input);cadMsg(ok,false);S.cad.list=null;
    if(tool==='cadangan_pulihkan'){S.busy=false;S.lastFull=0;await loadAll(false)}}
  catch(e){cadMsg('Gagal: '+shortMsg(e&&e.message||e),true)}
  finally{S.busy=false}
  S.cad.list=null;if(S.tab==='setbackup')renderView();
}
document.addEventListener('click',function(ev){
  var b=ev.target.closest&&ev.target.closest('[data-act^="cad-"]');if(!b)return;
  var a=b.getAttribute('data-act');
  if(a==='cad-muat'){S.cad=S.cad||{};S.cad.list=null;renderView();return}
  if(!isAdm())return;
  if(a==='cad-buat')cadAksi('cadangan_buat',{},'Cadangan berhasil dibuat.');
  if(a==='cad-pulih'){
    var t=b.getAttribute('data-t'),l=b.getAttribute('data-l');
    if(confirm('Kembalikan SEMUA data ke cadangan tanggal '+t+'?\n\nData saat ini disimpan dulu sebagai cadangan "Sebelum pemulihan".'))cadAksi('cadangan_pulihkan',{tgl:t,label:l},'Data dipulihkan ke cadangan '+t+'.');
  }
});

/* ===== Anti macet: tombol Simpan tidak boleh tertahan selamanya ===== */
(function(){
  var v=!!S.busy;
  try{Object.defineProperty(S,'busy',{get:function(){return v},set:function(x){v=!!x;S._busyAt=v?Date.now():0},enumerable:true,configurable:true})}catch(e){}
  setInterval(function(){
    if(S.busy&&S._busyAt&&Date.now()-S._busyAt>90000){S.busy=false;S._inCommit=false;S.syncing=false;try{renderAll()}catch(e){}}
  },5000);
})();
