const {chromium}=require('playwright');const SP=__dirname+'/';
(async()=>{const b=await chromium.launch();const errs=[];
const pg=await b.newPage({viewport:{width:1300,height:900}});pg.on('pageerror',e=>errs.push(e.message));
await pg.route('**/script.google.com/**',r=>r.abort());await pg.route('**/fonts.*/**',r=>r.abort());
await pg.goto('file://'+SP+'test.html');await pg.waitForTimeout(800);
await pg.evaluate(()=>{const T=window.__T,S=T.S;S.data=Object.assign({},S.data,T.genData(new Date(),31337));S.data.akun=T.defaultAkun();S.data.pengguna=[{nama:'Admin',userId:'admin',peran:'Admin',akses:'',mode:'Edit',aktif:'Ya',sandi:'demo'}];S.who={u:'admin'};S.period='semua';try{localStorage.setItem('dasbor.tour.admin','1')}catch(e){}T.afterAccess();location.hash='#laporan'});
pg.on('dialog',d=>d.accept());
let ok=true;const chk=(n,c)=>{console.log(c?'OK ':'GAGAL',n);if(!c)ok=false};
const r=await pg.evaluate(()=>{const T=window.__T,D=T.S.data;D.penjualan[0].pelanggan='budi santoso';D.piutang.length&&(D.piutang[0].pelanggan='siti aminah');location.hash='#pkimpor';T.renderView();return{n:T.custScan().n,u:T.custUp('  budi   santoso ')}});
await pg.waitForTimeout(500);
chk('pemindai menemukan nama non-kapital dan custUp benar',r.n>=1&&r.u==='BUDI SANTOSO');
await pg.click('[data-act="cust-up"]');await pg.waitForTimeout(800);
const r2=await pg.evaluate(()=>window.__T.custScan().n);chk('semua kapital setelah tombol',r2===0);
/* data baru otomatis kapital */
await pg.evaluate(()=>{location.hash='#jual';window.__T.renderView()});
console.log(ok?'SEMUA OK':'ADA GAGAL');console.log('ERR',errs.join('|')||'none');await b.close()})();
