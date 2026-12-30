const {chromium}=require('playwright');const SP=__dirname+'/';
(async()=>{const b=await chromium.launch();const errs=[];
const pg=await b.newPage({viewport:{width:1300,height:900}});pg.on('pageerror',e=>errs.push(e.message));
await pg.route('**/script.google.com/**',r=>r.abort());await pg.route('**/fonts.*/**',r=>r.abort());
await pg.goto('file://'+SP+'test.html');await pg.waitForTimeout(800);
await pg.evaluate(()=>{const T=window.__T,S=T.S;S.data=Object.assign({},S.data,T.genData(new Date(),31337));S.data.akun=T.defaultAkun();S.data.pengguna=[{nama:'Admin',userId:'admin',peran:'Admin',akses:'',mode:'Edit',aktif:'Ya',sandi:'demo'}];S.who={u:'admin'};S.period='semua';try{localStorage.setItem('dasbor.tour.admin','1')}catch(e){}T.afterAccess();location.hash='#laporan'});
let ok=true;const chk=(n,c)=>{console.log(c?'OK ':'GAGAL',n);if(!c)ok=false};
const r=await pg.evaluate(()=>{const T=window.__T,S=T.S;S.rpt='lketap';T.renderView();const rep=T.buildReport('lketap',S.data,T.repOpts('lketap'));let pdf;try{pdf=T.pdfFromReport(rep,{company:'X',printedAt:'',sign:{}}).length}catch(e){pdf='ERR '+e.message}
 const txt=JSON.stringify(rep.sections);return{pdf,k:rep.kpis.map(x=>x[1]),n:rep.sections.length,kew:/Kewajiban/.test(txt),lia:/Liabilitas/i.test(txt),neraca:rep.sections[0].heading,html:document.querySelectorAll('.rkpis .rk').length,cat:/SAK ETAP/.test(txt),title:document.querySelector('.paper h2.rt').textContent}});
console.log(JSON.stringify(r));
chk('PDF ETAP terbentuk',typeof r.pdf==='number'&&r.pdf>3000);
chk('ikhtisar 4 kartu',r.k.length===4&&r.html===4);
chk('istilah kewajiban, bukan liabilitas',r.kew&&!r.lia);
chk('bagian pertama bernama Neraca',r.neraca==='Neraca');
chk('memuat catatan SAK ETAP',r.cat);
chk('judul laporan',/SAK ETAP/.test(r.title));
console.log(ok?'SEMUA OK':'ADA GAGAL');console.log('ERR',errs.join('|')||'none');await b.close()})();
