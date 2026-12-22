// The GN trailer's music, played by the game's own engine (rec-gn.html): the Kerry reel, its sixteen bars, then the
// first beat again as a final note, rendered offline to /dev/shm/gt-gn/music.wav. node music-gn.js
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.addInitScript(()=>{window.__REC=1});
await p.goto('file://'+__dirname+'/rec-gn.html');await p.waitForTimeout(800);
const wav=await p.evaluate(async()=>{
 const song=__G.SONGS[0],step=60/song.tempo/4,SR=48000,steps=256,tail=2.2,dur=steps*step+tail;
 const ac=new OfflineAudioContext(2,Math.ceil(SR*dur),SR);__G.setAc(ac);
 for(let i=0;i<steps;i++)__G.play(song,i,i*step,step,false,false);
 // the last note: the downbeat again, bass and tune, with the bodhran
 __G.play(song,0,steps*step,step*1.0,false,false);
 const buf=await ac.startRendering();
 const L=buf.getChannelData(0),R=buf.numberOfChannels>1?buf.getChannelData(1):L;
 // fade the last 1.2s
 const n=L.length,fl=Math.floor(1.2*SR);const out=new Int16Array(n*2);
 for(let i=0;i<n;i++){const g=i>n-fl?(n-i)/fl:1;out[2*i]=Math.max(-1,Math.min(1,L[i]*g))*32767;out[2*i+1]=Math.max(-1,Math.min(1,R[i]*g))*32767;}
 return {data:Array.from(new Uint8Array(out.buffer)),SR,step};});
const d=Buffer.from(wav.data),h=Buffer.alloc(44);
h.write('RIFF',0);h.writeUInt32LE(36+d.length,4);h.write('WAVE',8);h.write('fmt ',12);h.writeUInt32LE(16,16);h.writeUInt16LE(1,20);h.writeUInt16LE(2,22);
h.writeUInt32LE(wav.SR,24);h.writeUInt32LE(wav.SR*4,28);h.writeUInt16LE(4,32);h.writeUInt16LE(16,34);h.write('data',36);h.writeUInt32LE(d.length,40);
fs.writeFileSync('/dev/shm/gt-gn/music.wav',Buffer.concat([h,d]));console.log('step',wav.step,'bar',wav.step*16);await b.close()})();
