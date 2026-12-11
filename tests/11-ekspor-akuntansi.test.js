const {chromium}=require('playwright');const SP=__dirname+'/';
(async()=>{const b=await chromium.launch();const errs=[];
const pg=await b.newPage({viewport:{width:1300,height:900},acceptDownloads:true});pg.on('pageerror',e=>errs.push(e.message));
await pg.route('**/script.google.com/**',r=>r.abort());await pg.route('**/fonts.*/**',r=>r.abort());
await pg.goto('file://'+SP+'test.html');await pg.waitForTimeout(800);
await pg.evaluate(()=>{const T=window.__T,S=T.S;S.data=Object.assign({},S.data,T.genData(new Date(),31337));S.data.akun=T.defaultAkun();S.data.pengguna=[{nama:'Admin',userId:'admin',peran:'Admin',akses:'',mode:'Edit',aktif:'Ya',sandi:'demo'}];S.who={u:'admin'};S.period='semua';T.afterAccess()});
// ekspor
await pg.evaluate(()=>{location.hash='#mdekspor'});await pg.waitForTimeout(500);
console.log('acx card',await pg.locator('text=Ekspor ke software akuntansi').count());
await pg.selectOption('#acxFmt','accurate');await pg.waitForTimeout(300);
console.log('rows text',await pg.locator('.sumline').filter({hasText:'baris jurnal'}).textContent());
const [dl]=await Promise.all([pg.waitForEvent('download',{timeout:4000}).catch(()=>null),pg.click('[data-act=acx][data-k=jurnal]')]);
if(dl){const p=await dl.path();const t=require('fs').readFileSync(p,'utf8');console.log('csv head:',t.split('\r\n').slice(0,3).join(' || '))}else console.log('no download event (toast?)',await pg.evaluate(()=>(document.querySelector('.toast')||{}).textContent));
// manifes
await pg.evaluate(()=>{location.hash='#fpcetak'});await pg.waitForTimeout(500);
console.log('btns',await pg.locator('[data-act=mf-label]').count(),await pg.locator('[data-act=mf-sj]').count());
const tg=await pg.evaluate(()=>{const S=window.__T.S;const p=S.data.pesanan.find(x=>x.resi);return p?p.tglKirim||p.tgl:null});
await pg.evaluate(()=>{window.print=()=>{}});
await pg.evaluate(()=>{const f=document.createElement('x')});
await pg.evaluate(()=>{const t=document.getElementById('mfTgl');})
const nList=await pg.evaluate(()=>{return document.querySelector('.sumline')?.textContent});console.log('sum',nList);
// pkg cek resi
await pg.evaluate(()=>{location.hash='#pklacak'});await pg.waitForTimeout(500);
console.log('cek resi links',await pg.locator('a:has-text("Cek di kurir")').count(),await pg.locator('a:has-text("Cek resi")').count());
console.log('ERR',errs.join('|')||'none');await b.close()})();
