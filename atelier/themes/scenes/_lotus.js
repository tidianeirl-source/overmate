/* Le lotus, en aplats : trois rangs de pétales larges et pointus, une moitié à l'ombre, des nervures fines, un cœur jaune. Et son bouton. */
const LOTUS=(()=>{ const {T,rng,mel,souple,plein,ligne,rond}=TR;
  const PET=[[.03,.0],[.10,.060],[.26,.150],[.47,.205],[.67,.195],[.83,.125],[.94,.050],[1,0]];
  // les rangs, du dehors au dedans : n pétales, taille, relevés ; f le pétale, o sa moitié à l'ombre, p sa pointe, v ses nervures, b son bord
  const RANG=[ {n:8,r:1.0,c:.06,f:'#F383AA',o:'#E96A97',p:'#DB4B80',v:'#F9A8C3',b:'#FBB9CF'}, {n:8,r:.82,c:.26,f:'#FBADC6',o:'#F593B4',p:'#EE74A0',v:'#FFCCDC',b:'#FFDAE6'}, {n:7,r:.58,c:.50,f:'#FFDCE7',o:'#FDC2D5',p:'#F9A3C0',v:'#FFF3F7',b:'#FFF6FA'} ];
  const petale=j=>(x,p,C)=>{ const m=(u,w)=>p.pt(u,w), D=souple(PET,6), cote=((m(1,0)[0]-m(0,0)[0])*.83+(m(1,0)[1]-m(0,0)[1])*.55)>0?-1:1; plein(x,C,j.f);
    plein(x,D.map(([u,w])=>m(u,w*cote)).concat(souple([[1,0],[.80,.028],[.45,.018],[.03,0]],6).map(([u,w])=>m(u,w*cote))),j.o);   // la moitié à l'ombre
    const i=D.findIndex(q=>q[0]>.80), H=D.slice(i).map(([u,w])=>m(u,w)), B=D.slice(i).reverse().map(([u,w])=>m(u,-w)); plein(x,H.concat(B,[m(.86,-.040),m(.80,0),m(.86,.040)]),j.p);
    for(const [k,e] of [[0,.0085],[.42,.006],[-.42,.006]]) ligne(x,souple([[.16,.10],[.40,.185],[.62,.185],[.80-.10*Math.abs(k),.10]],5).map(([u,w])=>m(u,w*k)),j.v,p.r*e);
    x.beginPath(); C.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1])); x.closePath(); x.strokeStyle=j.b; x.lineWidth=p.r*.012; x.lineJoin='round'; x.stroke(); };
  const fleur=(x0,ox,oy,r,o={})=>{ const cv=document.createElement('canvas'); cv.width=x0.canvas.width; cv.height=x0.canvas.height; const x=cv.getContext('2d'); x.setTransform(x0.getTransform());   // à part : l'ombre d'un rang ne tombe que sur la fleur
    const g=rng(o.g||1), pen=o.pen??.28, dir=o.dir||0;
    RANG.forEach((j,k)=>{ const jeu=[...Array(j.n)].map(()=>(g()-.5)*.16), long=[...Array(j.n)].map(()=>(g()-.5)*.10), a=(o.a||0)+k*T/16+.1*k, f={n:j.n,contour:PET,r:r*j.r,a,pen,dir,coupe:j.c,roule:.35,jeu,long};
      if(k){ x.globalCompositeOperation='source-atop'; TR.voile(x,.30,y=>fleurPlate(y,ox+r*.030,oy-r*.050,{...f,petale:(y,p,C)=>plein(y,C,'#A32558')})); x.globalCompositeOperation='source-over'; }   // l'ombre du rang sur celui du dessous, nette
      fleurPlate(x,ox,oy,{...f,petale:(x,p,C)=>petale(j)(x,{...p,r},C),coeur:k<2?null:(x,pr)=>{ const n=16; for(let i=0;i<n;i++){ const t=(i+.6*g())/n*T, L=mel(.36,.50,g()), A=pr(.16*Math.cos(t),.16*Math.sin(t),.06), B=pr(L*Math.cos(t),L*Math.sin(t),.22); ligne(x,[A,B],i%2?'#FFC83A':'#F5B21E',r*.020); rond(x,B[0],B[1],r*.024,'#FFE48A'); }
        const c=pr(0,0,.10); rond(x,c[0],c[1],r*.118,'#E3A21A'); rond(x,c[0]-r*.008,c[1]+r*.012,r*.100,'#FFD54F'); for(let i=0;i<6;i++){ const t=i/6*T+.3; rond(x,c[0]-r*.008+r*.056*Math.cos(t),c[1]+r*.012+r*.056*Math.sin(t),r*.013,'#C98A12'); } }}); });
    x0.save(); x0.setTransform(1,0,0,1,0,0); x0.drawImage(cv,0,0); x0.restore(); };
  // un bouton encore fermé, vu de dessus : il flotte, la pointe tournée vers a
  const bouton=(x,ox,oy,r,a)=>{ x.save(); x.translate(ox,oy); x.rotate(a); x.scale(r,r); const F=(L,c)=>plein(x,souple(L,7,true),c); F([[-.62,.0],[-.30,.40],[.25,.42],[.98,.03],[.30,-.40],[-.30,-.38]],'#E4618F'); F([[-.55,.10],[-.10,.44],[.42,.36],[1.0,.04],[.30,.06],[-.20,.0]],'#F383AA'); F([[-.50,.0],[-.05,.22],[.45,.20],[1.0,.03],[.40,-.14],[-.10,-.18]],'#FBADC6'); ligne(x,souple([[-.30,.02],[.20,.05],[.80,.03]],6),'#FFDAE6',.03);
    F([[-.72,.02],[-.52,.30],[-.10,.40],[.22,.34],[-.12,.18],[-.36,.0]],'#4FA85A'); F([[-.72,-.02],[-.50,-.30],[-.08,-.38],[.16,-.33],[-.14,-.18],[-.36,.0]],'#2F7F45'); x.restore(); };
  return {fleur,bouton}; })();
