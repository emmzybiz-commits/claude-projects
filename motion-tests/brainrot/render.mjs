// node render.mjs stills .1,5 out.jpg | node render.mjs chunk k/n
import {createRequire} from 'module';import {spawn} from 'child_process';import fs from 'fs';import path from 'path';import {pathToFileURL} from 'url';
const require=createRequire(import.meta.url);const {chromium}=require('playwright');
const [mode,arg,out]=process.argv.slice(2);
const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--allow-file-access-from-files','--enable-gpu','--ignore-gpu-blocklist','--use-angle='+(process.env.ANGLE||'gl')]});
const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>console.log(m.text()));
p.setDefaultTimeout(0);await p.goto(pathToFileURL(path.resolve('page.html')).href);await p.evaluate(()=>window.ready);
const grab=async t=>Buffer.from((await p.evaluate(t=>window.shot(t),t)).split(',')[1],'base64');
if(mode==='stills'){fs.mkdirSync('stills',{recursive:true});console.log(JSON.stringify(await p.evaluate(()=>window.report())));for(const t of arg.split(',')){const s=Date.now();fs.writeFileSync(`stills/${(+t).toFixed(2).padStart(5,'0')}${process.env.TAG||''}.jpg`,await grab(+t));console.log(t,Date.now()-s,'ms')}}
else{const [k,m]=arg.split('/').map(Number),fps=30,n=456,a=Math.floor(k*n/m),z=Math.floor((k+1)*n/m);const f=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate',fps,'-c:v','mjpeg','-i','-','-c:v','libx264','-threads','1','-crf','18','-preset','veryfast','-pix_fmt','yuv420p',`chunk${k}.mp4`],{stdio:['pipe','inherit','inherit']});
 for(let i=a;i<z;i++){const d=await grab(i/fps);if(!f.stdin.write(d))await new Promise(r=>f.stdin.once('drain',r))}f.stdin.end();await new Promise(r=>f.on('close',r));console.log('chunk',k,z-a)}
await b.close();
