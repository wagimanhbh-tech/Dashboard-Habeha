const {chromium}=require('playwright');const SP=__dirname+'/';
(async()=>{const b=await chromium.launch();const errs=[];
const pg=await b.newPage({viewport:{width:1300,height:900}});pg.on('pageerror',e=>errs.push(e.message));
await pg.route('**/script.google.com/**',r=>r.abort());await pg.route('**/fonts.*/**',r=>r.abort());
await pg.goto('file://'+SP+'test.html');await pg.waitForTimeout(800);
await pg.evaluate(()=>{const T=window.__T,S=T.S;S.data=Object.assign({},S.data,T.genData(new Date(),31337));S.data.akun=T.defaultAkun();S.data.pengguna=[{nama:'Admin',userId:'admin',peran:'Admin',akses:'',mode:'Edit',aktif:'Ya',sandi:'demo'}];S.who={u:'admin'};S.period='semua';try{localStorage.setItem('dasbor.tour.admin','1')}catch(e){}T.afterAccess();location.hash='#jurnalbalik'});
await pg.waitForTimeout(800);
let ok=true;const chk=(n,c)=>{console.log(c?'OK ':'GAGAL',n);if(!c)ok=false};
const v=()=>pg.evaluate(()=>document.getElementById('view').innerText);
const bal=(pre)=>pg.evaluate(()=>{const J=window.__T.S.data.jurnal;let d=0,k=0;J.forEach(l=>{d+=l.debit;k+=l.kredit});return d===k});

chk('halaman Jurnal Pembalik',/Jurnal pembalik/i.test(await v()));
const ak=await pg.evaluate(()=>{const o=[...document.querySelectorAll('#jpDeb option')].map(x=>x.value).filter(Boolean);return{d:o.find(x=>/^6/.test(x)),k:o.find(x=>x==='2100')}});
await pg.fill('#jpTgl','2026-01-31');await pg.fill('#jpJml','1000000');await pg.selectOption('#jpDeb',ak.d);await pg.selectOption('#jpKre',ak.k);await pg.fill('#jpKet','Listrik Januari belum dibayar');
await pg.evaluate(()=>{document.getElementById('jpForm').requestSubmit()});await pg.waitForTimeout(900);
let r=await pg.evaluate(()=>{const J=window.__T.S.data.jurnal.filter(l=>/Listrik Januari/.test(l.ket));return{n:J.length,tg:[...new Set(J.map(l=>l.tgl.getFullYear()+'-'+String(l.tgl.getMonth()+1).padStart(2,'0')+'-'+String(l.tgl.getDate()).padStart(2,'0')))].join(','),no:[...new Set(J.map(l=>l.no))].length}});console.log(JSON.stringify(r));
chk('penyesuaian + pembalik otomatis (4 baris, 2 jurnal)',r.n===4&&r.no===2);chk('pembalik tanggal 1 Feb',/2026-02-01/.test(r.tg));
// netting
const net=await pg.evaluate(()=>{const J=window.__T.S.data.jurnal.filter(l=>/Listrik Januari/.test(l.ket));const m={};J.forEach(l=>{m[l.akun]=(m[l.akun]||0)+l.debit-l.kredit});return Object.values(m).every(x=>x===0)});chk('efek bersih nol setelah dibalik',net);
// balik manual
await pg.evaluate(()=>{location.hash='#jurnalbalik'});await pg.waitForTimeout(400);
const first=await pg.evaluate(()=>[...document.querySelectorAll('#jrNo option')].map(o=>o.value).filter(Boolean)[0]);
chk('ada jurnal yang bisa dibalik',!!first);
await pg.selectOption('#jrNo',first);await pg.fill('#jrTgl','2026-03-01');
const before=await pg.evaluate(()=>window.__T.S.data.jurnal.length);
await pg.evaluate(()=>{document.getElementById('jpRevForm').requestSubmit()});await pg.waitForTimeout(900);
const after=await pg.evaluate(()=>window.__T.S.data.jurnal.length);chk('pembalik manual dibuat',after>before);
await pg.evaluate(()=>{location.hash='#jurnalbalik'});await pg.waitForTimeout(400);
chk('tidak bisa dibalik dua kali',!(await pg.evaluate((f)=>[...document.querySelectorAll('#jrNo option')].some(o=>o.value===f),first)));
chk('semua jurnal seimbang',await bal());

console.log(ok?'SEMUA OK':'ADA GAGAL');console.log('ERR',errs.join('|')||'none');await b.close()})();
