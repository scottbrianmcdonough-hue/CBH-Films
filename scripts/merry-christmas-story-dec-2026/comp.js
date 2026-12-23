// node comp.js srcdir outdir frames(a:b:step or list)
const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path');const [,,src,out,fr]=process.argv;
(async()=>{fs.mkdirSync(out,{recursive:true});const sv=http.createServer((q,r)=>{const p=path.join(__dirname,decodeURIComponent(q.url.split('?')[0]));fs.readFile(p,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':p.endsWith('html')?'text/html':p.endsWith('svg')?'image/svg+xml':p.endsWith('png')?'image/png':'application/octet-stream'});r.end(d)})}).listen(0);
const b=await chromium.launch(),pg=await b.newPage({viewport:{width:1080,height:1920}});pg.on('console',m=>console.log(m.text()));pg.on('pageerror',e=>console.log('ERR',e.message));await pg.goto(`http://localhost:${sv.address().port}/comp.html`);await pg.evaluate(()=>ready);
const have=fs.readdirSync(path.join(__dirname,src)).filter(f=>/^\d{4}\.png$/.test(f)).map(f=>+f.slice(0,4)).sort((a,b)=>a-b);
let L;if(fr.includes(':')){const [a,z,s]=fr.split(':').map(Number);L=[];for(let i=a;i<z;i+=s||1)L.push(i)}else L=fr.split(',').map(Number);
for(const f of [L[0],L[0],...L]){let lo=have.filter(h=>h<=f).pop()??have[0],hi=have.find(h=>h>=f)??lo;const m=hi>lo?(f-lo)/(hi-lo):0,u=n=>`${src}/${String(n).padStart(4,'0')}.png`;await pg.evaluate(([f,u,m,c])=>draw(f,u,m,c),[f,m>0?[u(lo),u(hi)]:[u(lo)],m,'clean/0215.png']);const d=await pg.evaluate(()=>c.toDataURL('image/jpeg',.97));fs.writeFileSync(`${out}/${String(f).padStart(4,'0')}.jpg`,Buffer.from(d.split(',')[1],'base64'))}
await b.close();sv.close()})();
