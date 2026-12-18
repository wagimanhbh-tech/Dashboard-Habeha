const {chromium}=require('playwright');const SP=__dirname+'/';
(async()=>{const b=await chromium.launch();const errs=[];
const pg=await b.newPage({viewport:{width:1300,height:900}});pg.on('pageerror',e=>errs.push(e.message));
const calls=[];
await pg.route('**/fonts.*/**',r=>r.abort());await pg.route('https://script.google.com/**',r=>r.abort());
await pg.route('https://hfauegzslitcvkptvcek.supabase.co/**',async r=>{const q=JSON.parse(r.request().postData()||'{}').req||{};calls.push(q.tool);
  let out={ok:true,payload:{}};
  if(q.tool==='cadangan_daftar')out={ok:true,payload:{list:[{tgl:'2026-12-18',label:'harian',sheets:12,baris:340,dibuat:'2026-12-18T07:00:00Z'},{tgl:'2026-12-17',label:'manual-1030',sheets:12,baris:300,dibuat:'2026-12-17T03:00:00Z'}]}};
  if(q.tool==='get_version')out={ok:true,payload:{ver:{},upd:{},rows:{},secure:false}};
  if(q.tool==='batch')out={ok:true,payload:{ver:{},upd:{},read:null}};
  await r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(out)})});
await pg.goto('file://'+SP+'test.html');await pg.waitForTimeout(800);
await pg.evaluate(()=>{const T=window.__T,S=T.S;S.data=Object.assign({},S.data,T.genData(new Date(),31337));S.data.akun=T.defaultAkun();S.data.pengguna=[{nama:'Febri Kusuma Wardana',userId:'febri',peran:'Manager Operasional',akses:'',mode:'Edit',aktif:'Ya',sandi:'demo'},{nama:'A',userId:'admin',peran:'Admin',akses:'',mode:'Edit',aktif:'Ya',sandi:'demo'}];S.who={u:'admin'};try{localStorage.setItem('dasbor.tour.admin','1')}catch(e){}T.afterAccess();
 S.demo=false;S.sheetId='apps';S.noBatch=false;S.conn={state:'ok',at:new Date()};S.title='Database Dashboard Perusahaan';S.apps={url:'https://hfauegzslitcvkptvcek.supabase.co',key:'k'};S.idx={Agenda:{no:0,tgl:1,jam:2,judul:3,jenis:4,ket:5,pemilik:6,ingat:7,prio:8,status:9}};S.titleMap={Agenda:'Agenda'};
 location.hash='#agenda'});
await pg.waitForTimeout(800);
// 1) Simpan saat muat data latar berjalan: harus menunggu lalu tersimpan, bukan diam
await pg.evaluate(()=>{window.__T.S.busy=true;setTimeout(()=>{window.__T.S.busy=false},600)});
const n0=await pg.evaluate(()=>window.__T.S.data.agenda.length);
await pg.fill('#agJudul','Rapat tunggu');
await pg.evaluate(()=>document.getElementById('agForm').requestSubmit());
await pg.waitForTimeout(250);
const mid=await pg.evaluate(()=>({n:window.__T.S.data.agenda.length,msg:(document.querySelector('[data-for=agForm]')||{}).textContent}));
console.log('menunggu (belum bertambah):',mid.n===n0,'| pesan:',mid.msg);
await pg.waitForTimeout(2500);
const n2=await pg.evaluate(()=>window.__T.S.data.agenda.length);
console.log('tersimpan (batch dikirim):',calls.includes('batch'));
// 2) watchdog
await pg.evaluate(()=>{const S=window.__T.S;S.busy=true;S._busyAt=Date.now()-100000});
await pg.waitForTimeout(5600);
console.log('watchdog melepas busy:',await pg.evaluate(()=>window.__T.S.busy===false));
// 3) kartu cadangan
await pg.evaluate(()=>{location.hash='#setbackup'});await pg.waitForTimeout(1500);
console.log('tab',await pg.evaluate(()=>window.__T.S.tab+' '+location.hash));const txt=await pg.evaluate(()=>document.body.innerText);
console.log('kartu cadangan:',/Cadangan otomatis \(Supabase\)/.test(txt),'| daftar:',/Otomatis harian/.test(txt)&&/Manual/.test(txt));
await pg.evaluate(()=>{window.confirm=()=>true});
await pg.evaluate(()=>document.querySelector('[data-act="cad-pulih"]').click());await pg.waitForTimeout(800);
console.log('pulihkan dipanggil:',calls.includes('cadangan_pulihkan'));
// 4) header proporsional
await pg.evaluate(()=>{const S=window.__T.S;S.who={u:'febri'};window.__T.afterAccess();window.__T.renderAll()});
await pg.waitForTimeout(300);
const hdr=await pg.evaluate(()=>{const h=e=>{const x=document.querySelector(e);return x?Math.round(x.getBoundingClientRect().height):null};return{chip:h('#srcChip .chip'),btn:h('#btnRefresh'),user:h('#userChip'),w:Math.round((document.querySelector('#userChip')||{getBoundingClientRect:()=>({width:0})}).getBoundingClientRect().width)}});
console.log('tinggi header',JSON.stringify(hdr));
console.log('ERR',errs.join('|')||'none');await b.close()})();
