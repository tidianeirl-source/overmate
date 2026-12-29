/* Le trait des thèmes : des formes nettes, en aplats (ni flou, ni brillant), dessinées par-dessus ou à la place des scènes GLSL.
   Tout se dessine dans le repère du paysage (x vers la droite, y vers le haut). Un hasard à graine : le même dessin à chaque fois. */
const TR=(()=>{ const T=Math.PI*2;
  const rng=g=>{ let a=(g*2654435761)>>>0; return ()=>{ a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; };
  const mel=(a,b,k)=>a+(b-a)*k;
  const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)), col=(a,b,k)=>{ const x=hex(a), y=hex(b); return '#'+x.map((v,i)=>Math.round(mel(v,y[i],Math.max(0,Math.min(1,k)))).toString(16).padStart(2,'0')).join(''); };
  // une courbe souple qui passe par tous les points donnés
  const souple=(P,n=8,ferme=false)=>{ const o=[], N=P.length, at=i=>ferme?P[(i+N)%N]:P[Math.max(0,Math.min(N-1,i))]; for(let i=0;i<(ferme?N:N-1);i++){ const a=at(i-1), b=at(i), c=at(i+1), d=at(i+2); for(let k=0;k<n;k++){ const t=k/n, t2=t*t, t3=t2*t; o.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t2+(3*b[j]-a[j]-3*c[j]+d[j])*t3))); } } if(!ferme) o.push(P[N-1]); return o; };
  const plein=(x,P,c)=>{ x.beginPath(); P.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.closePath(); x.fillStyle=c; x.fill(); };
  const ligne=(x,P,c,e)=>{ x.beginPath(); P.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.strokeStyle=c; x.lineWidth=e; x.lineCap=x.lineJoin='round'; x.stroke(); };
  const rond=(x,a,b,r,c)=>{ x.beginPath(); x.arc(a,b,r,0,T); x.fillStyle=c; x.fill(); };
  // un trait qui s'affine : une forme pleine autour d'une ligne ; e(t) = la demi-épaisseur de 0 (début) à 1 (fin)
  const ruban=(P,e)=>{ const G=[], D=[], n=P.length-1; P.forEach((p,i)=>{ const a=P[Math.max(0,i-1)], b=P[Math.min(n,i+1)], dx=b[0]-a[0], dy=b[1]-a[1], l=Math.hypot(dx,dy)||1, w=e(i/n); G.push([p[0]-dy/l*w,p[1]+dx/l*w]); D.push([p[0]+dy/l*w,p[1]-dx/l*w]); }); return G.concat(D.reverse()); };
  // dessiner à part, puis poser le tout d'un coup avec sa transparence (sinon les formes qui se touchent feraient des taches)
  const voile=(x,al,f)=>{ const c=document.createElement('canvas'); c.width=x.canvas.width; c.height=x.canvas.height; const y=c.getContext('2d'); y.setTransform(x.getTransform()); f(y); x.save(); x.setTransform(1,0,0,1,0,0); x.globalAlpha=al; x.drawImage(c,0,0); x.restore(); };
  return {T,rng,mel,col,souple,plein,ligne,rond,ruban,voile};
})();

/* Une fleur posée dans l'espace, puis vue de face, de biais ou de profil. f :
   n pétales, contour (la moitié d'un pétale, de la base à la pointe), r la taille, a l'angle, pen = penchée de 0 (de face) à 1.4 (de profil), dir = vers où elle penche, coupe = pétales relevés */
function fleurPlate(x,ox,oy,f){ const {T,souple,plein,ligne,rond}=TR; const cp=Math.cos(f.pen), sp=Math.sin(f.pen), cd=Math.cos(f.dir), sd=Math.sin(f.dir);
  const proj=(X,Y,Z)=>{ const u=X*cd+Y*sd, v=-X*sd+Y*cd, u2=u*cp+Z*sp, z2=Z*cp-u*sp; return [ox+f.r*(u2*cd-v*sd),oy+f.r*(u2*sd+v*cd),z2]; };
  const D=souple(f.contour,6), P=[]; for(let i=0;i<f.n;i++){ const t=f.a+i/f.n*T+(f.jeu?f.jeu[i%f.jeu.length]:0), c=Math.cos(t), s=Math.sin(t), L=1+(f.long?f.long[i%f.long.length]:0); const pt=(u,w)=>{ const U=u*L; return proj(U*c-w*s,U*s+w*c,f.coupe*U*U-(f.roule||0)*w*w); }; P.push({i,pt,z:pt(.6,0)[2],c,s}); }
  P.sort((a,b)=>a.z-b.z||a.i-b.i); f.avant&&f.avant(x,P,proj);
  for(const p of P){ const g=D.map(([u,w])=>p.pt(u,w)), d=D.map(([u,w])=>p.pt(u,-w)).reverse(); f.petale(x,p,g.concat(d),D); }
  f.coeur&&f.coeur(x,proj); }
