// node stills.mjs <story> <out> <fractions> [from-to] : contact sheets, fractions of each shot
import fs from 'fs';import path from 'path';import {pathToFileURL} from 'url';import {createRequire} from 'module';
const require=createRequire(import.meta.url);const {chromium}=require('playwright');
const [d,out,fr,rg]=process.argv.slice(2);
const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--allow-file-access-from-files']});
const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>console.log(m.text()));
await p.goto(pathToFileURL(path.resolve('page.html')).href+'?s='+d);await p.evaluate(()=>window.ready);
const n=await p.evaluate(()=>SHOTS.length);const [a,z]=rg?rg.split('-').map(Number):[0,n-1];
const r=await p.evaluate(([a,z,fr])=>{const cols=8,w=225,h=400,k=(z-a+1)*fr.length;const S=document.createElement('canvas');S.width=cols*w;S.height=Math.ceil(k/cols)*h;const c=S.getContext('2d');let j=0;for(let i=a;i<=z;i++)for(const f of fr){const s=SHOTS[i];try{frame(s.s+(s.e-s.s)*f)}catch(e){console.log('SHOT',i,e.message)}c.drawImage(K,j%cols*w,Math.floor(j/cols)*h,w,h);c.fillStyle='#fff';c.font='22px Arial';c.fillText(i,j%cols*w+4,Math.floor(j/cols)*h+22);j++}return S.toDataURL('image/jpeg',.9)},[a,z,fr.split(',').map(Number)]);
fs.writeFileSync(out,Buffer.from(r.split(',')[1],'base64'));await b.close();
