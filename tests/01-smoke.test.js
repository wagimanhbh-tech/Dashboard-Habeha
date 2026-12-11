const {chromium}=require('playwright');const SP=__dirname+'/';
(async()=>{
const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1300,height:1200}});
const errs=[];pg.on('pageerror',e=>errs.push('PE '+e.message));pg.on('console',m=>{if(m.type()==='error'&&!/Failed to load/.test(m.text()))errs.push('CE '+m.text().slice(0,200))});
await pg.route('**/script.google.com/**',r=>r.abort());
await pg.goto('file://'+SP+'test.html');await pg.waitForTimeout(800);
await pg.evaluate(()=>{const T=window.__T,S=T.S;S.data=Object.assign({},S.data,T.genData(new Date(),31337));S.data.akun=T.defaultAkun();S.data.pengguna=[{nama:'Admin',userId:'admin',peran:'Admin',akses:'',mode:'Edit',aktif:'Ya',sandi:'demo'}];S.who={u:'admin'};S.period='tahun';T.afterAccess()});
const tabs=await pg.evaluate(()=>[...new Set([...document.querySelectorAll('[href^="#"],[data-tab]')].map(e=>(e.dataset.tab||e.getAttribute('href').slice(1))).filter(Boolean))]);
let n=0;for(const t of tabs){await pg.evaluate(h=>{location.hash='#'+h},t);await pg.waitForTimeout(120);n++}
console.log('tabs',n,'ERR',errs.join('\n')||'none');
await pg.evaluate(()=>{location.hash='#saldoiklan'});await pg.waitForTimeout(400);await pg.screenshot({path:SP+'sa3.png',fullPage:true});
await b.close()})();
