const {chromium}=require('playwright');const SP=__dirname+'/';
(async()=>{const b=await chromium.launch();const errs=[];
const pg=await b.newPage({viewport:{width:1300,height:900}});pg.on('pageerror',e=>errs.push(e.message));
await pg.route('**/script.google.com/**',r=>r.abort());await pg.route('**/fonts.*/**',r=>r.abort());
await pg.goto('file://'+SP+'test.html');await pg.waitForTimeout(800);
await pg.evaluate(()=>{const T=window.__T,S=T.S;S.data=Object.assign({},S.data,T.genData(new Date(),31337));S.data.akun=T.defaultAkun();S.data.pengguna=[{nama:'Admin',userId:'admin',peran:'Admin',akses:'',mode:'Edit',aktif:'Ya',sandi:'demo'}];S.who={u:'admin'};S.period='semua';try{localStorage.setItem('dasbor.tour.admin','1')}catch(e){}T.afterAccess();location.hash='#mpjurnal'});
await pg.waitForTimeout(800);
let ok=true;const chk=(n,c)=>{console.log(c?'OK ':'GAGAL',n);if(!c)ok=false};
const v=()=>pg.evaluate(()=>document.getElementById('view').innerText);
const bal=(pre)=>pg.evaluate(()=>{const J=window.__T.S.data.jurnal;let d=0,k=0;J.forEach(l=>{d+=l.debit;k+=l.kredit});return d===k});

await pg.evaluate(()=>{const S=window.__T.S;if(!S.data.mpc.length){const d=new Date();S.data.mpc=[{ch:'Shopee',toko:'Toko A',no:'X1',tgl:d.toISOString().slice(0,10),omzet:1000000,admin:80000,lain:70000,cair:850000,imp:'t',aff:20000,jr:''},{ch:'Shopee',toko:'Toko A',no:'X2',tgl:d.toISOString().slice(0,10),omzet:500000,admin:40000,lain:10000,cair:450000,imp:'t',aff:0,jr:''}]}S.data.mpc.forEach(x=>{x.jr='';if(x.aff===undefined)x.aff=0});S.period='semua';S.mj={mode:'penuh',ppn:'tanpa',stok:'0'};location.hash='#mpjurnal'});
await pg.evaluate(()=>{location.hash='#mpcair'});await pg.waitForTimeout(300);await pg.evaluate(()=>{location.hash='#mpjurnal'});await pg.waitForTimeout(600);
chk('halaman Jurnal Marketplace',/pencairan marketplace/i.test(await v()));
const e=await pg.evaluate(()=>{const m=window.__T.S.data.mpc;return{n:m.length,om:m.reduce((a,x)=>a+x.omzet,0),cair:m.reduce((a,x)=>a+x.cair,0),aff:m.reduce((a,x)=>a+(x.aff||0),0)}});
await pg.evaluate(()=>{document.getElementById('mpJurnalForm').requestSubmit()});await pg.waitForTimeout(1000);
const r=await pg.evaluate(()=>{const D=window.__T.S.data;const j=D.jurnal.filter(l=>D.mpc.some(x=>x.jr===l.no));const s=a=>j.filter(l=>l.akun===a).reduce((t,l)=>t+l.debit-l.kredit,0);return{marked:D.mpc.filter(x=>x.jr).length,n:D.mpc.length,d:j.reduce((a,l)=>a+l.debit,0),k:j.reduce((a,l)=>a+l.kredit,0),a1280:s('1280'),a4100:s('4100'),a6840:s('6840')}});console.log(JSON.stringify(e),JSON.stringify(r));
chk('semua baris ditandai terposting',r.marked===r.n);chk('jurnal seimbang',r.d===r.k&&r.d>0);
chk('Saldo Marketplace 1280 = dana cair',r.a1280===e.cair);chk('Penjualan 4100 = omzet',-r.a4100===e.om);chk('Komisi affiliate 6840 = '+e.aff,r.a6840===e.aff);
await pg.evaluate(()=>{location.hash='#mpjurnal'});await pg.waitForTimeout(500);
await pg.evaluate(()=>{document.getElementById('mpJurnalForm')&&document.getElementById('mpJurnalForm').requestSubmit()});await pg.waitForTimeout(500);
const n2=await pg.evaluate(()=>window.__T.S.data.jurnal.length);
await pg.fill('#mtJml','300000');await pg.evaluate(()=>{document.getElementById('mpTarikForm').requestSubmit()});await pg.waitForTimeout(900);
const t=await pg.evaluate(()=>{const D=window.__T.S.data;let b=0;D.jurnal.forEach(l=>{if(l.akun==='1280')b+=l.debit-l.kredit});return{b:b,n:D.jurnal.length}});
chk('penarikan mengurangi saldo 1280',t.b===e.cair-300000);chk('tidak posting ganda',n2<=t.n-2);
chk('Laba Rugi memuat beban marketplace',await pg.evaluate(()=>(()=>{const T=window.__T;return T.reportToCsv(T.buildReport('labarugi',T.S.data,T.repOpts('labarugi')))})().indexOf('Komisi Affiliate')>=0));
chk('semua jurnal seimbang',await bal());

console.log(ok?'SEMUA OK':'ADA GAGAL');console.log('ERR',errs.join('|')||'none');await b.close()})();
