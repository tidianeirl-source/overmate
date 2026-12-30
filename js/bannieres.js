/* Coopô — js/bannieres.js
   La bannière d'un profil : une couleur, un dessin de Coopô ou une image du joueur ; la couleur de sa fiche ; la feuille pour choisir la sienne.
   Et les bannières animées des communautés (Hype, js/hype.js).
   Les fichiers de js/ sont chargés l'un après l'autre par index.html, dans l'ordre de la liste qui s'y trouve.
   Ce sont des scripts classiques (pas des modules) : ce que chacun déclare est partagé avec tous les autres. */

/* ---- Ce que le profil garde (profiles/{uid}.ban) ----
   { c:212 }          une couleur : sa teinte, de 0 à 359 (-1 : noir)
   { m:'ville' }      un dessin de Coopô : bannieres/ville.webp
   { v:1798…, h:212 } une image du joueur : v est sa date, h sa couleur. L'image elle-même est à part, dans banners/{uid} = { src, at }
   rien               la couleur de la photo de profil
   L'image n'est jamais dans le profil : la liste des joueurs est relue toutes les trois minutes, elle doit rester légère. */
const BAN_VER=1;   // un dessin change : augmenter ce nombre, sinon les joueurs gardent l'ancien en mémoire
// les dessins (fabriqués dans atelier/bannieres) : leur nom, et la couleur de la fiche en dessous
const BANS={ soleil:['Coucher de soleil','#2B0D08'], ville:['Ville de nuit','#071827'], lagon:['Lagon','#02303A'], montagnes:['Montagnes','#0B1C31'], espace:['Espace','#04121C'], lave:['Lave','#230602'],
  foret:['Forêt','#06200F'], arcade:['Arcade','#02161D'], stade:['Stade','#04200F'], wax:['Wax','#0A1B33'], pixel:['Pixel','#0B1E3A'], nord:['Aurore du nord','#03201F'] };
const BAN_COULS=[[354,'Rouge'],[20,'Orange'],[42,'Or'],[104,'Vert'],[158,'Émeraude'],[188,'Turquoise'],[212,'Bleu'],[338,'Rose'],[-1,'Noir']];   // jamais de violet
const BAN_RE=/^data:image\/(webp|jpeg);base64,[A-Za-z0-9+/=]+$/, BAN_MAX=90000;   // l'image d'un joueur : 90 000 caractères au plus (environ 65 Ko), la même limite que dans les règles Firebase
const BAN_IMG={};   // les images de joueurs déjà lues pendant la visite : « joueur:date » → l'image
const banUrl = id => `bannieres/${id}.webp?v=${BAN_VER}`;
// La bannière d'un joueur, vérifiée : { c }, { m }, { v, h } ou null (a : celle d'une communauté a aussi des images qui bougent)
function banOf(p){ const b=p&&p.ban; if(!b||typeof b!=='object') return null;
  const t=x=>{ const n=x==null?NaN:Math.round(+x); return Number.isFinite(n)?(n<0?-1:n%360):null; };
  if(typeof b.m==='string') return Object.prototype.hasOwnProperty.call(BANS,b.m)?{m:b.m}:null;
  if(Number.isFinite(+b.v)&&+b.v>0){ const h=t(b.h); return {v:+b.v,h:h==null?-1:h,...(b.a===1?{a:1}:{})}; }
  const c=t(b.c); return c==null?null:{c}; }
// La teinte d'un joueur sans photo (ou en attendant de l'avoir lue) : celle de son avatar, jamais de violet
const pTeinte = p => { let h=p.avatar&&p.avatar.hue!=null?+p.avatar.hue||0:[...String(p.name||p.id)].reduce((a,c)=>(a*33+c.charCodeAt(0))%360,0); h=((h%360)+360)%360; return h>238&&h<332?(h<290?212:348):h; };
// La couleur d'une photo ou d'une image, d'après ses points : 24 familles de couleurs, la plus présente gagne. Le gris ne compte pas (null), et le violet devient du bleu ou du rose.
function teinteDe(d){ const B=Array(24).fill(0);
  for(let j=0;j<d.length;j+=4){ const r=d[j]/255, g=d[j+1]/255, b=d[j+2]/255, M=Math.max(r,g,b), C=M-Math.min(r,g,b); if(C<.14) continue; const h=((M===r?((g-b)/C)%6:M===g?(b-r)/C+2:(r-g)/C+4)*60+360)%360; B[Math.floor(h/15)%24]+=C; }
  const n=B.indexOf(Math.max(...B)); if(B[n]<=2) return null; const h=n*15+7; return h>238&&h<332?(h<290?212:348):h; }
/* La couleur de la fiche : --pf est la couleur du fond, --h la teinte dont les styles la tirent.
   data-th : la couleur vient de la photo, lue juste après (lbTeinte) ; banTeintes() la met alors à jour. */
function banStyle(p){ const b=banOf(p); if(b&&b.m) return `--pf:${BANS[b.m][1]}`; const h=b?(b.c!=null?b.c:b.h):lbTeinte(p); return h<0?'--h:220;--pf:#121216':`--h:${h}`; }
const banAttrs = p => `style="${banStyle(p)}"${banOf(p)?'':` data-th="${esc(p.id)}"`}`;
function banTeintes(p,h){ document.querySelectorAll('[data-th]').forEach(el=>{ if(el.dataset.th===p.id) el.style.setProperty('--h',h); }); }
// La bannière, prête à poser
function pBanniere(p){ const b=banOf(p); let cl='', st=banStyle(p), at=b?'':` data-th="${esc(p.id)}"`;
  if(b&&b.m){ cl=' image'; st+=`;background-image:url(${banUrl(b.m)})`; }
  else if(b&&b.v){ const src=BAN_IMG[p.id+':'+b.v], an=b.a&&hzActif(p)?` data-anim="p:${esc(p.id)}" data-av="${b.v}"`:''; if(src){ cl=' image'; st+=`;background-image:url(${src})`; at=an; } else at=` data-ban="${esc(p.id)}" data-bv="${b.v}"${an}`; if(an||!src) banVoir(); }   // v94 — an : un GIF, qui bouge tant que ce joueur a Horizon
  else if(b&&b.c<0) cl=' noir';
  return `<div class="p-ban${cl}" style="${st}"${at}></div>`; }
// Les images des joueurs arrivent quand leur bannière est affichée (une image introuvable laisse sa couleur)
let _banT=0;
function banVoir(){ clearTimeout(_banT); _banT=setTimeout(()=>document.querySelectorAll('[data-ban]').forEach(async el=>{ const id=el.dataset.ban, v=+el.dataset.bv, k=id+':'+v; el.removeAttribute('data-ban');
  const src=BAN_IMG[k]||await DB.loadBanner(id,v); if(!src||!BAN_RE.test(src)) return; BAN_IMG[k]=src; el.style.backgroundImage=`url(${src})`; el.classList.add('image'); }),0); setTimeout(banGuette,0); }

// son nom, dans les réglages
function banNom(p){ const b=banOf(p); if(!b) return 'La couleur de ta photo'; if(b.m) return BANS[b.m][0]; if(b.v) return 'Ton image'; const c=BAN_COULS.find(x=>x[0]===b.c); return c?c[1]:'Une couleur'; }

/* ---- Choisir ma bannière ----
   Une feuille : l'aperçu, mon image, les dessins, les couleurs. Le bouton « Importer une image » n'apparaît que si la base accepte les images (règle « banners » publiée dans Firebase).
   c : ce dont on change la bannière. Sans lui, c'est mon profil ; avec lui, une communauté (hyBanniere, dans js/hype.js). c.gif : ce qu'on lui dit de son GIF ; il bouge, au lieu de devenir une image fixe. */
function setBan(after,c){ if(!S.me) return; c=c||{ titre:'Ta bannière', ban:banOf(S.me), p:ban=>({...publicMe(),ban}), av:n=>avatar(S.me,n), auto:'La couleur de ta photo', photo:1, mineur:ageGroup(S.me)==='minor',
    gif:hzActif(S.me)?'Ton GIF bougera tant que tu as Horizon.':'', image:()=>DB.canBanner(), garde:(n,src,anim)=>DB.saveBanner(n,src,anim).then(ok=>{ if(ok){ if(n) S.me.ban=n; else delete S.me.ban; if(src) BAN_IMG['me:'+n.v]=src; if(anim) BAN_PL['p:me:'+n.v]={...anim,at:n.v}; if(S.auth) S.profiles[S.auth.uid]=S.me; save(); } return ok; }) };
  const me=()=>c.p(ban); let ban=c.ban, im=null;   // im : une image choisie, pas encore enregistrée { url, w, h, x, y, t, g } (x et y : le cadrage, en % ; g : les images d'un GIF)
  const noms=Object.keys(BANS), carre=(k,v,plus,nom,dedans='')=>`<button type="button" class="${plus}" data-ban-${k}="${v}" aria-label="${nom}" title="${nom}">${dedans}</button>`;
  feuille(c.titre,`<div class="ban-vue"></div><p class="hint ban-cadre" hidden></p>
    <label class="n-pil ban-im" hidden>${IMG_SVG}<span>Importer une image${c.gif?' ou un GIF':''}</span><input type="file" accept="image/*" id="ban-f"></label>${c.mineur?'<p class="hint ban-mineur" hidden>Ta bannière est vue par tous les joueurs. Choisis une image qui ne montre ni ton adresse, ni ton école.</p>':''}
    <h4>Dessins</h4><div class="ban-gr">${noms.map((k,i)=>`<button type="button" class="ban-d" data-ban-m="${k}" style="--i:${i};--nb:${noms.length-1}" aria-label="${BANS[k][0]}" title="${BANS[k][0]}"></button>`).join('')}</div>
    <h4>Couleurs</h4><div class="ban-co">${carre('c','photo','ban-c auto',c.auto,c.av(44))}${BAN_COULS.map(([h,nom])=>`<button type="button" class="ban-c${h<0?' noir':''}" data-ban-c="${h}" style="--h:${h}" aria-label="${nom}" title="${nom}"></button>`).join('')}</div>
    <p class="err" id="ban-err" role="alert"></p>
    <div class="dlg-actions"><button class="btn btn-ghost" type="button" data-close>Annuler</button><button class="btn btn-ac" type="button" id="ban-ok">Enregistrer</button></div>`,
    d=>{ const $=q=>d.querySelector(q), vue=$('.ban-vue'), ok=$('#ban-ok'), er=$('#ban-err');
      const fini=()=>{ if(im) URL.revokeObjectURL(im.url); im=null; };
      const pose=()=>{ const el=vue.querySelector('.p-ban'); if(im&&el) el.style.backgroundPosition=`${im.x}% ${im.y}%`; };
      const dessine=()=>{ const p=me(); vue.innerHTML=`${im?`<div class="p-ban image" style="background-image:url(${im.url})"></div>`:pBanniere(p)}<span class="ban-av">${c.av(60)}</span><b>${esc(p.name)}</b>`;
        vue.setAttribute('style',im?(im.t==null?'--h:220;--pf:#121216':`--h:${im.t}`):banStyle(p)); if(!im&&!ban&&c.photo) vue.dataset.th='me'; else delete vue.dataset.th; vue.classList.toggle('cadrer',!!im); $('.ban-cadre').hidden=!im; $('.ban-cadre').textContent=`Fais glisser l'image pour la cadrer.${im&&im.g?' '+c.gif:''}`; pose();
        d.querySelectorAll('[data-ban-m]').forEach(b=>b.setAttribute('aria-pressed',String(!im&&!!ban&&ban.m===b.dataset.banM)));
        d.querySelectorAll('[data-ban-c]').forEach(b=>b.setAttribute('aria-pressed',String(!im&&(b.dataset.banC==='photo'?!ban:!!ban&&ban.c===+b.dataset.banC)))); };
      dessine(); d.addEventListener('close',fini,{once:true});
      d.querySelectorAll('[data-ban-m]').forEach(b=>b.onclick=()=>{ fini(); ban={m:b.dataset.banM}; dessine(); });
      d.querySelectorAll('[data-ban-c]').forEach(b=>b.onclick=()=>{ fini(); ban=b.dataset.banC==='photo'?null:{c:+b.dataset.banC}; dessine(); });
      c.image().then(oui=>{ if(!oui||!d.isConnected) return; $('.ban-im').hidden=false; const m=$('.ban-mineur'); if(m) m.hidden=false; });
      $('#ban-f').onchange=async e=>{ const f=e.target.files[0]; e.target.value=''; if(!f) return; er.textContent=''; const x=await banLit(f,!!c.gif); if(!x){ er.textContent="Cette image ne s'ouvre pas. Essaie avec une autre."; return; } fini(); im=x; dessine(); d.scrollTop=0; };
      // le cadrage : l'image suit le doigt (ou les flèches du clavier)
      let g=null; const bouge=(dx,dy)=>{ const r=vue.querySelector('.p-ban').getBoundingClientRect(), k=Math.max(r.width/im.w,r.height/im.h), ox=im.w*k-r.width, oy=im.h*k-r.height, b=v=>Math.min(100,Math.max(0,v)); if(ox>1) im.x=b(im.x-dx/ox*100); if(oy>1) im.y=b(im.y-dy/oy*100); pose(); };
      vue.addEventListener('pointerdown',e=>{ if(!im||e.button>0) return; g={x:e.clientX,y:e.clientY}; try{ vue.setPointerCapture(e.pointerId); }catch(x){} });
      vue.addEventListener('pointermove',e=>{ if(!g||!im) return; bouge(e.clientX-g.x,e.clientY-g.y); g={x:e.clientX,y:e.clientY}; });
      ['pointerup','pointercancel'].forEach(t=>vue.addEventListener(t,()=>{ g=null; }));
      d.onkeydown=e=>{ const f={ArrowUp:[0,12],ArrowDown:[0,-12],ArrowLeft:[12,0],ArrowRight:[-12,0]}[e.key]; if(!im||!f||/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return; e.preventDefault(); bouge(...f); };
      ok.onclick=async()=>{ if(ok.disabled) return; ok.disabled=true; er.textContent=''; let n=ban, src='', anim=null; const rate=m=>{ er.textContent=m; ok.disabled=false; ok.textContent='Enregistrer'; };
        if(im){ if(im.g){ ok.textContent='Préparation du GIF…'; await banSouffle(); anim=await banPlanche(im).catch(e=>{ signale(e); return null; }); if(!d.open||!im) return; if(!anim){ rate("Ce GIF n'a pas pu être préparé. Essaie avec un autre."); return; } }
          src=banImage(im); if(!src){ rate("Cette image n'a pas pu être préparée. Essaie avec une autre."); return; } n={v:Date.now(),h:im.t==null?-1:im.t,...(anim?{a:1}:{})}; }
        if(!(await c.garde(n,src,anim))){ rate("Ta bannière n'a pas pu être enregistrée. Vérifie ta connexion et réessaie."); return; }
        d.close(); toast('Bannière enregistrée'); after&&after(); }; },'ban-fe'); }
document.addEventListener('click',e=>{ if(e.target.closest&&e.target.closest('[data-ban-choix]')) setBan(()=>route()); });
// Une image du téléphone : sa taille et sa couleur (et, avec « gif », de quoi lire ses images si elle bouge)
function banLit(f,gif){ return new Promise(ok=>{ if(!/^image\//.test(f.type)||f.size>25e6) return ok(null); const url=URL.createObjectURL(f), i=new Image();
  i.onerror=()=>{ URL.revokeObjectURL(url); ok(null); };
  i.onload=async()=>{ let t=null; try{ const c=document.createElement('canvas'); c.width=c.height=24; const x=c.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,24,24); x.drawImage(i,0,0,24,24); t=teinteDe(x.getImageData(0,0,24,24).data); }catch(e){}
    ok(i.width&&i.height?{url,w:i.width,h:i.height,x:50,y:50,t,i,g:gif?await banGif(f):null}:null); }; i.src=url; }); }
// Le morceau gardé : trois fois plus large que haut, placé comme le joueur l'a cadré
function banCadre(im){ const R=3, large=im.w/im.h>R, sw=large?im.h*R:im.w, sh=large?im.h:im.w/R; return [(im.w-sw)*im.x/100,(im.h-sh)*im.y/100,sw,sh]; }
const banToile = (w,h) => { const c=document.createElement('canvas'); c.width=w; c.height=h; const x=c.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,w,h); x.imageSmoothingQuality='high'; return [c,x]; };
// en WebP, ou en JPEG si l'appareil ne sait pas en faire ; rien si c'est trop lourd
const banSrc = (c,q,max) => { let s=c.toDataURL('image/webp',q); if(!s.startsWith('data:image/webp')) s=c.toDataURL('image/jpeg',q); return s.length<=max&&BAN_RE.test(s)?s:''; };
// L'image cadrée, assez légère pour la base
function banImage(im){ try{ const k=banCadre(im); for(const w of [1080,900,720,540]){ const [c,x]=banToile(w,w/3); x.drawImage(im.i,...k,0,0,w,w/3); for(const q of [.8,.7,.6,.5]){ const s=banSrc(c,q,BAN_MAX); if(s) return s; } } }catch(e){ signale(e); } return ''; }

/* ---- v93 — Les bannières animées (une communauté au niveau 2 de Hype) ----
   Un GIF peut peser 20 Mo : il ne part jamais tel quel. L'appareil du créateur en garde les quatre premières secondes, au plus quarante images, cadrées comme l'image fixe
   et rangées l'une sous l'autre dans une seule image, la planche : groups/{id}/banner/anim = { src, d, at }. d : la durée de chaque image, en millièmes de seconde.
   L'image fixe est toujours enregistrée aussi : c'est elle qu'on voit au niveau 1, en mode léger, à l'accueil, et tant que la planche n'est pas arrivée. */
const ANIM_MAX=300000, ANIM_NB=40, ANIM_PAS=100;   // 300 000 caractères au plus (environ 220 Ko), la même limite que dans les règles Firebase ; quarante images de 100 ms, donc quatre secondes
const banSouffle = () => new Promise(ok=>setTimeout(ok,0));   // laisse l'écran répondre pendant un long travail
// Le plan d'un GIF : sa taille, et où commence chacune de ses images. null si ce n'est pas un GIF.
function gifPlan(b){ if(b[0]!==71||b[1]!==73||b[2]!==70) return null;
  let p=6; const deux=()=>{ p+=2; return b[p-2]|b[p-1]<<8; }, saute=()=>{ while(b[p]) p+=b[p]+1; p++; }, couleurs=k=>{ if(!(k&128)) return null; const n=3*(2<<(k&7)); p+=n; return b.subarray(p-n,p); };
  const w=deux(), h=deux(), k=b[p]; p+=3; const base=couleurs(k), L=[], rien={d:100,fin:0,vide:-1}; let g=rien;
  while(p<b.length){ const t=b[p++];
    if(t===0x21){ if(b[p++]===0xF9){ const f=b[p+1], d=(b[p+2]|b[p+3]<<8)*10; g={d:d<20?100:d,fin:f>>2&7,vide:f&1?b[p+4]:-1}; } saute(); }   // la durée de l'image qui suit, ce qu'elle devient après, et sa couleur transparente
    else if(t===0x2C){ const x=deux(), y=deux(), l=deux(), m=deux(), f=b[p++], c=couleurs(f)||base; L.push({...g,x,y,w:l,h:m,c,tresse:f&64,p}); p++; saute(); g=rien; }
    else break; }
  return w&&h&&w*h<=16e6&&L.length&&L.every(f=>f.w*f.h<=16e6)?{w,h,L}:null; }
// Les points d'une image du GIF, décompressés (la méthode LZW). Un code impossible (fichier abîmé) arrête tout de suite : le suivre pourrait tourner sans fin.
function gifPoints(b,p,n){ const min=b[p++], C=1<<min, out=new Uint8Array(n), pre=new Uint16Array(4096), suf=new Uint8Array(4096), pile=new Uint8Array(4097); if(!(min<12)) return out; for(let i=0;i<C;i++) suf[i]=i;
  let t=min+1, next=C+2, old=-1, prem=0, o=0, nb=0, buf=0, reste=0;
  while(o<n){ while(nb<t){ if(!reste&&!(reste=b[p++])) return out; buf|=b[p++]<<nb; nb+=8; reste--; }
    let c=buf&((1<<t)-1), k=c, i=0; buf>>=t; nb-=t;
    if(c===C){ t=min+1; next=C+2; old=-1; continue; } if(c===C+1||c>(old<0?C:next)) break;
    if(old<0){ out[o++]=prem=suf[c]; old=c; continue; }
    if(k>=next){ pile[i++]=prem; k=old; } while(k>=C){ pile[i++]=suf[k]; k=pre[k]; } pile[i++]=prem=suf[k];
    if(next<4096){ pre[next]=old; suf[next++]=prem; if(next===1<<t&&t<12) t++; }
    old=c; while(i&&o<n) out[o++]=pile[--i]; }
  return out; }
// Chaque image du GIF, complète, l'une après l'autre : { d : sa durée, im : de quoi la dessiner }
function* gifImages(b,{w,h,L}){ const E=new Uint8ClampedArray(w*h*4), [c]=banToile(w,h), im=()=>{ c.getContext('2d').putImageData(new ImageData(E,w,h),0,0); return c; };
  for(const f of L){ const avant=f.fin===3?E.slice():null, px=f.c?gifPoints(b,f.p,f.w*f.h):null; let y=0, pas=0;
    if(px) for(let r=0;r<f.h;r++){ if(!f.tresse) y=r; else if(r){ y+=[8,8,4,2][pas]; while(y>=f.h&&pas<3) y=[4,2,1][pas++]; }
      if(f.y+y<h) for(let x=0,o=((f.y+y)*w+f.x)*4,q=r*f.w;x<f.w&&f.x+x<w;x++,o+=4){ const v=px[q+x]; if(v===f.vide) continue; E[o]=f.c[v*3]; E[o+1]=f.c[v*3+1]; E[o+2]=f.c[v*3+2]; E[o+3]=255; } }
    yield {d:f.d,im};
    if(avant) E.set(avant); else if(f.fin===2) for(let r=0;r<f.h&&f.y+r<h;r++) E.fill(0,((f.y+r)*w+f.x)*4,((f.y+r)*w+Math.min(w,f.x+f.w))*4); } }
// Un fichier qui bouge ? Rend de quoi lire ses images, et sa durée (ms) quand on la connaît. Un GIF est lu ici, sur tous les appareils ; un WebP animé, par le navigateur s'il sait le faire.
async function banGif(f){ try{ const b=new Uint8Array(await new Response(f).arrayBuffer()), G=gifPlan(b); if(G) return G.L.length>1?{lit:()=>gifImages(b,G),ms:G.L.reduce((a,x)=>a+x.d,0)}:null;
    if(!window.ImageDecoder||!(await ImageDecoder.isTypeSupported(f.type))) return null; const ouvre=async()=>{ const x=new ImageDecoder({data:b,type:f.type}); await x.tracks.ready; return x; }, x=await ouvre(), n=x.tracks.selectedTrack.frameCount; x.close(); if(!(n>1)) return null;
    return {ms:1e4,lit:async function*(){ const x=await ouvre(); try{ for(let i=0;i<n;i++){ const {image}=await x.decode({frameIndex:i}); yield {d:(image.duration||1e5)/1e3,im:()=>image}; image.close(); } } finally{ x.close(); } }}; }catch(e){ return null; } }
// La planche : dix images par seconde. C'est assez pour l'œil, et le téléphone travaille moins. Une image du GIF qui dure plus longtemps n'est gardée qu'une fois.
async function banPlanche(im){ const k=banCadre(im), F=[], D=[], pas=Math.min(ANIM_PAS,im.g.ms/2); let t=0, n=0, lues=0;
  for await(const x of im.g.lit()){ t+=x.d; const q=Math.min(ANIM_NB,Math.ceil(t/pas-.01))-n;   // q : combien de fois on la verrait, à ce rythme
    if(q>0){ const [c,y]=banToile(480,160); y.drawImage(x.im(),...k,0,0,480,160); F.push(c); D.push(q*pas); if((n+=q)>=ANIM_NB) break; } if(++lues%4===0) await banSouffle(); }
  for(let m=F.length;m>1;m=Math.floor(m*.75)) for(const w of [480,420,360,300]){ if(w>300&&w>k[2]*1.25) continue; const [c,x]=banToile(w,w/3*m); F.slice(0,m).forEach((f,i)=>x.drawImage(f,0,i*w/3,w,w/3)); for(const q of [.6,.45,.32]){ const src=banSrc(c,q,ANIM_MAX); if(src) return {src,d:D.slice(0,m).map(Math.round)}; await banSouffle(); } }
  return null; }
/* À l'écran : un petit dessin (canvas) posé sur l'image fixe change d'image tout seul. Seulement quand on le voit, quatre au plus en même temps,
   et jamais en mode léger ni pour ceux qui demandent moins de mouvement. */
const BAN_PL={}, BAN_JEU=new WeakMap(), BAN_VUES=new Set(), BAN_NB=4;   // les planches lues pendant la visite (« communauté:date ») ; ce que joue chaque bannière ; celles qu'on voit
let _banOeil=null;
const banBouge = () => 'IntersectionObserver' in window&&!document.documentElement.classList.contains('lite')&&!matchMedia('(prefers-reduced-motion:reduce)').matches;
function banGuette(){ if(!banBouge()) return; _banOeil=_banOeil||new IntersectionObserver(es=>{ es.forEach(e=>BAN_VUES[e.isIntersecting?'add':'delete'](e.target)&&!e.isIntersecting&&banPause(e.target)); banTour(); });
  document.querySelectorAll('[data-anim]').forEach(el=>{ if(BAN_JEU.has(el)||el.closest('.lb-g')) return; BAN_JEU.set(el,{i:0}); _banOeil.observe(el); }); }   // à l'accueil (.lb-g), les petites cartes restent fixes
function banTour(){ const la=dlg.open&&dlg.querySelector('[data-anim]')?dlg:document; let n=0;   // une fenêtre ouverte avec sa bannière : celles de derrière attendent
  for(const el of BAN_VUES){ if(!el.isConnected){ BAN_VUES.delete(el); banPause(el); } else if(!la.contains(el)) banPause(el); else if(n++<BAN_NB&&!BAN_JEU.get(el).va) banJoue(el); } }
function banPause(el){ const j=BAN_JEU.get(el); clearTimeout(j.t); j.va=false; j.p=null; }   // ses images prennent 12 Mo une fois ouvertes : on ne les garde que pour ce qu'on voit
// la planche, vérifiée : une image de la base, trois fois plus large que haute à chaque ligne. Sa taille est regardée avant de l'ouvrir : quelques Ko peuvent cacher une image immense.
async function banPlancheDe(id,v){ const k=id+':'+v, x=await (BAN_PL[k]=BAN_PL[k]||DB.loadAnim(id,v)); if(!x) delete BAN_PL[k]; if(!x||typeof x.src!=='string'||x.src.length>ANIM_MAX||!BAN_RE.test(x.src)||!Array.isArray(x.d)||x.d.length<2||x.d.length>ANIM_NB) return null;
  const i=new Image(); await new Promise((ok,non)=>{ i.onload=ok; i.onerror=non; i.src=x.src; }); const w=i.naturalWidth, h=i.naturalHeight/x.d.length; if(!w||w>600||h!==Math.round(w/3)) return null; await i.decode(); const [s,y]=banToile(w,h*x.d.length); y.drawImage(i,0,0); return {s,w,h,d:x.d.map(m=>Math.min(4e3,Math.max(50,+m||100)))}; }
async function banJoue(el){ const j=BAN_JEU.get(el); j.va=true; const p=await banPlancheDe(el.dataset.anim,+el.dataset.av).catch(()=>null);
  if(!p){ _banOeil.unobserve(el); BAN_VUES.delete(el); banTour(); return; } if(!j.va||j.p) return; j.p=p;
  if(!j.x){ const c=document.createElement('canvas'); c.className='ban-an'; c.width=p.w; c.height=p.h; c.setAttribute('aria-hidden','true'); j.x=c.getContext('2d',{alpha:false}); }
  const image=()=>{ if(j.p!==p||!el.isConnected) return; if(document.hidden){ j.t=setTimeout(image,1000); return; }
    j.x.drawImage(p.s,0,j.i*p.h,p.w,p.h,0,0,p.w,p.h); if(!j.x.canvas.isConnected) el.prepend(j.x.canvas); j.t=setTimeout(image,p.d[j.i]); j.i=(j.i+1)%p.d.length; }; image(); }
