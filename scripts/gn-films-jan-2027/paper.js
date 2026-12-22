const {chromium}=require('playwright');
const P='file:///home/user/scottbrianmcdonough-hue/cbh-films/public';
// 1000 units = paper width; start line at HEAD; PITCH a row, one row = US$12
const HEAD=560,PITCH=56;
const page=(h1,amt,rows,hero)=>{let s='';const n=rows-9;let r=7;const rnd=()=>{r=(r*16807)%2147483647;return r/2147483647};
for(let i=0;i<n;i++){const y=HEAD+8+i*PITCH;const a=250+rnd()*330,b=70+rnd()*60;s+=`<i style="top:${y}px;left:80px;width:${a}px"></i><i style="top:${y}px;right:80px;width:${b}px"></i>`}
const ty=HEAD+n*PITCH;
return `<style>@font-face{font-family:CG;font-weight:300 700;src:url(${P}/fonts/CormorantGaramond.woff2)}@font-face{font-family:OS;font-weight:300 800;src:url(${P}/fonts/OpenSans.woff2)}
body{margin:0;width:1000px;height:${HEAD+rows*PITCH}px;background:#fbfaf5;position:relative;overflow:hidden;color:#0c1d29}
i{position:absolute;height:20px;border-radius:4px;background:#66737d}
.h{position:absolute;left:76px;top:74px;font:700 150px/.94 CG;letter-spacing:-.01em;white-space:pre}
.s{position:absolute;left:80px;top:416px;font:600 50px OS;color:#33444f}
.r{position:absolute;left:80px;right:80px;border-top:5px dashed #152C3D}
.t{position:absolute;left:${hero?44:80}px;right:${hero?44:80}px;top:${ty+24}px;height:${9*PITCH-96}px;${hero?'background:#eef2cd;border:9px solid #AFBD37;border-radius:26px;box-sizing:border-box;':''}}
.a{position:absolute;left:${hero?26:-6}px;top:${hero?-32:-22}px;height:${9*PITCH-96}px;display:flex;align-items:center;font:700 418px/1 CG;font-variant-numeric:lining-nums;letter-spacing:-.02em}
</style><div class=h>${h1}</div><div class=s>Average across 20 markets</div><div class=r style="top:${HEAD-26}px"></div>${s}<div class=r style="top:${ty}px"></div><div class=t><div class=a>${amt}</div></div>`};
(async()=>{const b=await chromium.launch();for(const [n,h,a,r,x] of [['ota','Online\ntravel agent','€276',26,0],['own','Hotel’s own\nwebsite','€457',43,1]]){const p=await b.newPage({viewport:{width:1000,height:HEAD+r*PITCH},deviceScaleFactor:1.6});require('fs').writeFileSync(n+'.html','<!doctype html><meta charset=utf-8>'+page(h,a,r,x));await p.goto('file://'+process.cwd()+'/'+n+'.html');await p.waitForTimeout(300);await p.screenshot({path:'tex/'+n+'.png'})}await b.close()})()
