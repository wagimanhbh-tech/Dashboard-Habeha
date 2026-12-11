const {chromium}=require('playwright');const SP=__dirname+'/';
(async()=>{const b=await chromium.launch();const errs=[];
const pg=await b.newPage({viewport:{width:1300,height:900}});pg.on('pageerror',e=>errs.push(e.message));
await pg.route('**/script.google.com/**',r=>r.abort());await pg.route('**/fonts.*/**',r=>r.abort());
await pg.goto('file://'+SP+'test.html');await pg.waitForTimeout(800);
await pg.evaluate(()=>{const T=window.__T,S=T.S;S.data=Object.assign({},S.data,T.genData(new Date(),31337));S.data.akun=T.defaultAkun();S.data.pengguna=[{nama:'Sari',userId:'sari',peran:'Staf Finance',akses:'finance,umum',mode:'Edit',aktif:'Ya',sandi:'demo'}];S.who={u:'sari'};S.period='bulan';T.afterAccess()});
await pg.click('#btnTour');await pg.waitForTimeout(300);
const t=async()=>pg.evaluate(()=>document.querySelector('#tourBox h2').textContent+' | '+document.querySelector('.tourk').textContent);
console.log(await t());
for(let i=0;i<8;i++){const nx=pg.locator('#tourBox [data-act=tour-next]');if(!await nx.count())break;await nx.click();console.log(await t())}
await pg.screenshot({path:SP+'tour.png'});
await pg.click('#tourBox [data-act=tour-x]');console.log('hidden',await pg.evaluate(()=>document.getElementById('tourBox').hidden),'seen',await pg.evaluate(()=>localStorage.getItem('dasbor.tour.sari')));
console.log('ERR',errs.join('|')||'none');await b.close()})();
