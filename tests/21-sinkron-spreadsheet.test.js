const {chromium}=require('playwright');const SP=__dirname+'/';
let users=[['Adi','','','Admin','','Edit','Ya','adi','x']];let nCall=0;
(async()=>{const b=await chromium.launch();const errs=[];
const ctx=await b.newContext({viewport:{width:1300,height:900}});
await ctx.addInitScript(()=>{try{localStorage.setItem('dasbor.apps',JSON.stringify({url:'https://script.google.com/macros/s/x/exec',key:''}))}catch(e){}});
const pg=await ctx.newPage();pg.on('pageerror',e=>errs.push(e.message));
await pg.route('**/fonts.*/**',r=>r.abort());
await pg.route('**/script.google.com/**',async r=>{
 const q=JSON.parse(r.request().postData()||'{}');
 const ok=p=>r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(p)});
 if(r.request().method()==='OPTIONS')return r.fulfill({status:200,headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*'}});
 if(q.tool==='get_version')return ok({ok:true,payload:{ver:{Pengguna:1},upd:{},rows:{},secure:false}});
 if(q.tool==='get_many'){nCall++;return ok({ok:true,payload:{title:'Tes',titles:['Pengguna'],values:q.input.ranges.map(a=>a.startsWith('Pengguna')?[['Nama','Email','ID Claude','Peran','Akses','Mode','Aktif','User ID','Sandi']].concat(users):null)}})}
 return ok({ok:true,payload:{}});
});
await pg.goto('file://'+SP+'test.html');await pg.waitForTimeout(1800);
console.log('awal',await pg.evaluate(()=>window.__T.S.conn.state),await pg.evaluate(()=>window.__T.S.data.pengguna.length));
users.push(['Budi','','','Staff','','Edit','Ya','budi','x']);   // edit langsung di spreadsheet, tanpa pemicu versi
await pg.evaluate(()=>{window.__T.S.lastFull=0;window.dispatchEvent(new Event('focus'))});await pg.waitForTimeout(2500);
console.log('setelah fokus kembali',await pg.evaluate(()=>window.__T.S.data.pengguna.length),'toast',await pg.evaluate(()=>/spreadsheet/.test(document.body.innerText)));
console.log('ERR',errs.join('|')||'none');await b.close()})();
