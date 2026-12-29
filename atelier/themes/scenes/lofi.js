/* Lo-fi : un ciel d'été, de gros nuages blancs, et une prairie au vent. Le ciel et les nuages sont en GLSL ; la prairie est au trait, en aplats nets (voir _prairie.js). */
PLAQUES.lofi={ nom:'Lo-fi', qualite:.92, formats:'plcts', calques:{ loin:{K:1,kl:.8}, pres:{K:2,q:.62,kl:.8,mini:.05}, terre:{K:3,vecteur:1.4,vl:1.2,q:.9}, herbe1:{K:4,vecteur:1.5,vl:1.2,q:.86}, herbe2:{K:5,vecteur:1.5,vl:1.2,q:.86}, herbe3:{K:6,vecteur:1.5,vl:1.2,q:.86}, herbe4:{K:7,vecteur:1.5,vl:1.2,q:.86}, herbe5:{K:8,vecteur:1.5,vl:1.2,q:.86} }, pa:'#0C3A68', pb:'#0C3A68', duree:1, ips:24, ech:32, obt:0, halo:0, seuil:3, bord:[-2,-1], satur:1, brut:true, uni:OUTILS_THEMES, glsl:`
#define PAN C(0xFBF7EA)
#define NUIT C(0x0C3A68)
const vec3 LS=normalize(vec3(.62,.66,.20));
vec3 teinte(vec2 n,vec3 ciel){ vec3 c=mix(C(0x6C9FD0),C(0xB9D5EE),smoothstep(.04,.34,n.x)); c=mix(c,C(0xFFFDF7),smoothstep(.28,.80,n.x)); return c; }
vec3 pose(vec3 c,vec2 n,float loin){ vec3 k=teinte(n,c); return mix(c,mix(k,c,loin),n.y); }
vec3 ciel(vec2 q){ float y=q.y; vec3 c=mix(C(0xC9ECF7),C(0x57B4E6),smoothstep(-.05,.42,y)); c=mix(c,C(0x1B7CC6),smoothstep(.28,.95,y)); c=mix(c,C(0x0F5EA6),smoothstep(.85,1.7,y)*.8); c=mix(c,C(0x1465AE),smoothstep(.10,-1.75,q.x)*.80);
  float v=nuee(vec2(q.x*.8+3.,q.y*4.2+q.x*.7),5); c=mix(c,C(0xE9F7FD),smoothstep(.58,.98,v)*smoothstep(.30,.85,y)*.42); return c; }
vec3 lointains(vec3 c,vec2 q){
  c=pose(c,nuage(q-vec2(-1.55,.02),.60,.20,2.,.0,9,LS),.46); c=pose(c,nuage(q-vec2(.05,.03),.75,.24,5.,.0,10,LS),.40); c=pose(c,nuage(q-vec2(1.95,.02),.70,.42,7.,.3,10,LS),.26); return c; }
vec3 proches(vec3 c,vec2 q){
  c=pose(c,nuage(q-vec2(-.60,.05),.62,.44,3.,.5,12,LS),.12); c=pose(c,nuage(q-vec2(.92,.04),.92,.92,11.,.9,20,LS),.0); return c; }
vec3 scene(vec2 p){
  if(K>0){ vec2 q=ici(p*MARGE); vec3 c=vec3(FD); return K==1?lointains(c,q):proches(c,q); }
  if(F<=1){ vec2 q=ici(p); vec3 c=ciel(q); return K<0?proches(lointains(c,q),q):c; }
  if(F==2){ vec2 q=vec2(p.x*1.9,(p.y+.30)*1.5); vec3 c=mix(C(0x7CCBF0),C(0x2A8FD6),smoothstep(-.1,.55,q.y)); c=mix(c,C(0x1569B4),smoothstep(.45,1.2,q.y)); { float d=length(p-vec2(0.,.045)); c+=C(0xBFE6FA)*.30*exp(-d*5.); } float v=nuee(vec2(q.x*1.1+7.,q.y*4.6+q.x*.8),5); c=mix(c,C(0xF2FBFF),smoothstep(.62,1.,v)*smoothstep(.55,.95,q.y)*.55);
    c=pose(c,nuage(q-vec2(-.42,.03),.50,.40,3.,.4,12,LS),.10); c=pose(c,nuage(q-vec2(.34,.0),.62,.50,14.,.6,16,LS),.0); return c; }
  if(F==3){ vec2 q=vec2((p.x-1.55)/.62+.35,(p.y+.36)/.80); float g=smoothstep(-.9,1.5,p.x), bas=smoothstep(-.50,.30,p.y); vec3 c=mix(PAN,C(0xA9DCF4),g*mix(.35,1.,bas)); c=pose(c,nuage(q-vec2(-1.75,.18),.55,.30,3.,.3,11,LS),.35); c=pose(c,nuage(q-vec2(-.42,.06),.66,.52,5.,.5,13,LS),.12); c=pose(c,nuage(q-vec2(1.05,.02),.90,.95,11.,.9,20,LS),.0); return mix(PAN,c,smoothstep(-.50,-.05,p.y)); }
  return PAN; }`,
  // le trait : les collines, les herbes et les marguerites
  trait:(x,F,K)=>{ if(F<=1){ x.save(); if(F===0){ x.translate(.045,.358); x.scale(.142,.142); } else { x.translate(.10,.05); x.scale(.45,.45); }
      if(K<=0){ collinesLofi(x); ombresLofi(x); if(K<0) touffesLofi(x); } else if(K===3){ x.beginPath(); x.rect(-3,-.24,6,2); x.clip(); collinesLofi(x); const g=x.createLinearGradient(0,-.24,0,-.10); g.addColorStop(0,'rgba(0,0,0,0)'); g.addColorStop(1,'#000'); x.globalCompositeOperation='destination-in'; x.fillStyle=g; x.fillRect(-3,-.24,6,2); x.globalCompositeOperation='source-over'; }   // son bas s'efface : le même dessin est dessous
      else if(K>3) touffesLofi(x,K-3); x.restore(); }
    if(F===2) carteLofi(x); if(F===4) basLofi(x); } };
