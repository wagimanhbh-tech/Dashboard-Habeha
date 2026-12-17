const {chromium}=require('playwright');const SP=__dirname+'/';
(async()=>{const b=await chromium.launch();const errs=[];
const pg=await b.newPage({viewport:{width:1300,height:900}});pg.on('pageerror',e=>errs.push(e.message));
await pg.route('**/script.google.com/**',r=>r.abort());await pg.route('**/fonts.*/**',r=>r.abort());
await pg.goto('file://'+SP+'test.html');await pg.waitForTimeout(800);
const info=await pg.evaluate(()=>{const T=window.__T,S=T.S;S.data=Object.assign({},S.data,T.genData(new Date(),31337));S.data.akun=T.defaultAkun();S.data.pengguna=[{nama:'Admin',userId:'admin',peran:'Admin',akses:'',mode:'Edit',aktif:'Ya',sandi:'demo'}];S.who={u:'admin'};try{localStorage.setItem('dasbor.tour.admin','1')}catch(e){}

 const d=(m,t)=>new Date(2026,m-1,t);S.data.kas=[];S.data.jurnal=[];
 const add=(tg,j,ak,ket,n)=>S.data.kas.push({tgl:tg,ket,jenis:j,akun:ak,jumlah:n});
 ['BCA','BNI','BRI','MANDIRI'].forEach((a,i)=>add(d(11,16),'Masuk',a,'Penjualan TF',1000000*(i+1)));
 add(d(11,16),'Masuk','BCA','Penjualan TF lagi',500000);
 add(d(11,17),'Masuk','BCA','Pencairan KA',2000000);
 for(let i=0;i<8;i++)add(d(11,15),'Keluar','MANDIRI','Biaya '+i,10000*(i+1));
 add(d(11,15),'Keluar','BCA','Galon',27000);
 add(d(12,1),'Keluar','BCA','Desember',1000);
 S.data.jurnal.push({tgl:d(11,15),no:'J1',ket:'Galon',akun:'6400',debit:27000,kredit:0});
 T.afterAccess();S.company='CV Uji Coba';S.bktYm='2026-11';location.hash='#buktikas';
 const M=T.buktiBuild('Masuk','2026-11'),K=T.buktiBuild('Keluar','2026-11');
 return{m:M.map(v=>v.no+'|'+v.lines.length+'|'+v.total),k:K.map(v=>v.no+'|'+v.alat+'|'+v.lines.length+'|'+v.lanjut),kb:K.find(v=>v.alat==='BCA').lines[0].perk,
  mp:T.buktiPagesHtml(M,'Masuk').split('class="pg"').length-1,kp:T.buktiPagesHtml(K,'Keluar').split('class="pg"').length-1,
  htmlM:'<!doctype html><meta charset=utf-8><style>*{box-sizing:border-box}body{font:12px Arial;margin:0}'+T.buktiCss('Masuk')+'</style>'+T.buktiPagesHtml(M,'Masuk'),html:'<!doctype html><meta charset=utf-8><style>*{box-sizing:border-box}body{font:12px Arial;margin:0}'+T.buktiCss('Keluar')+'</style>'+T.buktiPagesHtml(K,'Keluar')}});
console.log('BKM',JSON.stringify(info.m));console.log('BKK',JSON.stringify(info.k));
console.log('perkiraan BKK dari jurnal',info.kb,'| halaman BKM',info.mp,'| halaman BKK',info.kp);
await pg.waitForTimeout(600);
console.log('tab tampil',await pg.evaluate(()=>/Cetak semua BKM/.test(document.getElementById('view').innerText)));
await pg.selectOption('#bktRek','BCA');await pg.waitForTimeout(300);
console.log('filter BCA: tombol cetak',await pg.locator('[data-act="bkt-print"]').count());
const p2=await b.newPage();await p2.setContent(info.html);await p2.pdf({path:SP+'bukti-kas.pdf',format:'A4',printBackground:true,preferCSSPageSize:true});
await p2.screenshot({path:SP+'bukti-kas.png',fullPage:true});await p2.setContent(info.htmlM);await p2.pdf({path:SP+'bukti-kas-bkm.pdf',format:'A4',preferCSSPageSize:true});await p2.screenshot({path:SP+'bukti-kas-bkm.png',fullPage:true});
console.log('ERR',errs.join('|')||'none');await b.close()})();
