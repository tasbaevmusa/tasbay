const {chromium}=require('playwright');const {spawn}=require('child_process');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:600,height:900}});
await p.goto('http://localhost:8765/index.html');await p.evaluate(()=>window.__fontsReady);await p.waitForTimeout(500);
const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-preset','slow','-crf','17','-profile:v','high','-level','4.1','-pix_fmt','yuv420p','-r','30','video_noaudio.mp4'],{stdio:['pipe','inherit','inherit']});
await p.evaluate(()=>{window.__c=document.createElement('canvas');window.__c.width=1080;window.__c.height=1920});
for(let i=0;i<900;i++){const d=await p.evaluate(t=>{window.__render(window.__c.getContext('2d'),t);return window.__c.toDataURL('image/jpeg',.96)},i/30);
 const buf=Buffer.from(d.slice(d.indexOf(',')+1),'base64');if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));if(i%150===0)console.log('frame',i)}
ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close();console.log('done')})();
