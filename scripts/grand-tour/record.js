// Plays the game with an autopilot at a fixed 30 fps step and saves every canvas frame plus the state behind it.
// node record.js (CBH: rec.html -> /dev/shm/gt) or node record.js gn (rec-gn.html -> /dev/shm/gt-gn)
const {chromium}=require('playwright');const fs=require('fs');
const GN=process.argv[2]==='gn',REC=GN?'rec-gn.html':'rec.html',OUT=GN?'/dev/shm/gt-gn':'/dev/shm/gt';fs.mkdirSync(OUT+'/frames',{recursive:true});
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:780}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.addInitScript(()=>{window.__REC=1});
await p.goto('file://'+__dirname+'/'+REC);await p.waitForTimeout(1500);
await p.evaluate(()=>{__G.start();
 window.__bot=()=>{const S=__G.S,L=__G.LANES,sp=S.speed;let best=null;
  const score=L.map(ly=>{let danger=99,keys=0;
   for(const it of S.items){const w=it.w||__G.sprite(it.t).width;
    for(let t=0;t<=1.1;t+=.05){const ix=it.x+(it.vx||0)*t,iy=it.y+(it.vy||0)*t,cx=S.x+40+sp*t;
     if(cx+22>ix+1&&cx+2<ix+w-1&&Math.abs(ly-iy)<10){if(it.t==='key'||it.t==='tea')keys++;else danger=Math.min(danger,t);break}}}
   return {ly,danger,keys}});
  for(const c of score){const v=(c.danger<1.1?-100+c.danger*50:0)+c.keys*3-Math.abs(c.ly-S.y)*.05;if(!best||v>best.v)best={...c,v}}
  __G.target=best.ly};});
let f=0,atStop=0;const log=[];
while(f<9000){
 const st=await p.evaluate((atStop)=>{const S=__G.S;if(S.lives<=1&&S.inv<=0)S.lives=2;__bot();if(S.stop>=0&&atStop>90&&__G.skipStop)__G.skipStop();__G.step(1/30);
  const onscreen=[...new Set(S.items.filter(i=>i.x-S.x>-20&&i.x-S.x<__G.W).map(i=>i.t))];
  return {d:document.querySelector('canvas').toDataURL('image/png'),x:Math.round(S.x),stage:S.stage,pause:+S.pause.toFixed(2),stop:S.stop,score:Math.floor(S.score),keys:S.keys,lives:S.lives,inv:+S.inv.toFixed(2),mode:__G.mode,on:onscreen,done:S.done}},atStop);
 atStop=st.stop>=0?atStop+1:0;
 fs.writeFileSync(OUT+'/frames/f'+String(f).padStart(5,'0')+'.png',Buffer.from(st.d.split(',')[1],'base64'));
 delete st.d;log.push(st);f++;
 if(st.mode==='over')break;}
fs.writeFileSync(OUT+'/log.json',JSON.stringify(log));console.log(f,errs,log[log.length-1]);await b.close()})();
