const {chromium}=require('playwright');const P='file:///home/user/scottbrianmcdonough-hue/cbh-films/public';
const bar=(w,h=13,c='#d5dbe0')=>`<i style="width:${w}px;height:${h}px;background:${c}"></i>`;
const card=(img,pos,a,b)=>`<div class=card><div class=ph style="background-image:url(${P}/campaigns/gn-key/hotels/${img}.jpg);background-position:${pos}"></div><div class=cx>${bar(a,17,'#98a4ad')}<div class=tg><b style="width:74px"></b><b style="width:92px"></b><b style="width:62px"></b></div>${bar(b)}${bar(b*.72)}</div></div>`;
const css=`@font-face{font-family:OS;font-weight:300 800;src:url(${P}/fonts/OpenSans.woff2)}
*{box-sizing:border-box}.chat{width:830px;height:1014px;background:#fff;font-family:OS;color:#1b2b38;position:relative;overflow:hidden}
.top{height:78px;display:flex;align-items:center;justify-content:center;border-bottom:1.5px solid #e9edf0;position:relative;font-weight:600;font-size:23px}
.top svg{position:absolute;left:30px}.top svg+svg{left:auto;right:30px}
.q{margin:26px 34px 0 auto;width:592px;background:#e9eef2;border-radius:30px 30px 8px 30px;padding:22px 30px;font-size:29px;line-height:1.36;font-weight:500}
.a{display:flex;gap:18px;margin:30px 30px 0}.av{width:44px;height:44px;border-radius:22px;background:#152C3D;flex:none;display:grid;place-items:center}
i{display:block;border-radius:9px;margin-bottom:12px}
.card{display:flex;margin:0 34px 14px 92px;height:154px;border:1.5px solid #dfe5e9;border-radius:20px;overflow:hidden;box-shadow:0 6px 16px rgba(21,44,61,.09);background:#fff}
.ph{width:270px;background-size:cover;flex:none}.cx{padding:24px 28px}.tg{display:flex;gap:8px;margin:2px 0 14px}.tg b{height:22px;border-radius:11px;border:2px solid #c9d2d8}
.in{position:absolute;left:30px;right:30px;bottom:28px;height:82px;border:1.5px solid #ccd5db;border-radius:41px;display:flex;align-items:center;padding:0 12px 0 32px;color:#8794a0;font-size:26px;justify-content:space-between;box-shadow:0 8px 22px rgba(21,44,61,.1)}
.go{width:58px;height:58px;border-radius:29px;background:#152C3D;display:grid;place-items:center}`;
const body=`<div class=chat><div class=top><svg width=30 height=22 viewBox="0 0 30 22" stroke="#6b7a86" stroke-width=3 stroke-linecap=round><path d="M2 3h26M2 11h18M2 19h26"/></svg>New chat<svg width=28 height=28 viewBox="0 0 28 28" stroke="#6b7a86" stroke-width=3 stroke-linecap=round><path d="M14 3v22M3 14h22"/></svg></div>
<div class=q>dog friendly hotel near the sea with a good restaurant</div>
<div class=a><div class=av><svg width=26 height=26 viewBox="0 0 24 24" fill="#fff"><path d="M12 1.5c1.1 6 3.4 8.9 10.5 10.5C15.400 13.6 13.100 16.500 12 22.500 10.900 16.500 8.600 13.600 1.500 12 8.600 10.400 10.900 7.500 12 1.500z"/></svg></div><div style="padding-top:4px">${bar(600,14)}${bar(500,14)}</div></div><div style="height:10px"></div>
${card('gold-coast','62% 60%',300,330)}${card('ballyroe-lodge','70% 50%',340,290)}${card('riverside-park','60% 60%',270,315)}
<div class=in>Ask anything<div class=go><svg width=26 height=26 viewBox="0 0 24 24" stroke="#fff" stroke-width=3 fill=none stroke-linecap=round stroke-linejoin=round><path d="M12 20V4M5 11l7-7 7 7"/></svg></div></div></div>`;
module.exports={css,body,P};
if(require.main===module)(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:830,height:1014},deviceScaleFactor:2});require('fs').writeFileSync('chat.html','<!doctype html><meta charset=utf-8><style>body{margin:0}'+css+'</style>'+body);await p.goto('file://'+process.cwd()+'/chat.html');await p.waitForTimeout(400);await p.screenshot({path:'tex/chat.png'});await b.close()})()
