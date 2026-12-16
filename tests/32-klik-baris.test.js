const {chromium}=require('playwright');const SP=__dirname+'/';
(async()=>{const b=await chromium.launch();const errs=[];
const pg=await b.newPage({viewport:{width:1300,height:900}});pg.on('pageerror',e=>errs.push(e.message));
await pg.route('**/script.google.com/**',r=>r.abort());await pg.route('**/fonts.*/**',r=>r.abort());
await pg.goto('file://'+SP+'test.html');await pg.waitForTimeout(800);
await pg.evaluate(()=>{const T=window.__T,S=T.S;S.data=Object.assign({},S.data,T.genData(new Date(),31337));S.data.akun=T.defaultAkun();S.data.pengguna=[{nama:'Admin',userId:'admin',peran:'Admin',akses:'',mode:'Edit',aktif:'Ya',sandi:'demo'}];S.who={u:'admin'};try{localStorage.setItem('dasbor.tour.admin','1')}catch(e){}T.afterAccess();location.hash='#faktur'});
await pg.waitForTimeout(800);
await pg.evaluate(()=>{const b=[].find.call(document.querySelectorAll('[data-fp]'),x=>/masukan/i.test(x.textContent));if(b)b.click()});await pg.waitForTimeout(400);
const vis=async()=>pg.evaluate(()=>({ubah:[].filter.call(document.querySelectorAll('#view button'),b=>/^(Ubah|Form|Nota)$/.test(b.textContent.trim())&&b.offsetParent!==null).length,rows:document.querySelectorAll('#view tr.clk').length}));
console.log('faktur masuk',JSON.stringify(await vis()));
await pg.click('#view tr.clk td:nth-child(2)');await pg.waitForTimeout(400);
console.log('modal terbuka',await pg.locator('#editor .modal-card').isVisible(),'tombol cetak',await pg.locator('#editor [data-act=ed-print]').count(),'judul',await pg.locator('#edT').innerText());
await pg.click('#editor [data-act=ed-close]',{force:true}).catch(()=>{});await pg.evaluate(()=>{const c=document.querySelector('#editor [data-act=ed-close]:not(.modal-back)');if(c)c.click()});await pg.waitForTimeout(300);
for(const h of ['#kas','#faktur','#penjualan','#pembelian','#stok','#jurnal']){await pg.evaluate(x=>location.hash=x,h);await pg.waitForTimeout(500);console.log(h,JSON.stringify(await vis()))}
console.log('ERR',errs.join('|')||'none');await b.close()})();
