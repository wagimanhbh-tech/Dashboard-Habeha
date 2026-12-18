/* ===== Pindah penyimpanan: salin seluruh data dari Google Sheets lama ke Supabase ===== */
function isSupabase(){return!!(S.apps&&/^https:\/\/[a-z0-9]+\.supabase\.co/i.test(S.apps.url))}
function migrasiBtn(){
  if(!isSupabase()||S.demo)return'';
  if(!(access().admin||(S.auth&&S.auth.isOwner)))return'';
  return'<button type="button" class="btn" data-act="migrasi"'+(S.busy?' disabled':'')+'>Salin data dari Google Sheets lama</button>';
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
  if(!confirm('Menyalin SEMUA data dari Google Sheets lama ke Supabase.\n\nGoogle Sheets lama tidak diubah. Lanjutkan?'))return;
  S.busy=true;renderSource();
  var old=appsShim(OLD_APPS_URL,''),neu=appsShim(S.apps.url,S.apps.key),total=0,sheets=0;
  var tok0=S.token,oldTok='';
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
    if(terisi.length){migrasiMsg('Supabase sudah berisi data ('+terisi.slice(0,4).join(', ')+'). Penyalinan dibatalkan agar data tidak ganda. Kosongkan data dulu jika memang ingin menyalin ulang.',true);return}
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
      }
      await neu.callTool('x','update_spreadsheet',{requests:[{addSheet:{properties:{title:t}}}]});
      for(var k=0;k<rows.length;k+=800){
        await neu.callTool('x','append_values',{range:q+'!A',values:rows.slice(k,k+800)});
      }
      total+=Math.max(rows.length-1,0);sheets++;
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
