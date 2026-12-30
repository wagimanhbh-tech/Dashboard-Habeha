/* ===== Catatan reviewer pada laporan (Pemeriksa/Accounting, Finance, Manager) + ikhtisar Laporan Keuangan Lengkap ===== */
var CL_ROLES=[['P','Pemeriksa (Accounting)'],['F','Finance'],['M','Manager']],CL_SHEETS=['CatatanLaporan'];
function clAll(){return S.data.catatanlap||[]}
function clKey(kind,sub){return kind+'|'+sub}
function clCan(c){var A=access();if(A.admin)return true;var p=A.peran||'';return c==='P'?/accounting/i.test(p):c==='F'?/finance|keuangan/i.test(p):/manager/i.test(p)}
function clFor(kind,sub){var k=clKey(kind,sub),L=clAll().filter(function(x){return x.kunci===k});return CL_ROLES.map(function(r){var x=L.filter(function(y){return y.peran===r[0]})[0];return{c:r[0],lbl:r[1],txt:x?x.catatan||'':'',oleh:x?x.oleh||'':'',tgl:x&&x.tgl?fd(x.tgl):''}}).filter(function(r){return r.txt})}
function clHtml(rep){
  var R0=rep.reviews||[];if(!R0.length)return'';
  return'<div class="clbox"><div class="signh">Catatan pemeriksaan</div>'+R0.map(function(r){return'<div class="clitem"><b>'+esc(r.lbl)+'</b>'+(r.oleh||r.tgl?'<small>'+esc([r.oleh,r.tgl].filter(Boolean).join(' · '))+'</small>':'')+'<p>'+esc(r.txt)+'</p></div>'}).join('')+'</div>';
}
function rkHtml(rep){
  if(!rep.kpis||!rep.kpis.length)return'';
  return'<div class="rkpis">'+rep.kpis.map(function(k){return'<div class="rk"><span>'+esc(k[1])+'</span><b>'+esc(k[0])+'</b></div>'}).join('')+'</div>';
}
function lkKpis(rep,etap){
  var want=etap?[['TOTAL ASET','Total aset'],['TOTAL KEWAJIBAN','Total kewajiban'],['TOTAL EKUITAS','Total ekuitas'],['LABA (RUGI) SEBELUM PAJAK','Laba sebelum pajak']]:[['TOTAL ASET','Total aset'],['TOTAL LIABILITAS','Total liabilitas'],['TOTAL EKUITAS','Total ekuitas'],['LABA (RUGI) PERIODE BERJALAN','Laba (rugi) periode']],out=[];
  want.forEach(function(w){var f='';rep.sections.forEach(function(s){s.rows.forEach(function(r){if(!f&&String(r.c[0]).trim().toUpperCase()===w[0])f=r.c[1]})});if(f!=='')out.push(['Rp '+f,w[1]])});
  return out;
}
function clCard(rep){
  var key=clKey(S.rpt,rep.subtitle),can=CL_ROLES.filter(function(r){return clCan(r[0])}),cur={};
  clAll().filter(function(x){return x.kunci===key}).forEach(function(x){cur[x.peran]=x});
  var f=CL_ROLES.map(function(r){var x=cur[r[0]]||{},ok=clCan(r[0]);
    return'<label for="rv'+r[0]+'" class="wide">'+esc(r[1])+(x.oleh?' <small class="dim">terakhir: '+esc(x.oleh)+(x.tgl?' · '+esc(fd(x.tgl)):'')+'</small>':'')+'<textarea id="rv'+r[0]+'" rows="3" maxlength="900"'+(ok?'':' disabled')+' placeholder="'+(ok?'Tulis catatan Anda untuk laporan ini':'Hanya bisa diisi oleh '+esc(r[1]))+'">'+esc(x.catatan||'')+'</textarea></label>'}).join('');
  return formCard('rvForm','Catatan pemeriksa, Finance, dan Manager',f,can.length?'Simpan catatan':null,'Catatan melekat pada laporan dan periode ini, ikut tercetak di PDF sebelum kolom pengesahan. Setiap peran hanya bisa mengisi kolomnya sendiri.');
}
function onCatatanLap(){
  if(!mkReady('rvForm',CL_SHEETS))return;
  var rep=buildReport(S.rpt,S.data,repOpts(S.rpt)),key=clKey(S.rpt,rep.subtitle),ap=[],up=[],n=0;
  CL_ROLES.forEach(function(r){
    if(!clCan(r[0]))return;var el=$('rv'+r[0]);if(!el)return;var t=el.value.trim();
    var x=clAll().filter(function(y){return y.kunci===key&&y.peran===r[0]})[0];
    if(x){if((x.catatan||'')!==t){up.push({sheet:'CatatanLaporan',obj:x,field:'catatan',value:t},{sheet:'CatatanLaporan',obj:x,field:'oleh',value:kuNama()},{sheet:'CatatanLaporan',obj:x,field:'tgl',value:TODAY});n++}}
    else if(t){ap.push({kunci:key,laporan:S.rpt,periode:rep.subtitle,peran:r[0],catatan:t,oleh:kuNama(),tgl:TODAY});n++}
  });
  if(!n)return fail('rvForm','Belum ada perubahan catatan untuk disimpan.');
  commit('rvForm',{appends:ap.length?[['CatatanLaporan',ap]]:[],updates:up,ok:'Catatan laporan disimpan.'});
}
