const {chromium}=require('playwright');const SP=__dirname+'/';
(async()=>{const b=await chromium.launch();const errs=[];
const pg=await b.newPage({viewport:{width:1300,height:900}});pg.on('pageerror',e=>errs.push(e.message));
await pg.route('**/script.google.com/**',r=>r.abort());await pg.route('**/fonts.*/**',r=>r.abort());
await pg.goto('file://'+SP+'test.html');await pg.waitForTimeout(800);
await pg.evaluate(()=>{const T=window.__T,S=T.S;S.data=Object.assign({},S.data,T.genData(new Date(),31337));S.data.akun=T.defaultAkun();S.data.pengguna=[{nama:'Admin',userId:'admin',peran:'Admin',akses:'',mode:'Edit',aktif:'Ya',sandi:'demo'}];S.who={u:'admin'};
 S.data.pajak.push({tgl:new Date(),jenis:'PPh Dipotong Pelanggan',masaB:11,masaT:2026,dasar:10000000,tarif:2,jumlah:200000,status:'Sudah Disetor',ket:'PT Sinar Mandiri, bukti potong 0012/BP/2026'});
 T.afterAccess();location.hash='#laporan'});
await pg.waitForTimeout(800);
const out=await pg.evaluate(()=>{const T=window.__T,S=T.S,r=[];
 ['ppnkeluar','ppnmasuk','ppnrekon','fakjualspt','fakbelispt','bpbeli','bpjual'].forEach(k=>{
  const o=Object.assign(T.repOpts(k),{from:null,to:new Date(Date.now()+864e5)});const rep=T.buildReport(k,S.data,o);
  const txt=JSON.stringify(rep.sections)+JSON.stringify(rep.kpis||[]);let pdf=0,csv=0;
  try{pdf=T.pdfFromReport(rep,{company:'X',printedAt:'',sign:{}}).length}catch(e){pdf='ERR '+e.message}
  try{csv=T.reportToCsv(rep,'X',[]).length}catch(e){csv='ERR '+e.message}
  r.push([k,rep.title,'sect='+rep.sections.length,'rows='+rep.sections.reduce((a,s)=>a+s.rows.length,0),'nan='+/NaN|undefined/.test(txt),'pdf='+pdf,'csv='+csv,'kpi='+JSON.stringify(rep.kpis||[])].join(' | '))});
 return r});
out.forEach(x=>console.log(x));
console.log('chip kelompok:',await pg.evaluate(()=>[].map.call(document.querySelectorAll('.rpt-chip'),c=>c.textContent.trim()).join(', ')));
console.log('optgroup:',await pg.evaluate(()=>[].map.call(document.querySelectorAll('#rptKind optgroup'),g=>g.label+'('+g.children.length+')').join(', ')));
await pg.click('.rpt-chip[data-g=Pajak]');await pg.waitForTimeout(300);
console.log('kartu Pajak terlihat:',await pg.evaluate(()=>[].filter.call(document.querySelectorAll('.rpt-card'),c=>!c.hidden).map(c=>c.querySelector('b').textContent).join(' | ')));
await pg.click('.rpt-card[data-k=ppnrekon]');await pg.waitForTimeout(500);
console.log('dipilih:',await pg.locator('.paper .rt').innerText(),'| select =',await pg.inputValue('#rptKind'));
await pg.fill('#rptQ','bukti potong');await pg.waitForTimeout(250);
console.log('cari "bukti potong":',await pg.evaluate(()=>[].filter.call(document.querySelectorAll('.rpt-card'),c=>!c.hidden).map(c=>c.querySelector('b').textContent).join(' | ')));
await pg.fill('#rptQ','zzzz');await pg.waitForTimeout(250);console.log('tidak ada ->',await pg.locator('.rpt-none').isVisible());
await pg.fill('#rptQ','');await pg.click('.rpt-card[data-k=bpjual]').catch(()=>{});
await pg.fill('#rptQ','penjualan');await pg.waitForTimeout(200);
await pg.screenshot({path:SP+'katalog.png',fullPage:false});
await pg.fill('#rptQ','');await pg.selectOption('#rptKind','ppnrekon');await pg.waitForTimeout(400);
await pg.locator('.paper').screenshot({path:SP+'lap_rekon.png'});
console.log('ERR',errs.join('|')||'none');await b.close()})();
