/* ===== Anggaran Bisnis per bulan (di Command Center): rencana omzet, biaya, laba, dan cashflow 12 bulan ===== */
var RB_SHEETS=['RencanaBulan'];
S.rb=S.rb||{year:TODAY.getFullYear()+(TODAY.getMonth()>=9?1:0)};
function rbRows(y){var o={};kD('rencanabulan').forEach(function(r){var p=String(r.periode||'');if(p.slice(0,4)===String(y)){var m=+p.slice(5,7);if(m>=1&&m<=12)o[m]=r}});return o}
function rbMonths(y){
  var rows=rbRows(y),out=[],i;
  for(i=1;i<=12;i++){var r=rows[i]||null,om=r?+r.omzet||0:0,bi=r?+r.biaya||0:0,lb=om-bi,cf=r&&+r.cashflow?+r.cashflow:lb;out.push({m:i,has:!!r,omzet:om,biaya:bi,laba:lb,cf:cf,cfAuto:!(r&&+r.cashflow)})}
  return out;
}
/* realisasi sebulan: omzet dari penjualan, biaya dari jurnal (HPP + beban) bila ada */
function rbActual(y,m){
  var D=S.data,a=new Date(y,m-1,1),b=new Date(y,m,1);
  var om=sum(D.penjualan.filter(function(x){return x.status!=='Retur'&&x.tgl&&x.tgl>=a&&x.tgl<b}),function(x){return x.total}),bi=null;
  if(D.jurnal.length){var am=acctMap(D.akun),bal=glBal(D.jurnal,a,b),pend=0;bi=0;
    Object.keys(bal).forEach(function(k){var ac=acct(am,k),v=nat(ac,bal[k]);if(ac.tipe==='HPP'||ac.tipe==='Beban')bi+=v;else if(ac.tipe==='Pendapatan')pend+=v});
    if(pend>0)om=pend}
  return{omzet:om,biaya:bi};
}
function rbJt(v){var a=Math.abs(v);return(v<0?'-':'')+(a>=1e9?dec(a/1e9)+' M':a>=1e6?dec(a/1e6)+' Jt':nf.format(Math.round(a)))}
function rbChart(M){
  var W=420,H=170,L=10,R=10,T=14,B=22,pw=W-L-R,ph=H-T-B,vals=M.map(function(x){return x.cf}),mx=Math.max.apply(null,vals.concat([1])),mn=Math.min.apply(null,vals.concat([0]));
  if(mx===mn)mx=mn+1;
  var X=function(i){return L+pw*i/11},Y=function(v){return T+ph-(v-mn)/(mx-mn)*ph};
  var pts=M.map(function(x,i){return X(i).toFixed(1)+','+Y(x.cf).toFixed(1)});
  var area='M'+X(0)+','+(T+ph)+' L'+pts.join(' L')+' L'+X(11)+','+(T+ph)+' Z';
  var lab=M.map(function(x,i){return'<text x="'+X(i)+'" y="'+(H-6)+'" text-anchor="middle" class="cc-ax">'+EX_BLN[i]+'</text>'}).join('');
  var dots=M.map(function(x,i){return'<circle cx="'+X(i).toFixed(1)+'" cy="'+Y(x.cf).toFixed(1)+'" r="3" class="rb-dot"><title>'+EX_BLN[i]+': '+esc(rp(x.cf))+'</title></circle>'}).join('');
  return'<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Tren cashflow rencana per bulan"><path d="'+area+'" class="rb-area"/><polyline points="'+pts.join(' ')+'" fill="none" class="rb-line"/>'+dots+lab+'</svg>';
}
function ccPlanView(){
  var y=S.rb.year,M=rbMonths(y),has=M.some(function(x){return x.has}),T={o:0,b:0,l:0,c:0},nowY=TODAY.getFullYear(),nowM=TODAY.getMonth()+1,i;
  M.forEach(function(x){T.o+=x.omzet;T.b+=x.biaya;T.l+=x.laba;T.c+=x.cf});
  var yrs=[nowY-1,nowY,nowY+1,nowY+2],miss=nxMissing(RB_SHEETS);
  var banner=miss?'<p class="cc-mut cc-sm">Sheet <b>RencanaBulan</b> belum ada. <button type="button" class="btn primary sm" data-act="mk-sheets" data-n="'+RB_SHEETS.join(',')+'"'+(S.busy?' disabled':'')+'>Buat sheet rencana</button></p>':'';
  var head='<div class="cc-hd" style="margin-top:10px"><div><b>ANGGARAN BISNIS '+y+'</b><span>// tulis target omzet, biaya, dan cashflow per bulan</span></div><label class="rb-yr">Tahun <select id="rbYear">'+yrs.map(function(v){return'<option'+(v===y?' selected':'')+'>'+v+'</option>'}).join('')+'</select></label></div>';
  var tiles='<div class="cc-tiles rb-tiles">'+ccTile('var(--a1)','Omzet tahunan',rbJt(T.o),'<small class="cc-mut">Jan → Des '+y+'</small>')+ccTile('var(--a4)','Biaya tahunan',rbJt(T.b),'<small class="cc-mut">'+(T.o>0?dec(T.b/T.o*100)+'% dari omzet':'rencana biaya')+'</small>')+ccTile('var(--a2)','Laba bersih',rbJt(T.l),'<small class="cc-mut">'+(T.o>0?'margin '+dec(T.l/T.o*100)+'%':'omzet - biaya')+'</small>')+ccTile('var(--a3)','Cashflow tahunan',rbJt(T.c),'<small class="cc-mut">jumlah 12 bulan</small>')+'</div>';
  var cards=M.map(function(x){
    var past=(y<nowY)||(y===nowY&&x.m<=nowM),act=past?rbActual(y,x.m):null,pc=act&&x.omzet>0?act.omzet/x.omzet*100:null;
    return'<div class="rb-card'+(y===nowY&&x.m===nowM?' on':'')+'"><b>'+EX_BLN[x.m-1]+' '+y+'</b><dl><dt>Omzet</dt><dd>'+(x.has?rbJt(x.omzet):'-')+'</dd><dt>Biaya</dt><dd>'+(x.has?rbJt(x.biaya):'-')+'</dd><dt>Laba</dt><dd>'+(x.has?rbJt(x.laba):'-')+'</dd><dt>Cashflow</dt><dd class="'+(x.cf<0?'cc-dn':'cc-up')+'">'+(x.has?(x.cf>0?'+':'')+rbJt(x.cf):'-')+'</dd></dl>'+(act?'<small class="cc-mut">Realisasi omzet '+rbJt(act.omzet)+(pc!=null?' ('+dec(pc)+'%)':'')+'</small>':'')+'</div>';
  }).join('');
  var rows=M.map(function(x){return'<tr><td>'+EX_BLN[x.m-1]+'</td><td><input id="rbO'+x.m+'" inputmode="numeric" value="'+(x.has?x.omzet:'')+'" placeholder="0"></td><td><input id="rbB'+x.m+'" inputmode="numeric" value="'+(x.has?x.biaya:'')+'" placeholder="0"></td><td><input id="rbC'+x.m+'" inputmode="numeric" value="'+(x.has&&!x.cfAuto?x.cf:'')+'" placeholder="otomatis = laba"></td></tr>'}).join('');
  var form=formCard('rbnForm','Tulis rencana per bulan '+y,'<div class="s12" style="grid-column:1/-1"><table class="rb-tbl"><thead><tr><th>Bulan</th><th>Omzet (Rp)</th><th>Biaya (Rp)</th><th>Cashflow (Rp)</th></tr></thead><tbody>'+rows+'</tbody></table></div>'+
    inp('rbNaik','Isi otomatis dari realisasi '+(y-1)+', naik (%)','inputmode="decimal" value="10"')+'<button type="button" class="btn" data-rb-act="auto">Isi otomatis</button>'+'<button class="btn primary" type="submit"'+(S.busy?' disabled':'')+'>Simpan rencana '+y+'</button>',null,'Laba = omzet - biaya. Kolom cashflow boleh dikosongkan, maka dihitung sama dengan laba. "Isi otomatis" memakai omzet dan biaya bulan yang sama tahun lalu dikali kenaikan yang Anda tulis, lalu tekan Simpan.');
  return head+banner+tiles+'<div class="cc-row cc-r21"><section class="cc-card"><h3><i style="background:var(--a3)"></i>Rencana 12 bulan</h3><div class="rb-grid">'+cards+'</div></section><section class="cc-card"><h3><i style="background:var(--a2)"></i>Tren cashflow rencana</h3>'+(has?rbChart(M):'<p class="cc-mut">Isi rencana di bawah untuk melihat tren.</p>')+'</section></div>'+'<div>'+form+'</div>';
}
function onRbn(){
  if(!mkReady('rbnForm',RB_SHEETS))return;
  var y=S.rb.year,ex=rbRows(y),ap=[],ups=[],n=0,i;
  for(i=1;i<=12;i++){
    var o=Math.round(num(v('rbO'+i))),b=Math.round(num(v('rbB'+i))),c=Math.round(num(v('rbC'+i)));
    if(!isFinite(o)||!isFinite(b)||!isFinite(c))return fail('rbnForm','Angka bulan '+EX_BLN[i-1]+' tidak valid.');
    var r=ex[i];
    if(!r){if(!(o||b||c))continue;ap.push({periode:y+'-'+pad(i),omzet:o,biaya:b,cashflow:c});n++}
    else{[['omzet',o],['biaya',b],['cashflow',c]].forEach(function(p){if((+r[p[0]]||0)!==p[1])ups.push({sheet:'RencanaBulan',obj:r,field:p[0],value:p[1]})});n++}
  }
  if(!ap.length&&!ups.length)return fail('rbnForm','Belum ada angka yang berubah.');
  commit('rbnForm',{appends:ap.length?[['RencanaBulan',ap]]:[],updates:ups,ok:'Rencana '+y+' tersimpan.',after:function(){renderView()}});
}
document.addEventListener('change',function(e){var t=e.target;if(t&&t.id==='rbYear'){S.rb.year=+t.value;renderView()}});
document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('[data-rb-act="auto"]');if(!b)return;
  var y=S.rb.year,g=num(v('rbNaik'))||0,any=false;
  for(var m=1;m<=12;m++){var a=rbActual(y-1,m);if(a.omzet>0||a.biaya){any=true;$('rbO'+m).value=Math.round(a.omzet*(1+g/100));if(a.biaya!=null)$('rbB'+m).value=Math.round(a.biaya*(1+g/100))}}
  setMsg('rbnForm',any?'Terisi dari realisasi '+(y-1)+' dengan kenaikan '+dec(g)+'%. Periksa, ubah bila perlu, lalu tekan Simpan.':'Tidak ada data penjualan tahun '+(y-1)+'. Isi angkanya sendiri.',!any);
});
