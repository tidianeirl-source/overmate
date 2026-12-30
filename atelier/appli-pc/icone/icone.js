// L'icône Windows de Coopô (coopo.ico) et le logo des notifications (logo.png), à partir du logo du site : node icone.js
// Petites tailles : l'étincelle est un peu plus grande dans son carré, pour rester lisible près de l'heure.
const fs=require('fs'), path=require('path'), REPO=path.resolve(__dirname,'../../..'); const {chromium}=require(path.join(REPO,'tests/node_modules/playwright'));
const trace=fs.readFileSync(path.join(REPO,'icons/v4/logo.svg'),'utf8').match(/ d="([^"]+)"/)[1];
const dessin=n=>{ const r=n<=20?.24:n<=32?.235:.225, k=n<=20?.8:n<=32?.76:n<=48?.72:.66, e=1024*k/313;   // r : coins du carré · k : place de l'étincelle
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${n}" height="${n}" viewBox="0 0 1024 1024"><rect width="1024" height="1024" rx="${1024*r}" fill="#0B0B0D"/>${n>=48?`<rect x="6" y="6" width="1012" height="1012" rx="${1024*r-6}" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="12"/>`:''}<path fill="#fff" fill-rule="evenodd" transform="translate(512 512) scale(${e}) translate(-156.5 -153)" d="${trace}"/></svg>`; };
(async()=>{ const b=await chromium.launch(), p=await b.newPage(), im=[];
  for(const n of [16,20,24,32,40,48,64,128,256]){ await p.setViewportSize({width:n,height:n}); await p.setContent(`<style>*{margin:0}svg{display:block}</style>${dessin(n)}`); im.push([n,await p.screenshot({omitBackground:true})]); }
  fs.writeFileSync(path.join(__dirname,'logo.png'),im.find(x=>x[0]===256)[1]); await b.close();
  const tete=Buffer.alloc(6); tete.writeUInt16LE(1,2); tete.writeUInt16LE(im.length,4); let o=6+16*im.length; const dirs=im.map(([n,d])=>{ const e=Buffer.alloc(16); e[0]=e[1]=n===256?0:n; e.writeUInt16LE(1,4); e.writeUInt16LE(32,6); e.writeUInt32LE(d.length,8); e.writeUInt32LE(o,12); o+=d.length; return e; });
  fs.writeFileSync(path.join(__dirname,'coopo.ico'),Buffer.concat([tete,...dirs,...im.map(x=>x[1])])); console.log('coopo.ico',im.length,'tailles,',o,'octets'); })();
