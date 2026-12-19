/* ===== Pindah penyimpanan: salin seluruh data dari Google Sheets lama ke Supabase ===== */
function isSupabase(){return!!(S.apps&&/^https:\/\/[a-z0-9]+\.supabase\.co/i.test(S.apps.url))}
function migrasiBtn(){
  if(!isSupabase()||S.demo)return'';
  if(!(access().admin||(S.auth&&S.auth.isOwner)))return'';
  return'<button type="button" class="btn" data-act="migrasi"'+(S.busy?' disabled':'')+'>Salin data dari Spreadsheet master</button>';
}
function migrasiMsg(t,err){S.connMsg=t;if(!err||S.conn.state!=='ok')S.conn.state=err?'error':S.conn.state;renderSource();try{if($('gMsg'))gmsg(t,err)}catch(e){}}
async function oldLogin(old){
  var uid=prompt('Google Sheets lama meminta login.\nMasukkan User ID Admin yang lama:');if(!uid)return null;
  var pw=prompt('Masukkan sandi Admin yang lama (terlihat saat diketik):');if(!pw)return null;
  uid=normUid(uid);
  var sl=payloadOf(await old.callTool('x','auth_salt',{userId:uid}))||{},hh=b64(await pwDerive(pw,unb64(sl.salt),+sl.iter));
  var lg=payloadOf(await old.callTool('x','auth_login',{userId:uid,hash:hh}));
  return lg&&lg.token||null;
}
async function migrasiData(){
  if(!isSupabase()||S.busy)return;
  var def=lsGet('dasbor.migrasiUrl','');if(!def){try{var sv0=JSON.parse(lsGet('dasbor.apps','null'));if(sv0&&/script\.google\.com/.test(sv0.url))def=sv0.url+(sv0.key?'?key='+encodeURIComponent(sv0.key):'')}catch(e){}}
  var raw=prompt('Tempel tautan Apps Script (…/exec) dari Spreadsheet master yang datanya ingin disalin ke Supabase:',def||OLD_APPS_URL);
  if(!raw)return;
  var ap=parseApps(raw);
  if(!ap||/supabase\.co/.test(ap.url)){alert('Tautan tidak dikenali. Harus berbentuk https://script.google.com/macros/s/…/exec');return}
  lsSet('dasbor.migrasiUrl',raw.trim());
  if(!confirm('Menyalin SEMUA data dari Spreadsheet master tersebut ke Supabase.\n\nSpreadsheet master tidak diubah. Lanjutkan?'))return;
  S.busy=true;renderSource();
  var old=appsShim(ap.url,ap.key),neu=appsShim(S.apps.url,S.apps.key),total=0,sheets=0;
  var tok0=S.token,oldTok='',salinan=[];
  async function oc(tool,input){
    for(var tr=0;tr<2;tr++){
      S.token=oldTok;
      try{return await old.callTool('x',tool,input)}
      catch(e){if(e&&e.code==='login_wajib'&&tr===0){S.token='';oldTok=await oldLogin(old).catch(function(){return null});if(oldTok)continue}throw e}
      finally{S.token=tok0}
    }
  }
  try{
    var vr=await neu.version().catch(function(){return{}});
    var terisi=Object.keys(vr.rows||{}).filter(function(k){return(vr.rows[k]||0)>1});
    var meta=payloadOf(await oc('get_spreadsheet',{}));
    var titles=((meta&&meta.sheets)||[]).map(function(s){return s.properties&&s.properties.title}).filter(Boolean);
    if(!titles.length){migrasiMsg('Google Sheets lama tidak berisi sheet.',true);return}
    for(var i=0;i<titles.length;i++){
      var t=titles[i],q="'"+t.replace(/'/g,"''")+"'",start=1,rows=[],more=true;
      migrasiMsg('Menyalin '+(i+1)+' dari '+titles.length+': '+t+'…');
      while(more){
        var part=rowsOf(await oc('get_values',{range:q+'!A'+start+':ZZ'+(start+4999)}));
        if(/^pengguna$/i.test(t))part=part.map(function(r,ri){return ri?r.map(function(c){return c==='*'?'':c}):r});
        rows=rows.concat(part);
        more=part.length>=5000;start+=5000;
        migrasiMsg('Membaca '+(i+1)+' dari '+titles.length+': '+t+' ('+nf.format(rows.length)+' baris)…');await tickUI();
      }
      salinan.push({t:t,q:q,rows:rows});
    }
    /* Semua data master sudah terbaca utuh; baru sekarang isi Supabase diganti (bila perlu), sehingga kegagalan membaca tidak menghapus apa pun. */
    if(terisi.length){
      if(!confirm('Supabase sudah berisi data ('+terisi.slice(0,4).join(', ')+(terisi.length>4?', …':'')+').\n\nLanjut akan MENGGANTI seluruh isi Supabase dengan data dari Spreadsheet master. Cadangan dibuat otomatis lebih dulu dan bisa dipulihkan dari Backup dan Reset.\n\nGanti sekarang?')){migrasiMsg('Penyalinan dibatalkan.',true);return}
      migrasiMsg('Membuat cadangan Supabase sebelum diganti…');
      try{await neu.callTool('x','cadangan_buat',{})}catch(ce){migrasiMsg('Gagal membuat cadangan, penyalinan dibatalkan: '+shortMsg(ce&&ce.message||ce),true);return}
      await neu.callTool('x','batch_clear_values',{ranges:Object.keys(vr.rows||{}).map(function(k){return"'"+k.replace(/'/g,"''")+"'!A1:ZZ"})});
    }
    for(var i2=0;i2<salinan.length;i2++){
      var it=salinan[i2],rows2=it.rows;
      await neu.callTool('x','update_spreadsheet',{requests:[{addSheet:{properties:{title:it.t}}}]});
      for(var k=0;k<rows2.length;k+=1000){
        migrasiMsg('Menyimpan '+(i2+1)+' dari '+salinan.length+': '+it.t+' ('+nf.format(Math.min(k+1000,rows2.length))+' dari '+nf.format(rows2.length)+' baris)…');
        await neu.callTool('x','append_values',{range:it.q+'!A',values:rows2.slice(k,k+1000)});await tickUI();
      }
      total+=Math.max(rows2.length-1,0);sheets++;
    }
    S.busy=false;
    S.token=tok0;
    toast('Selesai: '+sheets+' sheet, '+total+' baris disalin ke Supabase');
    S.lastFull=0;await loadAll(false);
    S.connMsg='Selesai menyalin '+sheets+' sheet ('+total+' baris) ke Supabase. Data lama di Google Sheets tidak diubah.';renderSource();
  }catch(e){
    S.token=tok0;
    var m=e&&e.code==='login_wajib'?'Login ke Google Sheets lama dibatalkan atau salah, jadi data belum disalin. Coba lagi dengan User ID dan sandi Admin lama.':'Gagal menyalin: '+shortMsg(e&&e.message||e);
    migrasiMsg(m,true);
  }finally{S.busy=false;renderSource()}
}
document.addEventListener('click',function(ev){
  var b=ev.target.closest&&ev.target.closest('[data-act="migrasi"],[data-act="gate-migrasi"]');
  if(b){ev.preventDefault();migrasiData()}
});
