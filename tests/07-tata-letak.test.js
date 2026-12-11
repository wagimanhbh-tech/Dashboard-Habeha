const {chromium}=require('playwright');const SP=__dirname+'/';
(async()=>{const b=await chromium.launch();const errs=[];
const pg=await b.newPage({viewport:{width:1578,height:900}});pg.on('pageerror',e=>errs.push(e.message));
await pg.route('**/script.google.com/**',r=>r.abort());await pg.route('**/fonts.*/**',r=>r.abort());
await pg.goto('file://'+SP+'test.html');await pg.waitForTimeout(800);
await pg.evaluate(()=>{const T=window.__T,S=T.S;S.data=Object.assign({},S.data,T.genData(new Date(),31337));S.data.akun=T.defaultAkun();S.data.pengguna=[{nama:'Admin',userId:'admin',peran:'Admin',akses:'',mode:'Edit',aktif:'Ya',sandi:'demo'}];S.who={u:'admin'};S.period='semua';T.afterAccess()});
const tabs=(()=>{const t=require('fs').readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');const a=t.indexOf('var GROUPS=['),b=t.indexOf('var TABS=',a);return (t.slice(a,b).match(/\['[a-z0-9]+',/g)||[]).map(x=>x.slice(2,-2))})();
const out=[];
for(const h of tabs){
 await pg.evaluate(h=>{location.hash='#'+h},h);await pg.waitForTimeout(250);
 const r=await pg.evaluate(()=>{const g=document.querySelector('#view > .grid');if(!g)return null;const gr=g.getBoundingClientRect();
  const k=Array.from(g.children).filter(e=>e.offsetHeight>0).map(e=>{const r=e.getBoundingClientRect();return{t:(e.querySelector('h2')||{}).textContent||e.className,x:r.left,r:r.right,y:Math.round(r.top),h:Math.round(r.height)}});
  const rows={};k.forEach(c=>{(rows[c.y]=rows[c.y]||[]).push(c)});
  const issues=[];
  // gap right of rows
  Object.values(rows).forEach(row=>{const mr=Math.max(...row.map(c=>c.r));if(gr.right-mr>40)issues.push('RIGHT-GAP '+Math.round(gr.right-mr)+' @'+row.map(c=>c.t.slice(0,18)).join('+'))});
  // tall mismatch: cards sharing top with heights ratio
  const ys=k.slice().sort((a,b)=>a.y-b.y);
  for(let i=0;i<k.length;i++)for(let j=i+1;j<k.length;j++){const a=k[i],c=k[j];if(a.x<c.r&&c.x<a.r)continue;const ov=Math.min(a.y+a.h,c.y+c.h)-Math.max(a.y,c.y);if(ov>0&&Math.abs(a.h-c.h)>250&&Math.min(a.h,c.h)>0&&Math.max(a.h,c.h)/Math.min(a.h,c.h)>2.2)issues.push('HEIGHT '+a.t.slice(0,16)+'('+a.h+') vs '+c.t.slice(0,16)+'('+c.h+')')}
  return issues});
 if(r&&r.length)out.push(h+': '+r.join(' ; '))}
console.log(tabs.length+' tabs');console.log(out.join('\n'));console.log('ERR',errs.join('|')||'none');await b.close()})();
