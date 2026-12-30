/* Coopô — js/horizon.js
   Horizon, l'abonnement des joueurs : sa page, l'essai de 7 jours, et ce qu'il donne (un soleil à côté du pseudo, un fond dans les conversations, une bannière de profil animée, un Hype offert chaque mois).
   Les fichiers de js/ sont chargés l'un après l'autre par index.html, dans l'ordre de la liste qui s'y trouve.
   Ce sont des scripts classiques (pas des modules) : ce que chacun déclare est partagé avec tous les autres. */

/* ---- Horizon ----
   Un joueur paie une seule fois, pour 1, 3 ou 12 mois ; rien n'est prélevé tout seul. L'essai de 7 jours se prend une seule fois, avec une adresse vérifiée, et sans le Hype offert.
   purchases/{uid}.horizon = { fin, essai, hype }, écrit par le serveur de paiement, et par lui seul :
     fin : le dernier jour, en jours depuis 1970 (il compte encore) ; essai : le jour où l'essai a commencé ; hype : le premier jour où le prochain Hype peut être donné (absent pendant l'essai).
   profiles/{uid}.hz = le même dernier jour, écrit par le serveur en même temps : les autres joueurs y voient le soleil et la bannière animée. La règle Firebase refuse qu'un joueur le change.
   Rien d'autre n'est écrit : tout se calcule à l'affichage. À la fin, le fond et la bannière animée se mettent en pause, et rien n'est effacé.
   PAS ENCORE EN VENTE : tant que HZ.ouvert vaut false, hz et purchases.horizon ne comptent pas et les joueurs ne voient rien. Seuls les modérateurs ont un aperçu (#/horizon).
   Pour ouvrir, et ce que le serveur doit faire : atelier/horizon/LISEZ-MOI.md. */
const HZ={ ouvert:false, vente:false, essai:7, avant:3 };   // vente : dit par le serveur de paiement (payCatalogue) ; essai : sa durée, en jours ; avant : combien de jours avant la fin on prévient
const HZ_DUREES=[[1,'1 mois'],[3,'3 mois'],[12,'1 an']];   // les trois durées ; leurs prix sont hz1, hz3 et hz12 dans CURRENCIES (js/boutique.js)
const HZ_SVG='<i class="hz-sol" aria-hidden="true"></i>';   // v95 — le petit soleil, en plusieurs tons : son dessin est dans les styles (--soleil), pour n'être chargé qu'une fois
const HZ_TRAIT=nIco('<circle cx="12" cy="12" r="4.2"/><path d="M12 2.6v2.6M12 18.8v2.6M2.6 12h2.6M18.8 12h2.6M5.4 5.4l1.8 1.8M16.8 16.8l1.8 1.8M5.4 18.6l1.8-1.8M16.8 7.2l1.8-1.8"/>');   // le même, en traits fins, pour les boutons
const hzEntree = () => HZ.ouvert||isAdmin();   // v95 — qui voit les boutons d'Horizon : tout le monde quand il est ouvert, les modérateurs avant

/* ---- Qui a Horizon ? ---- */
const hzMoi = () => { const h=S.owned&&S.owned.horizon; return h&&typeof h==='object'&&!Array.isArray(h)?h:{}; };   // ce que le serveur a écrit pour moi
const hzFin = p => !HZ.ouvert||!p?0:Math.max(+p.hz||0,p.id==='me'||p.id===myId()?+hzMoi().fin||0:0);
const hzActif = p => hzFin(p)>=hyJour();
const hzDeja = () => +hzMoi().fin>0;   // j'ai déjà eu Horizon, l'essai compris : plus d'essai
const hzCle = h => h&&h.fin?[h.fin,h.essai,h.hype].join():'';   // pour voir si quelque chose a changé
const hzEnEssai = () => hzActif(S.me)&&+hzMoi().essai>0&&hzMoi().hype==null;
const hzDate = j => { const d=new Date(j*864e5); return d.toLocaleDateString('fr-FR',{day:'numeric',month:'long',timeZone:'UTC',...(d.getUTCFullYear()!==new Date().getUTCFullYear()?{year:'numeric'}:{})}); };
const hzPrix = n => money(n).replace(/F CFA$/,'F');
// Le soleil, à côté du pseudo (modBadge, js/navigation.js) : partout où un pseudo est écrit
const hzSoleil = p => hzActif(p)?`<i class="hz-so" role="img" aria-label="A Horizon" title="Horizon"></i>`:'';

/* ---- Le fond des conversations ----
   Un seul choix pour toutes mes conversations, privées et groupes. Il reste sur cet appareil : S.fond, et l'image à part (coopo_fond), pour ne pas alourdir la mémoire à chaque enregistrement.
   Les motifs sont l'orange d'Horizon mélangé au fond du thème : ils vont avec les sept thèmes, et le texte se lit toujours (vérifié par tests/horizon.js). */
const HZ_FONDS={ etincelles:'Étincelles', rayures:'Rayures' }, HZ_CLE='coopo_fond', HZ_POIDS=400000;   // l'image : 400 000 caractères au plus (environ 300 Ko), 1 280 points sur son grand côté
const HZ_ETIN='M14.85 6.16C14.71 6.27 14.27 6.64 13.87 6.97C11.58 8.91 10 9.27 7.1 8.55C6.21 8.33 5.99 8.31 5.86 8.47C5.73 8.64 5.81 8.77 6.56 9.58C8.66 11.85 9.04 13.21 8.46 16.47C8.16 18.15 8.26 18.21 9.57 17.1C11.99 15.02 13.25 14.69 16.5 15.33C18.12 15.66 18.27 15.53 17.42 14.64C14.93 12.05 14.49 10.56 15.16 7.21C15.39 6.09 15.29 5.79 14.85 6.16Z';
let _hzPt=null;
// une couleur du thème, quelle que soit la façon dont elle est écrite : on la pose sur un point et on le lit
const hzRgb = (v,base='#fff') => { const c=_hzPt||(_hzPt=banToile(1,1)[1]); for(const k of [base,String(v||'').trim()||base]){ c.fillStyle='#fff'; c.fillStyle=k; c.fillRect(0,0,1,1); } return [...c.getImageData(0,0,1,1).data].slice(0,3); };
const hzCss = c => `rgb(${c.join(',')})`, hzMix = (a,b,t) => a.map((v,i)=>Math.round(v+(b[i]-v)*t));   // t : la part de b
const hzLum = c => { const [r,g,b]=c.map(v=>{ v/=255; return v<=.04045?v/12.92:((v+.055)/1.055)**2.4; }); return .2126*r+.7152*g+.0722*b; };
const hzCtr = (a,b) => { const x=hzLum(a), y=hzLum(b); return (Math.max(x,y)+.05)/(Math.min(x,y)+.05); };
// Les couleurs du thème, et l'orange qui s'y pose : trois tons pour le mur, trois plus francs pour les petits carrés
function hzTons(){ const cs=getComputedStyle(document.documentElement), P=hzRgb(cs.getPropertyValue('--n-pan')), T=hzRgb(cs.getPropertyValue('--n-tx'),hzCss(P)), M=hzRgb(cs.getPropertyValue('--n-mu'),hzCss(P)), sombre=hzLum(P)<hzLum(T), o=L=>L.map(t=>hzMix(P,[255,132,39],t));
  return { P, T, M, mur:o(sombre?[.04,.1,.17]:[.1,.22,.37]), carre:o(sombre?[.17,.36,.66]:[.22,.37,.55]) }; }
const hzDessin = (f,a,b) => f==='etincelles'?`<svg xmlns="http://www.w3.org/2000/svg" width="74" height="74"><path d="${HZ_ETIN}" fill="${b}" transform="translate(4 6) scale(1.35)"/><path d="${HZ_ETIN}" fill="${a}" transform="translate(42 42) scale(1.2)"/></svg>`
  :`<svg xmlns="http://www.w3.org/2000/svg" width="256" height="444">${[-256,-128,0,128].map((x,i)=>`<path d="M${x} 444L${x+256} 0h58L${x+58} 444Z" fill="${i%2?b:a}"/>`).join('')}</svg>`;
// Ce qu'il faut poser sur une conversation : la couleur du fond, son dessin, sa taille, et la couleur du petit texte (l'heure, le jour), renforcée jusqu'à ce qu'elle se lise
function hzFondDe(f,im){ const {P,T,M,mur}=hzTons(); let L=mur, bg=mur[0], img, tl='auto';
  if(f==='image'){ let a=.4; const voile=()=>[im.lo,im.hi].map(c=>hzMix(c,P,a)); while(a<.92&&Math.min(...voile().map(c=>hzCtr(T,c)))<5.2) a+=.04; L=voile(); bg=P; img=`linear-gradient(rgba(${P},${a.toFixed(2)}) 0 0),url(${hzUrl(im)})`; tl='auto,cover'; }   // une image à moi : un voile de la couleur du thème, juste assez fort pour lire
  else img=`url("data:image/svg+xml,${encodeURIComponent(hzDessin(f,...mur.slice(1).map(hzCss)))}")`;
  let t=0; while(t<1&&Math.min(...L.map(c=>hzCtr(hzMix(M,T,t),c)))<4.6) t+=.1;
  return { bg:hzCss(bg), im:img, tl, mu:hzCss(hzMix(M,T,Math.min(1,t))) }; }
const hzPeint = (el,f,im) => { const R=f?hzFondDe(f,im):{}; ['bg','im','tl','mu'].forEach(k=>R[k]?el.style.setProperty('--hz-'+k,R[k]):el.style.removeProperty('--hz-'+k)); el.classList.toggle('hz-fond',!!f); el.classList.toggle('hz-photo',f==='image'); };

// Mon image : lue une fois. Elle est au compte qui l'a choisie, et s'en va quand on se déconnecte.
let _hzIm;
const hzImage = () => { if(_hzIm===undefined){ _hzIm=null; try{ const x=JSON.parse(localStorage.getItem(HZ_CLE)||'null'), c=v=>Array.isArray(v)&&v.length===3&&v.every(n=>n>=0&&n<=255); if(x&&x.src.length<=HZ_POIDS&&BAN_RE.test(x.src)&&c(x.lo)&&c(x.hi)) _hzIm=x; }catch(e){} } return _hzIm&&_hzIm.u===myId()?_hzIm:null; };
const hzUrl = im => im.url||(im.url=URL.createObjectURL(new Blob([Uint8Array.from(atob(im.src.split(',')[1]),c=>c.charCodeAt(0))],{type:im.src.slice(5,im.src.indexOf(';'))})));
const hzJette = im => { if(im&&im.url) URL.revokeObjectURL(im.url); };
function hzGarde(im){ try{ localStorage.setItem(HZ_CLE,JSON.stringify({u:myId(),src:im.src,lo:im.lo,hi:im.hi})); }catch(e){ return false; } hzJette(_hzIm); _hzIm={...im,u:myId()}; return true; }
function hzPart(){ S.fond=''; S.hzDit=0; hzJette(_hzIm); _hzIm=null; try{ localStorage.removeItem(HZ_CLE); }catch(e){} hzPose(); }   // je me déconnecte
// L'image choisie, assez légère, avec sa zone la plus sombre (lo) et la plus claire (hi) : c'est d'elles que dépend le voile
async function hzPrepare(f){ const x=await banLit(f); if(!x) return null; try{ const e=Math.min(1,1280/Math.max(x.w,x.h)); let src='';
    for(const p of [1,.8,.62,.48]){ const w=Math.max(1,Math.round(x.w*e*p)), h=Math.max(1,Math.round(x.h*e*p)), [c,y]=banToile(w,h); y.drawImage(x.i,0,0,w,h); for(const q of [.82,.7,.58,.45]) if((src=banSrc(c,q,HZ_POIDS))) break; if(src) break; }
    const y=banToile(64,64)[1]; y.drawImage(x.i,0,0,64,64); const d=y.getImageData(0,0,64,64).data, Z=[]; for(let i=0;i<d.length;i+=4) Z.push([d[i],d[i+1],d[i+2]]); Z.sort((a,b)=>hzLum(a)-hzLum(b));
    return src?{src,lo:Z[40],hi:Z[Z.length-41]}:null; }catch(e){ signale(e); return null; } finally{ URL.revokeObjectURL(x.url); } }

const hzMien = () => S.fond==='image'?(hzImage()?'image':''):Object.prototype.hasOwnProperty.call(HZ_FONDS,S.fond)?S.fond:'';   // celui que j'ai choisi (gardé même quand Horizon est fini)
let _hzPose='';
// Posé sur la page entière, donc sur toutes les conversations (chatMotif, js/apparence.js, l'appelle quand une conversation s'ouvre et quand le thème change)
function hzPose(){ const f=hzActif(S.me)?hzMien():'', im=f==='image'?hzImage():null, k=f&&[f,document.documentElement.dataset.skin,im?hzUrl(im):''].join('|'); if(k===_hzPose) return; _hzPose=k; hzPeint(document.documentElement,f,im); }

/* ---- Choisir son fond : les petits carrés de la page Horizon et des réglages ----
   Sans Horizon, ils changent seulement l'exemple de la page ; avec Horizon, le choix est gardé tout de suite. */
const HZP={ fond:null, im:null, rate:'', mois:3, va:0 };   // la page ouverte : le fond et l'image essayés, la durée choisie
const hzVu = () => hzActif(S.me)?hzMien():HZP.fond==null?'etincelles':HZP.fond;
const hzVuIm = () => hzActif(S.me)?hzImage():HZP.im;
function hzCarres(){ const sel=hzVu(), im=hzVuIm(), c=hzTons().carre.map(hzCss), b=(f,nom,dedans,st='')=>`<button type="button" data-hz-fond="${f}" aria-pressed="${f===sel}" aria-label="${nom}" title="${nom}"${st}>${dedans}</button>`, choisir=(cl,dedans)=>`<label class="${cl}" title="Mon image">${dedans}<input type="file" accept="image/*" data-hz-f aria-label="Choisir mon image"></label>`;
  return `<div class="hz-fonds" role="group" aria-label="Fond des conversations">${b('etincelles',HZ_FONDS.etincelles,`<svg viewBox="0 0 58 58" aria-hidden="true"><path d="${HZ_ETIN}" fill="${c[2]}" transform="translate(-3 -2) scale(2.1)"/><path d="${HZ_ETIN}" fill="${c[1]}" transform="translate(26 27) scale(1.5)"/></svg>`,` style="background-color:${c[0]}"`)}${b('rayures',HZ_FONDS.rayures,`<svg viewBox="0 0 58 58" aria-hidden="true"><path d="M-22 58L12 0h13L-9 58Z" fill="${c[0]}"/><path d="M4 58L38 0h13L17 58Z" fill="${c[2]}"/><path d="M30 58L64 0h13L43 58Z" fill="${c[1]}"/></svg>`)}${im?b('image','Mon image','',` class="im" style="background-image:url(${hzUrl(im)})"`):choisir('im',IMG_SVG)}${b('','Aucun fond',HY_I.non)}</div>
    <p class="hz-dit" role="status">${HZP.rate||(sel==='image'?`<span class="hz-change">${choisir('btn btn-sm','Changer mon image')}</span>`:hzActif(S.me)?(sel?'C\'est le fond de tes conversations.':'Tes conversations gardent le fond du thème.'):'Appuie sur un fond pour l\'essayer.')}</p>`; }
function hzFondsMaj(){ const z=document.getElementById('hz-choix'); if(z) hyPose(z,hzCarres()); const c=document.getElementById('hz-conv'); if(c) hzPeint(c,hzVu(),hzVuIm()); hzPose(); }
function hzChoisit(f){ HZP.rate=''; if(hzActif(S.me)){ S.fond=f; save(); } else HZP.fond=f; document.querySelectorAll('[data-hz-fond]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.hzFond===f))); hzFondsMaj(); }
async function hzImporte(f){ const x=await hzPrepare(f); if(!document.getElementById('hz-choix')) return; HZP.rate=x?'':'Cette image ne s\'ouvre pas. Essaie avec une autre.';
  if(x&&!hzActif(S.me)){ hzJette(HZP.im); HZP.im=x; HZP.fond='image'; } else if(x&&hzGarde(x)){ S.fond='image'; save(); } else if(x) HZP.rate='Cet appareil n\'a plus de place pour ton image.'; hzFondsMaj(); }
const hzReglage = () => !HZ.ouvert?'':`<h3 class="set-h">Fond des conversations</h3>${hzActif(S.me)?`<div class="set-card set-pad" id="hz-choix">${hzCarres()}</div>`:`<div class="set-card">${setGo('href="#/horizon"','Un motif, ou une image à toi','Avec Horizon.')}</div>`}`;   // dans Réglages › Thème et affichage

/* ---- La page Horizon : #/horizon ---- Tant qu'Horizon est fermé, seuls les modérateurs l'ouvrent. */
const hzK = (k,cl) => `<span class="hy-fl ${cl}"><svg class="hy-k hz-k" data-hz-k="${k}" aria-hidden="true"></svg></span>`;   // un éclat qui flotte ; son dessin arrive juste après (taillePierres, js/hype.js)
const hzParleHype = () => HY.ouvert||!HZ.ouvert;   // le Hype offert n'est promis que si Hype est ouvert aussi
function viewHorizon(){ if(dataPending()) return loadingView('Horizon'); if(!HZ.ouvert&&!isAdmin()){ navRemplace('#/accueil'); return; } if(!S.me) return needProfile('Horizon');
  hyPolice(); if(HZ.ouvert) payInit(); const n=[...S.me.name].length, a=(l,c='')=>`<span class="hz-a ${c}">${l}</span>`, dit=(q,h,t)=>`<li>${a(q[0],q==='Aya'?'moi':'')}<p><b>${q}</b><small>${h}</small><br>${t}</p></li>`;
  const carte=(vis,t,p,k)=>`<article class="hz-av"><div class="hz-vis" aria-hidden="true">${vis}</div><h3>${t}</h3><p>${p}</p>${k?`<div class="hz-act" id="hz-${k}"></div>`:''}</article>`, li=(t,x,y)=>`<tr><th scope="row">${t}</th>${[x,y].map((v,i)=>`<td${i?' class="rc"':''}>${v===1?HY_I.oui:v===0?HY_I.non:v}</td>`).join('')}</tr>`;
  app.innerHTML=`<div class="wrap page n-page hy-page hz-page">
    <div class="hz-nav"><a class="n-rond" href="#/profil" data-back aria-label="Retour">${NI.retour}</a>${HZ_SVG}<nav aria-label="Horizon">${[['accueil','Accueil'],['neuf','Nouveauté'],['avantages','Avantages'],['offres','Offres'],['comparer','Comparer']].map(([k,t],i)=>`<button type="button" data-hz-va="${k}"${i?'':' aria-current="true"'}>${t}</button>`).join('')}</nav><button class="btn" type="button" data-hz-cadeau aria-label="Offrir Horizon à un mate">${NI.cadeau}<span>Offrir à un mate</span></button></div>
    <section class="hz-haut" id="hz-accueil">${hzK('a','e1')}${hzK('b','e2')}${hzK('c','e3')}${hzK('d','e4')}${hzK('e','e5')}${hzK('b','e6')}
      <div class="hz-in"><span class="hz-puce" id="hz-puce"></span><h1>Vois plus loin avec Horizon</h1><button class="btn btn-ac hz-gros" type="button" id="hz-go"></button><p class="hz-petit" id="hz-petit"></p></div>
      <div class="hz-lever" aria-hidden="true"><svg class="hy-k hz-k" data-hz-k="soleil"></svg></div></section>
    <section class="hy-bloc" id="hz-neuf"><div class="hz-tit"><h2>Nouveauté</h2></div>
      <div class="hz-ng"><div class="hz-nt"><span class="hy-pl">${HZ_TRAIT}Avec Horizon</span><h3>Ton fond, dans tes conversations.</h3><p>Un motif de Coopô ou une image à toi. Toi seul le vois, sur cet appareil.</p><div id="hz-choix"></div></div>
        <div class="hz-cv" aria-hidden="true"><div class="hz-cv-h">${a('K')}<p>Koffi<small>En ligne</small></p></div><div class="hz-cv-b" id="hz-conv"><ul>${dit('Koffi','20:41','T\'es dispo pour une ranked\u00a0?')}${dit('Aya','20:42','Oui, lance le groupe')}${dit('Koffi','20:42','Go, j\'invite aussi Moussa')}</ul></div><div class="hz-cv-e"><span>Message à Koffi</span></div></div></div></section>
    <section class="hy-bloc" id="hz-avantages"><div class="hz-tit"><h2>Le meilleur d'Horizon</h2></div><div class="hz-avs">
      ${carte(`<span class="hz-ps${n>14?' tl':n>8?' l':''}">${avatar(S.me,72)}<b>${esc(S.me.name)}</b>${HZ_SVG}</span>`,'Un soleil à côté de ton pseudo','Dans les messages, dans les groupes et sur ton profil.')}
      ${carte(`<span class="hz-prf"><span class="hz-prf-b"><b>GIF</b></span><span class="hz-prf-c">${avatar(S.me,62)}<b>${esc(S.me.name)}</b></span></span>`,'Une bannière de profil animée','Mets le GIF que tu veux en haut de ton profil.','ban')}
      ${hzParleHype()?carte(`<span class="hz-hy">${hyK('a')}</span>`,'1 Hype offert chaque mois','Pour la communauté de ton choix.','hype'):''}</div></section>
    <section class="hy-bloc" id="hz-offres"><div class="hz-tit"><h2>Choisis ta durée</h2><p>Tu paies une seule fois. Coopô te prévient ${HZ.avant} jours avant la fin.</p></div>
      <div class="hz-ofs" role="group" aria-label="Durée" id="hz-ofs"></div><div class="hz-ach"><button class="btn btn-ac hz-gros" type="button" id="hz-prend"></button><p class="hz-petit" id="hz-note"></p></div></section>
    <section class="hy-bloc hz-cmp" id="hz-comparer"><div class="hz-tit"><h2>Compare</h2></div>
      <table class="hy-tb"><thead><tr><th scope="col">Avantages</th><th scope="col">Gratuit</th><th scope="col" class="rc">Horizon</th></tr></thead><tbody>
        ${li('Mates, messages, appels et groupes',1,1)}${li('Fond des conversations','Celui du thème','Au choix')}${li('Soleil à côté du pseudo',0,1)}${li('Bannière de profil','Fixe','Animée')}${hzParleHype()?li('Hype offert',0,'1 par mois'):''}</tbody></table></section>
    <section class="hy-bloc hz-fin"><h2>À la fin, rien n'est effacé</h2><p>Ton fond et ta bannière animée se mettent en pause. Ils reviennent si tu reprends Horizon.</p></section></div>`;
  hzMaj(); taillePierres('horizon/cristaux.svg?v=1','hz'); hyTaille(); hzSuit(); }
// Ce qui change avec mon Horizon, les prix et la vente. Pareil : on n'y touche pas (un doigt est peut-être dessus).
function hzMaj(){ hzPose(); const pg=document.querySelector('.hz-page'); if(!pg||!S.me) return; const $=q=>pg.querySelector(q), act=hzActif(S.me), deja=hzDeja()&&HZ.ouvert, essai=!act&&!deja, un=hzPrix(price('hz1')), d=HZ_DUREES.find(x=>x[0]===HZP.mois);
  hyPose($('#hz-puce'),act?(hzEnEssai()?'Essai en cours':'Tu as Horizon'):deja?'Horizon est en pause':'Essai gratuit');
  hyPose($('#hz-go'),HZ_TRAIT+(act?'Prolonger Horizon':deja?'Reprendre Horizon':`Essayer ${HZ.essai} jours pour ${hzPrix(0)}`)); $('#hz-go').dataset.hzGo=essai?'essai':'offres';
  hyPose($('#hz-petit'),!HZ.ouvert?'Aperçu pour la modération\u00a0: Horizon n\'est pas encore en vente.':act?`${hzEnEssai()?'Ton essai va':'Horizon va'} jusqu'au ${hzDate(hzFin(S.me))}.`:!HZ.vente?'Pas en vente en ce moment.':`${deja?`À partir de ${un} le mois.`:`Ensuite, ${un} le mois.`} Rien n'est prélevé tout seul.`);
  hyPose($('#hz-ofs'),HZ_DUREES.map(([m,t],i)=>{ const p=price('hz'+m); return `<button class="hz-of" type="button" data-hz-mois="${m}" aria-pressed="${m===HZP.mois}">${i===1?'<i class="hy-cons">Conseillé</i>':''}<span>${t}</span><strong>${hzPrix(p)}</strong><small>${m>1?`${hzPrix(Math.round(p/m))} par mois`:'pour essayer'}</small></button>`; }).join(''));
  hyPose($('#hz-prend'),`${HZ_TRAIT}<span>${act?'Prolonger':'Prendre'} Horizon, ${hzPrix(price('hz'+d[0]))}</span>`);
  hyPose($('#hz-note'),(act?`Les jours s'ajoutent après le ${hzDate(hzFin(S.me))}.<br>`:'')+'Moins de 18 ans\u00a0? Il faut l\'accord d\'un parent.');
  hyPose($('#hz-ban'),act?`<button class="btn" type="button" data-hz-ban>${IMG_SVG}Changer ma bannière</button>`:'');
  if($('#hz-hype')) hyPose($('#hz-hype'),hzHypeAct()); hzFondsMaj(); }
// Les onglets de la page : ils font défiler le panneau, et l'onglet allumé suit
function hzOnglet(k){ const nav=app.querySelector('.hz-nav nav'), b=nav&&nav.querySelector(`[data-hz-va="${k}"]`); if(!b||b.hasAttribute('aria-current')) return; nav.querySelectorAll('[aria-current]').forEach(x=>x.removeAttribute('aria-current')); b.setAttribute('aria-current','true'); nav.scrollLeft=b.offsetLeft+b.offsetWidth/2-nav.clientWidth/2; }
function hzVa(k){ const s=document.getElementById('hz-'+k); if(!s) return; const t=s.querySelector('h2'), y=k==='accueil'||!t?0:pgY()+t.getBoundingClientRect().top-PAN.getBoundingClientRect().top-app.querySelector('.hz-nav').offsetHeight-44; HZP.va=Date.now()+900; hzOnglet(k); PAN.scrollTo({top:Math.max(0,y),behavior:banBouge()?'smooth':'auto'}); }
function hzSuit(){ if(!('IntersectionObserver' in window)) return; const o=new IntersectionObserver(L=>L.forEach(e=>{ if(e.isIntersecting&&Date.now()>HZP.va) hzOnglet(e.target.id.slice(3)); }),{root:PAN,rootMargin:'-25% 0px -70% 0px'}); app.querySelectorAll('.hz-page > section[id]').forEach(s=>o.observe(s)); }
addEventListener('hashchange',()=>{ if(HZP.fond!=null&&!location.hash.startsWith('#/horizon')){ hzJette(HZP.im); Object.assign(HZP,{fond:null,im:null,rate:''}); } });   // la page est quittée : l'image essayée ne reste pas en mémoire

/* ---- Essayer, prendre, offrir ---- */
async function hzServeur(d){ if(!DB.live||!DB.fns){ toast('Le serveur n\'est pas prêt. Réessaie dans un instant.'); return null; } try{ return (await DB.fns.httpsCallable('horizon')(d)).data||{}; }catch(e){ toast((e&&e.message)||'Ça n\'a pas marché. Réessaie dans un instant.'); return null; } }
function hzRecoit(h){ if(h&&typeof h==='object'){ S.owned={...S.owned,horizon:h}; if(S.me) S.me.hz=+h.fin||0; } save(); hzMaj(); }   // le serveur a écrit : la page Horizon et le fond suivent tout de suite, le soleil dès la page suivante
const hzPasEncore = () => `<button class="btn" type="button" disabled>${HZ.ouvert?'Pas en vente en ce moment':'Pas encore en vente'}</button>`;
function hzEssayer(){ const vend=HZ.ouvert&&HZ.vente, sur=!vend||mailVerifie();
  feuille(`${HZ.essai} jours offerts`,`<p>Tu essaies Horizon une seule fois. Au bout de ${HZ.essai} jours, ça s'arrête tout seul et tu ne paies rien.</p>${hzParleHype()?'<p class="hint">Le Hype offert n\'est pas dans l\'essai.</p>':''}${sur?'':'<p class="hint">Vérifie d\'abord ton adresse e-mail\u00a0: l\'essai marche une fois par joueur.</p>'}
    <div class="dlg-actions"><button class="btn" type="button" data-close>Plus tard</button>${!vend?hzPasEncore():sur?'<button class="btn btn-ac" type="button" id="hz-ok">Commencer l\'essai</button>':'<a class="btn btn-ac" href="#/parametres/compte" data-close>Vérifier mon adresse</a>'}</div>`,d=>{ const b=d.querySelector('#hz-ok'); if(b) b.onclick=async()=>{ b.disabled=true; b.textContent='Un instant…'; const r=await hzServeur({essai:true});
      if(!r||!r.horizon){ b.disabled=false; b.textContent='Commencer l\'essai'; return; } hzRecoit(r.horizon); d.close(); toast(`Horizon est à toi jusqu'au ${hzDate(hzFin(S.me))}`); hzVa('neuf'); }; },'hz-fe'); }
const hzPrendre = (m,qui='') => { if(HZ.ouvert&&HZ.vente) buy(`horizon:${m}${qui?':'+qui:''}`); else feuille(`Horizon, ${HZ_DUREES.find(x=>x[0]===m)[1]}`,`<div class="buy-line"><span>Prix</span><strong>${money(price('hz'+m))}</strong></div><div class="dlg-actions">${hzPasEncore()}</div>`,null,'hz-fe'); };
// À un mate du même groupe d'âge seulement (18 ans et plus, ou 13-17 ans). Le serveur le vérifie aussi.
const hzMates = () => PLAYERS.filter(p=>isMate(p.id)&&!crossAge(p)&&!S.blocked.includes(p.id));
function hzOffrir(){ const L=hzMates(); let qui='', m=3;
  feuille('Offrir Horizon à un mate',!L.length?'<p>Tu n\'as pas encore de mate à qui l\'offrir.</p><div class="dlg-actions"><a class="btn btn-ac" href="#/matchs" data-close>Trouver un mate</a></div>'
    :`<div class="hz-mates" role="group" aria-label="À qui\u00a0?">${L.map(p=>`<button class="hz-mt" type="button" data-qui="${esc(p.id)}" aria-pressed="false">${avatar(p,44)}<b>${esc(p.name)}</b></button>`).join('')}</div><div class="hz-dur" role="group" aria-label="Durée">${HZ_DUREES.map(([k,t])=>`<button type="button" data-dur="${k}">${t}<small>${hzPrix(price('hz'+k))}</small></button>`).join('')}</div>
    <div class="dlg-actions">${HZ.ouvert&&HZ.vente?'<button class="btn btn-ac" type="button" id="hz-don"></button>':hzPasEncore()}</div>`,d=>{ const b=d.querySelector('#hz-don'), vu=()=>{ d.querySelectorAll('[data-qui]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.qui===qui))); d.querySelectorAll('[data-dur]').forEach(x=>x.setAttribute('aria-pressed',String(+x.dataset.dur===m)));
        if(b){ const p=L.find(x=>x.id===qui); b.disabled=!p; b.textContent=p?`Offrir ${HZ_DUREES.find(x=>x[0]===m)[1]} à ${p.name}`:'Choisis un mate'; } };
      d.querySelectorAll('[data-qui]').forEach(x=>x.onclick=()=>{ qui=x.dataset.qui; vu(); }); d.querySelectorAll('[data-dur]').forEach(x=>x.onclick=()=>{ m=+x.dataset.dur; vu(); }); if(b) b.onclick=()=>hzPrendre(m,qui); vu(); },'hz-fe'); }

/* ---- Le Hype offert chaque mois (pas pendant l'essai) ---- */
const hzHypePret = () => HY.ouvert&&hzActif(S.me)&&Number.isInteger(hzMoi().hype)&&hzMoi().hype<=hyJour();
function hzHypeAct(){ const g=GROUPS.find(x=>gIn(x)&&!x.private), voir=g||isAdmin()?`<a class="btn" href="#/hype/${g?encodeURIComponent(g.id):'exemple'}">Voir Hype</a>`:''; if(!hzActif(S.me)) return voir;
  return hzHypePret()?`<button class="btn btn-ac" type="button" data-hz-hype>${HY_SVG}Donner mon Hype</button>`:`<p class="hint">${hzMoi().hype==null?'Il vient avec un abonnement payé, pas avec l\'essai.':`Le prochain arrive le ${hzDate(hzMoi().hype)}.`}</p>`; }
function hzDonner(){ const L=GROUPS.filter(g=>gIn(g)&&!g.private);
  feuille('Donner mon Hype du mois',L.length?`<p class="hint">Il compte ${HY.jours} jours pour la communauté que tu choisis.</p><div class="hz-mates">${L.map(g=>`<button class="hz-mt" type="button" data-hz-donne="${esc(g.id)}">${gAvatar(g,44)}<b>${esc(g.name)}</b><span>Donner</span></button>`).join('')}</div>`:'<p>Rejoins d\'abord une communauté.</p><div class="dlg-actions"><a class="btn btn-ac" href="#/groupes/communautes" data-close>Voir les communautés</a></div>',null,'hz-fe'); }
// Un Hype donné ne se reprend pas : dans la liste, il faut appuyer deux fois
async function hzDonne(b){ const id=b.dataset.hzDonne, g=gById(id), t=b.querySelector('span'); if(!g||!hzHypePret()) return; if(t&&!b.dataset.sure){ b.parentElement.querySelectorAll('[data-sure]').forEach(x=>{ delete x.dataset.sure; x.querySelector('span').textContent='Donner'; }); b.dataset.sure=1; t.textContent='Confirmer'; return; }
  b.disabled=true; const r=await hzServeur({hype:id}); if(!r||!r.horizon){ b.disabled=false; return; } S.owned.hype=[...(S.owned.hype||[]),{g:id,n:1,fin:+r.fin||hyJour()+HY.jours}]; hzRecoit(r.horizon); if(dlg.open) dlg.close(); toast(`Ton Hype est pour ${g.name}`); await DB.loadGroups(true); hyMaj(); }

/* ---- Trois jours avant la fin : une notification, une seule fois ---- */
function hzPrevient(){ if(!hzActif(S.me)) return; const fin=hzFin(S.me), n=fin-hyJour(); if(n>HZ.avant||S.hzDit===fin) return; S.hzDit=fin; notify({type:'horizon',text:`${hzEnEssai()?'Ton essai d\'Horizon':'Horizon'} finit ${n>1?`dans ${n} jours`:n?'demain':'ce soir'}`}); }
// La ligne « Horizon » de mon profil et de la boutique
const hzLigne = () => !HZ.ouvert?'':nLien(HZ_TRAIT,'Horizon','#/horizon',{sous:hzActif(S.me)?`Jusqu'au ${hzDate(hzFin(S.me))}`:hzDeja()?'En pause':`${HZ.essai} jours pour essayer`});

/* ---- Les boutons ---- */
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('[data-hz-va],[data-hz-go],[data-hz-fond],[data-hz-mois],[data-hz-cadeau],[data-hz-ban],[data-hz-hype],[data-hz-donne],#hz-prend'); if(!b) return; const d=b.dataset;
  if('hzVa' in d) return hzVa(d.hzVa); if('hzGo' in d) return d.hzGo==='essai'?hzEssayer():hzVa('offres'); if('hzFond' in d) return hzChoisit(d.hzFond); if('hzCadeau' in d) return hzOffrir(); if('hzBan' in d) return setBan(()=>hzMaj()); if('hzHype' in d) return hzDonner(); if('hzDonne' in d) return hzDonne(b);
  if('hzMois' in d){ HZP.mois=+d.hzMois; document.querySelectorAll('[data-hz-mois]').forEach(x=>x.setAttribute('aria-pressed',String(x===b))); return hzMaj(); } hzPrendre(HZP.mois); });
document.addEventListener('change',e=>{ const i=e.target; if(!i.matches||!i.matches('[data-hz-f]')) return; const f=i.files&&i.files[0]; i.value=''; if(f) hzImporte(f); });
