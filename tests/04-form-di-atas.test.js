const {chromium}=require('playwright');const SP=__dirname+'/';
(async()=>{const b=await chromium.launch();const errs=[];
const pg=await b.newPage({viewport:{width:1300,height:900}});pg.on('pageerror',e=>errs.push(e.message));
await pg.route('**/script.google.com/**',r=>r.abort());await pg.route('**/fonts.*/**',r=>r.abort());
await pg.goto('file://'+SP+'test.html');await pg.waitForTimeout(800);
await pg.evaluate(()=>{const T=window.__T,S=T.S;S.data=Object.assign({},S.data,T.genData(new Date(),31337));S.data.akun=T.defaultAkun();S.data.pengguna=[{nama:'Admin',userId:'admin',peran:'Admin',akses:'',mode:'Edit',aktif:'Ya',sandi:'demo'}];S.who={u:'admin'};S.period='semua';T.afterAccess()});
for(const h of ['kas','piutang','hutang','akun','pemasok','petty','agenda','saldoiklan','rekoncod','rekonbank','anggaran','budgetdiv','jurnalberulang','prakiraan','mpsemua','pkimpor','pkclaim','penagihan','opnjadwal','kalbisnis']){
 await pg.evaluate(h=>{location.hash='#'+h},h);await pg.waitForTimeout(350);
 const r=await pg.evaluate(()=>{const g=document.querySelector('#view > .grid');if(!g)return'nogrid';return Array.from(g.children).slice(0,4).map(e=>(e.tagName+'.'+(e.querySelector('form[data-form]')?'FORM':e.querySelector('input[type=file]')?'FILE':(e.querySelector('h2')?e.querySelector('h2').textContent.slice(0,22):e.className.slice(0,10))))).join(' | ')});
 console.log(h,'::',r)}
await pg.evaluate(()=>{location.hash='#kas'});await pg.waitForTimeout(400);await pg.screenshot({path:SP+'top_kas.png'});
console.log('ERR',errs.join('|')||'none');await b.close()})();
