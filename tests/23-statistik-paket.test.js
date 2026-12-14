const {chromium}=require('playwright');const SP=__dirname+'/';
(async()=>{const b=await chromium.launch();const errs=[];
async function open(theme,w){
  const ctx=await b.newContext({viewport:{width:w,height:900}});
  await ctx.addInitScript(t=>{try{localStorage.setItem('dasbor.theme',t);localStorage.removeItem('dasbor.psx')}catch(e){}},theme);
  const pg=await ctx.newPage();pg.on('pageerror',e=>errs.push(e.message));
  await pg.route('**/script.google.com/**',r=>r.abort());await pg.route('**/fonts.*/**',r=>r.abort());
  await pg.goto('file://'+SP+'test.html');await pg.waitForTimeout(800);
  await pg.evaluate(()=>{const T=window.__T,S=T.S;S.data=Object.assign({},S.data,T.genData(new Date(),31337));S.data.akun=T.defaultAkun();S.data.pengguna=[{nama:'Admin',userId:'admin',peran:'Admin',akses:'',mode:'Edit',aktif:'Ya',sandi:'demo'}];S.who={u:'admin'};T.afterAccess();location.hash='#pkdash'});
  await pg.waitForTimeout(800);return pg}
let pg=await open('light',1400);
console.log('judul',await pg.locator('.psx-top h1').innerText());
console.log('centang',await pg.locator('.psx-ck').count(),'kartu',await pg.locator('.psx-card').count());
console.log('strip',await pg.locator('.psx-strip').count(),'status sel',await pg.locator('.psx-st').count());
await pg.selectOption('#per',{index:0}).catch(()=>{});
const txt=await pg.locator('.psx').innerText();console.log('NaN/undefined:',/NaN|undefined|Infinity/.test(txt));
console.log('ada Ringkasan',/Total Pengiriman/.test(txt),'Seller',/Ekspedisi Terbaik/.test(txt),'Customer',/Pelanggan Aktif/.test(txt),'Retur',/Gagal Antar/.test(txt));
await pg.screenshot({path:SP+'psx_light.png',fullPage:true});
await pg.click('.psx-ck[data-k=sell]');await pg.waitForTimeout(300);
console.log('seller disembunyikan',await pg.locator('#psx-sell').count()===0,'sisa kartu',await pg.locator('.psx-card').count());
await pg.click('.psx-ck[data-k=ring]');await pg.click('.psx-ck[data-k=retur]');await pg.click('.psx-ck[data-k=cust]');await pg.waitForTimeout(300);
console.log('semua off ->',(await pg.locator('.psx-card .empty').first().innerText()).slice(0,40));
await pg.click('.psx-ck[data-k=cust]');await pg.waitForTimeout(300);console.log('cust kembali',await pg.locator('#psx-cust').count());
const ov=await pg.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2);console.log('scroll horizontal 1400',ov);
await pg.close();
pg=await open('dark',1400);await pg.screenshot({path:SP+'psx_dark.png',fullPage:true});
await pg.close();
pg=await open('light',420);console.log('scroll horizontal 420',await pg.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2));await pg.screenshot({path:SP+'psx_mobile.png',fullPage:true});
console.log('ERR',errs.join('|')||'none');await b.close()})();
