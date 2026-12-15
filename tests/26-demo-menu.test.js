const {chromium}=require('playwright');const SP=__dirname+'/';
(async()=>{const b=await chromium.launch();const errs=[];
async function open(peran,akses,w){
  const pg=await b.newPage({viewport:{width:w||1300,height:900}});pg.on('pageerror',e=>errs.push(e.message));
  await pg.route('**/script.google.com/**',r=>r.abort());await pg.route('**/fonts.*/**',r=>r.abort());
  await pg.goto('file://'+SP+'test.html');await pg.waitForTimeout(800);
  await pg.evaluate(([p,a])=>{const T=window.__T,S=T.S;S.data=Object.assign({},S.data,T.genData(new Date(),31337));S.data.akun=T.defaultAkun();S.data.pengguna=[{nama:'Admin',userId:'admin',peran:'Admin',akses:'',mode:'Edit',aktif:'Ya',sandi:'demo'},{nama:'Sari',userId:'sari',peran:p,akses:a,mode:'Edit',aktif:'Ya',sandi:'demo'}];S.who={u:'sari'};try{localStorage.setItem('dasbor.tour.sari','1')}catch(e){}T.afterAccess();location.hash='#umum'},[peran,akses]);
  await pg.waitForTimeout(800);return pg}
let pg=await open('Staf Finance','finance/kas,finance/piutang,umum,warehouse/stokgudang');
await pg.click('#btnTour');await pg.waitForTimeout(300);await pg.click('#tourBox [data-act=demo-start]');await pg.waitForTimeout(500);
const info=()=>pg.evaluate(()=>document.querySelector('#demoBox .demo-top span').textContent+' | '+document.querySelector('#demoBox .demo-path').textContent+' | hash '+location.hash);
console.log('mulai',await info());
const seq=[];for(let i=0;i<60;i++){const t=await pg.evaluate(()=>document.querySelector('#demoBox .demo-path').textContent);seq.push(t);const bx=await pg.evaluate(()=>document.querySelector('#demoBox [data-act=demo-next]').textContent);if(bx==='Selesai')break;await pg.click('#demoBox [data-act=demo-next]');await pg.waitForTimeout(120)}
console.log('jumlah langkah',seq.length);console.log(seq.join(' // '));
console.log('tanpa deskripsi kosong:',await pg.evaluate(()=>[].every.call(document.querySelectorAll('#demoBox p'),p=>p.textContent.length>5)));
await pg.click('#demoBox [data-act=demo-next]');await pg.waitForTimeout(200);console.log('selesai -> tersembunyi',await pg.evaluate(()=>document.getElementById('demoBox').hidden));
await pg.click('#btnTour');await pg.click('#tourBox [data-act=demo-start]');await pg.waitForTimeout(400);
await pg.click('#demoBox [data-act=demo-skip]');await pg.waitForTimeout(300);console.log('menu berikutnya',await info());
await pg.screenshot({path:SP+'demo.png'});await pg.close();
// admin: Demo menu untuk akun Sari
pg=await open('Staf Finance','finance,umum');
await pg.evaluate(()=>{const S=window.__T.S;S.who={u:'admin'};window.__T.afterAccess();location.hash='#pengguna'});await pg.waitForTimeout(700);
const idx=await pg.evaluate(()=>window.__T.S.data.pengguna.findIndex(u=>u.userId==='sari'));
await pg.click('[data-act=as-demo][data-i="'+idx+'"]');await pg.waitForTimeout(600);
console.log('admin->demo akun Sari',await info(),'| banner pratinjau',await pg.locator('.banner.warn').count()>0);
const grp=await pg.evaluate(()=>[].map.call(document.querySelectorAll('#demoBox .demo-chip'),c=>c.textContent.trim()).join(', '));console.log('menu akun Sari:',grp);
pg.close();
pg=await open('Staf Finance','finance',420);await pg.click('#btnTour').catch(()=>{});
console.log('ERR',errs.join('|')||'none');await b.close()})();
