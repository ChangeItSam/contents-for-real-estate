import { Miniflare } from 'miniflare';
import fs from 'fs'; const SRC=fs.readFileSync('/home/claude/repo/worker/index.js','utf8');
import http from 'http';
let last = null;
const TOK='aaaaaaaaaaaaaaaaaaaaaaaa1', TOK2='bbbbbbbbbbbbbbbbbbbbbbbb2';
const full={_at:1000,money:{inc:[{n:'Salary',v:25000}]},port:{assets:[{n:'Flat',v:900000}]},cal:[{t:'Rent'}],goal:{text:'Earn 600K',amt:600000,year:2027}};
const srv=http.createServer((q,r)=>{let b='';q.on('data',c=>b+=c);q.on('end',()=>{const p=Object.fromEntries(new URLSearchParams(b));let o={ok:false};
  if(p.a==='pl_load'&&p.t==='dddddddddddddddddddddddd4')o={ok:true,s:{t:p.t,name:'Adm',em:'adm@x.com',admin:true,d:full,st:{}}};
  if(p.a==='pl_load'&&(p.t===TOK||p.t===TOK2))o={ok:true,s:{t:p.t,name:'T',em:p.t===TOK?'a@x.com':'b@x.com',d:full,st:{}}};
  if(p.a==='pl_save'){last=p;o={ok:true}}
  if(p.a==='pl_login'&&p.password==='goodpass1'){const nt=p.rot==='1'?'cccccccccccccccccccccccc3':TOK;o={ok:true,s:{t:nt,name:'T',em:'a@x.com',d:{},st:{}}};if(nt!==TOK)o.s.prev=TOK}
  r.setHeader('content-type','application/json');r.end(JSON.stringify(o))})}).listen(9911);
const mf=new Miniflare({modules:true,script:SRC,d1Databases:['DB'],bindings:{PL_API_TEST:'http://127.0.0.1:9911/',PL_ENC_KEY:'unit-test-key-only-0123456789abcdef'},compatibilityDate:'2024-09-01'});
const post=async(path,body,form)=>{const r=await mf.dispatchFetch('http://localhost'+path,{method:'POST',headers:{'content-type':form?'application/x-www-form-urlencoded':'application/json'},body:form?new URLSearchParams(body).toString():JSON.stringify(body)});return [r.status,await r.json().catch(()=>null)]};
const out=(n,ok,extra)=>console.log((ok?'PASS':'FAIL')+' | '+n+(extra?' | '+extra:''));
let [st,j]=await post('/api/pl/acct',{a:'pl_load',t:TOK},1); out('first load copies from sheet',j&&j.ok&&j.s.d.money);
const db=await mf.getD1Database('DB'); let row=await db.prepare('SELECT d FROM acct WHERE t=?1').bind(TOK).first();
out('stored encrypted in D1',String(row.d).startsWith('enc1:')&&!row.d.includes('Salary'),String(row.d).slice(0,12));
await db.prepare('UPDATE acct SET sync_at=0 WHERE t=?1').bind(TOK).run();
const nd=JSON.stringify({...full,_at:2000,money:{inc:[{n:'Salary',v:30000}]}});
[st,j]=await post('/api/pl/acct',{a:'pl_save',t:TOK,d:nd,level:'L',stage:'S',goal:'G',sum:'x'},1); out('save ok',j&&j.ok);
await new Promise(r=>setTimeout(r,1500));
out('sheet got login-only copy',last&&!/Salary|money|port|900000|600000/.test(last.d)&&/Rent/.test(last.d),last&&last.d);
row=await db.prepare('SELECT d FROM acct WHERE t=?1').bind(TOK).first(); out('saved encrypted',String(row.d).startsWith('enc1:'));
[st,j]=await post('/api/pl/acct',{a:'pl_load',t:TOK},1); out('load decrypts newest',j&&j.ok&&j.s.d.money.inc[0].v===30000);
// community
[st,j]=await post('/api/pl/buddy',{uid:'abcdefghijkm2345',name:'A',lv:2}); out('buddy without login refused',st===403,String(st));
await post('/api/pl/acct',{a:'pl_load',t:TOK2},1);
[st,j]=await post('/api/pl/buddy',{uid:'abcdefghijkm2345',name:'A',lv:2,t:TOK}); out('buddy with login ok',j&&j.ok,String(st));
[st,j]=await post('/api/pl/buddy',{uid:'abcdefghijkm2345',off:1,t:TOK2}); out("another member can't remove it",st===403,String(st));
[st,j]=await post('/api/pl/buddy',{uid:'abcdefghijkm2345',off:1,t:TOK}); out('owner can remove it',j&&j.ok);
[st,j]=await post('/api/pl/ch',{uid:'abcdefghijkm2345',ym:'2026-12',days:3,t:TOK}); out('challenge with login ok',j&&j.ok);
[st,j]=await post('/api/pl/ch',{uid:'abcdefghijkm2345',ym:'2026-12',days:30,t:TOK2}); out("challenge: another member can't overwrite",st===403,String(st));
[st,j]=await post('/api/pl/wins',{uid:'abcdefghijkm2345',text:'Closed a deal'}); out('win without login refused',st===403);
[st,j]=await post('/api/pl/report',{kind:'buddy',ref:'x',why:'spam'}); out('report without login refused',st===403);
// M6: the server's clock stamps saves
{ const fut=JSON.stringify({v:1,_at:Date.now()+400*864e5,goal:{text:'Phone with a wrong date'}});
  let [s1,a1]=await post('/api/pl/acct',{a:'pl_save',t:TOK2,d:fut},1);
  let [s2,a2]=await post('/api/pl/acct',{a:'pl_save',t:TOK2,d:JSON.stringify({v:1,_at:5,goal:{text:'Newer edit'}})},1);
  out('save returns the server time, not the phone date',a1.ok&&Math.abs(a1.sat-Date.now())<6e4,String(a1.sat));
  out('a later save is always newer',a2.ok&&a2.sat>a1.sat);
  let [s3,a3]=await post('/api/pl/acct',{a:'pl_load',t:TOK2},1); out('loaded copy carries the server time',a3.ok&&a3.s.d._at===a2.sat&&a3.s.d.goal.text==='Newer edit'); }
// yearly archive
{ let [a,b]=await post('/api/pl/acct',{a:'pl_arc_put',t:TOK2,yr:'2023',d:JSON.stringify({tx:[{d:'2023-03-02',v:50,c:'Food'}]})},1); out('archive saved',b.ok);
  let row=await db.prepare('SELECT d FROM acct_arc WHERE t=?1 AND yr=?2').bind(TOK2,'2023').first(); out('archive encrypted',String(row.d).startsWith('enc1:')&&!row.d.includes('Food'));
  [a,b]=await post('/api/pl/acct',{a:'pl_arc_get',t:TOK2,yr:'2023'},1); out('archive loads back',b.ok&&b.d.tx[0].v===50);
  [a,b]=await post('/api/pl/acct',{a:'pl_arc_get',t:TOK,yr:'2023'},1); out("another member can't read it",!(b.ok&&b.d),JSON.stringify(b).slice(0,40));
  [a,b]=await post('/api/pl/acct',{a:'pl_arc_get',t:'zzzzzzzzzzzzzzzzzzzzzzzz9',yr:'2023'},1); out('unknown login refused',b.err==='auth'); }
// L3: company login doesn't reveal which emails are managers
{ let [a,b]=await post('/api/pl/co',{act:'mlogin',em:'nobody@x.com',pw:'whatever1'}); out('unknown company email gets the same answer as a wrong password',b.err==='login',JSON.stringify(b)); }
// shared parameters
{ let [a,b]=await post('/api/pl/params',{t:TOK2,prof:'beauty',n:'Bridal bookings',ic:'👰',per:'m',u:'bookings',of:4}); out('own parameter shared',b.ok,JSON.stringify(b));
  [a,b]=await post('/api/pl/params',{t:TOK2,prof:'beauty',n:'Call me on 0501234567',per:'w'}); out('phone numbers refused',b.err==='name');
  [a,b]=await post('/api/pl/params',{prof:'beauty',n:'Spam'}); out('needs a login',a===403);
  let r=await mf.dispatchFetch('http://localhost/api/pl/params?prof=beauty'); let j=await r.json(); out('others see it',j.L.some(x=>x.n==='Bridal bookings'&&x.per==='m'),JSON.stringify(j).slice(0,120)); }
// H1: logins expire and renew
const salt='s1';const k=await import('crypto');
await db.prepare("UPDATE acct SET iss=?2 WHERE t=?1").bind(TOK,Date.now()-91*864e5).run();
[st,j]=await post('/api/pl/acct',{a:'pl_load',t:TOK},1); out('expired login refused (data kept)',j&&j.err==='expired', JSON.stringify(j).slice(0,60));
row=await db.prepare('SELECT d FROM acct WHERE t=?1').bind(TOK).first(); out('data still there',!!(row&&row.d));
const XT='ffffffffffffffffffffffff6';await db.prepare("INSERT INTO acct (t,em,iss) VALUES (?1,'f@x.com',?2)").bind(XT,Date.now()-91*864e5).run();
[st,j]=await post('/api/pl/buddy',{uid:'abcdefghijkm2346',name:'A',lv:2,t:XT}); out('expired token refused by community',st===403,String(st));
// password login through the sheet path (no hash in D1 yet) gives a new token and moves the data
[st,j]=await post('/api/pl/acct',{a:'pl_login',email:'a@x.com',password:'goodpass1',rot:'1'},1); out('login issues a new token',j&&j.ok&&j.s.t==='cccccccccccccccccccccccc3',JSON.stringify(j).slice(0,80));
[st,j]=await post('/api/pl/acct',{a:'pl_load',t:'cccccccccccccccccccccccc3'},1); out('data moved to the new token',j&&j.ok&&j.s.d&&j.s.d.money&&j.s.d.money.inc[0].v===30000);
row=await db.prepare('SELECT COUNT(*) AS n FROM acct WHERE t=?1').bind(TOK).first(); out('old token gone',row.n===0);
// admin GET with the token in a header
const AT='dddddddddddddddddddddddd4';await post('/api/pl/acct',{a:'pl_load',t:AT},1);
let ra=await mf.dispatchFetch('http://localhost/api/pl/admin',{headers:{'x-pl-t':AT}}); out('admin works with the token in a header',ra.status===200,String(ra.status));
const AT2='eeeeeeeeeeeeeeeeeeeeeeee5';await db.prepare("INSERT INTO acct (t,em,admin,iss) VALUES (?1,'e@x.com',1,?2)").bind(AT2,Date.now()-31*864e5).run();
ra=await mf.dispatchFetch('http://localhost/api/pl/admin',{headers:{'x-pl-t':AT2}}); out('admin login expires after 30 days',ra.status===403,String(ra.status));
// without key: behaves as before
const mf2=new Miniflare({modules:true,script:SRC,d1Databases:['DB'],bindings:{PL_API_TEST:'http://127.0.0.1:9911/'},compatibilityDate:'2024-09-01'});
let r2=await mf2.dispatchFetch('http://localhost/api/pl/acct',{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body:new URLSearchParams({a:'pl_load',t:TOK}).toString()});let j2=await r2.json();
const db2=await mf2.getD1Database('DB');const row2=await db2.prepare('SELECT d FROM acct WHERE t=?1').bind(TOK).first();
out('no key set: stored as before, still loads',j2.ok&&!String(row2.d).startsWith('enc1:'));
await mf.dispose();await mf2.dispose();srv.close();
