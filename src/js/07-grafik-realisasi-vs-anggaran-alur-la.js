/* ---------- Grafik: realisasi vs anggaran, alur laba rugi, tren bulanan ---------- */
function pctP(v){return(Math.round(v*10)/10).toLocaleString('id-ID')+'%'}
var MON_ID=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
function chTone(ratio){return ratio>1?'crit':ratio>=0.85?'warn':'ok'}
function chBudItems(list,n,total){
  var it=list.filter(function(x){return x.bud>0||x.real>0}).sort(function(a,b){return Math.max(b.bud,b.real)-Math.max(a.bud,a.real)});
  var rest=it.slice(n),out=it.slice(0,n);
  if(rest.length)out.push({l:'Lainnya ('+rest.length+')',bud:sum(rest,function(x){return x.bud}),real:sum(rest,function(x){return x.real})});
  if(total&&it.length>1)out.unshift({l:'Total',bud:sum(it,function(x){return x.bud}),real:sum(it,function(x){return x.real}),total:true});
  return out;
}
function chBudHtml(ch){
  var items=ch.items||[];
  if(!items.length)return'<p class="empty">'+esc(ch.empty||'Belum ada anggaran untuk dibandingkan.')+'</p>';
  var mx=Math.max.apply(null,items.map(function(i){return Math.max(i.bud,i.real)}).concat([1]));
  return'<div class="bvr"><div class="bvr-leg"><span><i class="a"></i>'+esc(ch.aLab||'Anggaran')+'</span><span><i class="r ok"></i>'+esc(ch.rLab||'Realisasi')+'</span><span class="dim">Hijau aman, kuning hampir batas (85%), merah melebihi</span></div>'+
    items.map(function(i){
      var ratio=i.bud>0?i.real/i.bud:(i.real>0?9:0),t=chTone(ratio);
      return'<div class="bvr-r'+(i.total?' tot':'')+'"><div class="bvr-l"><b>'+esc(i.l)+'</b><small class="'+(t==='crit'?'kal-neg':'dim')+'">'+(i.bud>0?dec(ratio*100)+'% terpakai':'tanpa anggaran')+'</small></div><div class="bvr-b">'+
        '<div class="bvr-t"><i class="a" style="width:'+(i.bud/mx*100).toFixed(1)+'%"></i><em>'+rpShort(i.bud)+'</em></div>'+
        '<div class="bvr-t"><i class="'+t+'" style="width:'+(i.real/mx*100).toFixed(1)+'%"></i><em>'+rpShort(i.real)+'</em></div></div></div>';
    }).join('')+'</div>';
}
function plTot(D,from,to){
  var am=acctMap(D.akun),b=glBal(D.jurnal,from,to),p=0,h=0,x=0,bl=[];
  Object.keys(b).forEach(function(k){var a=acct(am,k),v=nat(a,b[k]);if(a.tipe==='Pendapatan')p+=v;else if(a.tipe==='HPP')h+=v;else if(a.tipe==='Beban'){x+=v;bl.push({l:a.nama,v:v})}});
  return{p:p,h:h,x:x,bl:bl.sort(function(a,c){return c.v-a.v}),gp:p-h,np:p-h-x};
}
function plSteps(T){
  var st=[{l:'Pendapatan',v:T.p,k:'total'},{l:'HPP (COGS)',v:T.h,k:'neg'},{l:'Laba Kotor',v:T.gp,k:'sub'}];
  var top=T.bl.filter(function(x){return Math.round(x.v)!==0}).slice(0,4),rest=T.x-sum(top,function(x){return x.v});
  top.forEach(function(x){st.push({l:x.l.replace(/^Beban\s+/i,''),v:x.v,k:'neg'})});
  if(Math.round(rest)!==0)st.push({l:'Beban lainnya',v:rest,k:'neg'});
  st.push({l:'Net Profit',v:T.np,k:'final'});
  return st;
}
function wfBars(steps){
  var run=0,bars=[],lo=0,hi=0;
  steps.forEach(function(s){
    var a,b;
    if(s.k==='total'||s.k==='sub'||s.k==='final'){a=0;b=s.v;run=s.v}
    else{a=run;b=run-s.v;run=b}
    bars.push({l:s.l,v:s.v,k:s.k,a:a,b:b});lo=Math.min(lo,a,b);hi=Math.max(hi,a,b);
  });
  if(hi===lo)hi=lo+1;
  return{bars:bars,lo:lo,hi:hi};
}
function wfColor(b){return b.k==='total'?'var(--c1)':b.k==='sub'?'var(--c2)':b.k==='final'?(b.v>=0?'var(--ok)':'var(--crit)'):'var(--crit)'}
function chWrap(t,n){
  var w=String(t).split(' '),L=[],c='';
  w.forEach(function(x){if((c+' '+x).trim().length>n&&c){L.push(c);c=x}else c=(c+' '+x).trim()});
  if(c)L.push(c);
  if(L.length>2){L=[L[0],L.slice(1).join(' ')]}
  return L.map(function(s){return s.length>n+3?s.slice(0,n)+'…':s});
}
function chWfHtml(ch){
  var steps=ch.steps||[];if(!steps.length)return'<p class="empty">Belum ada data.</p>';
  var W=ch.compact?500:760,H=300,top=30,bot=56,L=10,n=steps.length,g=wfBars(steps),cw=(W-2*L)/n,bw=Math.min(78,cw*.62),
    yo=function(v){return top+(g.hi-v)/(g.hi-g.lo)*(H-top-bot)},out=[];
  out.push('<line x1="'+L+'" x2="'+(W-L)+'" y1="'+yo(0).toFixed(1)+'" y2="'+yo(0).toFixed(1)+'" stroke="var(--line)" stroke-width="1"/>');
  g.bars.forEach(function(b,i){
    var x=L+cw*i+(cw-bw)/2,y1=yo(Math.max(b.a,b.b)),y2=yo(Math.min(b.a,b.b)),h=Math.max(2,y2-y1),end=(b.k==='neg')?b.b:b.v;
    out.push('<rect x="'+x.toFixed(1)+'" y="'+y1.toFixed(1)+'" width="'+bw.toFixed(1)+'" height="'+h.toFixed(1)+'" rx="3" fill="'+wfColor(b)+'"><title>'+esc(b.l+': '+rp(b.v))+'</title></rect>');
    out.push('<text class="wv" x="'+(x+bw/2).toFixed(1)+'" y="'+(y1-6).toFixed(1)+'">'+(b.k==='neg'?'-':'')+esc(rpShort(Math.abs(b.v)).replace('Rp ',''))+'</text>');
    chWrap(b.l,ch.compact?9:12).forEach(function(t,j){out.push('<text class="wl" x="'+(x+bw/2).toFixed(1)+'" y="'+(H-bot+16+j*13)+'">'+esc(t)+'</text>')});
    if(i<n-1){var yc=yo(b.k==='neg'?b.b:b.v);out.push('<line x1="'+(x+bw).toFixed(1)+'" x2="'+(L+cw*(i+1)+(cw-bw)/2).toFixed(1)+'" y1="'+yc.toFixed(1)+'" y2="'+yc.toFixed(1)+'" stroke="var(--fg-2)" stroke-dasharray="3 3" stroke-width=".8" opacity=".6"/>')}
  });
  return'<svg class="wf" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(ch.title||'Alur laba rugi')+'">'+out.join('')+'</svg><p class="hint" style="margin-top:4px">Angka dalam Rupiah (jt = juta, M = miliar). Merah mengurangi laba, hijau Net Profit positif.</p>';
}
function chColHtml(ch){
  var cats=ch.cats||[],ser=ch.series||[];if(!cats.length)return'<p class="empty">Belum ada data bulanan.</p>';
  var W=760,H=260,top=22,bot=30,L=10,n=cats.length,vals=[];ser.forEach(function(s){vals=vals.concat(s.vals)});
  var lo=Math.min.apply(null,vals.concat([0])),hi=Math.max.apply(null,vals.concat([1])),cw=(W-2*L)/n,gw=cw*.8,bw=gw/ser.length,yo=function(v){return top+(hi-v)/(hi-lo)*(H-top-bot)},out=[];
  out.push('<line x1="'+L+'" x2="'+(W-L)+'" y1="'+yo(0).toFixed(1)+'" y2="'+yo(0).toFixed(1)+'" stroke="var(--line)"/>');
  cats.forEach(function(c,i){
    var x0=L+cw*i+(cw-gw)/2;
    ser.forEach(function(s,j){var v=s.vals[i],y1=yo(Math.max(v,0)),y2=yo(Math.min(v,0));out.push('<rect x="'+(x0+bw*j).toFixed(1)+'" y="'+y1.toFixed(1)+'" width="'+(bw-2).toFixed(1)+'" height="'+Math.max(1,y2-y1).toFixed(1)+'" rx="2" fill="'+(s.neg&&v<0?'var(--crit)':s.color)+'"><title>'+esc(c+' '+s.n+': '+rp(v))+'</title></rect>')});
    out.push('<text class="wl" x="'+(L+cw*i+cw/2).toFixed(1)+'" y="'+(H-10)+'">'+esc(c)+'</text>');
  });
  return'<div class="bvr-leg">'+ser.map(function(s){return'<span><i style="background:'+s.color+'"></i>'+esc(s.n)+'</span>'}).join('')+'</div><svg class="wf" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(ch.title||'Tren bulanan')+'">'+out.join('')+'</svg>';
}
function chartHtml(ch){return ch.type==='bud'?chBudHtml(ch):ch.type==='wf'?chWfHtml(ch):ch.type==='col'?chColHtml(ch):''}
function chartCard(ch,cls){return'<section class="card '+(cls||'s12')+'"><div class="cardhead"><h2>'+esc(ch.title)+'</h2>'+(ch.note?'<span class="note">'+esc(ch.note)+'</span>':'')+'</div>'+chartHtml(ch)+'</section>'}
function budChartData(n,total){
  var B=budgetRows();
  return{type:'bud',title:'Realisasi vs anggaran biaya',note:periodName()+' · '+B.mo+' bulan',items:chBudItems(B.rows.map(function(x){return{l:x.nama,bud:x.bud,real:x.real}}),n,total)};
}
function plChartData(D,from,to,title){var T=plTot(D,from,to);return{type:'wf',title:title||'Alur laba rugi: Pendapatan sampai Net Profit',steps:plSteps(T),T:T}}
function plMonthly(D,o){
  var first=D.jurnal.reduce(function(m,l){return!m||l.tgl<m?l.tgl:m},null),s=o.from||first;if(!s)return[];
  var d=new Date(s.getFullYear(),s.getMonth(),1),out=[];
  while(d<o.to){var e=new Date(d.getFullYear(),d.getMonth()+1,1),T=plTot(D,d<s?s:d,e>o.to?o.to:e);out.push({lab:MON_ID[d.getMonth()]+' '+String(d.getFullYear()).slice(2),T:T});d=e}
  return out.slice(-12);
}
function plColData(D,o){
  var M=plMonthly(D,o);
  return{type:'col',title:'Tren bulanan: pendapatan, laba kotor, dan Net Profit',cats:M.map(function(m){return m.lab}),series:[{n:'Pendapatan',color:'var(--c1)',vals:M.map(function(m){return m.T.p})},{n:'Laba Kotor',color:'var(--c2)',vals:M.map(function(m){return m.T.gp})},{n:'Net Profit',color:'var(--ok)',neg:true,vals:M.map(function(m){return m.T.np})}],M:M};
}
function rGrafikLaba(D,o){
  var rep=R('grafiklaba','Laporan Grafik Laba Rugi',perLabel(o));rep.divisi='Accounting';
  var wf=plChartData(D,o.from,o.to),T=wf.T,col=plColData(D,o),pc=function(v){return T.p?pctP(v/T.p*100):'-'};
  rep.kpis=[[fmtN(T.p),'PENDAPATAN'],[fmtN(T.gp)+' ('+pc(T.gp)+')','LABA KOTOR'],[fmtN(T.np)+' ('+pc(T.np)+')','NET PROFIT']];
  rep.charts=[wf,col];
  var rows=wf.steps.map(function(s){return{c:[s.l,(s.k==='neg'?'-':'')+fmtN(Math.abs(s.v)),pc(s.v)],b:(s.k!=='neg')?1:0,rule:(s.k!=='neg')?1:0,fill:s.k==='sub'||s.k==='final'?1:0}});
  rep.sections.push(SEC('1. ALUR LABA RUGI',['Keterangan','Jumlah (Rp)','% Pendapatan'],['l','r','r'],[5,2.4,1.8],rows));
  var mr=col.M.map(function(m){return{c:[m.lab,fmtN(m.T.p),fmtN(m.T.h),fmtN(m.T.gp),fmtN(m.T.x),fmtN(m.T.np),m.T.p?pctP(m.T.np/m.T.p*100):'-']}});
  mr.push({c:['Total',fmtN(sum(col.M,function(m){return m.T.p})),fmtN(sum(col.M,function(m){return m.T.h})),fmtN(sum(col.M,function(m){return m.T.gp})),fmtN(sum(col.M,function(m){return m.T.x})),fmtN(sum(col.M,function(m){return m.T.np})),''],b:1,rule:1,fill:1});
  rep.sections.push(SEC('2. TREN BULANAN',['Bulan','Pendapatan','HPP','Laba Kotor','Beban','Net Profit','Margin'],['l','r','r','r','r','r','r'],[1.4,2,1.8,2,1.8,2,1.2],mr));
  rep.notes.push('Disusun dari sheet Jurnal. Net Profit adalah laba sebelum pajak penghasilan badan; taksiran pajaknya ada di laporan Rekap PPh. Maksimal empat beban terbesar ditampilkan terpisah, sisanya digabung.');
  return rep;
}
function viewGrafikLaba(){
  var r=range(),rep=rGrafikLaba(S.data,{from:r[0],to:r[1],today:TODAY}),T=rep.charts[0].T;
  var kp=kpi('Pendapatan',rpShort(T.p),'<span>'+periodName()+'</span>')+kpi('Laba kotor',rpShort(T.gp),'<span>Margin '+(T.p?dec(T.gp/T.p*100):0)+'%</span>')+kpi('Beban operasional',rpShort(T.x),'<span>'+(T.p?dec(T.x/T.p*100):0)+'% dari pendapatan</span>')+kpi('Net Profit',rpShort(T.np),'<span>Margin bersih '+(T.p?dec(T.np/T.p*100):0)+'%</span>',T.np<0);
  var tb=rep.sections.map(function(sec){return'<h3 style="margin:14px 0 6px">'+esc(sec.heading)+'</h3><div class="tbl"><table class="rtbl"><thead><tr>'+sec.head.map(function(h,i){return'<th class="'+(sec.align[i]==='r'?'r':'')+'">'+esc(h)+'</th>'}).join('')+'</tr></thead><tbody>'+sec.rows.map(function(x){return'<tr class="'+(x.b?'b ':'')+(x.rule?'rule ':'')+(x.fill?'fill':'')+'">'+x.c.map(function(c,i){return'<td class="'+(sec.align[i]==='r'?'r':'')+'">'+esc(c)+'</td>'}).join('')+'</tr>'}).join('')+'</tbody></table></div>'}).join('');
  return'<div class="grid"><div class="s12"><div class="kpis">'+kp+'</div></div>'+chartCard(rep.charts[0],'s12')+chartCard(rep.charts[1],'s12')+
    '<section class="card s12"><div class="cardhead ctl"><h2>Rincian</h2>'+dlBtns('grafiklaba')+'</div>'+tb+'<p class="hint" style="margin-top:10px">'+esc(rep.notes[0])+'</p></section></div>';
}
function chartPdf(pdf,ch,y,M,CW,H,hdr){
  var INK=[0.07,0.13,0.16],GRAY=[0.4,0.45,0.47],GRID=[0.66,0.72,0.74],TEAL=[0.043,0.30,0.69],BLUE=[0.1,0.64,0.78],RED=[0.8,0.2,0.2],GRN=[0.13,0.62,0.4],AMB=[0.9,0.6,0.1],LB=[0.72,0.8,0.88];
  var need=ch.type==='bud'?30+(ch.items||[]).length*22:ch.type==='wf'?230:210;
  if(y+need>H-60){pdf.addPage();y=hdr(false)}
  pdf.text(M,y+10,ch.title,{size:10,bold:true,color:INK});y+=20;
  if(ch.type==='bud'){
    var it=ch.items||[],lw=170,bx=M+lw,mw=CW-lw-70,mx=Math.max.apply(null,it.map(function(i){return Math.max(i.bud,i.real)}).concat([1]));
    pdf.rect(M,y,8,6,LB);pdf.text(M+12,y+6,ch.aLab||'Anggaran',{size:7,color:GRAY});pdf.rect(M+80,y,8,6,GRN);pdf.text(M+92,y+6,(ch.rLab||'Realisasi')+' (kuning: hampir batas 85%, merah: melebihi)',{size:7,color:GRAY});y+=12;
    it.forEach(function(i){
      var ratio=i.bud>0?i.real/i.bud:(i.real>0?9:0),c=ratio>1?RED:ratio>=0.85?AMB:GRN,w1=i.bud/mx*mw,w2=i.real/mx*mw,lb=String(i.l);
      pdf.text(M,y+9,lb.length>32?lb.slice(0,31)+'…':lb,{size:8,bold:!!i.total,color:INK});
      pdf.text(M,y+18,i.bud>0?pctP(ratio*100)+' terpakai':'tanpa anggaran',{size:6.5,color:ratio>1?RED:GRAY});
      pdf.rect(bx,y+2,Math.max(1,w1),7,LB);pdf.text(bx+w1+4,y+8,rpShort(i.bud),{size:6.5,color:GRAY});
      pdf.rect(bx,y+10,Math.max(1,w2),7,c);pdf.text(bx+w2+4,y+16,rpShort(i.real),{size:6.5,color:GRAY});
      y+=22;
    });
    return y+8;
  }
  var AH=130,top=y+12,bars,n,cw2,lo,hi,yo;
  if(ch.type==='wf'){
    var g=wfBars(ch.steps||[]);bars=g.bars;lo=g.lo;hi=g.hi;n=bars.length;cw2=CW/n;yo=function(v){return top+(hi-v)/(hi-lo)*AH};
    pdf.line(M,yo(0),M+CW,yo(0),.5,GRID);
    bars.forEach(function(b,i){
      var bw=Math.min(60,cw2*.62),x=M+cw2*i+(cw2-bw)/2,y1=yo(Math.max(b.a,b.b)),y2=yo(Math.min(b.a,b.b)),c=b.k==='total'?TEAL:b.k==='sub'?BLUE:b.k==='final'?(b.v>=0?GRN:RED):RED;
      pdf.rect(x,y1,bw,Math.max(1.5,y2-y1),c);
      pdf.text(x+bw/2,y1-3,(b.k==='neg'?'-':'')+rpShort(Math.abs(b.v)).replace('Rp ',''),{size:7,bold:true,color:INK,align:'c'});
      wrapText(b.l,cw2-4,7,false).slice(0,2).forEach(function(t,j){pdf.text(x+bw/2,top+AH+12+j*9,t,{size:7,color:GRAY,align:'c'})});
    });
    return top+AH+36;
  }
  var cats=ch.cats||[],ser=ch.series||[],vals=[];ser.forEach(function(s){vals=vals.concat(s.vals)});
  lo=Math.min.apply(null,vals.concat([0]));hi=Math.max.apply(null,vals.concat([1]));n=cats.length;cw2=CW/Math.max(1,n);yo=function(v){return top+(hi-v)/(hi-lo)*AH};
  var cols=[TEAL,BLUE,GRN];ser.forEach(function(s,j){pdf.rect(M+j*90,y,8,6,cols[j%3]);pdf.text(M+j*90+12,y+6,s.n,{size:7,color:GRAY})});
  pdf.line(M,yo(0),M+CW,yo(0),.5,GRID);
  cats.forEach(function(c,i){
    var gw=cw2*.8,bw=gw/ser.length,x0=M+cw2*i+(cw2-gw)/2;
    ser.forEach(function(s,j){var v=s.vals[i],y1=yo(Math.max(v,0)),y2=yo(Math.min(v,0));pdf.rect(x0+bw*j,y1,Math.max(1,bw-1.5),Math.max(1,y2-y1),s.neg&&v<0?RED:cols[j%3])});
    pdf.text(M+cw2*i+cw2/2,top+AH+12,c,{size:7,color:GRAY,align:'c'});
  });
  return top+AH+28;
}
/* ---------- Agenda dan Pengingat ---------- */
var AG_JENIS=['Rapat','Tugas','Pengingat','Tenggat','Kunjungan','Lainnya'],AG_PRIO=['Normal','Penting','Mendesak'],AG_INGAT=[[0,'Pada hari H'],[1,'1 hari sebelumnya'],[2,'2 hari sebelumnya'],[3,'3 hari sebelumnya'],[7,'7 hari sebelumnya']];
function agMissing(){return!S.demo&&!S.idx.Agenda}
function agMe(){return salesInfo().nama}
function agMine(D){var A=access(),me=agMe();return(D.agenda||[]).filter(function(a){return A.admin||a.pemilik===me})}
function agDiff(a){return a.tgl?diffDays(a.tgl,TODAY):9999}
function agSort(a,b){return((a.tgl||0)-(b.tgl||0))||String(a.jam).localeCompare(String(b.jam))}
function agDue(D){
  var out={late:[],today:[],soon:[]};
  agMine(D).filter(function(a){return a.status!=='Selesai'&&a.tgl}).forEach(function(a){
    var d=agDiff(a);if(d<0)out.late.push(a);else if(d===0)out.today.push(a);else if(d<=(+a.ingat||0))out.soon.push(a);
  });
  return out;
}
function agItem(a,adm){
  var d=agDiff(a),done=a.status==='Selesai',cls=done?'ok':a.prio==='Mendesak'?'crit':a.prio==='Penting'?'warn':'';
  return'<li class="agi"><div class="a"><b>'+(a.jam?esc(a.jam)+' · ':'')+esc(a.judul)+'</b> '+chip(a.jenis||'Agenda','')+(a.prio&&a.prio!=='Normal'?' '+chip(a.prio,cls):'')+'<br><span class="dim">'+esc(fd(a.tgl))+(d<0&&!done?' · terlambat '+(-d)+' hari':d===0?' · hari ini':d===1?' · besok':'')+(adm?' · '+esc(a.pemilik):'')+(a.ket?' · '+esc(a.ket):'')+'</span></div>'+
    '<div class="actions">'+(done?'<button type="button" class="btn sm" data-ag="open|'+esc(a.no)+'">Buka kembali</button>':'<button type="button" class="btn sm primary" data-ag="done|'+esc(a.no)+'">Selesai</button>')+'<button type="button" class="btn sm" data-ag="del|'+esc(a.no)+'" aria-label="Hapus agenda">Hapus</button></div></li>';
}
function viewAgenda(){
  var A=access(),adm=!!A.admin,L=agMine(S.data).sort(agSort),open=L.filter(function(a){return a.status!=='Selesai'}),due=agDue(S.data);
  var banner=agMissing()?'<section class="card s12"><h2>Sheet Agenda belum ada</h2><p class="hint">Agenda dan pengingat disimpan di sheet <b>Agenda</b>. Sheet lain tidak diubah.</p><div class="actions"><button type="button" class="btn primary" data-act="mk-sheets" data-n="Agenda"'+(S.busy?' disabled':'')+'>Buat sheet Agenda</button></div></section>':'';
  var wk=open.filter(function(a){var d=agDiff(a);return d>=0&&d<=7}).length,doneM=L.filter(function(a){return a.status==='Selesai'&&a.tgl&&a.tgl.getMonth()===TODAY.getMonth()&&a.tgl.getFullYear()===TODAY.getFullYear()}).length;
  var kp=kpi('Hari ini',String(due.today.length),'<span>Agenda belum selesai</span>')+kpi('Terlambat',String(due.late.length),'<span>Lewat tanggal, belum selesai</span>',due.late.length>0)+kpi('7 hari ke depan',String(wk),'<span>Termasuk hari ini</span>')+kpi('Selesai bulan ini',String(doneM),'<span>'+esc(agMe()||'-')+'</span>');
  var groups=[['Terlambat',open.filter(function(a){return agDiff(a)<0})],['Hari ini',open.filter(function(a){return agDiff(a)===0})],['7 hari ke depan',open.filter(function(a){var d=agDiff(a);return d>0&&d<=7})],['Selanjutnya',open.filter(function(a){return agDiff(a)>7})],['Selesai (10 terakhir)',L.filter(function(a){return a.status==='Selesai'}).reverse().slice(0,10)]];
  var lst=groups.filter(function(g){return g[1].length}).map(function(g){return'<h3 style="margin:14px 0 6px;font-size:13px">'+esc(g[0])+' <span class="dim">('+g[1].length+')</span></h3><ul class="lst">'+g[1].map(function(a){return agItem(a,adm)}).join('')+'</ul>'}).join('')||'<p class="empty">Belum ada agenda. Tambahkan lewat form di samping.</p>';
  var ms=S.agMonth?new Date(S.agMonth):monthStart(TODAY),first=new Date(ms.getFullYear(),ms.getMonth(),1),dim=new Date(ms.getFullYear(),ms.getMonth()+1,0).getDate(),off=(first.getDay()+6)%7,cells='';
  var byDay={};L.forEach(function(a){if(a.tgl&&a.tgl.getFullYear()===ms.getFullYear()&&a.tgl.getMonth()===ms.getMonth()){(byDay[a.tgl.getDate()]||(byDay[a.tgl.getDate()]=[])).push(a)}});
  for(var i=0;i<off;i++)cells+='<div class="agc empty"></div>';
  for(var d=1;d<=dim;d++){var es=byDay[d]||[],isT=ms.getFullYear()===TODAY.getFullYear()&&ms.getMonth()===TODAY.getMonth()&&d===TODAY.getDate();
    var dt=new Date(ms.getFullYear(),ms.getMonth(),d),hl=holOf(dt),wk2=hlWeekend(dt);
    cells+='<div class="agc'+(isT?' today':'')+(hl?' hol'+hl.j:'')+(wk2?' we':'')+'"'+(hl?' title="'+esc(hl.n)+'"':'')+'><span class="n">'+d+'</span>'+(hl?'<span class="hn">'+esc(hl.n)+'</span>':'')+es.slice(0,2).map(function(a){return'<span class="e'+(a.status==='Selesai'?' done':'')+'">'+esc((a.jam?a.jam+' ':'')+a.judul)+'</span>'}).join('')+(es.length>2?'<span class="more">+'+(es.length-2)+' lagi</span>':'')+'</div>'}
  var BL=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
  var cal='<section class="card s12"><div class="cardhead ctl"><h2>Kalender '+BL[ms.getMonth()]+' '+ms.getFullYear()+'</h2><div class="actions"><button type="button" class="btn sm" data-ag="mon|-1">&lsaquo; Sebelumnya</button><button type="button" class="btn sm" data-ag="mon|0">Bulan ini</button><button type="button" class="btn sm" data-ag="mon|1">Berikutnya &rsaquo;</button></div></div><div class="agcal"><div class="agh">Sen</div><div class="agh">Sel</div><div class="agh">Rab</div><div class="agh">Kam</div><div class="agh">Jum</div><div class="agh">Sab</div><div class="agh">Min</div>'+cells+'</div><p class="hint aglg"><span class="sw holL"></span> Libur nasional <span class="sw holC"></span> Cuti bersama <span class="sw holP"></span> Libur perusahaan <span class="sw we"></span> Akhir pekan'+(hlTahunTercakup(ms.getFullYear())?'':'. Daftar libur nasional tahun '+ms.getFullYear()+' belum tersedia, tambahkan sendiri di Libur perusahaan.')+'</p></section>';
  var form=formCard('agForm','Tambah agenda atau pengingat',
    inp('agJudul','Judul','required autocomplete="off" placeholder="Contoh: Rapat evaluasi penjualan"','wide')+inp('agTgl','Tanggal','type="date" required value="'+iso(TODAY)+'"')+inp('agJam','Jam (opsional)','type="time"')+
    sel('agJenis','Jenis',AG_JENIS.map(function(j){return'<option>'+j+'</option>'}).join(''))+sel('agPrio','Prioritas',AG_PRIO.map(function(j){return'<option>'+j+'</option>'}).join(''))+
    sel('agIngat','Ingatkan',AG_INGAT.map(function(j){return'<option value="'+j[0]+'">'+j[1]+'</option>'}).join(''),'wide')+inp('agKet','Keterangan','autocomplete="off"','wide'),
    'Simpan agenda','Pengingat muncul di ikon lonceng mulai hari yang Anda pilih sampai agenda ditandai selesai. Agenda hanya terlihat oleh pemiliknya'+(adm?' dan Admin':'')+'.','s4');
  return'<div class="grid">'+banner+'<div class="s12"><div class="kpis">'+kp+'</div></div>'+form+'<section class="card s8"><h2>Agenda '+(adm?'semua pengguna':'saya')+'</h2>'+lst+'</section>'+cal+hlCustomCard(adm)+'</div>';
}
function onAgenda(){
  if(agMissing())return fail('agForm','Sheet Agenda belum ada. Tekan "Buat sheet Agenda" di atas.');
  var tgl=pdate(v('agTgl')),jd=v('agJudul').trim();
  if(!tgl||!jd)return fail('agForm','Isi judul dan tanggal.');
  var no=nextNo(S.data.agenda,'no','AG-',4);
  commit('agForm',{appends:[['Agenda',[{tgl:tgl,jam:v('agJam'),judul:jd,jenis:v('agJenis'),ket:v('agKet').trim(),pemilik:agMe(),ingat:+v('agIngat')||0,prio:v('agPrio'),status:'Terjadwal',no:no}]]],ok:'Agenda '+no+' tersimpan.'});
}
function agAct(z){
  var a=z.split('|'),k=a[0];
  if(k==='mon'){var b=S.agMonth?new Date(S.agMonth):monthStart(TODAY);S.agMonth=(a[1]==='0')?monthStart(TODAY):new Date(b.getFullYear(),b.getMonth()+(+a[1]),1);renderView();return}
  var o=S.data.agenda.find(function(x){return x.no===a[1]});if(!o)return;
  if(k==='del')return commit('agForm',{deletes:[{sheet:'Agenda',objs:[o]}],ok:'Agenda '+o.no+' dihapus.'});
  commit('agForm',{updates:[{sheet:'Agenda',obj:o,field:'status',value:k==='done'?'Selesai':'Terjadwal'}],ok:'Agenda '+o.no+(k==='done'?' selesai.':' dibuka kembali.')});
}
/* ---------- Pendataan Aset ---------- */
var AS_KEL={K1:{l:'Kelompok 1',th:4,gl:25,sm:50},K2:{l:'Kelompok 2',th:8,gl:12.5,sm:25},K3:{l:'Kelompok 3',th:16,gl:6.25,sm:12.5},K4:{l:'Kelompok 4',th:20,gl:5,sm:10},BP:{l:'Bangunan permanen',th:20,gl:5,sm:0},BT:{l:'Bangunan tidak permanen',th:10,gl:10,sm:0},TNH:{l:'Tanah (tidak disusutkan)',th:0,gl:0,sm:0}};
var AS_KAT0=[['MBN','Mebel dan Perlengkapan Kayu','K1',48],['KMP','Komputer dan Peralatan Kantor','K1',48],['ELK','Elektronik dan Perlengkapan Lain','K1',48],['MTR','Sepeda Motor','K1',48],['MLG','Mebel dan Peralatan Logam','K2',96],['ACP','AC dan Pendingin','K2',96],['KND','Mobil, Truk, dan Kendaraan Berat','K2',96],['RAK','Rak dan Perlengkapan Gudang','K2',96],['MSN','Mesin dan Peralatan Produksi','K3',192],['BGP','Bangunan Permanen','BP',240],['BGT','Bangunan Tidak Permanen','BT',120],['TNH','Tanah','TNH',0],['LNN','Lainnya','K3',96]];
var AS_DIV=['Managerial','HR Generalist','Finance','Accounting','Pajak','Warehouse','Fulfillment','Purchasing','Marketing','Creative','Sales','Customer Service','Monitoring Paket','Umum'];
var AS_KON=['Baik','Rusak Ringan','Rusak Berat','Hilang'];
function asS(){return S.as||(S.as={kat:'',ent:'',kon:'',st:'Aktif',sel:{}})}
function asInitials(n){var w=String(n||'').toUpperCase().replace(/[^A-Z0-9 ]/g,' ').split(/\s+/).filter(function(x){return x&&x!=='CV'&&x!=='PT'&&x!=='UD'});var s=w.map(function(x){return x.charAt(0)}).join('');return(s||'AST').slice(0,4)}
function asKats(){var s=getSet('aset.kat','');if(s){try{var a=JSON.parse(s);if(Array.isArray(a)&&a.length)return a}catch(e){}}return AS_KAT0.map(function(k){return{k:k[0],n:k[1],kel:k[2],umur:k[3]}})}
function asEnts(){var s=getSet('aset.ent','');if(s){try{var a=JSON.parse(s);if(Array.isArray(a)&&a.length)return a}catch(e){}}return[{k:asInitials(S.company),n:S.company||'Perusahaan'}]}
function asEntName(k){var e=asEnts().find(function(x){return x.k===k});return e?e.n:(k||'')}
function asKatOf(k){return asKats().find(function(x){return x.k===k})}
function asKel(a){
  if(a.kel&&AS_KEL[a.kel])return a.kel;
  var k=asKatOf(a.kat);if(k&&AS_KEL[k.kel])return k.kel;
  if(!(a.umur>0))return'TNH';
  return a.umur<=48?'K1':a.umur<=96?'K2':a.umur<=192?'K3':'K4';
}
function asMetode(a){var kl=AS_KEL[asKel(a)];return a.metode==='SM'&&kl.sm?'SM':'GL'}
function asLive(a,d){return!(a.status==='Dilepas'&&a.tglLepas&&(d||TODAY)>=a.tglLepas)}
function asNb(a){return a.harga-asetAkum(a,TODAY)}
function asNextSeq(){var m=0;S.data.aset.forEach(function(a){if(a.urut>m)m=a.urut});return m+1}
function asCode(ent,kat,yr,seq){return ent+'/'+kat+'/'+yr+'/'+String(seq).padStart(3,'0')}
function asMissingCols(){var ix=S.idx&&S.idx.Aset;if(S.demo||!ix)return false;return SCHEMA.Aset.cols.some(function(c){return ix[c[1]]===undefined})}
async function asAddCols(){
  if(S.busy||S.demo)return;S.busy=true;renderView();
  try{
    var m=await getMcp();if(!m)throw{code:'capability_disabled'};
    var r=rowsOf(await call(m,'get_values',{spreadsheetId:S.sheetId,range:sheetRef('Aset')+'!A1:AZ1'})),hd=r[0]||[],last=-1;
    for(var i=0;i<hd.length;i++)if(String(hd[i]==null?'':hd[i]).trim()!=='')last=i;
    var names=SCHEMA.Aset.cols.filter(function(c){return S.idx.Aset[c[1]]===undefined}).map(function(c){return c[0]});
    if(names.length)await call(m,'update_values',{spreadsheetId:S.sheetId,range:sheetRef('Aset')+'!'+colLetter(last+1)+'1',values:[names]});
    toast('Kolom ditambahkan di sheet Aset: '+names.join(', ')+'.');
  }catch(e){toast(errMsg(e),true)}
  finally{S.busy=false}
  await loadAll(true);renderAll();
}
/* penyusutan fiskal per aset: {tahun: jumlah} */
function asFiskal(a){
  var kl=AS_KEL[asKel(a)],out={};
  if(!kl.th||!(a.harga>0)||!a.tgl)return out;
  var met=asMetode(a),life=kl.th*12,rate=(met==='SM'?kl.sm:kl.gl)/100,y0=a.tgl.getFullYear(),m0=a.tgl.getMonth(),endIdx=Infinity;
  if(a.status==='Dilepas'&&a.tglLepas)endIdx=a.tglLepas.getFullYear()*12+a.tglLepas.getMonth()-1;
  var rem=life,nbv=a.harga,y=y0;
  while(rem>0&&nbv>0.5&&y<y0+60){
    var from=y===y0?m0:0,i0=y*12+from;
    if(i0>endIdx)break;
    var avail=Math.min(y*12+11,endIdx)-i0+1,take=Math.min(avail,rem),dep;
    rem-=take;
    if(met==='GL')dep=Math.min(nbv,a.harga*rate*take/12);
    else dep=rem<=0?nbv:nbv*rate*take/12;
    out[y]=dep;nbv-=dep;y++;
  }
  return out;
}
function asFisAkum(a,yr){var f=asFiskal(a),s=0;Object.keys(f).forEach(function(k){if(+k<=yr)s+=f[k]});return s}
function asYear(){return S.asYr||TODAY.getFullYear()}
function asFiskalRows(D,yr){
  return D.aset.filter(function(a){return a.tgl&&a.tgl.getFullYear()<=yr&&!(a.status==='Dilepas'&&a.tglLepas&&a.tglLepas.getFullYear()<yr)}).map(function(a){
    var fy=asFiskal(a),dep=fy[yr]||0,ak=asFisAkum(a,yr),kom=(deprM(a,yr*12+11)-deprM(a,yr*12-1))*perBulan(a);
    return{a:a,kel:asKel(a),met:asMetode(a),dep:dep,ak:ak,nsb:a.harga-ak,kom:kom,sel:kom-dep};
  });
}
/* koreksi fiskal otomatis untuk SPT Badan */
function asKoreksi(D,yr,books){
  var rows=asFiskalRows(D,yr),fis=sum(rows,function(x){return x.dep}),out={fis:fis,books:books,susut:books-fis,lepas:0,nLepas:0};
  D.aset.forEach(function(a){
    if(a.status==='Dilepas'&&a.tglLepas&&a.tglLepas.getFullYear()===yr){
      var kom=(a.hargaLepas||0)-(a.harga-(a.akumLepas||0)),fisG=(a.hargaLepas||0)-(a.harga-asFisAkum(a,9999));
      out.lepas+=fisG-kom;out.nLepas++;
    }
  });
  return out;
}
function asRows(){
  var f=asS();
  return S.data.aset.filter(function(a){
    if(f.st==='Aktif'&&a.status==='Dilepas')return false;
    if(f.st==='Dilepas'&&a.status!=='Dilepas')return false;
    if(f.kat&&a.kat!==f.kat)return false;if(f.ent&&a.ent!==f.ent)return false;
    if(f.kon&&(a.kondisi||'Baik')!==f.kon)return false;
    return qmatch(a.kode,a.nama,a.lokasi,a.pic,a.divisi,a.ent,a.kat);
  });
}
function asKonChip(a){
  if(a.status==='Dilepas')return chip('DILEPAS','');
  var k=a.kondisi||'Baik';return chip(k,k==='Baik'?'ok':k==='Rusak Ringan'?'warn':'crit');
}
function asDatalist(id,arr){var u=[];arr.forEach(function(x){if(x&&u.indexOf(x)<0)u.push(x)});return'<datalist id="'+id+'">'+u.map(function(x){return'<option value="'+esc(x)+'">'}).join('')+'</datalist>'}
function asMini(id,inner,btn){return'<form class="form-grid" id="'+id+'" data-form="'+id+'" style="margin-top:10px">'+inner+'<button class="btn primary" type="submit"'+(S.busy?' disabled':'')+'>'+esc(btn)+'</button></form><p class="msg'+(S.msg[id]&&S.msg[id].err?' err':'')+'" data-for="'+id+'" style="margin-top:6px">'+esc(S.msg[id]?S.msg[id].t:'')+'</p>'}
function asMasterHtml(){
  var E=asEnts(),K=asKats();
  var eT=E.map(function(e){return'<tr><td><b class="mono">'+esc(e.k)+'</b></td><td>'+esc(e.n)+'</td><td class="r"><button type="button" class="btn sm" data-act="as-ent-del" data-k="'+esc(e.k)+'">Hapus</button></td></tr>'}).join('');
  var kT=K.map(function(k){var kl=AS_KEL[k.kel]||AS_KEL.K3;return'<tr><td><b class="mono">'+esc(k.k)+'</b></td><td>'+esc(k.n)+'</td><td>'+esc(kl.l)+'</td><td class="r n">'+(k.umur||0)+' bln</td><td class="r"><button type="button" class="btn sm" data-act="as-kat-del" data-k="'+esc(k.k)+'">Hapus</button></td></tr>'}).join('');
  var klOpt=Object.keys(AS_KEL).map(function(k){var kl=AS_KEL[k];return'<option value="'+k+'">'+esc(kl.l+(kl.th?' ('+kl.th+' thn, GL '+kl.gl+'%'+(kl.sm?', SM '+kl.sm+'%':'')+')':''))+'</option>'}).join('');
  return'<details class="card s12" id="asMaster"'+(S.asMasterOpen?' open':'')+'><summary style="cursor:pointer;font-weight:700">Master entitas dan kategori aset</summary>'+
    '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:18px;margin-top:12px"><div><h3 style="font-size:14px;margin:0 0 6px">Entitas perusahaan</h3><div class="tbl"><table><thead><tr><th>Kode</th><th>Nama</th><th></th></tr></thead><tbody>'+eT+'</tbody></table></div>'+
    asMini('asEntForm',inp('aeK','Kode entitas (3-4 huruf)','required maxlength="5" autocomplete="off" placeholder="HMK"')+inp('aeN','Nama entitas','required autocomplete="off"','wide'),'Simpan entitas')+'</div>'+
    '<div><h3 style="font-size:14px;margin:0 0 6px">Kategori aset dan kelompok pajak</h3><div class="tbl"><table><thead><tr><th>Kode</th><th>Kategori</th><th>Kelompok pajak</th><th class="r">Umur buku</th><th></th></tr></thead><tbody>'+kT+'</tbody></table></div>'+
    asMini('asKatForm',inp('akK','Kode kategori (2-5 huruf)','required maxlength="5" autocomplete="off"')+inp('akN','Nama kategori','required autocomplete="off"','wide')+sel('akKel','Kelompok pajak',klOpt,'wide')+inp('akU','Umur ekonomis buku (bulan)','type="number" min="0" step="1" value="48"'),'Simpan kategori')+
    '<div class="actions" style="margin-top:6px"><button type="button" class="btn sm" data-act="as-kat-reset">Kembalikan kategori bawaan</button></div></div></div>'+
    '<p class="hint" style="margin-top:10px">Kelompok pajak mengikuti Pasal 11 UU PPh dan PMK 96/PMK.03/2009 yang diubah PMK 72 Tahun 2023. Kategori tanah tidak disusutkan. Harta yang tidak tercantum di salah satu kelompok masuk Kelompok 3.</p></details>';
}
function viewAsetData(){
  var f=asS(),rows=asRows(),live=S.data.aset.filter(function(a){return asLive(a)}),tH=sum(live,function(a){return a.harga}),tNb=sum(live,function(a){return asNb(a)}),seq=asNextSeq();
  var K=asKats(),E=asEnts(),lp=lastPostInfo();
  var banner=asMissingCols()?'<section class="card s12"><h2>Kolom baru diperlukan</h2><p class="hint">Sheet Aset belum punya kolom untuk kategori, entitas, divisi, lokasi, PIC, kondisi, kelompok pajak, dan status pelepasan.</p><div class="actions"><button type="button" class="btn primary" data-act="as-cols"'+(S.busy?' disabled':'')+'>Tambah kolom otomatis</button></div></section>':'';
  var kp=kpi('Total item aset',nf.format(live.length),'<span>Aset aktif terdaftar</span>')+kpi('Total harga perolehan',rpShort(tH),'<span>Akumulasi aset</span>')+kpi('Nilai buku',rpShort(tNb),'<span>Setelah penyusutan</span>')+kpi('Urutan berikutnya','#'+seq,'<span>Auto sequence</span>');
  var k0=K[0]||{k:'LNN',kel:'K3',umur:96},e0=E[0]||{k:'AST'},kl0=AS_KEL[k0.kel]||AS_KEL.K3;
  var divs=AS_DIV.concat(S.data.aset.map(function(a){return a.divisi})),loks=S.data.aset.map(function(a){return a.lokasi}),pics=S.data.aset.map(function(a){return a.pic}).concat((S.data.pengguna||[]).map(function(u){return u.nama}));
  var form=formCard('asForm','Formulir registrasi aset',
    inp('asUrut','No. urut (mulai)','readonly value="#'+seq+'"')+inp('asKode','Kode khusus aset','readonly value="'+esc(asCode(e0.k,k0.k,TODAY.getFullYear(),seq))+'"')+
    inp('asQty','Jumlah item (pcs)','type="number" min="1" max="500" step="1" value="1" required')+
    sel('asEnt','Entitas perusahaan',E.map(function(e){return'<option value="'+esc(e.k)+'">'+esc(e.k+' - '+e.n)+'</option>'}).join(''))+
    '<label for="asDiv">Unit / divisi<input id="asDiv" list="dlAsDiv" required autocomplete="off" value="Umum"></label>'+asDatalist('dlAsDiv',divs)+
    sel('asKat','Kategori aset',K.map(function(k){return'<option value="'+esc(k.k)+'">'+esc(k.k+' - '+k.n)+'</option>'}).join(''))+
    inp('asTgl','Tanggal perolehan','type="date" required value="'+iso(TODAY)+'"')+inp('asNama','Rincian barang','required autocomplete="off" placeholder="Contoh: Meja partikel MT130 coklat gelap 120x60x75cm"','wide')+
    inp('asHarga','Harga perolehan per unit (Rp)','type="number" min="1" step="1" required')+inp('asUmur','Umur ekonomis buku (bulan)','type="number" min="0" step="1" value="'+(k0.umur||0)+'" required')+
    inp('asResidu','Nilai residu per unit (Rp)','type="number" min="0" step="1" value="0"')+sel('asMet','Metode penyusutan pajak','<option value="GL">Garis lurus</option><option value="SM">Saldo menurun</option>')+
    '<label for="asLok">Lokasi<input id="asLok" list="dlAsLok" autocomplete="off" placeholder="Contoh: Lantai 2 - Ruang Management"></label>'+asDatalist('dlAsLok',loks)+
    '<label for="asPic">PIC<input id="asPic" list="dlAsPic" autocomplete="off"></label>'+asDatalist('dlAsPic',pics)+
    sel('asKon','Kondisi audit',AS_KON.map(function(x){return'<option>'+x+'</option>'}).join(''))+
    sel('asJur','Pencatatan akuntansi','<option value="none">Tanpa jurnal (sudah tercatat)</option><option value="kas">Dibayar kas atau bank sekarang</option><option value="awal">Saldo awal (lawan Laba Ditahan)</option>')+
    '<label for="asAkun" id="asAkunL" hidden>Dibayar dari<select id="asAkun">'+cashOptions()+'</select></label>',
    'Simpan aset','Kode otomatis: entitas / kategori / tahun / urutan. Jurnal perolehan: Dr Aset Tetap (1700). Penyusutan buku diposting bulanan ke 6500 dan 1790. Penyusutan pajak dihitung dari kelompok kategori dan masuk ke SPT Badan.','s4');
  var cols=[
    {k:'c',l:'',ns:1,v:function(){return''},f:function(a){return'<input type="checkbox" data-act="as-ck" data-k="'+esc(a.kode)+'"'+(f.sel[a.kode]?' checked':'')+' aria-label="Pilih '+esc(a.kode)+'">'}},
    {k:'kode',l:'Kode khusus / No.',v:function(a){return a.kode},f:function(a){return'<b class="mono">'+esc(a.kode)+'</b>'+(a.urut?'<br><small class="dim mono">No: #'+String(a.urut).padStart(3,'0')+'</small>':'')},nw:1},
    {k:'nama',l:'Rincian barang',v:function(a){return a.nama},f:function(a){var k=asKatOf(a.kat);return'<b>'+esc(a.nama)+'</b>'+(a.kat?'<br><span class="fptag mpch" title="'+esc(k?k.n:'')+'">'+esc(a.kat)+'</span>':'')+'<br><small class="dim">Perolehan '+esc(fd(a.tgl))+'</small>'}},
    {k:'kon',l:'Kondisi',v:function(a){return a.status==='Dilepas'?'Dilepas':(a.kondisi||'Baik')},f:asKonChip},
    {k:'ent',l:'Perusahaan & divisi',v:function(a){return a.ent},f:function(a){return esc(a.ent?asEntName(a.ent):'-')+'<br><small class="dim">'+esc(a.divisi||'-')+'</small>'}},
    {k:'lok',l:'Lokasi & PIC',v:function(a){return a.lokasi},f:function(a){return esc(a.lokasi||'-')+'<br><small class="dim">'+esc(a.pic||'-')+'</small>'}},
    {k:'harga',l:'Harga (Rp)',al:'r',n:1,v:function(a){return a.harga},f:function(a){return'<b>'+rp(a.harga)+'</b>'+(a.status==='Dilepas'?'<br><small class="dim">Lepas '+esc(fd(a.tglLepas))+'</small>':'<br><small class="dim">NB '+rp(asNb(a))+'</small>')}},
    editCol('Aset')
  ];
  var sel2=function(id,lbl,all,opts,cur){return'<select id="'+id+'" aria-label="'+lbl+'"><option value="">'+all+'</option>'+opts.map(function(o){return'<option value="'+esc(o[0])+'"'+(String(o[0])===String(cur)?' selected':'')+'>'+esc(o[1])+'</option>'}).join('')+'</select>'};
  var allOn=rows.length&&rows.every(function(a){return f.sel[a.kode]}),nSel=rows.filter(function(a){return f.sel[a.kode]}).length;
  var list='<section class="card s8"><div class="cardhead ctl"><h2>Daftar inventaris aset <span class="chip">'+rows.length+' item</span></h2><div class="actions"><button type="button" class="btn primary" data-act="as-label">Cetak stiker'+(nSel?' ('+nSel+')':'')+'</button>'+dlBtns('asetdata').replace('<div class="actions">','').replace(/<\/div>$/,'')+'</div></div>'+
    '<div class="fptool" style="margin-top:12px">'+sel2('asfSt','Status','Semua status',[['Aktif','Aktif'],['Dilepas','Dilepas']],f.st)+sel2('asfKat','Kategori','Semua kategori',K.map(function(k){return[k.k,k.k+' - '+k.n]}),f.kat)+sel2('asfEnt','Entitas','Semua entitas',E.map(function(e){return[e.k,e.k]}),f.ent)+sel2('asfKon','Kondisi','Semua kondisi',AS_KON.map(function(x){return[x,x]}),f.kon)+'</div>'+
    '<div class="sumline" style="margin:10px 0 6px"><label class="chk"><input type="checkbox" data-act="as-all"'+(allOn?' checked':'')+'> Pilih semua ('+rows.length+')</label><span><b>'+nSel+'</b> dipilih</span></div>'+
    table('asetdata',cols,rows,{empty:'Belum ada aset pada filter ini. Isi formulir registrasi di samping.'})+'</section>';
  var lepasOpts=live.filter(function(a){return a.status!=='Dilepas'}).map(function(a){return'<option value="'+esc(a.kode)+'">'+esc(a.kode+' - '+a.nama)+'</option>'}).join('')||'<option value="">Belum ada aset aktif</option>';
  var lepas=formCard('lepasForm','Pelepasan atau penghapusan aset',
    sel('asLAset','Aset',lepasOpts,'wide')+inp('asLTgl','Tanggal pelepasan','type="date" required value="'+iso(TODAY)+'"')+sel('asLJenis','Jenis','<option>Dijual</option><option>Dihapuskan (rusak, hilang, dibuang)</option>')+
    inp('asLHarga','Harga jual / nilai yang diterima (Rp)','type="number" min="0" step="1" value="0"')+sel('asLAkun','Diterima di',cashOptions()),
    'Catat pelepasan','Jurnal: Dr Kas atau Bank, Dr Akumulasi Penyusutan (1790), Cr Aset Tetap (1700), selisihnya ke Rugi (Laba) Pelepasan Aset (6950). Penyusutan berhenti pada bulan pelepasan. Selisih laba atau rugi fiskal masuk koreksi SPT Badan.','s12');
  var post=S.data.jurnal.length&&S.data.aset.length&&lp.amt>0&&!lp.posted?'<button type="button" class="btn" data-act="post-depr"'+(S.busy?' disabled':'')+'>Posting penyusutan '+MONTHS[lp.m]+' '+lp.y+' ('+rp(lp.amt)+')</button>':'';
  var pm=S.msg.asetPost;
  return'<div class="grid">'+banner+'<div class="s12"><div class="kpis">'+kp+'</div></div>'+
    (post||pm?'<section class="card s12"><div class="actions">'+post+'</div><p class="msg'+(pm&&pm.err?' err':'')+'" data-for="asetPost" style="margin-top:6px">'+esc(pm?pm.t:'')+'</p></section>':'')+
    form+list+lepas+saldoAwalHtml()+asImpHtml()+asMasterHtml()+'</div>';
}
function asFormSync(id){
  var kt=asKatOf(v('asKat')),kl=kt?AS_KEL[kt.kel]:AS_KEL.K3;
  if(id==='asKat'&&kt&&$('asUmur'))$('asUmur').value=kt.umur||0;
  var m=$('asMet');if(m){m.disabled=!kl.sm;if(!kl.sm)m.value='GL'}
  var u=$('asUmur');if(u){u.readOnly=!kl.th&&kt&&kt.kel==='TNH';if(kt&&kt.kel==='TNH')u.value=0}
  if(id==='asJur'){var L=$('asAkunL');if(L)L.hidden=v('asJur')!=='kas'}
  var q=Math.max(1,Math.floor(+v('asQty'))||1),seq=asNextSeq(),d=pdate(v('asTgl')),yr=d?d.getFullYear():TODAY.getFullYear(),a=asCode(v('asEnt'),v('asKat'),yr,seq);
  if($('asKode'))$('asKode').value=q>1?a+' s/d '+asCode(v('asEnt'),v('asKat'),yr,seq+q-1):a;
}
function onAsetReg(){
  if(asMissingCols())return fail('asForm','Kolom baru belum ada di sheet Aset. Tekan "Tambah kolom otomatis" di atas.');
  var q=Math.floor(+v('asQty')||0),ent=v('asEnt'),kat=v('asKat'),kt=asKatOf(kat),kel=kt?kt.kel:'K3',tgl=pdate(v('asTgl')),nama=v('asNama').trim(),harga=Math.round(num(v('asHarga'))),umur=Math.floor(+v('asUmur')||0),res=Math.round(num(v('asResidu')));
  if(!(q>=1&&q<=500))return fail('asForm','Jumlah item 1 sampai 500.');
  if(!nama||!tgl)return fail('asForm','Isi rincian barang dan tanggal perolehan.');
  if(!(harga>0))return fail('asForm','Isi harga perolehan per unit.');
  if(kel==='TNH')umur=0;else if(!(umur>0))return fail('asForm','Isi umur ekonomis buku (bulan).');
  if(res<0||res>=harga)return fail('asForm','Nilai residu harus lebih kecil dari harga perolehan.');
  var seq=asNextSeq(),yr=tgl.getFullYear(),rows=[],i;
  for(i=0;i<q;i++){
    var kode=asCode(ent,kat,yr,seq+i);
    if(S.data.aset.some(function(a){return a.kode===kode}))return fail('asForm','Kode '+kode+' sudah dipakai.');
    rows.push({kode:kode,nama:nama,tgl:tgl,harga:harga,umur:umur,residu:kel==='TNH'?0:res,urut:seq+i,kat:kat,ent:ent,divisi:v('asDiv').trim(),lokasi:v('asLok').trim(),pic:v('asPic').trim(),kondisi:v('asKon'),kel:kel,metode:AS_KEL[kel].sm?v('asMet'):'GL',status:'Aktif',ket:''});
  }
  var total=harga*q,ap=[['Aset',rows]],jur=v('asJur'),ket='Perolehan aset '+rows[0].kode+(q>1?' s/d '+rows[q-1].kode:'')+' - '+nama;
  if(jur==='kas'){var ak=v('asAkun')||'1200';ap.push(['Jurnal',jLines(tgl,ket,[['1700',total,0],[ak,0,total]])]);ap.push(['Kas',[{tgl:tgl,ket:ket,jenis:'Keluar',akun:accName(ak),jumlah:total}]])}
  else if(jur==='awal')ap.push(['Jurnal',jLines(tgl,'Saldo awal '+ket.charAt(0).toLowerCase()+ket.slice(1),[['1700',total,0],['3200',0,total]])]);
  commit('asForm',{appends:ap,ok:q+' aset ('+rows[0].kode+(q>1?' s/d '+rows[q-1].kode:'')+') tersimpan'+(jur==='none'?'.':' dan dijurnal '+rp(total)+'.')});
}
function onAsetLepas(){
  if(asMissingCols())return fail('lepasForm','Kolom baru belum ada di sheet Aset. Tekan "Tambah kolom otomatis" di atas.');
  var a=S.data.aset.find(function(x){return x.kode===v('asLAset')}),tgl=pdate(v('asLTgl')),harga=Math.max(0,Math.round(num(v('asLHarga')))),ak=v('asLAkun')||'1200';
  if(!a||!tgl)return fail('lepasForm','Pilih aset dan isi tanggal pelepasan.');
  if(tgl<a.tgl)return fail('lepasForm','Tanggal pelepasan sebelum tanggal perolehan.');
  var akum=Math.round(deprM(a,lastPostIdx(TODAY))*perBulan(a)),nb=a.harga-akum,gl=harga-nb,lines=[];
  if(harga>0)lines.push([ak,harga,0]);if(akum>0)lines.push(['1790',akum,0]);lines.push(['1700',0,a.harga]);
  if(gl<0)lines.push(['6950',-gl,0]);else if(gl>0)lines.push(['6950',0,gl]);
  var gk=gateVal('lepasForm','Pelepasan Aset','LEPAS|'+a.kode,'Pelepasan aset '+a.kode+' '+a.nama+' (perolehan '+rp(a.harga)+', nilai buku '+rp(nb)+', jual '+rp(harga)+')','Accounting',a.harga,gateCfg().lepas);if(!gk)return;
  var ket='Pelepasan aset '+a.kode+' - '+a.nama,ap=[['Jurnal',jLines(tgl,ket,lines)]];
  if(harga>0)ap.push(['Kas',[{tgl:tgl,ket:ket,jenis:'Masuk',akun:accName(ak),jumlah:harga}]]);
  var ups=[['status','Dilepas'],['tglLepas',tgl],['hargaLepas',harga],['akumLepas',akum]].map(function(z){return{sheet:'Aset',obj:a,field:z[0],value:z[1]}}).concat(gk);
  commit('lepasForm',{appends:ap,updates:ups,ok:'Aset '+a.kode+' dilepas. '+(gl<0?'Rugi ':gl>0?'Laba ':'Tanpa laba rugi ')+(gl?rp(Math.abs(gl)):'')+' dijurnal ke 6950.'});
}
function onAsEnt(){
  var k=v('aeK').trim().toUpperCase().replace(/[^A-Z0-9]/g,''),n=v('aeN').trim();
  if(!k||!n)return fail('asEntForm','Isi kode dan nama entitas.');
  var E=asEnts().filter(function(x){return x.k!==k});E.push({k:k,n:n});
  saveSettings('asEntForm',{'aset.ent':JSON.stringify(E)},'Entitas '+k+' disimpan.');
}
function onAsKat(){
  var k=v('akK').trim().toUpperCase().replace(/[^A-Z0-9]/g,''),n=v('akN').trim(),kel=v('akKel'),u=Math.max(0,Math.floor(+v('akU')||0));
  if(!k||!n)return fail('asKatForm','Isi kode dan nama kategori.');
  if(kel==='TNH')u=0;else if(!u)return fail('asKatForm','Isi umur ekonomis buku (bulan).');
  var K=asKats().filter(function(x){return x.k!==k});K.push({k:k,n:n,kel:kel,umur:u});
  saveSettings('asKatForm',{'aset.kat':JSON.stringify(K)},'Kategori '+k+' disimpan.');
}
async function asLabels(){
  var f=asS(),L=asRows().filter(function(a){return f.sel[a.kode]});if(!L.length)L=asRows();
  if(!L.length)return toast('Tidak ada aset untuk dicetak.',true);
  var dl=await getDl();
  if(!dl){toast('Unduhan hanya tersedia saat halaman ini dibuka di Claude.',true);return}
  var data;
  try{
    var pdf=makePdf(),W=pdf.W,H=pdf.H,M=24,cn=3,rn=9,cw=(W-2*M)/cn,ch=(H-2*M)/rn,per=cn*rn,INK=[0.07,0.1,0.14],GRAY=[0.42,0.46,0.5],TEAL=[0,0.45,0.42],BRD=[0.6,0.66,0.7];
    var cut=function(t,w,s,b){var l=wrapText(t,w,s,b);return l.length?l[0]:''};
    L.forEach(function(a,i){
      if(i%per===0)pdf.addPage();
      var k=i%per,cx=M+(k%cn)*cw,cy=M+Math.floor(k/cn)*ch,x0=cx+3,y0=cy+3,w=cw-6,h=ch-6;
      pdf.line(x0,y0,x0+w,y0,.7,BRD);pdf.line(x0,y0+h,x0+w,y0+h,.7,BRD);pdf.line(x0,y0,x0,y0+h,.7,BRD);pdf.line(x0+w,y0,x0+w,y0+h,.7,BRD);
      pdf.text(x0+8,y0+13,cut(a.ent?asEntName(a.ent):(S.company||''),w-16,6.5,true),{size:6.5,bold:true,color:TEAL});
      pdf.text(x0+8,y0+31,a.kode,{size:11,bold:true,color:INK});
      var nm=wrapText(a.nama,w-16,7.5,false);nm.slice(0,2).forEach(function(t,j){pdf.text(x0+8,y0+43+j*9,t,{size:7.5,color:INK})});
      pdf.text(x0+8,y0+h-17,cut([a.lokasi,a.pic].filter(Boolean).join(' | ')||(a.divisi||''),w-16,6.5,false),{size:6.5,color:GRAY});
      pdf.text(x0+8,y0+h-8,'Perolehan '+fd(a.tgl)+(a.divisi?' | '+a.divisi:''),{size:6.5,color:GRAY});
    });
    data=pdf.finish();
  }catch(e){toast('Stiker gagal disusun: '+shortMsg(e&&e.message),true);return}
  var name='Stiker_Aset_'+iso(TODAY)+'.pdf';
  try{await dl.save({filename:name,data:data});toast('File siap: '+name+' ('+L.length+' stiker)');logAdd('Cetak stiker aset',L.length+' aset')}
  catch(e){var c=e&&e.code;toast(c==='declined'?'Unduhan dibatalkan.':'Unduhan tidak bisa dilakukan di tampilan ini ('+(c||'galat')+').',c!=='declined')}
}
/* ---------- Penyusutan fiskal (menu Pajak) ---------- */
function viewAsetFiskal(){
  var yr=asYear(),R2=asFiskalRows(S.data,yr),yrs=[];
  for(var y=TODAY.getFullYear()+1;y>=TODAY.getFullYear()-6;y--)yrs.push(y);
  var T={h:sum(R2,function(x){return x.a.harga}),kom:sum(R2,function(x){return x.kom}),dep:sum(R2,function(x){return x.dep}),nsb:sum(R2,function(x){return x.nsb})};
  var am=acctMap(S.data.akun),b=glBal(S.data.jurnal,new Date(yr,0,1),new Date(yr+1,0,1)),bk=b['6500']?nat(acct(am,'6500'),b['6500']):0,K=asKoreksi(S.data,yr,bk);
  var kp=kpi('Penyusutan buku (jurnal)',rpShort(bk),'<span>Akun 6500 tahun '+yr+'</span>')+kpi('Penyusutan fiskal',rpShort(T.dep),'<span>Menurut kelompok pajak</span>')+kpi('Koreksi fiskal',(K.susut>=0?'+':'-')+rpShort(Math.abs(K.susut)),'<span>'+(K.susut>=0?'Positif (menambah laba kena pajak)':'Negatif (mengurangi laba kena pajak)')+'</span>',false)+kpi('Nilai sisa buku fiskal',rpShort(T.nsb),'<span>Akhir tahun '+yr+'</span>');
  var cols=[{k:'k',l:'Kode',v:function(x){return x.a.kode},nw:1,f:function(x){return'<b class="mono">'+esc(x.a.kode)+'</b>'}},{k:'n',l:'Nama aset',v:function(x){return x.a.nama}},
    {k:'t',l:'Perolehan',v:function(x){return x.a.tgl},f:function(x){return esc(fd(x.a.tgl))},nw:1},{k:'h',l:'Harga',al:'r',n:1,v:function(x){return x.a.harga},f:function(x){return rp(x.a.harga)}},
    {k:'g',l:'Kelompok',v:function(x){return x.kel},f:function(x){var kl=AS_KEL[x.kel];return esc(kl.l)+'<br><small class="dim">'+(kl.th?(x.met==='SM'?'Saldo menurun '+kl.sm:'Garis lurus '+kl.gl)+'%':'Tidak disusutkan')+'</small>'}},
    {k:'b',l:'Susut buku',al:'r',n:1,v:function(x){return x.kom},f:function(x){return rp(x.kom)}},{k:'d',l:'Susut fiskal',al:'r',n:1,v:function(x){return x.dep},f:function(x){return'<b>'+rp(x.dep)+'</b>'}},
    {k:'s',l:'Selisih',al:'r',n:1,v:function(x){return x.sel},f:function(x){return Math.round(x.sel)?rp(x.sel):'<span class="dim">-</span>'}},{k:'a',l:'Akum. fiskal',al:'r',n:1,v:function(x){return x.ak},f:function(x){return rp(x.ak)}},{k:'v',l:'Sisa buku fiskal',al:'r',n:1,v:function(x){return x.nsb},f:function(x){return rp(x.nsb)}}];
  var lp=S.data.aset.filter(function(a){return a.status==='Dilepas'&&a.tglLepas&&a.tglLepas.getFullYear()===yr});
  var lpHtml=lp.length?'<section class="card s12"><h2>Pelepasan aset tahun '+yr+'</h2><div class="tbl"><table><thead><tr><th>Kode</th><th>Aset</th><th class="r">Harga jual</th><th class="r">Laba (rugi) buku</th><th class="r">Laba (rugi) fiskal</th><th class="r">Koreksi</th></tr></thead><tbody>'+lp.map(function(a){var kom=(a.hargaLepas||0)-(a.harga-(a.akumLepas||0)),fis=(a.hargaLepas||0)-(a.harga-asFisAkum(a,9999));return'<tr><td class="mono">'+esc(a.kode)+'</td><td>'+esc(a.nama)+'</td><td class="r n">'+rp(a.hargaLepas||0)+'</td><td class="r n">'+rp(kom)+'</td><td class="r n">'+rp(fis)+'</td><td class="r n"><b>'+rp(fis-kom)+'</b></td></tr>'}).join('')+'</tbody></table></div></section>':'';
  return'<div class="grid"><div class="s12"><div class="kpis">'+kp+'</div></div><section class="card s12"><div class="cardhead ctl"><h2>Penyusutan fiskal aset tetap tahun '+yr+'</h2><label class="ctl-in" for="asYr">Tahun pajak <select id="asYr">'+yrs.map(function(y){return'<option'+(y===yr?' selected':'')+'>'+y+'</option>'}).join('')+'</select></label>'+dlBtns('asetfiskal')+'</div>'+
    '<div style="margin-top:12px">'+table('asetfiskal',cols,R2.slice().sort(function(a,b){return a.a.kode<b.a.kode?-1:1}),{nosort:true,empty:'Belum ada aset terdaftar. Isi lewat Accounting > Pendataan Aset.'})+'</div>'+
    '<div class="sumline" style="margin-top:10px"><span>Harga perolehan <b>'+rp(T.h)+'</b></span><span>Susut buku (register) <b>'+rp(T.kom)+'</b></span><span>Susut fiskal <b>'+rp(T.dep)+'</b></span></div>'+
    '<p class="hint" style="margin-top:8px">Penyusutan fiskal dimulai pada bulan perolehan. Garis lurus: harga dibagi masa manfaat kelompok. Saldo menurun hanya untuk bukan bangunan, dan nilai sisa dibebankan sekaligus pada tahun terakhir masa manfaat. Tanah tidak disusutkan. Koreksi fiskal = penyusutan buku di jurnal (akun 6500) dikurangi penyusutan fiskal, dan masuk otomatis ke SPT Tahunan Badan. Ini alat bantu hitung, bukan pengganti penghitungan konsultan pajak.</p></section>'+lpHtml+'</div>';
}
function rAsetData(D,o){
  var rep=R('asetdata','Daftar Inventaris Aset',asOfLabel({to:addDays(o.today,1)})),L=D.aset.filter(function(a){return asLive(a,o.today)}).sort(function(a,b){return a.kode<b.kode?-1:1}),t=[0,0,0],rows=[],kt={};rep.divisi='Accounting';
  L.forEach(function(a,i){
    var ak=asetAkum(a,o.today);t[0]+=a.harga;t[1]+=ak;t[2]+=a.harga-ak;
    var g=kt[a.kat||'-']||(kt[a.kat||'-']={n:0,h:0,a:0});g.n++;g.h+=a.harga;g.a+=ak;
    rows.push({c:[String(i+1),a.kode,a.nama,a.kat||'-',a.status==='Dilepas'?'Dilepas':(a.kondisi||'Baik'),a.divisi||'-',[a.lokasi,a.pic].filter(Boolean).join(' / ')||'-',fmtN(a.harga),fmtN(a.harga-ak)]});
  });
  rows.push({c:['','Total '+L.length+' item','','','','','',fmtN(t[0]),fmtN(t[2])],b:1,rule:1,fill:1});
  rep.sections.push(SEC('1. Daftar aset',['No','Kode','Rincian Barang','Kat.','Kondisi','Divisi','Lokasi / PIC','Harga (Rp)','Nilai Buku (Rp)'],['l','l','l','l','l','l','l','r','r'],[.6,2.2,3,.9,1.3,1.5,2.4,1.7,1.7],rows));
  var kr=Object.keys(kt).sort().map(function(k){var g=kt[k],kk=asKatOf(k);return{c:[k+(kk?' - '+kk.n:''),String(g.n),fmtN(g.h),fmtN(g.a),fmtN(g.h-g.a)]}});
  kr.push({c:['Total',String(L.length),fmtN(t[0]),fmtN(t[1]),fmtN(t[2])],b:1,rule:1,fill:1});
  rep.sections.push(SEC('2. Rekapitulasi per kategori',['Kategori','Item','Harga Perolehan (Rp)','Akumulasi (Rp)','Nilai Buku (Rp)'],['l','r','r','r','r'],[4,1,2.2,2.2,2.2],kr));
  rep.notes.push('Hanya aset aktif. Aset yang sudah dilepas tidak ikut dihitung.');
  return rep;
}
function rAsetFiskal(D,o){
  var yr=asYear(),R2=asFiskalRows(D,yr).sort(function(a,b){return a.a.kode<b.a.kode?-1:1}),rep=R('asetfiskal','Daftar Penyusutan Fiskal Aset Tetap','Tahun pajak '+yr),t=[0,0,0,0,0];rep.divisi='Tax';
  var rows=R2.map(function(x){var kl=AS_KEL[x.kel];t[0]+=x.a.harga;t[1]+=x.kom;t[2]+=x.dep;t[3]+=x.ak;t[4]+=x.nsb;return{c:[x.a.kode,x.a.nama,fd(x.a.tgl),fmtN(x.a.harga),kl.l.replace('Kelompok ','K')+(kl.th?' '+(x.met==='SM'?'SM':'GL'):''),fmtN(x.kom),fmtN(x.dep),fmtN(x.ak),fmtN(x.nsb)]}});
  rows.push({c:['','Total','',fmtN(t[0]),'',fmtN(t[1]),fmtN(t[2]),fmtN(t[3]),fmtN(t[4])],b:1,rule:1,fill:1});
  rep.sections.push(SEC('',['Kode','Nama Aset','Perolehan','Harga (Rp)','Kel./Metode','Susut Buku (Rp)','Susut Fiskal (Rp)','Akum. Fiskal (Rp)','Sisa Buku Fiskal (Rp)'],['l','l','l','r','l','r','r','r','r'],[2.2,2.8,1.5,1.7,1.2,1.7,1.7,1.7,1.8],rows));
  var am=acctMap(D.akun),b=glBal(D.jurnal,new Date(yr,0,1),new Date(yr+1,0,1)),bk=b['6500']?nat(acct(am,'6500'),b['6500']):0,K=asKoreksi(D,yr,bk);
  rep.sections.push(SEC('Rekonsiliasi penyusutan',['Uraian','Jumlah (Rp)'],['l','r'],[6,2.4],[{c:['Beban penyusutan menurut jurnal (6500)',fmtN(bk)]},{c:['Penyusutan fiskal menurut register aset',fmtN(K.fis)]},{c:[K.susut>=0?'Koreksi fiskal positif':'Koreksi fiskal negatif',fmtN(Math.abs(K.susut))],b:1,rule:1,fill:1},{c:['Koreksi laba (rugi) pelepasan aset ('+K.nLepas+' aset)',fmtN(K.lepas)]}]));
  rep.notes.push('Kelompok mengikuti Pasal 11 UU PPh dan PMK 96/PMK.03/2009 (diubah PMK 72 Tahun 2023). GL = garis lurus, SM = saldo menurun. Penyusutan dimulai pada bulan perolehan.');
  return rep;
}

/* impor aset dari CSV */
var AS_KATNAME={ELC:'Elektronik dan Perlengkapan Lain',ACC:'Aksesoris dan Perlengkapan Lain'};
function asImpHtml(){
  var n=S.asImpTxt?Math.max(0,parseCsv(S.asImpTxt).length-1):0;
  return'<details class="card s12" id="asImp"'+(S.asImpOpen||n?' open':'')+'><summary style="cursor:pointer;font-weight:700">Impor aset dari CSV</summary>'+
    '<form data-form="asImpForm" class="form-grid" style="margin-top:12px"><label for="asImpFile" class="wide">Berkas CSV daftar aset'+
    '<input id="asImpFile" type="file" accept=".csv,text/csv"></label>'+
    '<p class="hint wide">Kolom: No Urut, Kode Aset, Entitas, Unit/Divisi, Kode Kategori, Bulan/Tahun Perolehan (2025-08), Nama Barang, Lokasi, PIC, Harga Perolehan, Kondisi, Keterangan. Entitas dan kategori yang belum ada dibuat otomatis. Kode yang sudah terdaftar dilewati. Impor tidak membuat jurnal.</p>'+
    (n?'<p class="wide"><b>'+esc(S.asImpName||'berkas')+'</b>: '+n+' baris siap diimpor.</p>':'')+
    '<div class="wide"><button type="submit" class="btn primary"'+(n?'':' disabled')+'>Impor '+(n||'')+' aset</button></div></form>'+
    '<p class="msg'+(S.msg.asImpForm&&S.msg.asImpForm.err?' err':'')+'" data-for="asImpForm">'+esc(S.msg.asImpForm?S.msg.asImpForm.t:'')+'</p></details>';
}
function asImpFile(f){
  if(!f)return;
  var r=new FileReader();
  r.onload=function(){S.asImpTxt=String(r.result||'');S.asImpName=f.name;S.asImpOpen=true;setMsg('asImpForm','',false);renderView()};
  r.readAsText(f,'utf-8');
}
function onAsImport(){
  if(asMissingCols())return fail('asImpForm','Kolom baru belum ada di sheet Aset. Tekan "Tambah kolom otomatis" di atas.');
  var t=parseCsv(S.asImpTxt||'');if(t.length<2)return fail('asImpForm','Pilih berkas CSV dulu.');
  var norm=function(x){return String(x||'').toLowerCase().replace(/[^a-z0-9]/g,'')},H={};
  t[0].forEach(function(h,i){H[norm(h)]=i});
  var col=function(){for(var i=0;i<arguments.length;i++)if(H[arguments[i]]!==undefined)return H[arguments[i]];return-1};
  var c={urut:col('nourut','urut'),kode:col('kodeaset','kode'),ent:col('entitas','namaperusahaan','perusahaan'),div:col('unitdivisi','divisi','unit'),kat:col('kodekategori','kategori'),tgl:col('bulantahunperolehan','tanggalperolehan','tanggal','tgl'),nama:col('namabarang','nama','rincianbarang'),lok:col('lokasi','lokasipenempatan'),pic:col('pic'),harga:col('hargaperolehan','harga'),kon:col('kondisi'),ket:col('keterangan')};
  if(c.kode<0||c.nama<0||c.harga<0||c.tgl<0||c.kat<0)return fail('asImpForm','Judul kolom wajib tidak ditemukan: Kode Aset, Kode Kategori, Bulan/Tahun Perolehan, Nama Barang, Harga Perolehan.');
  var E=asEnts(),K=asKats(),newE=false,newK=false,have={},rows=[],skip=0,bad=0,seq=asNextSeq();
  if(!getSet('aset.ent','')&&!S.data.aset.length){E=[];newE=true}
  S.data.aset.forEach(function(a){have[a.kode]=1});
  var g=function(r,i){return i<0?'':String(r[i]==null?'':r[i]).trim()};
  t.slice(1).forEach(function(r){
    var kode=g(r,c.kode),nama=g(r,c.nama),harga=Math.round(num(g(r,c.harga))),ts=g(r,c.tgl),tgl,m;
    if(!kode&&!nama)return;
    m=ts.match(/^(\d{4})-(\d{1,2})$/);tgl=m?new Date(+m[1],+m[2]-1,1):pdate(ts);
    if(!kode||!nama||!(harga>0)||!tgl){bad++;return}
    if(have[kode]){skip++;return}
    have[kode]=1;
    var kc=g(r,c.kat).toUpperCase(),kt=K.find(function(x){return x.k===kc});
    if(!kt){kt={k:kc,n:AS_KATNAME[kc]||kc,kel:'K1',umur:48};K.push(kt);newK=true}
    var et=g(r,c.ent),ek=(kode.split('/')[0]||'').toUpperCase(),en=E.find(function(x){return x.k===et.toUpperCase()||x.n.toUpperCase()===et.toUpperCase()||(ek&&x.k===ek)});
    if(!en){en={k:ek||asInitials(et),n:et||ek};E.push(en);newE=true}
    var u=+g(r,c.urut);if(!(u>0))u=seq;if(u>=seq)seq=u+1;
    var kon=g(r,c.kon);if(AS_KON.indexOf(kon)<0)kon='Baik';
    rows.push({kode:kode,nama:nama,tgl:tgl,harga:harga,umur:kt.kel==='TNH'?0:kt.umur,residu:0,urut:u,kat:kt.k,ent:en.k,divisi:g(r,c.div),lokasi:g(r,c.lok),pic:g(r,c.pic),kondisi:kon,kel:kt.kel,metode:'GL',status:'Aktif',ket:g(r,c.ket)});
  });
  if(!rows.length)return fail('asImpForm',(skip?skip+' baris sudah terdaftar. ':'')+(bad?bad+' baris tidak valid. ':'')+'Tidak ada aset baru untuk diimpor.');
  var tot=rows.reduce(function(a,x){return a+x.harga},0);
  commit('asImpForm',{appends:[['Aset',rows]],ok:rows.length+' aset diimpor (total perolehan '+rp(tot)+')'+(skip?', '+skip+' dilewati karena kode sudah ada':'')+(bad?', '+bad+' baris tidak valid':'')+'.',after:function(){
    S.asImpTxt='';S.asImpName='';
    var mp={};if(newE)mp['aset.ent']=JSON.stringify(E);if(newK)mp['aset.kat']=JSON.stringify(K);
    if(Object.keys(mp).length)saveSettings('asImpForm',mp,'Entitas dan kategori baru disimpan.');
  }});
}
/* ---------- Analisis Retur ---------- */
function rtCalc(D,o){
  var inR=function(d){return d&&(!o.from||d>=o.from)&&d<o.to},pj={};
  (D.penjualan||[]).forEach(function(x){(pj[x.faktur]||(pj[x.faktur]=[])).push(x)});
  var list=(D.paket||[]).filter(function(p){return inR(p.tgl)&&(!o.kurir||p.kurir===o.kurir)}).map(function(p){
    var L=pj[p.faktur]||[],kat={},br={};
    L.forEach(function(x){kat[x.kategori||'Tanpa kategori']=1;br[brandOfKat(D,x.kategori)||'Tanpa brand']=1});
    var nilai=sum(L,function(x){return x.total});
    return{p:p,retur:p.status==='Retur',kurir:p.kurir||'-',kota:p.tujuan||'-',layanan:p.layanan||'-',sales:(L[0]&&L[0].sales)||'Tanpa sales',divisi:(L[0]&&L[0].divisi)||'-',metode:(L[0]&&L[0].metode)||'-',
      kat:Object.keys(kat).length?Object.keys(kat):['Tanpa faktur'],brand:Object.keys(br).length?Object.keys(br):['Tanpa faktur'],nilai:nilai,ongkir:p.ongkir||0};
  });
  function group(key,multi){
    var g={};
    list.forEach(function(e){(multi?e[key]:[e[key]]).forEach(function(k){var a=g[k]||(g[k]={k:k,n:0,r:0,nilai:0,ong:0});a.n++;if(e.retur){a.r++;a.nilai+=e.nilai;a.ong+=e.ongkir}})});
    return Object.keys(g).map(function(k){var a=g[k];a.pct=a.n?a.r/a.n:0;return a}).sort(function(a,b){return b.r-a.r||b.n-a.n});
  }
  var mp={};
  (D.mpp||[]).forEach(function(x){var d=pdate(String(x.waktu||'').slice(0,10));if(!inR(d))return;var st=String(x.status||'').toLowerCase();if(/batal|cancel|belum bayar|unpaid/.test(st))return;
    var k=x.ch+(x.toko?' - '+x.toko:''),a=mp[k]||(mp[k]={k:k,n:0,r:0,nilai:0,ong:0});a.n++;if(/retur|return|rts/.test(st)){a.r++;a.nilai+=x.total||0}});
  var mpl=Object.keys(mp).map(function(k){var a=mp[k];a.pct=a.n?a.r/a.n:0;return a}).sort(function(a,b){return b.r-a.r});
  var n=list.length,r=list.filter(function(e){return e.retur});
  return{list:list,rets:r,n:n,r:r.length,pct:n?r.length/n:0,nilai:sum(r,function(e){return e.nilai}),ong:sum(r,function(e){return e.ongkir}),
    kurir:group('kurir'),kat:group('kat',1),brand:group('brand',1),sales:group('sales'),divisi:group('divisi'),kota:group('kota'),metode:group('metode'),layanan:group('layanan'),mp:mpl};
}
var RT_DIM=[['kurir','Per Ekspedisi'],['kat','Per Kategori Produk'],['brand','Per Brand'],['sales','Per Sales'],['divisi','Per Divisi Sales'],['kota','Per Kota Tujuan'],['metode','Per Metode Bayar'],['layanan','Per Layanan']];
function pctS(x){return dec(x*100)+'%'}
function rtCols(first){
  return[{k:'k',l:first,v:function(x){return x.k}},{k:'n',l:'Paket',al:'r',n:1,v:function(x){return x.n},f:function(x){return nf.format(x.n)}},{k:'r',l:'Retur',al:'r',n:1,v:function(x){return x.r},f:function(x){return nf.format(x.r)}},
    {k:'p',l:'% Retur',al:'r',n:1,v:function(x){return x.pct},f:function(x){return x.r?'<b>'+pctS(x.pct)+'</b>':'<span class="dim">0%</span>'}}];
}
function viewPkRetur(){
  var r=range(),c=rtCalc(S.data,{from:r[0],to:r[1],kurir:S.fx.kurir});
  var kp=kpi('Paket diproses',nf.format(c.n),'<span>'+periodName()+'</span>')+kpi('Paket retur',nf.format(c.r),'<span>Status Retur</span>',c.r>0)+kpi('Persentase retur',pctS(c.pct),'<span>Retur dibagi total paket</span>',c.pct>0.05)+kpi('Nilai penjualan diretur',rpShort(c.nilai),'<span>Ongkir paket retur '+rpShort(c.ong)+'</span>');
  var cards=RT_DIM.map(function(d){
    var rows=c[d[0]];
    return'<section class="card s6"><h2>Retur '+esc(d[1].toLowerCase())+'</h2>'+table('rt'+d[0],rtCols(d[1].replace('Per ','')),rows,{empty:'Belum ada paket pada periode ini.'})+'</section>'}).join('');
  var mpc=[{k:'k',l:'Channel dan Toko',v:function(x){return x.k}},{k:'n',l:'Pesanan',al:'r',n:1,v:function(x){return x.n},f:function(x){return nf.format(x.n)}},{k:'r',l:'Retur',al:'r',n:1,v:function(x){return x.r},f:function(x){return nf.format(x.r)}},{k:'p',l:'% Retur',al:'r',n:1,v:function(x){return x.pct},f:function(x){return pctS(x.pct)}},{k:'nl',l:'Nilai Retur',al:'r',n:1,v:function(x){return x.nilai},f:function(x){return rp(x.nilai)}}];
  var dcols=[{k:'t',l:'Tanggal',v:function(e){return e.p.tgl},f:function(e){return esc(fd(e.p.tgl))},nw:1},{k:'r',l:'No Resi',v:function(e){return e.p.resi},nw:1},{k:'ku',l:'Ekspedisi',v:function(e){return e.kurir}},{k:'pl',l:'Pelanggan',v:function(e){return e.p.pelanggan}},{k:'ko',l:'Tujuan',v:function(e){return e.kota}},
    {k:'ka',l:'Kategori',v:function(e){return e.kat.join(', ')}},{k:'s',l:'Sales',v:function(e){return e.sales}},{k:'f',l:'Faktur',v:function(e){return e.p.faktur||'-'}},{k:'v',l:'Nilai',al:'r',n:1,v:function(e){return e.nilai},f:function(e){return rp(e.nilai)}}];
  return'<div class="grid"><div class="s12"><div class="kpis">'+kp+'</div></div>'+
    '<section class="card s12"><div class="cardhead ctl"><h2>Analisis retur paket</h2><span class="note">'+periodName()+'</span>'+dlBtns('retur')+'</div><p class="hint" style="margin-top:6px">Retur dihitung dari paket berstatus Retur pada periode terpilih. Kategori, brand, dan sales diambil dari faktur penjualan paket itu. Satu paket dengan beberapa kategori dihitung di tiap kategorinya.</p></section>'+cards+
    '<section class="card s12"><h2>Retur marketplace</h2>'+table('rtmp',mpc,c.mp,{empty:'Belum ada pesanan marketplace pada periode ini.'})+'</section>'+
    '<section class="card s12"><h2>Daftar paket retur</h2>'+table('rtdet',dcols,c.rets,{empty:'Tidak ada paket retur pada periode ini.'})+'</section></div>';
}
function rRetur(D,o){
  var c=rtCalc(D,o),rep=R('retur','Laporan Analisis Retur Paket',perLabel(o));rep.divisi='Monitoring Paket';
  rep.kpis=[[nfv(c.n),'PAKET DIPROSES'],[nfv(c.r),'PAKET RETUR'],[pctS(c.pct),'PERSENTASE RETUR']];
  RT_DIM.forEach(function(d,i){
    var rows=c[d[0]].map(function(x){return{c:[x.k,nfv(x.n),nfv(x.r),pctS(x.pct),fmtN(x.nilai)]}});
    rows.push({c:['Total',nfv(c.n),nfv(c.r),pctS(c.pct),fmtN(c.nilai)],b:1,rule:1,fill:1});
    rep.sections.push(SEC((i+1)+'. Retur '+d[1].toLowerCase(),[d[1].replace('Per ',''),'Paket','Retur','% Retur','Nilai Retur (Rp)'],['l','r','r','r','r'],[3.4,1.2,1.2,1.2,2.2],rows));
  });
  if(c.mp.length)rep.sections.push(SEC('Retur marketplace',['Channel dan Toko','Pesanan','Retur','% Retur','Nilai Retur (Rp)'],['l','r','r','r','r'],[3.4,1.2,1.2,1.2,2.2],c.mp.map(function(x){return{c:[x.k,nfv(x.n),nfv(x.r),pctS(x.pct),fmtN(x.nilai)]}})));
  rep.sections.push(SEC('Daftar paket retur',['Tanggal','No Resi','Ekspedisi','Pelanggan','Tujuan','Kategori','Sales','Nilai (Rp)'],['l','l','l','l','l','l','l','r'],[1.4,2,1.4,1.8,1.5,1.8,1.5,1.6],c.rets.map(function(e){return{c:[fd(e.p.tgl),e.p.resi,e.kurir,e.p.pelanggan,e.kota,e.kat.join(', '),e.sales,fmtN(e.nilai)]}})));
  rep.notes.push('Persentase retur adalah jumlah paket berstatus Retur dibagi seluruh paket pada periode. Nilai retur dari total faktur penjualan paket itu.');
  return rep;
}
/* ---------- SPT Tahunan PPh Badan ---------- */
function sptYear(){return S.sptYr||TODAY.getFullYear()}
function sptState(yr){
  var d={nd:{},man:[],rugi:0,tarif:'auto',k22:0,k23:0,k24:0,k25:''};
  try{var o=JSON.parse(getSet('spt'+yr,'')||'{}');Object.keys(o).forEach(function(k){d[k]=o[k]})}catch(e){}
  d.nd=d.nd||{};d.man=Array.isArray(d.man)?d.man:[];return d;
}
function sptCalc(D,P,yr,st){
  var am=acctMap(D.akun),b=glBal(D.jurnal,new Date(yr,0,1),new Date(yr+1,0,1)),pend=0,hpp=0,beb=0,bebList=[];
  Object.keys(b).sort().forEach(function(k){var a=acct(am,k),v=nat(a,b[k]);
    if(a.tipe==='Pendapatan')pend+=v;else if(a.tipe==='HPP')hpp+=v;else if(a.tipe==='Beban'){beb+=v;if(v)bebList.push({kode:k,nama:a.nama,v:v})}});
  var kom=pend-hpp-beb,pos=0,neg=0,posRows=[],negRows=[];
  bebList.forEach(function(x){var pc=Math.min(100,Math.max(0,+st.nd[x.kode]||0));if(pc){var j=Math.round(x.v*pc/100);pos+=j;posRows.push({ket:x.kode+' '+x.nama+' ('+pc+'% tidak dapat dikurangkan)',jml:j})}});
  st.man.forEach(function(m){var j=+m.jml||0;if(!j||!m.ket&&!j)return;if(m.jenis==='neg'){neg+=j;negRows.push({ket:m.ket||'Koreksi negatif',jml:j})}else{pos+=j;posRows.push({ket:m.ket||'Koreksi positif',jml:j})}});
  var auto=null;
  if(st.autoSusut!==false&&D.aset&&D.aset.length){
    var bk=b['6500']?nat(acct(am,'6500'),b['6500']):0,s1,s2;auto=asKoreksi(D,yr,bk);s1=Math.round(auto.susut);s2=Math.round(auto.lepas);
    if(s1>0){pos+=s1;posRows.push({ket:'Koreksi penyusutan aset (buku '+fmtN(bk)+', fiskal '+fmtN(auto.fis)+')',jml:s1})}else if(s1<0){neg+=-s1;negRows.push({ket:'Koreksi penyusutan aset (buku '+fmtN(bk)+', fiskal '+fmtN(auto.fis)+')',jml:-s1})}
    if(s2>0){pos+=s2;posRows.push({ket:'Koreksi laba pelepasan aset (fiskal vs buku)',jml:s2})}else if(s2<0){neg+=-s2;negRows.push({ket:'Koreksi rugi pelepasan aset (fiskal vs buku)',jml:-s2})}
  }
  var neto=kom+pos-neg,komp=neto>0?Math.min(Math.max(0,+st.rugi||0),neto):0,dasar=Math.max(0,neto-komp),pkp=Math.floor(dasar/1000)*1000,rugiBaru=neto<0?-neto:0;
  var tf=P.pphBadan/100,mode=st.tarif||'auto',pph=0,cara='';
  if(mode==='final'){pph=Math.round(pend*P.umkm/100);cara='PPh final UMKM '+P.umkm+'% x peredaran bruto (PP 55/2022). Tidak ada PKP dan tidak ada kredit pajak.';pkp=0}
  else if(mode==='publik'){pph=Math.round(pkp*(tf-0.03));cara='Tarif Pasal 17 ayat (2a) perusahaan terbuka: '+dec(P.pphBadan-3)+'% x PKP'}
  else if(mode==='umum'||pend>TAX_BATAS_31E){pph=Math.round(pkp*tf);cara='Tarif Pasal 17 ayat (1) b: '+P.pphBadan+'% x PKP'+(mode==='umum'?'':' (peredaran bruto di atas Rp50 miliar, fasilitas Pasal 31E tidak berlaku)')}
  else if(pend<=TAX_BATAS_UMKM){pph=Math.round(pkp*tf*0.5);cara='Pasal 31E ayat (1): 50% x '+P.pphBadan+'% x seluruh PKP (peredaran bruto sampai Rp4,8 miliar)'}
  else{var fp=Math.floor(pkp*TAX_BATAS_UMKM/pend);pph=Math.round(fp*tf*0.5+(pkp-fp)*tf);cara='Pasal 31E ayat (1): PKP fasilitas = Rp4,8 miliar / peredaran x PKP = '+rp(fp)+'; tarif 50% x '+P.pphBadan+'% atas bagian itu dan '+P.pphBadan+'% atas sisanya'}
  var reg=sum(D.pajak.filter(function(x){return x.jenis==='PPh 25'&&x.masaT===yr}),function(x){return x.jumlah}),b25=b['1600']?b['1600'].d-b['1600'].k:0;
  var k25=st.k25===''||st.k25==null?(reg||Math.max(0,b25)):+st.k25||0,k25src=st.k25===''||st.k25==null?(reg?'register PPh 25':b25>0?'saldo akun 1600':'belum ada'):'input manual';
  var kred=mode==='final'?0:(+st.k22||0)+(+st.k23||0)+(+st.k24||0)+k25,selisih=pph-kred;
  return{auto:auto,yr:yr,mode:mode,pend:pend,hpp:hpp,beb:beb,bebList:bebList,kotor:pend-hpp,kom:kom,pos:pos,neg:neg,posRows:posRows,negRows:negRows,neto:neto,komp:komp,pkp:pkp,rugiBaru:rugiBaru,pph:pph,cara:cara,
    k22:+st.k22||0,k23:+st.k23||0,k24:+st.k24||0,k25:k25,k25src:k25src,kred:kred,selisih:selisih,ang25:mode==='final'?0:Math.max(0,Math.round(((pph-(+st.k22||0)-(+st.k23||0)-(+st.k24||0))/12))),
    memenuhiUmkm:pend<=TAX_BATAS_UMKM};
}
function sptRows(c){
  function l(a,b,bold){return{c:[a,fmtN(b)],b:bold?1:0,rule:bold?1:0}}
  var r=[l('Peredaran bruto (pendapatan usaha)',c.pend),l('Harga pokok penjualan',-c.hpp),l('Laba kotor',c.kotor,1),l('Biaya usaha',-c.beb),l('Penghasilan neto komersial (laba sebelum pajak)',c.kom,1)];
  c.posRows.forEach(function(x){r.push({c:['  + '+x.ket,fmtN(x.jml)]})});r.push(l('Jumlah koreksi fiskal positif',c.pos,1));
  c.negRows.forEach(function(x){r.push({c:['  - '+x.ket,fmtN(-x.jml)]})});r.push(l('Jumlah koreksi fiskal negatif',-c.neg,1));
  r.push(l('Penghasilan neto fiskal',c.neto,1));r.push(l('Kompensasi kerugian fiskal tahun sebelumnya',-c.komp));
  if(c.mode!=='final'){r.push(l('Penghasilan Kena Pajak (PKP), dibulatkan ke ribuan ke bawah',c.pkp,1))}
  r.push(l('PPh Badan terutang',c.pph,1));
  if(c.mode!=='final'){r.push(l('Kredit pajak PPh Pasal 22',-c.k22));r.push(l('Kredit pajak PPh Pasal 23',-c.k23));r.push(l('Kredit pajak PPh Pasal 24',-c.k24));r.push(l('Angsuran PPh Pasal 25 ('+c.k25src+')',-c.k25));}
  r.push({c:[c.selisih>=0?'PPh Pasal 29 kurang bayar':'PPh lebih bayar (restitusi atau kompensasi)',fmtN(Math.abs(c.selisih))],b:1,rule:1,fill:1});
  return r;
}
function rSpt(D,o){
  var yr=sptYear(),st=sptState(yr),c=sptCalc(D,o.tax,yr,st),rep=R('spt','Perhitungan SPT Tahunan PPh Badan (1771)','Tahun pajak '+yr);
  rep.sections.push(SEC('Rekonsiliasi fiskal dan perhitungan PPh terutang',['Uraian','Jumlah (Rp)'],['l','r'],[6.4,2.6],sptRows(c)));
  rep.notes.push(c.cara+'.');
  if(c.mode!=='final'&&c.rugiBaru)rep.notes.push('Terdapat kerugian fiskal tahun ini '+rp(c.rugiBaru)+' yang dapat dikompensasikan sampai 5 tahun berikutnya.');
  rep.notes.push('Perhitungan ini bantuan dari data jurnal dan input yang Anda isi. Isian SPT di Coretax, lampiran, dan keputusan tarif tetap perlu ditinjau konsultan pajak.');
  return rep;
}
function viewSpt(){
  var yr=sptYear(),st=sptState(yr),c=sptCalc(S.data,S.tax,yr,st),yrs=[];
  for(var y=TODAY.getFullYear()+0;y>=TODAY.getFullYear()-5;y--)yrs.push(y);
  var yrSel='<label class="ctl-in" for="sptYr">Tahun pajak <select id="sptYr">'+yrs.map(function(y){return'<option'+(y===yr?' selected':'')+'>'+y+'</option>'}).join('')+'</select></label>';
  var kp=kpi('Peredaran bruto',rpShort(c.pend),'<span>Tahun '+yr+'</span>')+kpi('Penghasilan neto fiskal',rpShort(c.neto),'<span>Setelah koreksi fiskal</span>',c.neto<0)+kpi('PPh Badan terutang',rpShort(c.pph),'<span>'+(c.mode==='final'?'PPh final':'PKP '+rpShort(c.pkp))+'</span>')+kpi(c.selisih>=0?'PPh 29 kurang bayar':'Lebih bayar',rpShort(Math.abs(c.selisih)),'<span>Setelah kredit pajak</span>',c.selisih<0);
  var bebRows=c.bebList.map(function(x){return'<tr><td>'+esc(x.kode)+'</td><td>'+esc(x.nama)+'</td><td class="r n">'+rp(x.v)+'</td><td class="r"><input class="sptn" type="number" min="0" max="100" step="1" id="sptNd_'+esc(x.kode)+'" value="'+(+st.nd[x.kode]||0)+'" aria-label="Persen tidak dapat dikurangkan '+esc(x.nama)+'"></td></tr>'}).join('')||'<tr><td colspan="4" class="empty">Belum ada beban pada jurnal tahun '+yr+'.</td></tr>';
  var man=st.man.slice();while(man.length<4)man.push({ket:'',jenis:'pos',jml:0});
  var manHtml=man.map(function(m,i){return'<div class="sptman"><input id="sptMk'+i+'" placeholder="Uraian koreksi" value="'+esc(m.ket||'')+'" autocomplete="off"><select id="sptMj'+i+'" aria-label="Jenis koreksi"><option value="pos"'+(m.jenis!=='neg'?' selected':'')+'>Positif (menambah)</option><option value="neg"'+(m.jenis==='neg'?' selected':'')+'>Negatif (mengurangi)</option></select><input id="sptMn'+i+'" type="number" min="0" step="1" placeholder="Rp" value="'+(+m.jml||'')+'" aria-label="Jumlah koreksi"></div>'}).join('');
  var form='<section class="card s12"><h2>Isian perhitungan</h2><p class="hint">Angka peredaran, biaya, dan angsuran PPh 25 diambil dari jurnal dan register pajak. Isi koreksi fiskal dan kredit pajak di bawah, lalu simpan. Isian tersimpan per tahun pajak.</p>'+
    '<h3 style="margin:14px 0 6px;font-size:14px">Beban yang tidak dapat dikurangkan secara fiskal</h3><div class="tbl"><table><thead><tr><th>Kode</th><th>Akun beban</th><th class="r">Jumlah</th><th class="r">% tidak dapat dikurangkan</th></tr></thead><tbody>'+bebRows+'</tbody></table></div>'+
    '<p class="hint" style="margin-top:6px">Contoh: jamuan atau sumbangan tanpa dasar fiskal, natura, biaya pribadi pemegang saham, denda dan sanksi pajak, serta PPh badan itu sendiri. Isi 100 untuk akun yang seluruhnya tidak boleh dikurangkan.</p>'+
    '<h3 style="margin:14px 0 6px;font-size:14px">Koreksi fiskal lain (manual)</h3><div class="sptmans">'+manHtml+'</div><p class="hint" style="margin-top:6px">Contoh positif: selisih penyusutan komersial dan fiskal, cadangan piutang. Contoh negatif: penghasilan yang sudah kena PPh final (bunga deposito, sewa tanah dan bangunan), penghasilan bukan objek pajak.</p>'+
    '<div class="form-grid" style="margin-top:12px">'+
    sel('sptTarif','Skema tarif',[['auto','Otomatis (Pasal 31E bila memenuhi syarat)'],['umum','Tarif umum '+S.tax.pphBadan+'% tanpa fasilitas'],['publik','Perusahaan terbuka (tarif turun 3 poin)'],['final','PPh final UMKM '+S.tax.umkm+'% dari peredaran']].map(function(o){return'<option value="'+o[0]+'"'+(st.tarif===o[0]?' selected':'')+'>'+o[1]+'</option>'}).join(''))+
    '<label class="chk wide" for="sptAuto"><input type="checkbox" id="sptAuto"'+(st.autoSusut!==false?' checked':'')+'> Hitung otomatis koreksi penyusutan dan pelepasan aset dari Pendataan Aset</label>'+
    inp('sptRugi','Kerugian fiskal tahun sebelumnya yang dikompensasikan (Rp)','type="number" min="0" step="1" value="'+(+st.rugi||0)+'"')+
    inp('sptK22','Kredit pajak PPh Pasal 22 (Rp)','type="number" min="0" step="1" value="'+(+st.k22||0)+'"')+inp('sptK23','Kredit pajak PPh Pasal 23 (Rp)','type="number" min="0" step="1" value="'+(+st.k23||0)+'"')+inp('sptK24','Kredit pajak PPh Pasal 24 (Rp)','type="number" min="0" step="1" value="'+(+st.k24||0)+'"')+
    inp('sptK25','Angsuran PPh Pasal 25 (Rp), kosongkan agar otomatis','type="number" min="0" step="1" placeholder="Otomatis: '+rp(c.k25)+'" value="'+(st.k25===''||st.k25==null?'':+st.k25)+'"')+'</div>'+
    '<div class="actions" style="margin-top:12px"><button type="button" class="btn primary" data-act="spt-save"'+(S.busy?' disabled':'')+'>Simpan isian</button></div><p class="msg'+(S.msg.sptForm&&S.msg.sptForm.err?' err':'')+'" data-for="sptForm" style="margin-top:8px">'+esc(S.msg.sptForm?S.msg.sptForm.t:'')+'</p></section>';
  var hasil=sptRows(c).map(function(r){return'<tr'+(r.fill?' class="tot"':'')+'><td'+(r.b?' style="font-weight:700"':'')+'>'+esc(r.c[0])+'</td><td class="r n"'+(r.b?' style="font-weight:700"':'')+'>'+esc(r.c[1])+'</td></tr>'}).join('');
  var warn=c.mode==='auto'&&c.pend>TAX_BATAS_31E?'':'';
  return'<div class="grid"><div class="s12"><div class="kpis">'+kp+'</div></div><section class="card s12"><div class="cardhead ctl"><h2>Perhitungan SPT Tahunan PPh Badan (1771) tahun '+yr+'</h2>'+yrSel+dlBtns('spt')+'</div>'+
    '<div class="tbl" style="margin-top:12px"><table><thead><tr><th>Uraian</th><th class="r">Jumlah (Rp)</th></tr></thead><tbody>'+hasil+'</tbody></table></div>'+
    '<p class="hint" style="margin-top:10px">'+esc(c.cara)+'.'+(c.rugiBaru?' Kerugian fiskal tahun ini '+rp(c.rugiBaru)+' dapat dikompensasikan sampai 5 tahun berikutnya.':'')+(c.mode!=='final'&&c.ang25?' Perkiraan angsuran PPh 25 per bulan tahun berikutnya: '+rp(c.ang25)+'.':'')+'</p>'+
    '<p class="hint">Batas waktu: setor PPh 29 sebelum SPT disampaikan, lapor paling lambat akhir bulan keempat setelah tahun pajak (30 April untuk tahun kalender). Perhitungan ini bantuan dari data jurnal dan isian Anda, bukan pengganti penghitungan konsultan pajak.</p></section>'+form+'</div>';
}
async function sptSave(){
  var yr=sptYear(),st={nd:{},man:[],rugi:+v('sptRugi')||0,tarif:v('sptTarif'),autoSusut:$('sptAuto')?$('sptAuto').checked:true,k22:+v('sptK22')||0,k23:+v('sptK23')||0,k24:+v('sptK24')||0,k25:v('sptK25')===''?'':+v('sptK25')||0};
  S.data.akun&&document.querySelectorAll('[id^=sptNd_]').forEach(function(e){var n=+e.value||0;if(n)st.nd[e.id.slice(6)]=Math.min(100,Math.max(0,n))});
  for(var i=0;i<12;i++){var k=$('sptMk'+i);if(!k)break;var j=+$('sptMn'+i).value||0;if(j||k.value.trim())st.man.push({ket:k.value.trim(),jenis:$('sptMj'+i).value,jml:j})}
  var mp={};mp['spt'+yr]=JSON.stringify(st);await saveSettings('sptForm',mp,'Isian SPT tahun '+yr+' disimpan.');
}
function viewFpDaftar(){
  var D=S.data,A=access(),f=S.fpFilter||'';
  var base=D.pesanan.filter(function(p){return qmatch(p.no,p.pelanggan,p.sales,p.resi,p.kota)&&(!S.fpMine||p.sales===A.nama)});
  var rows=base.filter(function(p){return!f||p.status===f});
  var cols=[
    {k:'no',l:'No Pesanan',v:function(p){return p.no},nw:1},
    {k:'tgl',l:'Tanggal',v:function(p){return p.tgl},f:function(p){return esc(fd(p.tgl))},nw:1},
    {k:'sales',l:'Sales',v:function(p){return p.sales},f:function(p){return esc(p.sales)+'<br><span class="dim">'+esc(p.divisi)+'</span>'}},
    {k:'pelanggan',l:'Penerima',v:function(p){return p.pelanggan},f:function(p){return'<b>'+esc(p.pelanggan)+'</b><br><span class="dim">'+esc(alamatText(p))+'</span>'}},
    {k:'item',l:'Item',v:function(p){return itemText(p)},f:function(p){return esc(itemText(p))}},
    {k:'total',l:'Total',al:'r',n:1,v:function(p){return ordT(p).gross},f:function(p){return rp(ordT(p).gross)}},
    {k:'metode',l:'Metode',v:function(p){return p.metode},f:function(p){return chip(MET_LBL[p.metode]||p.metode,p.metode==='cod'?'warn':'')}},
    {k:'status',l:'Status',v:function(p){return PS.indexOf(p.status)},f:function(p){return chip(p.status,PS_CLS[p.status]||'')+(p.resi?'<br><span class="dim mono">'+esc(p.resi)+'</span>':'')}},
    {k:'act',l:'',ns:1,v:function(){return 0},f:function(p){
      if(p.status!=='Draft')return p.faktur?'<span class="dim">'+esc(p.faktur)+'</span>':'';
      return'<div class="actions"><button type="button" class="btn sm primary" data-act="fp-submit" data-no="'+esc(p.no)+'">Ajukan</button><button type="button" class="btn sm" data-act="fp-edit" data-no="'+esc(p.no)+'">Ubah</button><button type="button" class="btn sm'+(S.fpDel===p.no?' danger':'')+'" data-act="fp-del" data-no="'+esc(p.no)+'">'+(S.fpDel===p.no?'Yakin hapus?':'Hapus')+'</button></div>';
    }}
  ];
  if(!S.sort.fpdaftar)S.sort.fpdaftar={k:'no',d:-1};
  var chips='<div class="seg" role="group" aria-label="Filter status"><button type="button" aria-pressed="'+(!f)+'" data-act="fp-filter" data-v="">Semua ('+base.length+')</button>'+PS.map(function(s){var n=base.filter(function(p){return p.status===s}).length;return'<button type="button" aria-pressed="'+(f===s)+'" data-act="fp-filter" data-v="'+s+'">'+s+' ('+n+')</button>'}).join('')+'</div>';
  return'<div class="grid">'+fpSetupCard()+'<section class="card s12"><div class="cardhead ctl"><h2>Daftar pesanan</h2><label class="chk"><input type="checkbox" data-act="fp-mine"'+(S.fpMine?' checked':'')+'> Hanya pesanan saya</label></div>'+chips+'<div class="sumline" style="margin-top:10px"><span><b>'+rows.length+'</b> pesanan</span><span>Total <b>'+rp(sum(rows,function(p){return ordT(p).gross}))+'</b></span><span>Pesanan dibuat dari menu Penjualan (Simpan Draft atau Masuk ke Daftar Pesanan).</span></div>'+fpMsgHtml()+table('fpdaftar',cols,rows,{empty:'Belum ada pesanan.'})+'</section></div>';
}
function mfList(){
  var tg=S.mfTgl||iso(TODAY),eks=S.mfEksp||'';
  return S.data.pesanan.filter(function(p){return p.status==='Dikirim'&&p.tglKirim&&iso(p.tglKirim)===tg&&(!eks||p.ekspedisi===eks)}).sort(function(a,b){return String(a.ekspedisi+a.resi+a.no).localeCompare(String(b.ekspedisi+b.resi+b.no))});
}
function buildManifest(list){
  var tg=S.mfTgl||iso(TODAY),eks=S.mfEksp||'',A=access();
  var rep=R('manifest','Manifes Pengiriman Paket','Tanggal kirim '+fd(pdate(tg))+' | Ekspedisi: '+(eks||'Semua')+' | '+list.length+' paket');
  var rows=list.map(function(p,i){
    var t=ordT(p);
    return{c:[String(i+1),(p.resi||'tanpa resi')+' / '+p.no,p.pelanggan+(p.hp?' ('+p.hp+')':'')+' - '+alamatText(p),itemText(p),p.metode==='cod'?'COD Rp '+fmtN(t.gross):(MET_LBL[p.metode]||p.metode),'[      ]']};
  });
  rep.sections.push(SEC('',['No','No. Resi / AWB & Order','Penerima & Alamat Tujuan','Rincian Item Pesanan','Metode','Cek Paket'],['l','l','l','l','l','l'],[0.6,2.3,3.6,3.6,1.6,1],rows));
  rep.signers=[{lbl:'Disiapkan oleh',role:'Fulfillment',name:(A.nama||''),tgl:''},{lbl:'Diperiksa oleh',role:'Supervisor',name:'',tgl:''},{lbl:'Diterima oleh',role:eks?'Kurir '+eks:'Kurir',name:'',tgl:''}];
  rep.notes=['Cek Paket diisi tanda centang saat paket diserahkan ke kurir.'];
  return rep;
}
async function mfDownload(fmt){
  var list=mfList();if(!list.length){toast('Tidak ada paket dikirim pada tanggal dan ekspedisi ini.',true);return}
  var dl=await getDl();if(!dl){toast('Unduhan tidak tersedia di tampilan ini.',true);return}
  var rep=buildManifest(list),name='manifes-'+(S.mfTgl||iso(TODAY))+'.'+fmt,data;
  try{data=fmt==='pdf'?pdfFromReport(rep,signMeta()):reportToCsv(rep,S.company,companyAddr())}catch(e){toast('Manifes gagal disusun: '+shortMsg(e&&e.message),true);return}
  try{await dl.save({filename:name,data:data});toast('File siap: '+name);logAdd('Cetak manifes',name+' ('+list.length+' paket)')}
  catch(e){var c=e&&e.code;toast(c==='declined'?'Unduhan dibatalkan.':'Unduhan tidak bisa dilakukan di tampilan ini ('+(c||'galat')+').',c!=='declined')}
}
function viewFpCetak(){
  var D=S.data,tg=S.mfTgl||iso(TODAY),eks=S.mfEksp||'',list=mfList();
  var pend=D.pesanan.filter(function(p){return p.status==='Siap Dikirim'||p.status==='Validasi Pesanan'||p.status==='Perlu Dikemas'}).length;
  var ekspAll={};D.pesanan.forEach(function(p){if(p.ekspedisi)ekspAll[p.ekspedisi]=1});
  var cols=[
    {k:'n',l:'No Urut',ns:1,v:function(){return 0},f:function(p){return String(list.indexOf(p)+1)}},
    {k:'resi',l:'No. Resi / AWB & Order',ns:1,v:function(){return 0},f:function(p){return'<b class="mono">'+esc(p.resi||'tanpa resi')+'</b><br><span class="dim">'+esc(p.no)+'</span>'}},
    {k:'to',l:'Penerima & Alamat Tujuan',ns:1,v:function(){return 0},f:function(p){return'<b>'+esc(p.pelanggan)+'</b> <span class="dim">'+esc(p.hp)+'</span><br>'+esc(alamatText(p))}},
    {k:'item',l:'Rincian Item Pesanan',ns:1,v:function(){return 0},f:function(p){return esc(itemText(p))}},
    {k:'met',l:'Metode',ns:1,v:function(){return 0},f:function(p){return chip(MET_LBL[p.metode]||p.metode,p.metode==='cod'?'warn':'')+(p.metode==='cod'?'<br><b>'+rp(ordT(p).gross)+'</b>':'')}},
    {k:'cek',l:'Cek Paket',ns:1,v:function(){return 0},f:function(){return'<span class="cekbox"></span>'}}
  ];
  var pick='<div class="mfctl"><label for="mfTgl">Tanggal kirim<input id="mfTgl" type="date" value="'+esc(tg)+'"></label><label for="mfEksp">Ekspedisi<select id="mfEksp"><option value="">Semua ekspedisi</option>'+Object.keys(ekspAll).sort().map(function(k){return'<option'+(k===eks?' selected':'')+'>'+esc(k)+'</option>'}).join('')+'</select></label>'+
    '<div class="actions"><button type="button" class="btn primary" data-act="mf-pdf"'+(list.length?'':' disabled')+'>Cetak manifes (PDF)</button><button type="button" class="btn" data-act="mf-csv"'+(list.length?'':' disabled')+'>Unduh CSV</button><button type="button" class="btn" data-act="mf-label"'+(list.length?'':' disabled')+'>Cetak label (A6)</button><button type="button" class="btn" data-act="mf-sj"'+(list.length?'':' disabled')+'>Cetak surat jalan</button></div></div>';
  var info=pend?'<p class="hint">Masih ada <b>'+pend+'</b> pesanan yang belum dikirim. Manifes sebaiknya dicetak setelah semua paket hari itu berstatus Dikirim.</p>':'<p class="hint">Semua pesanan sudah dikirim.</p>';
  return'<div class="grid"><section class="card s12"><h2>Cetak manifes pengiriman</h2>'+pick+info+'</section><section class="card s12"><div class="sumline"><span><b>'+list.length+'</b> paket dikirim</span><span>COD <b>'+rp(sum(list.filter(function(p){return p.metode==='cod'}),function(p){return ordT(p).gross}))+'</b></span></div>'+table('mflist',cols,list,{nosort:1,empty:'Belum ada paket dikirim pada tanggal ini.'})+'</section></div>';
}
function fulfillFlowCard(){
  var steps=[['Sales','CS Deal Maker, CRM, CS DL input pesanan di menu Penjualan: Simpan Draft atau Masuk ke Daftar Pesanan'],['Perlu Dikemas','Fulfillment menyiapkan dan mengemas barang'],['Validasi Pesanan','Cek isi paket, alamat, dan stok'],['Siap Dikirim','Isi No. Resi / AWB'],['Dikirim','Otomatis: faktur, piutang atau kas, jurnal, HPP, mutasi stok, paket Monitoring Paket'],['Cetak Manifes','No Urut, Resi / AWB & Order, Penerima & Alamat, Item, Metode, Cek Paket']];
  return'<section class="card s12" style="margin-top:16px"><h2>Alur pesanan dan fulfillment</h2><div class="fpflow wrapflow">'+steps.map(function(s,i){return(i?'<span class="fparr" aria-hidden="true">&#8594;</span>':'')+'<div class="fpst static"><b>'+esc(s[0])+'</b><span>'+esc(s[1])+'</span></div>'}).join('')+'</div></section>';
}
async function addPjCols(){
  if(S.busy||S.demo)return;
  if(!S.idx.Penjualan)return toast('Sheet Penjualan belum ada.',true);
  var miss=PJ_NEW.slice();if(S.idx.Penjualan.kenaPpn===undefined)miss.unshift('kenaPpn');
  miss=miss.filter(function(f){return S.idx.Penjualan[f]===undefined});
  if(!miss.length)return;
  S.busy=true;renderView();
  try{
    var m=await getMcp();if(!m)throw{code:'capability_disabled'};
    var r=rowsOf(await call(m,'get_values',{spreadsheetId:S.sheetId,range:sheetRef('Penjualan')+'!A1:AZ1'})),hd=r[0]||[],last=-1;
    for(var i=0;i<hd.length;i++)if(String(hd[i]==null?'':hd[i]).trim()!=='')last=i;
    var sc=SCHEMA.Penjualan,names=miss.map(function(f){return sc.cols.filter(function(c){return c[1]===f})[0][0]});
    await call(m,'update_values',{spreadsheetId:S.sheetId,range:sheetRef('Penjualan')+'!'+colLetter(last+1)+'1',values:[names]});
    S.busy=false;
    await loadAll(true);renderAll();toast('Kolom baru ditambahkan di sheet Penjualan: '+names.join(', ')+'.');
  }catch(e){S.busy=false;toast((isAmbiguous(e)?'Hasil belum pasti, periksa sheet. ':'')+errMsg(e),true);renderView()}
}
function onKas(){
  var tgl=pdate(v('kTgl')),jenis=v('kJenis'),ak=v('kAkun'),lw=v('kLawan'),jml=Math.round(num(v('kJml'))),ket=v('kKet').trim();
  if(!tgl||!lw||!(jml>0)||!ket)return fail('kasForm','Lengkapi tanggal, akun lawan, jumlah, dan keterangan.');
  var lines=jenis==='Masuk'?[[ak,jml,0],[lw,0,jml]]:[[lw,jml,0],[ak,0,jml]];
  commit('kasForm',{appends:[['Kas',[{tgl:tgl,ket:ket,jenis:jenis,akun:accName(ak),jumlah:jml}]],['Jurnal',jLines(tgl,ket,lines)]],ok:'Kas '+jenis.toLowerCase()+' '+rp(jml)+' tercatat.'});
}
function onPel(){
  var p=S.data.piutang.find(function(x){return x.faktur===v('pelFak')}),tgl=pdate(v('pelTgl')),ak=v('pelAkun');
  if(!p||!tgl)return fail('pelForm','Pilih faktur dan tanggal bayar.');
  var sisa=sisaPiut(p),jml=v('pelJml').trim()?Math.round(num(v('pelJml'))):sisa;
  if(!(jml>0)||jml>sisa+0.5)return fail('pelForm','Jumlah harus lebih dari 0 dan tidak melebihi sisa '+rp(sisa)+'.');
  var ket='Pelunasan '+p.faktur+' - '+p.pelanggan,ups=[{sheet:'Piutang',obj:p,field:'dibayar',value:p.dibayar+jml}];
  var pj=S.data.penjualan.find(function(x){return x.faktur===p.faktur});
  if(pj&&jml>=sisa-0.5)ups.push({sheet:'Penjualan',obj:pj,field:'status',value:'Lunas'});
  commit('pelForm',{appends:[['Kas',[{tgl:tgl,ket:ket,jenis:'Masuk',akun:accName(ak),jumlah:jml}]],['Jurnal',jLines(tgl,ket,[[ak,jml,0],['1300',0,jml]])]],updates:ups,ok:'Pelunasan '+rp(jml)+' untuk '+p.faktur+' tercatat.'});
}
function onHut(){
  var b=S.data.pembelian.find(function(x){return x.faktur===v('hutFak')}),tgl=pdate(v('hutTgl')),ak=v('hutAkun');
  if(!b||!tgl)return fail('hutForm','Pilih faktur dan tanggal bayar.');
  var sisa=sisaHut(b),jml=v('hutJml').trim()?Math.round(num(v('hutJml'))):sisa;
  if(!(jml>0)||jml>sisa+0.5)return fail('hutForm','Jumlah harus lebih dari 0 dan tidak melebihi sisa '+rp(sisa)+'.');
  var ket='Pembayaran '+b.faktur+' - '+b.pemasok;
  commit('hutForm',{appends:[['Kas',[{tgl:tgl,ket:ket,jenis:'Keluar',akun:accName(ak),jumlah:jml}]],['Jurnal',jLines(tgl,ket,[['2100',jml,0],[ak,0,jml]])]],updates:[{sheet:'Pembelian',obj:b,field:'dibayar',value:b.dibayar+jml}],ok:'Pembayaran '+rp(jml)+' untuk '+b.faktur+' tercatat.'});
}
function onPb(){
  var tgl=pdate(v('pbTgl')),sup=v('pbSup').trim(),ket=v('pbKet').trim(),dpp=Math.round(num(v('pbDpp'))),tempo=Math.max(0,Math.floor(+v('pbTempo')||0)),fp=v('pbFp').trim();
  var prow=pbRows();
  if(prow.length){
    if(prow.some(function(z){return!(z.hpp>0)}))return fail('pbForm','Isi harga HPP untuk setiap barang pada rincian.');
    if(!S.demo&&!(S.idx.PembelianItem))return fail('pbForm','Sheet PembelianItem belum ada. Tekan "Buat sheet" pada kotak kuning di halaman ini, atau kosongkan rincian barang.');
    dpp=prow.reduce(function(a,z){return a+z.total},0);
  }
  if(!tgl||!sup||!ket||!(dpp>0))return fail('pbForm','Lengkapi tanggal, pemasok, keterangan, dan DPP.');
  var ppn=v('pbPpn')==='Ya'?Math.round(dpp*ppnEff(S.tax)):0,faktur=nextNo(S.data.pembelian,'faktur','PB-'+TODAY.getFullYear()+'-',4);
  var pbAp=[['Pembelian',[{tgl:tgl,faktur:faktur,pemasok:sup,ket:ket,dpp:dpp,ppn:ppn,jatuhTempo:addDays(tgl,tempo),dibayar:0,fp:fp}]],['PembelianItem',prow.map(function(z){var s=S.data.stok.find(function(x){return x.kode===z.kode});return{faktur:faktur,kode:z.kode,nama:s?s.nama:z.kode,qty:z.qty,hpp:z.hpp,total:z.total}})],['Jurnal',jLines(tgl,'Pembelian '+faktur+' - '+sup,[[v('pbAkun')||'1400',dpp,0],['1500',ppn,0],['2100',0,dpp+ppn]])]];if(!prow.length)pbAp=pbAp.filter(function(x){return x[0]!=='PembelianItem'});
  commit('pbForm',{appends:pbAp,ok:'Pembelian '+faktur+' tercatat.'});
}
function onJrn(){
  var jf=S.jf,tgl=pdate(jf.tgl),ket=jf.ket.trim(),lines=[],td=0,tk=0;
  jf.lines.forEach(function(l){var d=Math.round(num(l.debit)),k=Math.round(num(l.kredit));if(l.akun&&(d||k)){lines.push([l.akun,d,k]);td+=d;tk+=k}});
  if(!tgl||!ket)return fail('jrnForm','Isi tanggal dan keterangan.');
  if(lines.length<2)return fail('jrnForm','Minimal dua baris dengan akun dan jumlah.');
  if(lines.some(function(l){return l[1]>0&&l[2]>0}))return fail('jrnForm','Satu baris hanya boleh berisi debit atau kredit.');
  if(Math.abs(td-tk)>0.5)return fail('jrnForm','Jurnal belum seimbang, selisih '+rp(td-tk)+'.');
  commit('jrnForm',{appends:[['Jurnal',jLines(tgl,ket,lines)]],ok:'Jurnal '+rp(td)+' tercatat.',after:function(){S.jf={tgl:jf.tgl,ket:'',lines:[{akun:'',debit:'',kredit:''},{akun:'',debit:'',kredit:''}]}}});
}
function onPjk(){
  var jenis=v('pjJenis'),mb=+v('pjBulan'),mt=Math.floor(+v('pjTahun')),dasar=Math.round(num(v('pjDasar'))),tarif=v('pjTarif').trim()?num(v('pjTarif')):jenisTarif(jenis),jml=v('pjJml').trim()?Math.round(num(v('pjJml'))):Math.round(dasar*tarif/100);
  if(!mb||!mt)return fail('pjkForm','Pilih masa dan tahun pajak.');
  if(!(jml>0))return fail('pjkForm','Isi dasar pengenaan dan tarif, atau isi jumlah pajak langsung.');
  commit('pjkForm',{appends:[['Pajak',[{tgl:TODAY,jenis:jenis,masaB:mb,masaT:mt,dasar:dasar,tarif:tarif,jumlah:jml,status:jenis===PPH_PLG?'Sudah Disetor':'Belum Disetor',ket:v('pjKet').trim()}]]],ok:jenis+' '+rp(jml)+' dicatat.'});
}
function onPjAct(act,i){
  var p=S.data.pajak[i];if(!p)return;
  var ups=[{sheet:'Pajak',obj:p,field:'status',value:act==='lapor'?'Sudah Dilapor':'Sudah Disetor'}],apps=[];
  if(act==='setor'&&S.pjkJournal&&PAJAK_AKUN[p.jenis]&&p.jumlah>0){
    var ket='Setor '+p.jenis+' masa '+MONTHS[(p.masaB||1)-1]+' '+p.masaT;
    apps.push(['Kas',[{tgl:TODAY,ket:ket,jenis:'Keluar',akun:accName('1200'),jumlah:p.jumlah}]]);
    apps.push(['Jurnal',jLines(TODAY,ket,[[PAJAK_AKUN[p.jenis],p.jumlah,0],['1200',0,p.jumlah]])]);
  }
  commit('pjkForm',{appends:apps,updates:ups,ok:act==='lapor'?'Status diperbarui menjadi Sudah Dilapor.':'Setoran '+p.jenis+' '+rp(p.jumlah)+' dicatat.'});
}
function onAset(){
  var kode=v('asKode').trim(),nama=v('asNama').trim(),tgl=pdate(v('asTgl')),harga=Math.round(num(v('asHarga'))),umur=Math.floor(+v('asUmur')),res=Math.round(num(v('asResidu')));
  if(!kode||!nama||!tgl||!(harga>0)||!(umur>0))return fail('asetForm','Lengkapi kode, nama, tanggal, harga, dan umur.');
  if(res<0||res>=harga)return fail('asetForm','Nilai residu harus lebih kecil dari harga perolehan.');
  if(S.data.aset.some(function(a){return a.kode===kode}))return fail('asetForm','Kode aset '+kode+' sudah dipakai.');
  commit('asetForm',{appends:[['Aset',[{kode:kode,nama:nama,tgl:tgl,harga:harga,umur:umur,residu:res}]]],ok:'Aset '+kode+' ditambahkan.'});
}
function onAkun(){
  var kode=v('akKode').trim(),nama=v('akNama').trim();
  if(!kode||!nama)return fail('akunForm','Isi kode dan nama akun.');
  if(S.data.akun.some(function(a){return a.kode===kode})||(!S.data.akun.length&&acctMap(null)[kode]))return fail('akunForm','Kode akun '+kode+' sudah ada.');
  var objs=[];
  if(!S.data.akun.length&&!S.demo)defaultAkun().forEach(function(a){objs.push(a)});
  objs.push({kode:kode,nama:nama,tipe:v('akTipe'),normal:v('akNormal')});
  commit('akunForm',{appends:[['Akun',objs]],ok:'Akun '+kode+' ditambahkan.'});
}
function postDepr(){
  var lp=lastPostInfo();
  if(lp.posted||!(lp.amt>0))return;
  commit('asetPost',{appends:[['Jurnal',jLines(new Date(lp.y,lp.m,28),lp.ket,[['6500',lp.amt,0],['1790',0,lp.amt]])]],ok:'Jurnal '+lp.ket+' ('+rp(lp.amt)+') diposting.'});
}

/* ---------- Ubah dan hapus data ---------- */
var AKUN_OPT=function(){return akunList().map(function(a){return[a.kode,a.kode+' '+a.nama]})};
var EC={
  GaStok:{t:'Barang GA',f:[['kode','Kode'],['nama','Nama barang'],['kategori','Kategori','sel',['ATK','Seragam']],['satuan','Satuan'],['ukuran','Ukuran'],['stok','Stok (koreksi)','num'],['min','Stok minimum','num']]},
  Penjualan:{t:'Penjualan',f:[['tgl','Tanggal','date'],['faktur','No Faktur'],['pelanggan','Pelanggan'],['kategori','Kategori'],['produk','Produk'],['qty','Qty','num'],['harga','Harga satuan (Rp)','num'],['total','Total DPP (Rp)','num'],['status','Status','sel',['Lunas','Belum Lunas','Retur']],['kenaPpn','Kena PPN (kosong atau Ya = kena PPN)','sel',['','Ya','Tidak']],['sales','Sales'],['divisi','Divisi'],['hp','No HP'],['prov','Provinsi'],['kota','Kota'],['kec','Kecamatan'],['kodepos','Kode Pos'],['alamat','Alamat'],['metode','Metode bayar','sel',['','COD','Non COD']],['ekspedisi','Ekspedisi'],['ongkir','Ongkir (Rp)','num'],['diskon','Diskon (Rp)','num'],['catatan','Keterangan / catatan']]},
  Piutang:{t:'Piutang',f:[['faktur','No Faktur'],['pelanggan','Pelanggan'],['tglFaktur','Tanggal faktur','date'],['jatuhTempo','Jatuh tempo','date'],['jumlah','Jumlah (Rp)','num'],['dibayar','Dibayar (Rp)','num']]},
  Stok:{t:'Barang',f:[['kode','Kode'],['nama','Nama barang'],['kategori','Kategori'],['stok','Stok','num'],['min','Stok minimum','num'],['hpp','Harga pokok (Rp)','num'],['hjual','Harga jual (Rp)','num'],['barcode','Barcode']]},
  Kas:{t:'Transaksi kas',f:[['tgl','Tanggal','date'],['ket','Keterangan'],['jenis','Jenis','sel',['Masuk','Keluar']],['akun','Akun'],['jumlah','Jumlah (Rp)','num']]},
  Pembelian:{t:'Pembelian',f:[['tgl','Tanggal','date'],['faktur','No Faktur'],['pemasok','Pemasok'],['ket','Keterangan'],['dpp','DPP (Rp)','num'],['ppn','PPN (Rp)','num'],['jatuhTempo','Jatuh tempo','date'],['dibayar','Dibayar (Rp)','num'],['fp','No Faktur Pajak']]},
  Akun:{t:'Akun',f:[['kode','Kode'],['nama','Nama akun'],['tipe','Tipe','sel',['Aset','Liabilitas','Ekuitas','Pendapatan','HPP','Beban']],['normal','Saldo normal','sel',['Debit','Kredit']]]},
  Jurnal:{t:'Baris jurnal',f:[['tgl','Tanggal','date'],['no','No Jurnal'],['ket','Keterangan'],['akun','Akun','sel',AKUN_OPT],['debit','Debit (Rp)','num'],['kredit','Kredit (Rp)','num']]},
  Aset:{t:'Aset tetap',f:[['kode','Kode'],['nama','Nama aset'],['tgl','Tanggal perolehan','date'],['harga','Harga perolehan (Rp)','num'],['umur','Umur (bulan)','num'],['residu','Nilai residu (Rp)','num'],['kat','Kategori','sel',function(){return[['','(belum diisi)']].concat(asKats().map(function(k){return[k.k,k.k+' - '+k.n]}))}],['ent','Entitas','sel',function(){return[['','(belum diisi)']].concat(asEnts().map(function(e){return[e.k,e.k+' - '+e.n]}))}],['divisi','Divisi'],['lokasi','Lokasi'],['pic','PIC'],['kondisi','Kondisi','sel',function(){return AS_KON}],['kel','Kelompok pajak','sel',function(){return[['','(otomatis dari kategori)']].concat(Object.keys(AS_KEL).map(function(k){return[k,AS_KEL[k].l]}))}],['metode','Metode pajak','sel',function(){return[['GL','Garis lurus'],['SM','Saldo menurun (bukan bangunan)']]}],['ket','Keterangan']]},
  Anggaran:{t:'Anggaran',f:[['akun','Akun','sel',AKUN_OPT],['jumlah','Anggaran bulanan (Rp)','num']]},
  Pajak:{t:'Catatan pajak',f:[['tgl','Tanggal','date'],['jenis','Jenis pajak','sel',['PPh 21','PPh 23','PPh 4(2)','PPh 25']],['masaB','Masa (bulan 1-12)','num'],['masaT','Masa (tahun)','num'],['dasar','Dasar pengenaan (Rp)','num'],['tarif','Tarif (%)','num'],['jumlah','Jumlah (Rp)','num'],['status','Status','sel',['Belum Disetor','Sudah Disetor','Sudah Dilapor']],['ket','Keterangan']]},
  PO:{t:'Purchase order',f:[['tgl','Tanggal','date'],['no','No PO'],['pemasok','Pemasok','sel',function(){return supNames()}],['kode','Kode barang','sel',function(){return S.data.stok.map(function(s){return[s.kode,s.kode+' '+s.nama]})}],['qty','Qty','num'],['harga','Harga satuan (Rp)','num'],['diterima','Diterima','num'],['status','Status','sel',PO_ST],['tglKirim','Tgl kirim','date'],['faktur','No faktur pembelian'],['ket','Keterangan']]},
  Paket:{t:'Paket pengiriman',f:[['tgl','Tanggal kirim','date'],['resi','No resi'],['faktur','No faktur'],['pelanggan','Pelanggan'],['tujuan','Kota tujuan'],['kurir','Kurir','sel',KURIR],['layanan','Layanan','sel',LAYANAN],['berat','Berat (kg)','num'],['ongkir','Ongkir (Rp)','num'],['status','Status','sel',PK_ST],['est','Estimasi tiba','date'],['tglTerima','Tgl diterima','date'],['penerima','Penerima'],['tanggung','Ongkir ditanggung','sel',['Perusahaan','Pelanggan']],['ket','Catatan']]},
  Brand:{t:'Brand',f:[['kode','Kode'],['nama','Nama brand'],['kategori','Kategori produk (pisahkan koma)'],['pic','Penanggung jawab']]},
  Target:{t:'Target brand',f:[['tgl','Periode (tanggal 1 bulan target)','date'],['brand','Brand','sel',function(){return brandNames()}],['jual','Target penjualan (Rp)','num'],['spend','Target spending (Rp)','num'],['roas','Target ROAS (x)','num']]},
  Iklan:{t:'Spending iklan',f:[['tgl','Tanggal','date'],['no','No iklan'],['brand','Brand','sel',function(){return brandNames()}],['platform','Platform','sel',PLATFORM],['spend','Spending (Rp)','num'],['omz','Omzet iklan (Rp)','num'],['ket','Keterangan']]},
  Agregator:{t:'Agregator',f:[['kode','Kode'],['nama','Nama agregator'],['jenis','Jenis','sel',['Agregator','Ekspedisi','Marketplace','Manual']],['aktif','Aktif','sel',['Ya','Tidak']],['ket','Keterangan']]},
  Pemasok:{t:'Pemasok',f:[['kode','Kode'],['nama','Nama pemasok'],['kontak','Kontak'],['telp','Telepon'],['email','Email'],['alamat','Alamat'],['termin','Termin bayar (hari)','num']]},
  Persetujuan:{t:'Pengajuan persetujuan',f:[['tgl','Tanggal','date'],['no','No Pengajuan'],['dok','Dokumen'],['ref','No Dokumen'],['divisi','Divisi'],['ring','Ringkasan'],['oleh','Diajukan oleh'],['status','Status','sel',AP_ST],['mgr','Manager Operasional'],['tglMgr','Tgl Manager','date'],['gm','General Manager'],['tglGm','Tgl GM','date'],['cat','Catatan']]},
  Pengguna:{t:'Pengguna',f:[['nama','Nama'],['email','Email'],['userId','User ID'],['peran','Jabatan','sel',PERAN],['akses','Menu dan sub menu yang boleh dibuka','menu'],['mode','Mode','sel',['Edit','Lihat']],['aksesEdit','Menu yang boleh diedit (untuk mode Lihat)','menu'],['aktif','Aktif','sel',['Ya','Tidak']]]},
  Mutasi:{t:'Mutasi barang',f:[['tgl','Tanggal','date'],['no','No Dokumen'],['jenis','Jenis','sel',JENIS_MUT],['kode','Kode barang','sel',function(){return S.data.stok.map(function(s){return[s.kode,s.kode+' '+s.nama]})}],['gudang','Gudang'],['qty','Qty (minus = keluar)','num'],['ket','Keterangan']]}
};
var EHINT={Akun:'Kode akun bawaan dan akun yang sudah dipakai di jurnal dikunci agar laporan tetap konsisten, tetapi nama, tipe, dan saldo normalnya tetap bisa diubah. Akun berkode 1100 sampai 1249 dibaca sebagai rekening kas dan bank.',
  Kas:'Tanggal, keterangan, dan jumlah diubah bersama jurnal terkaitnya bila ditemukan. Jenis dan akun tidak bisa diubah di sini: hapus lalu catat ulang. Hapus juga menghapus jurnal terkait.',
  Iklan:'Hanya baris di sheet Iklan yang berubah. Kas dan jurnal tidak ikut berubah. Untuk koreksi nilai spending, pakai Hapus beserta data terkait lalu catat ulang.',
  Target:'Mengubah brand atau periode tidak menggeser realisasi, karena realisasi dihitung dari Penjualan dan Iklan.',
  Paket:'Mengubah status di sini tidak menambah riwayat pelacakan dan tidak menjurnal ongkir. Untuk pembaruan status biasa, gunakan menu Pelacakan.',
  Penjualan:'Hanya baris di sheet Penjualan yang berubah. Piutang, kas, jurnal, dan stok terkait tidak ikut berubah, koreksi lewat menu masing-masing.',
  Jurnal:'Semua baris jurnal ini diubah sekaligus. Simpan hanya bisa jika total debit dan kredit seimbang.',
  Stok:'Mengubah kode barang tidak mengubah kode di sheet Penjualan dan Mutasi. Perubahan stok langsung dianggap penyesuaian di Gudang Utama.',
  PO:'Mengubah jumlah atau status PO tidak mengubah stok. Barang yang datang dicatat lewat Penerimaan dan Faktur. Kosongkan Tgl kirim bila tidak ada.',
  Pengguna:'Menu yang valid: umum, finance, accounting, warehouse, purchasing, persetujuan, pajak, laporan. Hanya peran Admin yang membuka menu Pengguna.',
  Mutasi:'Stok total di sheet Stok tidak ikut berubah saat mutasi diubah atau dihapus, ubah stok lewat menu Stok Opname bila perlu.'
};
S.ed=null;
function keyOf(sheet){return SCHEMA[sheet].key}
/* Dokumen dengan banyak baris: satu tombol Ubah per dokumen, memuat semua baris dan data yang bisa diubah. */
var DOCS={
  Jurnal:{g:'no',L:['akun','debit','kredit'],add:1,t:'jurnal'},
  Penjualan:{g:'faktur',L:['kategori','produk','qty','harga','total','diskon','ongkir'],t:'faktur penjualan'},
  PO:{g:'no',L:['kode','qty','harga','diterima'],t:'purchase order'},
  Mutasi:{g:'no',L:['kode','gudang','qty'],t:'dokumen mutasi'}
};
function docRows(sheet,o){var d=DOCS[sheet],g=o[d.g];if(g===''||g==null)return[o];return S.data[keyOf(sheet)].filter(function(r){return r[d.g]===g})}
function docFirst(sheet,o){
  var d=DOCS[sheet],arr=S.data[keyOf(sheet)],c=S._dfc||(S._dfc={}),e=c[sheet];
  if(!e||e.arr!==arr||e.n!==arr.length){var m={};arr.forEach(function(r){var g=r[d.g];if(g!==''&&g!=null&&!m[g])m[g]=r});e=c[sheet]={arr:arr,n:arr.length,m:m}}
  var g=o[d.g];return(g===''||g==null||e.m[g]===o)?o:null;
}
function editCol(sheet,res){
  return{k:'_e',l:'',ns:1,v:function(){return 0},f:function(x){
    var o=res?res(x):x;if(o&&DOCS[sheet])o=docFirst(sheet,o);
    var i=o?S.data[keyOf(sheet)].indexOf(o):-1;
    return i<0?'':'<button type="button" class="btn sm" data-edit="'+sheet+'|'+i+'" aria-label="Ubah">Ubah</button> <button type="button" class="btn sm" data-print="'+sheet+'|'+i+'" aria-label="Cetak form tanda tangan">'+(sheet==='Penjualan'?'Nota':'Form')+'</button>';
  }};
}
function edFields(sheet){var ix=S.idx&&S.idx[sheet];return EC[sheet].f.filter(function(f){return S.demo||!ix||ix[f[0]]!==undefined})}
function optsOf(f){var o=f[3];if(typeof o==='function')o=o();return(o||[]).map(function(x){return typeof x==='string'?[x,x]:x})}
function openEditor(sheet,i){
  var o=S.data[keyOf(sheet)][i];if(!o)return;
  S.ed={sheet:sheet,i:i,obj:o,confirm:false};
  if(DOCS[sheet])S.ed.L=docRows(sheet,o).map(function(r){return{o:r}});
  renderEditor();
}
function edlCell(i,f,val){
  var id='edl'+i+'_'+f[0],t=f[2]||'str',lb=' aria-label="'+esc(f[1])+'"';
  if(t==='sel'){var op=optsOf(f),has=op.some(function(x){return String(x[0])===String(val)});if(!has&&val!==''&&val!=null)op.unshift([val,val]);
    return'<select id="'+id+'"'+lb+'>'+(f[0]==='akun'?'<option value="">- pilih akun -</option>':'')+op.map(function(x){return'<option value="'+esc(x[0])+'"'+(String(x[0])===String(val)?' selected':'')+'>'+esc(x[1])+'</option>'}).join('')+'</select>'}
  if(t==='num')return'<input id="'+id+'" type="number" step="any" value="'+esc(val==null||val===0&&(f[0]==='debit'||f[0]==='kredit')?'':val)+'"'+lb+'>';
  return'<input id="'+id+'" autocomplete="off" value="'+esc(val==null?'':val)+'"'+lb+'>';
}
function edlSync(){
  var DS=DOCS[S.ed.sheet];if(!DS||!S.ed.L)return;
  S.ed.L.forEach(function(ln,i){if(ln.del)return;ln.v={};DS.L.forEach(function(f){var el=$('edl'+i+'_'+f);if(el)ln.v[f]=el.value})});
}
function edlTot(){
  var el=$('edlTot');if(!el||S.ed.sheet!=='Jurnal')return;
  var d=0,k=0;S.ed.L.forEach(function(ln,i){if(ln.del)return;d+=num(($('edl'+i+'_debit')||{}).value)||0;k+=num(($('edl'+i+'_kredit')||{}).value)||0});
  var ok=Math.round(d)===Math.round(k)&&d>0;
  el.innerHTML='<span>Debit <b>'+rp(d)+'</b></span><span>Kredit <b>'+rp(k)+'</b></span>'+(ok?chip('Seimbang','ok'):chip('Selisih '+rp(d-k),'crit'));
}
function edLinesHtml(){
  var DS=DOCS[S.ed.sheet];if(!DS||!S.ed.L)return'';
  var fs=DS.L.map(function(n){return EC[S.ed.sheet].f.filter(function(f){return f[0]===n})[0]}).filter(function(f){return f&&(S.demo||!S.idx[S.ed.sheet]||S.idx[S.ed.sheet][f[0]]!==undefined)});
  var rows=S.ed.L.map(function(ln,i){
    if(ln.del)return'';
    var src=ln.o||{};
    return'<tr>'+fs.map(function(f){var val=ln.v&&ln.v[f[0]]!==undefined?ln.v[f[0]]:src[f[0]];return'<td>'+edlCell(i,f,val)+'</td>'}).join('')+(DS.add?'<td><button type="button" class="btn sm" data-act="edl-del" data-i="'+i+'" aria-label="Hapus baris">&times;</button></td>':'')+'</tr>';
  }).join('');
  return'<fieldset class="edlines"><legend>Baris '+esc(DS.t)+' ('+S.ed.L.filter(function(l){return!l.del}).length+')</legend><div class="edlw"><table><thead><tr>'+fs.map(function(f){return'<th>'+esc(f[1].replace(/ \(Rp\)/,''))+'</th>'}).join('')+(DS.add?'<th></th>':'')+'</tr></thead><tbody>'+rows+'</tbody></table></div>'+
    (DS.add?'<div class="actions" style="margin-top:8px"><button type="button" class="btn sm" data-act="edl-add">+ Tambah baris</button></div>':'')+
    (S.ed.sheet==='Jurnal'?'<div class="sumline" id="edlTot" style="margin-top:10px"></div>':'')+'</fieldset>';
}
function closeEditor(){S.ed=null;renderEditor()}
function renderEditor(){
  var el=$('editor');
  if(!S.ed){el.hidden=true;el.innerHTML='';return}
  var c=EC[S.ed.sheet],o=S.ed.obj,m=S.msg.edForm;
  var DS=DOCS[S.ed.sheet],fields=(DS?edFields(S.ed.sheet).filter(function(f){return DS.L.indexOf(f[0])<0}):edFields(S.ed.sheet)).map(function(f,n){
    var id='ed_'+f[0],val=o[f[0]],t=f[2]||'str',cls=(t==='str'&&f[0]==='ket')?'wide':'';
    if(t==='menu')return'<fieldset class="wide chks aks" id="ed_'+f[0]+'"><legend>'+esc(f[1])+'</legend>'+aksTree('e'+f[0],val)+'</fieldset>';
    if(t==='date')return inp(id,f[1],'type="date" value="'+(val?iso(val):'')+'"',cls);
    if(t==='num')return inp(id,f[1],'type="number" step="any" value="'+esc(val==null?'':val)+'"',cls);
    if(t==='sel'){
      var op=optsOf(f),has=op.some(function(x){return String(x[0])===String(val)});
      if(!has&&val!=='')op.unshift([val,val]);
      return sel(id,f[1],op.map(function(x){return'<option value="'+esc(x[0])+'"'+(String(x[0])===String(val)?' selected':'')+'>'+esc(x[1])+'</option>'}).join(''),cls);
    }
    return inp(id,f[1],'autocomplete="off" value="'+esc(val==null?'':val)+'"'+(S.ed.sheet==='Akun'&&f[0]==='kode'&&akunLocked(o)?' readonly title="Kode dikunci"':''),cls);
  }).join('');
  var nj=DS?docRows(S.ed.sheet,o):[o];
  var delTxt=DS&&nj.length>1?'Hapus seluruh '+DS.t+' ('+nj.length+' baris)':'Hapus';
  var casc=(S.ed.sheet==='Penjualan'||S.ed.sheet==='Pembelian'||S.ed.sheet==='Paket'||S.ed.sheet==='Iklan');
  var acts=S.ed.confirm
    ?'<span class="warnline">'+(S.ed.confirm==='all'?'Ikut dihapus: '+esc(relatedText(S.ed.sheet,o))+'. ':'')+'Yakin menghapus? Tindakan ini tidak bisa dibatalkan'+(S.demo?'':' dan mengosongkan baris di Google Sheets')+'.</span><button type="button" class="btn danger" data-act="ed-del-yes"'+(S.busy?' disabled':'')+'>Ya, hapus</button><button type="button" class="btn" data-act="ed-del-no">Batal</button>'
    :'<button class="btn primary" type="submit"'+(S.busy?' disabled':'')+'>Simpan perubahan</button><button type="button" class="btn" data-act="ed-print">'+(S.ed.sheet==='Penjualan'?'Cetak nota':'Cetak form')+'</button>'+(S.ed.sheet==='Persetujuan'?'':'<button type="button" class="btn" data-act="ed-ajukan">Ajukan persetujuan</button>')+'<button type="button" class="btn" data-act="ed-close">Tutup</button>'+(canDelete()?'<button type="button" class="btn danger ml" data-act="ed-del"'+(S.busy?' disabled':'')+'>'+delTxt+'</button>'+(casc?'<button type="button" class="btn danger" data-act="ed-del-all"'+(S.busy?' disabled':'')+'>Hapus beserta data terkait</button>':''):'');
  el.innerHTML='<div class="modal-back" data-act="ed-close"></div><section class="modal-card'+(DS?' wide':'')+'" role="dialog" aria-modal="true" aria-labelledby="edT"><h2 id="edT">Rincian dan ubah '+esc(DS?DS.t+' '+(o[DS.g]||''):c.t.toLowerCase())+'</h2>'+
    (S.ed.sheet==='Persetujuan'?'':'<p class="hint" style="margin:-8px 0 12px">Status persetujuan: '+apChip(apLast(S.ed.sheet,docRef(S.ed.sheet,o,S.ed.i)))+'</p>')+'<form data-form="edForm" id="edForm"><div class="form-grid">'+fields+'</div>'+edInfoHtml()+edLinesHtml()+'<div class="actions" style="margin-top:14px;flex-wrap:wrap">'+acts+'</div></form>'+
    (EHINT[S.ed.sheet]?'<p class="hint" style="margin-top:10px">'+esc(EHINT[S.ed.sheet])+'</p>':'')+
    '<p class="msg'+(m&&m.err?' err':'')+'" data-for="edForm" style="margin-top:8px">'+esc(m?m.t:'')+'</p></section>';
  el.hidden=false;edlTot();
  if(!S.ed.focused){S.ed.focused=1;var f0=el.querySelector('input,select');if(f0)f0.focus()}
}
function onEdSaveDoc(){
  var sh=S.ed.sheet,DS=DOCS[sh],ef=edFields(sh).filter(function(f){return DS.L.indexOf(f[0])<0}),o0=S.ed.obj,hv={},hch={};
  for(var n=0;n<ef.length;n++){
    var f=ef[n],t=f[2]||'str',raw=v('ed_'+f[0]),nv;
    if(t==='date'){nv=pdate(raw);if(!nv&&!(f[0]==='tglKirim'&&raw===''))return fail('edForm',f[1]+' belum diisi dengan benar.');if(!nv&&!o0[f[0]])continue;if(!o0[f[0]]||!nv||+nv!==+o0[f[0]])hch[f[0]]=1;hv[f[0]]=nv||null;continue}
    if(t==='num'){nv=raw.trim()===''?0:num(raw);if(!isFinite(nv))return fail('edForm',f[1]+' harus berupa angka.')}
    else nv=raw.trim();
    hv[f[0]]=nv;if(nv!==o0[f[0]])hch[f[0]]=1;
  }
  var lf=DS.L.map(function(k){return EC[sh].f.filter(function(f){return f[0]===k})[0]}).filter(function(f){return f&&(S.demo||!S.idx[sh]||S.idx[sh][f[0]]!==undefined)});
  var ups=[],apps=[],dels=[],sd=0,sk=0,live=0;
  for(var i=0;i<S.ed.L.length;i++){
    var ln=S.ed.L[i];
    if(ln.del){if(ln.o)dels.push(ln.o);continue}
    var lv={};
    for(var q=0;q<lf.length;q++){
      var g=lf[q],raw2=($('edl'+i+'_'+g[0])||{}).value||'';
      if((g[2]||'str')==='num'){var x=raw2.trim()===''?0:num(raw2);if(!isFinite(x))return fail('edForm',g[1]+' pada baris '+(i+1)+' harus berupa angka.');lv[g[0]]=x}else lv[g[0]]=raw2.trim();
    }
    if(sh==='Jurnal'){
      var blank=!lv.akun&&!lv.debit&&!lv.kredit;
      if(blank){if(ln.o)dels.push(ln.o);continue}
      if(!lv.akun)return fail('edForm','Akun pada baris '+(i+1)+' belum dipilih.');
      if(lv.debit<0||lv.kredit<0)return fail('edForm','Debit dan kredit tidak boleh negatif.');
      if(lv.debit>0&&lv.kredit>0)return fail('edForm','Baris '+(i+1)+' berisi debit dan kredit sekaligus. Pisahkan menjadi dua baris.');
      sd+=lv.debit;sk+=lv.kredit;live++;
    }
    if(ln.o){
      Object.keys(hv).forEach(function(k){var cur=ln.o[k];var nv2=hv[k];var same=(nv2 instanceof Date||cur instanceof Date)?(+nv2===+cur):nv2===cur;if(!same)ups.push({sheet:sh,obj:ln.o,field:k,value:nv2})});
      Object.keys(lv).forEach(function(k){if(lv[k]!==ln.o[k])ups.push({sheet:sh,obj:ln.o,field:k,value:lv[k]})});
    }else{
      var no={};ef.forEach(function(f){no[f[0]]=hv[f[0]]});no[DS.g]=o0[DS.g];Object.keys(lv).forEach(function(k){no[k]=lv[k]});
      var cp={};Object.keys(o0).forEach(function(k){if(k!=='_row')cp[k]=o0[k]});apps.push(Object.assign(cp,no));
    }
  }
  if(sh==='Jurnal'){
    if(live<2)return fail('edForm','Jurnal minimal berisi dua baris.');
    if(Math.round(sd)!==Math.round(sk))return fail('edForm','Debit '+rp(sd)+' dan kredit '+rp(sk)+' belum seimbang (selisih '+rp(sd-sk)+').');
    if(sd<=0)return fail('edForm','Jumlah jurnal harus lebih dari nol.');
  }
  if(!ups.length&&!apps.length&&!dels.length){closeEditor();return}
  var spec={updates:ups,ok:'Perubahan '+DS.t+' disimpan.',after:function(){closeEditor();toast('Perubahan '+DS.t+' disimpan.')}};
  if(apps.length)spec.appends=[[sh,apps]];
  if(dels.length)spec.deletes=[{sheet:sh,objs:dels}];
  commit('edForm',spec);
}
function onEdSave(){
  if(S.ed.sheet==='Kas')return onKasEdit();
  if(DOCS[S.ed.sheet])return onEdSaveDoc();
  var c=EC[S.ed.sheet],o=S.ed.obj,ups=[],ef=edFields(S.ed.sheet);
  for(var n=0;n<ef.length;n++){
    var f=ef[n],t=f[2]||'str',raw=t==='menu'?aksRead($('ed_'+f[0])).join(','):v('ed_'+f[0]),nv;
    if(t==='menu'&&f[0]==='akses'&&!raw)return fail('edForm','Pilih minimal satu menu atau sub menu.');
    if(S.ed.sheet==='Akun'){if(f[0]==='kode'&&akunLocked(o))continue;if((f[0]==='kode'||f[0]==='nama')&&!raw.trim())return fail('edForm',f[1]+' tidak boleh kosong.');if(f[0]==='kode'&&raw.trim()!==o.kode&&S.data.akun.some(function(x){return x!==o&&x.kode===raw.trim()}))return fail('edForm','Kode '+raw.trim()+' sudah dipakai akun lain.')}
    if(t==='date'){nv=pdate(raw);if(!nv&&!((f[0]==='tglKirim'||f[0]==='tglMgr'||f[0]==='tglGm')&&raw===''))return fail('edForm',f[1]+' belum diisi dengan benar.');if(!nv&&!o[f[0]])continue;if(!o[f[0]]||+nv!==+o[f[0]])ups.push({sheet:S.ed.sheet,obj:o,field:f[0],value:nv});continue}
    if(t==='num'){nv=raw.trim()===''?0:num(raw);if(!isFinite(nv))return fail('edForm',f[1]+' harus berupa angka.')}
    else nv=raw.trim();
    if(nv!==o[f[0]])ups.push({sheet:S.ed.sheet,obj:o,field:f[0],value:nv});
  }
  if(S.ed.sheet==='Paket'&&o.status==='Diterima'&&ups.some(function(u){return u.field==='status'||u.field==='tglTerima'||u.field==='penerima'}))return fail('edForm','Paket sudah Diterima, status dan tanggal terima terkunci dan tidak bisa diubah.');
  if(!ups.length){closeEditor();return}
  commit('edForm',{updates:ups,ok:'Perubahan disimpan.',after:function(){closeEditor();toast('Perubahan disimpan.')}});
}
function onEdDelete(){
  if(!canDelete()){S.ed.confirm=false;renderEditor();return delDenied('edForm')}
  if(S.ed.sheet==='Akun'&&akunLocked(S.ed.obj)){S.ed.confirm=false;renderEditor();return fail('edForm','Akun '+S.ed.obj.kode+' tidak bisa dihapus karena akun bawaan atau sudah dipakai di jurnal. Ubah namanya saja bila perlu.')}
  var sh=S.ed.sheet,o=S.ed.obj,objs=DOCS[sh]?docRows(sh,o):[o];
  if(sh==='Kas'){var kl=kasLink(o);if(kl)return commit('edForm',{deletes:[{sheet:'Kas',objs:[o]},{sheet:'Jurnal',objs:kl}],ok:'Transaksi kas dan jurnalnya dihapus.',after:function(){closeEditor();toast('Transaksi kas dan jurnalnya dihapus.')}})}
  commit('edForm',{deletes:[{sheet:sh,objs:objs}],ok:'Data dihapus.',after:function(){closeEditor();toast('Data dihapus.')}});
}

