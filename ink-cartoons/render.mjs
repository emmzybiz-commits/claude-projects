// node render.mjs <story dir> stills 0.5,1.2 | node render.mjs <story dir> video [fps]
import {createRequire} from 'module';import {spawn} from 'child_process';import fs from 'fs';import path from 'path';import {pathToFileURL} from 'url';
const require=createRequire(import.meta.url);const {chromium}=require('playwright');
const [dir,mode,arg]=process.argv.slice(2);
const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--allow-file-access-from-files']});
const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>console.log(m.text()));
await p.goto(pathToFileURL(path.resolve('page.html')).href+'?s='+dir);await p.evaluate(()=>window.ready);
const grab=async t=>Buffer.from((await p.evaluate(t=>window.shot(t),t)).split(',')[1],'base64');
if(mode==='stills'){fs.mkdirSync(dir+'/stills',{recursive:true});for(const t of arg.split(',')){const s=Date.now();fs.writeFileSync(`${dir}/stills/${(+t).toFixed(2).padStart(5,'0')}.jpg`,await grab(+t));console.log(t,Date.now()-s,'ms')}}
else if(mode==='chunk'){const [k,m]=arg.split('/').map(Number),fps=24,n=Math.round(await p.evaluate(()=>DUR)*fps),A=+(process.env.START||0),a=A+Math.floor(k*(n-A)/m),z=A+Math.floor((k+1)*(n-A)/m);const f=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate',fps,'-c:v','mjpeg','-i','-','-c:v','libx264','-threads','1','-crf','20','-preset','medium','-pix_fmt','yuv420p',`${dir}/chunk${k}.mp4`],{stdio:['pipe','inherit','inherit']});
 for(let i=a;i<z;i++){const d=await grab(i/fps);if(!f.stdin.write(d))await new Promise(r=>f.stdin.once('drain',r))}f.stdin.end();await new Promise(r=>f.on('close',r));console.log('chunk',k,z-a)}
else{const fps=+(arg||24),dur=await p.evaluate(()=>DUR),n=Math.round(dur*fps);const f=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate',fps,'-c:v','mjpeg','-i','-','-c:v','libx264','-crf','20','-preset','medium','-pix_fmt','yuv420p',dir+'/silent.mp4'],{stdio:['pipe','inherit','inherit']});
 for(let i=0;i<n;i++){const d=await grab(i/fps);if(!f.stdin.write(d))await new Promise(r=>f.stdin.once('drain',r));if(i%48===0)console.log(i,'/',n)}f.stdin.end();await new Promise(r=>f.on('close',r));console.log('done')}
await b.close();
