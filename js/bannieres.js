/* Coopô — js/bannieres.js
   La bannière d'un profil : une couleur, un dessin de Coopô ou une image du joueur ; la couleur de sa fiche ; la feuille pour choisir la sienne.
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
// La bannière d'un joueur, vérifiée : { c }, { m }, { v, h } ou null
function banOf(p){ const b=p&&p.ban; if(!b||typeof b!=='object') return null;
  const t=x=>{ const n=x==null?NaN:Math.round(+x); return Number.isFinite(n)?(n<0?-1:n%360):null; };
  if(typeof b.m==='string') return Object.prototype.hasOwnProperty.call(BANS,b.m)?{m:b.m}:null;
  if(Number.isFinite(+b.v)&&+b.v>0){ const h=t(b.h); return {v:+b.v,h:h==null?-1:h}; }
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
  else if(b&&b.v){ const src=BAN_IMG[p.id+':'+b.v]; if(src){ cl=' image'; st+=`;background-image:url(${src})`; } else { at=` data-ban="${esc(p.id)}" data-bv="${b.v}"`; banVoir(); } }
  else if(b&&b.c<0) cl=' noir';
  return `<div class="p-ban${cl}" style="${st}"${at}></div>`; }
// Les images des joueurs arrivent quand leur bannière est affichée (une image introuvable laisse sa couleur)
let _banT=0;
function banVoir(){ clearTimeout(_banT); _banT=setTimeout(()=>document.querySelectorAll('[data-ban]').forEach(async el=>{ const id=el.dataset.ban, v=+el.dataset.bv, k=id+':'+v; el.removeAttribute('data-ban');
  const src=BAN_IMG[k]||await DB.loadBanner(id,v); if(!src||!BAN_RE.test(src)) return; BAN_IMG[k]=src; el.style.backgroundImage=`url(${src})`; el.classList.add('image'); }),0); }

// son nom, dans les réglages
function banNom(p){ const b=banOf(p); if(!b) return 'La couleur de ta photo'; if(b.m) return BANS[b.m][0]; if(b.v) return 'Ton image'; const c=BAN_COULS.find(x=>x[0]===b.c); return c?c[1]:'Une couleur'; }

/* ---- Choisir ma bannière ----
   Une feuille : l'aperçu, mon image, les dessins, les couleurs. Le bouton « Importer une image » n'apparaît que si la base accepte les images (règle « banners » publiée dans Firebase).
   c : ce dont on change la bannière. Sans lui, c'est mon profil ; avec lui, une communauté (hzBanniere, dans js/horizon.js), qui peut ajouter une partie à la feuille (plus, branche, dessine). */
function setBan(after,c){ if(!S.me) return; c=c||{ titre:'Ta bannière', ban:banOf(S.me), p:ban=>({...publicMe(),ban}), av:n=>avatar(S.me,n), auto:'La couleur de ta photo', photo:1, mineur:ageGroup(S.me)==='minor',
    image:()=>DB.canBanner(), garde:(n,src)=>DB.saveBanner(n,src).then(ok=>{ if(ok){ if(n) S.me.ban=n; else delete S.me.ban; if(src) BAN_IMG['me:'+n.v]=src; if(S.auth) S.profiles[S.auth.uid]=S.me; save(); } return ok; }) };
  const me=()=>c.p(ban); let ban=c.ban, im=null;   // im : une image choisie, pas encore enregistrée { url, w, h, x, y, t } (x et y : le cadrage, en %)
  const noms=Object.keys(BANS), carre=(k,v,plus,nom,dedans='')=>`<button type="button" class="${plus}" data-ban-${k}="${v}" aria-label="${nom}" title="${nom}">${dedans}</button>`;
  feuille(c.titre,`<div class="ban-vue"></div><p class="hint ban-cadre" hidden>Fais glisser l'image pour la cadrer.</p>
    <label class="n-pil ban-im" hidden>${IMG_SVG}<span>Importer une image</span><input type="file" accept="image/*" id="ban-f"></label>${c.mineur?'<p class="hint ban-mineur" hidden>Ta bannière est vue par tous les joueurs. Choisis une image qui ne montre ni ton adresse, ni ton école.</p>':''}
    <h4>Dessins</h4><div class="ban-gr">${noms.map((k,i)=>`<button type="button" class="ban-d" data-ban-m="${k}" style="--i:${i};--nb:${noms.length-1}" aria-label="${BANS[k][0]}" title="${BANS[k][0]}"></button>`).join('')}</div>
    <h4>Couleurs</h4><div class="ban-co">${carre('c','photo','ban-c auto',c.auto,c.av(44))}${BAN_COULS.map(([h,nom])=>`<button type="button" class="ban-c${h<0?' noir':''}" data-ban-c="${h}" style="--h:${h}" aria-label="${nom}" title="${nom}"></button>`).join('')}</div>${c.plus||''}
    <p class="err" id="ban-err" role="alert"></p>
    <div class="dlg-actions"><button class="btn btn-ghost" type="button" data-close>Annuler</button><button class="btn btn-ac" type="button" id="ban-ok">Enregistrer</button></div>`,
    d=>{ const $=q=>d.querySelector(q), vue=$('.ban-vue'), ok=$('#ban-ok'), er=$('#ban-err');
      const fini=()=>{ if(im) URL.revokeObjectURL(im.url); im=null; };
      const pose=()=>{ const el=vue.querySelector('.p-ban'); if(im&&el) el.style.backgroundPosition=`${im.x}% ${im.y}%`; };
      const dessine=()=>{ const p=me(); vue.innerHTML=`${im?`<div class="p-ban image" style="background-image:url(${im.url})"></div>`:pBanniere(p)}<span class="ban-av">${c.av(60)}</span><b>${esc(p.name)}</b>`;
        vue.setAttribute('style',im?(im.t==null?'--h:220;--pf:#121216':`--h:${im.t}`):banStyle(p)); if(!im&&!ban&&c.photo) vue.dataset.th='me'; else delete vue.dataset.th; vue.classList.toggle('cadrer',!!im); $('.ban-cadre').hidden=!im; pose();
        d.querySelectorAll('[data-ban-m]').forEach(b=>b.setAttribute('aria-pressed',String(!im&&!!ban&&ban.m===b.dataset.banM)));
        d.querySelectorAll('[data-ban-c]').forEach(b=>b.setAttribute('aria-pressed',String(!im&&(b.dataset.banC==='photo'?!ban:!!ban&&ban.c===+b.dataset.banC)))); c.dessine&&c.dessine(d); };
      dessine(); c.branche&&c.branche(d); d.addEventListener('close',fini,{once:true});
      d.querySelectorAll('[data-ban-m]').forEach(b=>b.onclick=()=>{ fini(); ban={m:b.dataset.banM}; dessine(); });
      d.querySelectorAll('[data-ban-c]').forEach(b=>b.onclick=()=>{ fini(); ban=b.dataset.banC==='photo'?null:{c:+b.dataset.banC}; dessine(); });
      c.image().then(oui=>{ if(!oui||!d.isConnected) return; $('.ban-im').hidden=false; const m=$('.ban-mineur'); if(m) m.hidden=false; });
      $('#ban-f').onchange=async e=>{ const f=e.target.files[0]; e.target.value=''; if(!f) return; er.textContent=''; const x=await banLit(f); if(!x){ er.textContent="Cette image ne s'ouvre pas. Essaie avec une autre."; return; } fini(); im=x; dessine(); d.scrollTop=0; };
      // le cadrage : l'image suit le doigt (ou les flèches du clavier)
      let g=null; const bouge=(dx,dy)=>{ const r=vue.querySelector('.p-ban').getBoundingClientRect(), k=Math.max(r.width/im.w,r.height/im.h), ox=im.w*k-r.width, oy=im.h*k-r.height, b=v=>Math.min(100,Math.max(0,v)); if(ox>1) im.x=b(im.x-dx/ox*100); if(oy>1) im.y=b(im.y-dy/oy*100); pose(); };
      vue.addEventListener('pointerdown',e=>{ if(!im||e.button>0) return; g={x:e.clientX,y:e.clientY}; try{ vue.setPointerCapture(e.pointerId); }catch(x){} });
      vue.addEventListener('pointermove',e=>{ if(!g||!im) return; bouge(e.clientX-g.x,e.clientY-g.y); g={x:e.clientX,y:e.clientY}; });
      ['pointerup','pointercancel'].forEach(t=>vue.addEventListener(t,()=>{ g=null; }));
      d.onkeydown=e=>{ const f={ArrowUp:[0,12],ArrowDown:[0,-12],ArrowLeft:[12,0],ArrowRight:[-12,0]}[e.key]; if(!im||!f||/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return; e.preventDefault(); bouge(...f); };
      ok.onclick=async()=>{ if(ok.disabled) return; ok.disabled=true; er.textContent=''; let n=ban, src='';
        if(im){ src=banImage(im); if(!src){ er.textContent="Cette image n'a pas pu être préparée. Essaie avec une autre."; ok.disabled=false; return; } n={v:Date.now(),h:im.t==null?-1:im.t}; }
        if(!(await c.garde(n,src))){ er.textContent="Ta bannière n'a pas pu être enregistrée. Vérifie ta connexion et réessaie."; ok.disabled=false; return; }
        d.close(); toast('Bannière enregistrée'); after&&after(); }; },'ban-fe'); }
document.addEventListener('click',e=>{ if(e.target.closest&&e.target.closest('[data-ban-choix]')) setBan(()=>route()); });
// Une image du téléphone : sa taille et sa couleur
function banLit(f){ return new Promise(ok=>{ if(!/^image\//.test(f.type)||f.size>25e6) return ok(null); const url=URL.createObjectURL(f), i=new Image();
  i.onerror=()=>{ URL.revokeObjectURL(url); ok(null); };
  i.onload=()=>{ let t=null; try{ const c=document.createElement('canvas'); c.width=c.height=24; const x=c.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,24,24); x.drawImage(i,0,0,24,24); t=teinteDe(x.getImageData(0,0,24,24).data); }catch(e){} ok(i.width&&i.height?{url,w:i.width,h:i.height,x:50,y:50,t,i}:null); }; i.src=url; }); }
// L'image cadrée, trois fois plus large que haute, assez légère pour la base (WebP ; JPEG si l'appareil ne sait pas en faire)
function banImage(im){ try{ const R=3, large=im.w/im.h>R, sw=large?im.h*R:im.w, sh=large?im.h:im.w/R, sx=(im.w-sw)*im.x/100, sy=(im.h-sh)*im.y/100, c=document.createElement('canvas'), x=c.getContext('2d');
  for(const w of [1080,900,720,540]){ c.width=w; c.height=w/R; x.fillStyle='#fff'; x.fillRect(0,0,c.width,c.height); x.imageSmoothingQuality='high'; x.drawImage(im.i,sx,sy,sw,sh,0,0,c.width,c.height);
    for(const q of [.8,.7,.6,.5]){ let s=c.toDataURL('image/webp',q); if(!s.startsWith('data:image/webp')) s=c.toDataURL('image/jpeg',q); if(s.length<=BAN_MAX&&BAN_RE.test(s)) return s; } } }catch(e){ signale(e); } return ''; }
