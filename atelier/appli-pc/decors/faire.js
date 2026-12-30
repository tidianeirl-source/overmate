// node faire.js : écrit chaque décor dans pc/jeux/ · node faire.js voir [clé,clé] : une planche, dans planche.png (elle n'est pas gardée dans le dépôt)
const fs=require('fs'),path=require('path'),{JEUX,large,haut}=require('./scenes'),ICI=path.join(__dirname,'../../../pc/jeux');
const court=s=>s.replace(/(\d+\.\d{2})\d+/g,(m,a)=>String(+a)).replace(/ (?=\/>)/g,'').replace(/ {2,}/g,' ');   // deux chiffres après la virgule suffisent
const K=process.argv[2]==='voir'?(process.argv[3]?process.argv[3].split(','):Object.keys(JEUX)):null;
if(!K){ fs.mkdirSync(ICI,{recursive:true}); let n=0; for(const k of Object.keys(JEUX)){ const s=court(large(k)); fs.writeFileSync(path.join(ICI,k+'.svg'),s+'\n'); n+=s.length; } console.log(Object.keys(JEUX).length+' décors, '+Math.round(n/1024)+' Ko'); }
else (async()=>{ const {chromium}=require(process.env.PW||path.join(__dirname,'../../../tests/node_modules/playwright')); const b=await chromium.launch(),p=await b.newPage({viewport:{width:1500,height:900}});
  await p.setContent(`<style>*{box-sizing:border-box;margin:0}body{padding:14px;background:#fff;display:grid;grid-template-columns:repeat(2,1fr);gap:14px}div{display:grid;grid-template-columns:528px 1fr;gap:8px}.a svg{display:block;width:528px;height:297px}.b svg{display:block;width:190px;height:238px;border-radius:14px}</style>${K.map(k=>`<div><span class="a">${large(k)}</span><span class="b">${haut(k)}</span></div>`).join('')}`);
  await p.screenshot({path:path.join(__dirname,'planche.png'),fullPage:true}); await b.close(); console.log('planche.png : '+K.length); })();
