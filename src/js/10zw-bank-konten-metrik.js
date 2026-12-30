/* ===== Bank Konten: data performa (ER, hook rate, hold rate, CTR, konversi) + Laporan Perubahan Modal ===== */
var BM_F=['tgltayang','imp','views','v3','reach','like','kom','shr','sav','klik','ord','dur','wt','spend'];
function bmN(x,k){return+x[k]||0}
function bkRate(a,b){return b>0?a/b*100:null}
function bkM(x){
  var inter=bmN(x,'like')+bmN(x,'kom')+bmN(x,'shr')+bmN(x,'sav'),base=bmN(x,'reach')>0?bmN(x,'reach'):bmN(x,'views'),imp=bmN(x,'imp')||bmN(x,'views');
  return{er:bkRate(inter,base),hook:bkRate(bmN(x,'v3'),imp),hold:bkRate(bmN(x,'wt'),bmN(x,'dur')),ctr:bkRate(bmN(x,'klik'),imp),cv:bkRate(bmN(x,'ord'),bmN(x,'klik')),cpa:bmN(x,'ord')>0&&bmN(x,'spend')>0?bmN(x,'spend')/bmN(x,'ord'):null,inter:inter,views:bmN(x,'views'),has:bmN(x,'views')+bmN(x,'imp')+bmN(x,'reach')>0};
}
function bkPct(v){return v==null?'-':(Math.round(v*10)/10).toLocaleString('id-ID')+'%'}
function bkAvgKpis(all){
  var L=all.filter(function(x){return bkM(x).has}),av=function(k){var a=L.map(function(x){return bkM(x)[k]}).filter(function(v){return v!=null});return a.length?sumArr(a,function(v){return v})/a.length:null};
  return kpi('Rata-rata ER',bkPct(av('er')),'<span>'+L.length+' konten berdata</span>')+kpi('Rata-rata hook rate',bkPct(av('hook')),'<span>view 3 detik ÷ impresi</span>');
}
function bkMetLine(x){
  var m=bkM(x);if(!m.has)return'<div class="dim">Belum ada data performa.</div>';
  return'<div class="bkmet"><span>ER <b>'+bkPct(m.er)+'</b></span><span>Hook <b>'+bkPct(m.hook)+'</b></span><span>Hold <b>'+bkPct(m.hold)+'</b></span><span>CTR <b>'+bkPct(m.ctr)+'</b></span><span>Views <b>'+fmtN(m.views)+'</b></span></div>';
}
function bkTable(L){
  var cols=[{k:'n',l:'No',v:function(x){return x.no},nw:1},{k:'j',l:'Judul',v:function(x){return x.judul}},{k:'je',l:'Jenis',v:function(x){return x.jenis||''},nw:1},{k:'b',l:'Brand',v:function(x){return x.brand||''}},{k:'p',l:'Platform',v:function(x){return x.platform||''}},{k:'s',l:'Status',v:function(x){return x.status||''},nw:1},
    {k:'vw',l:'Views',al:'r',n:1,v:function(x){return bmN(x,'views')},f:function(x){return fmtN(bmN(x,'views'))}},
    {k:'er',l:'ER',al:'r',n:1,v:function(x){return bkM(x).er==null?-1:bkM(x).er},f:function(x){return bkPct(bkM(x).er)}},
    {k:'hk',l:'Hook rate',al:'r',n:1,v:function(x){return bkM(x).hook==null?-1:bkM(x).hook},f:function(x){return bkPct(bkM(x).hook)}},
    {k:'hd',l:'Hold rate',al:'r',n:1,v:function(x){return bkM(x).hold==null?-1:bkM(x).hold},f:function(x){return bkPct(bkM(x).hold)}},
    {k:'ct',l:'CTR',al:'r',n:1,v:function(x){return bkM(x).ctr==null?-1:bkM(x).ctr},f:function(x){return bkPct(bkM(x).ctr)}},
    {k:'cv',l:'Konversi',al:'r',n:1,v:function(x){return bkM(x).cv==null?-1:bkM(x).cv},f:function(x){return bkPct(bkM(x).cv)}},
    {k:'dp',l:'Dipakai',al:'r',n:1,v:function(x){return+x.dipakai||0}},
    {k:'a',l:'Aksi',ns:1,v:function(){return''},f:function(x){return(x.link?'<a class="btn sm" href="'+esc(x.link)+'" target="_blank" rel="noopener">Buka</a> ':'')+'<button type="button" class="btn sm" data-bk="met|'+esc(x.no)+'">Performa</button>'}}];
  return table('bkdaftar',cols,L,{empty:'Belum ada konten yang cocok. Tambahkan lewat form atau simpan dari brief yang selesai.'});
}
function bkMetForm(){
  var all=bkAll(),cur=S.bkMet||'',miss=nxColMissing('BankKonten');
  var num=function(id,l,h){return inp(id,l,'type="number" min="0" step="any" inputmode="decimal"'+(h?' placeholder="'+h+'"':''))};
  var x=all.find(function(y){return y.no===cur})||{};
  var f=sel('bmNo','Konten','<option value="">Pilih konten</option>'+all.map(function(y){return'<option value="'+esc(y.no)+'"'+(y.no===cur?' selected':'')+'>'+esc(y.no+' · '+y.judul)+'</option>'}).join(''),'wide')+
    inp('bmTgl','Tanggal tayang','type="date"'+(x.tgltayang?' value="'+esc(iso(x.tgltayang))+'"':''))+num('bmImp','Impresi')+num('bmViews','Views')+num('bmV3','View 3 detik (untuk hook rate)')+num('bmReach','Jangkauan (reach)')+
    num('bmLike','Like')+num('bmKom','Komentar')+num('bmShr','Share')+num('bmSav','Save')+num('bmKlik','Klik link')+num('bmOrd','Order dari konten')+num('bmDur','Durasi video (detik)')+num('bmWt','Rata-rata ditonton (detik)')+num('bmSpend','Biaya iklan (Rp)');
  return formCard('bkMetForm','Catat performa konten',f,miss?null:'Simpan performa','ER = (like + komentar + share + save) ÷ jangkauan (bila kosong, ÷ views). Hook rate = view 3 detik ÷ impresi. Hold rate = rata-rata ditonton ÷ durasi. CTR = klik ÷ impresi. Konversi = order ÷ klik. Kolom yang kosong dianggap 0. Pilih konten lalu isi angka dari insight TikTok, Instagram, atau Meta Ads.','s12');
}
function onBkMetrik(){
  if(!mkReady('bkMetForm',BK_SHEETS))return;
  if(nxColMissing('BankKonten'))return fail('bkMetForm','Kolom performa belum ada di sheet BankKonten. Tekan "Tambah kolom otomatis" di bagian atas halaman.');
  var x=bkAll().find(function(y){return y.no===v('bmNo')});if(!x)return fail('bkMetForm','Pilih konten dulu.');
  var map={tgltayang:'bmTgl',imp:'bmImp',views:'bmViews',v3:'bmV3',reach:'bmReach',like:'bmLike',kom:'bmKom',shr:'bmShr',sav:'bmSav',klik:'bmKlik',ord:'bmOrd',dur:'bmDur',wt:'bmWt',spend:'bmSpend'},up=[];
  for(var k in map){var val=v(map[k]);
    if(k==='tgltayang'){if(val)up.push({sheet:'BankKonten',obj:x,field:k,value:pdate(val)});continue}
    var n=val===''?0:+val;if(isNaN(n)||n<0)return fail('bkMetForm','Angka tidak boleh negatif atau berisi huruf.');up.push({sheet:'BankKonten',obj:x,field:k,value:n})}
  if((+v('bmV3')||0)>(+v('bmImp')||+v('bmViews')||0))return fail('bkMetForm','View 3 detik tidak boleh lebih besar dari impresi atau views.');
  S.bkMet=x.no;commit('bkMetForm',{updates:up,ok:'Performa '+x.no+' disimpan.'});
}
/* ---------- Laporan Perubahan Modal ---------- */
function rModal(D,o){
  var rep=R('modal','Laporan Perubahan Modal',perLabel(o)),E=p118Eq(D,o.from,o.to),mo=E.open[0],ms=E.mv[0],so=E.open[1],lb=E.lab,pv=E.mv[1],lo=E.open[2],ml=E.mv[2];
  var rows=[
    {c:['MODAL DISETOR',''],b:1,fill:1},{c:['Modal disetor awal periode',fmtN(mo)],ind:1},{c:['Tambahan (pengurangan) modal disetor',fmtN(ms)],ind:1},{c:['Modal disetor akhir periode',fmtN(mo+ms)],b:1,rule:1},
    {c:['SALDO LABA',''],b:1,fill:1},{c:['Saldo laba awal periode',fmtN(so)],ind:1},{c:['Laba (rugi) bersih periode berjalan',fmtN(lb)],ind:1},{c:['Penarikan (prive atau dividen) dan penyesuaian',fmtN(pv)],ind:1},{c:['Saldo laba akhir periode',fmtN(so+lb+pv)],b:1,rule:1}];
  if(lo||ml)rows.push({c:['EKUITAS LAINNYA',''],b:1,fill:1},{c:['Saldo awal periode',fmtN(lo)],ind:1},{c:['Perubahan selama periode',fmtN(ml)],ind:1},{c:['Saldo akhir periode',fmtN(lo+ml)],b:1,rule:1});
  var aw=mo+so+lo,ak=mo+ms+so+lb+pv+lo+ml;
  rows.push({c:['MODAL AWAL PERIODE',fmtN(aw)],b:1,rule:1,fill:1},{c:['Perubahan modal selama periode',fmtN(ak-aw)],ind:1},{c:['MODAL AKHIR PERIODE',fmtN(ak)],b:1,rule:1,fill:1});
  rep.sections.push(SEC('',['Keterangan','Jumlah (Rp)'],['l','r'],[6,2.4],rows));
  rep.kpis=[['Rp '+fmtN(aw),'Modal awal'],['Rp '+fmtN(lb),'Laba (rugi) periode'],['Rp '+fmtN(ms+pv),'Setoran dan penarikan'],['Rp '+fmtN(ak),'Modal akhir']];
  rep.notes.push('Modal disetor memakai akun 3100, saldo laba memakai akun 3200 ditambah akumulasi laba rugi yang belum ditutup. Penarikan pemilik (prive) dicatat sebagai pengurang akun ekuitas. Angka mengikuti sheet Jurnal.');
  return rep;
}
