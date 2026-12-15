const {chromium}=require('playwright');const SP=__dirname+'/';
(async()=>{const b=await chromium.launch();const errs=[];
async function run(peran){
  const pg=await b.newPage({viewport:{width:1300,height:1100}});pg.on('pageerror',e=>errs.push(e.message));
  await pg.route('**/script.google.com/**',r=>r.abort());await pg.route('**/fonts.*/**',r=>r.abort());
  await pg.goto('file://'+SP+'test.html');await pg.waitForTimeout(800);
  await pg.evaluate(p=>{const T=window.__T,S=T.S;S.data=Object.assign({},S.data,T.genData(new Date(),31337));S.data.akun=T.defaultAkun();S.data.pengguna=[{nama:'Admin',userId:'admin',peran:p,akses:'',mode:'Edit',aktif:'Ya',sandi:'demo'}];S.who={u:'admin'};T.afterAccess();location.hash='#umum'},peran);
  await pg.waitForTimeout(800);
  const m=await pg.evaluate(()=>[].map.call(document.querySelectorAll('#groups a span'),s=>s.textContent).slice(-4).join(' | '));
  await pg.close();return m}
console.log('Admin       :',await run('Admin'));
console.log('"admin " kecil:',await run(' admin '));
console.log('Staf Finance :',await run('Staf Finance'));
console.log('ERR',errs.join('|')||'none');await b.close()})();
