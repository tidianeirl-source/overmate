/* Samouraï : le soleil rouge, la montagne dans la brume, le samouraï au chapeau de paille, des pétales au vent et la mer de vagues japonaises. */
window.FORMES=window.FORMES||{};
FORMES.samourai=(x,w,h)=>{ x.save(); x.scale(w/600,h/800); const P=s=>x.fill(new Path2D(s));
  P('M286 60 C 258 84 194 130 118 172 C 112 177 116 185 128 186 C 230 204 354 202 450 177 C 461 173 461 166 451 161 C 386 128 324 88 300 62 C 296 57 290 57 286 60 Z');              // le chapeau
  P('M242 186 C 240 222 252 248 282 252 C 314 250 330 224 328 186 Z');                                                                                                                 // la tête, dans l'ombre
  P('M264 232 C 226 244 194 262 180 300 C 170 332 176 372 190 412 C 184 452 180 480 176 500 L 396 500 C 402 462 406 420 404 380 C 404 330 394 282 356 256 C 338 244 320 236 304 232 Z');   // le kimono
  P('M176 478 C 168 556 146 648 112 742 C 158 760 214 764 262 754 C 266 702 278 652 294 604 C 306 654 330 708 350 756 C 404 764 462 756 512 736 C 468 662 420 566 398 478 Z');             // le pantalon large
  P('M198 268 C 160 292 128 338 112 392 C 106 414 112 430 130 438 C 124 466 130 494 146 522 C 180 506 212 474 226 432 C 240 392 242 340 238 288 Z');                                      // la manche, la main sur le sabre
  P('M366 262 C 420 292 452 350 508 380 C 544 399 580 398 599 388 C 586 420 558 438 526 442 C 548 458 566 478 594 488 C 556 508 506 504 470 486 C 440 470 414 446 392 440 Z');           // le manteau, soulevé par le vent
  P('M296 230 C 350 208 392 242 440 232 C 484 222 508 190 556 194 C 574 196 588 190 598 178 C 596 214 568 234 534 236 C 500 238 474 262 428 268 C 382 274 338 260 298 264 Z');            // l'écharpe
  P('M30 390 L 128 423 L 123 439 L 25 406 Z'); x.save(); x.translate(130,431); x.rotate(.32); x.beginPath(); x.ellipse(0,0,5.5,19,0,0,7); x.fill(); x.restore();                          // la poignée et la garde
  P('M133 423 C 280 468 432 520 570 584 L 563 598 C 420 536 274 486 129 440 Z'); P('M64 452 L 152 463 L 150 475 L 62 464 Z');                                                            // les deux fourreaux
  P('M108 738 C 120 730 190 732 232 744 C 246 750 244 762 228 764 L 118 764 C 100 762 98 748 108 738 Z'); P('M372 744 C 400 732 478 726 514 734 C 528 740 526 756 512 760 L 384 766 C 366 764 360 752 372 744 Z');  // les sandales
  x.restore(); };
PLAQUES.samurai={ nom:'Samouraï', formats:'plcts', calques:{ nuages:{K:1}, terre:{K:2}, garde:{K:3,images:12} }, pa:'#3A0A12', pb:'#3A0A12', duree:1, ips:24, ech:32, obt:0, halo:0, seuil:3, bord:[-2,-1], satur:1, brut:true, uni:'uniform sampler2D sam;'+OUTILS_THEMES,
 textures:async m=>({ sam:champDistance(m,900,1200,(x,w,h)=>FORMES.samourai(x,w,h)) }), glsl:`
#define CREME C(0xF4ECE1)
#define ROUGE C(0xC41E3A)
#define NUIT C(0x3A0A12)
float papier(vec2 p){ return bruit(p*70.,0.)*.5+bruit(p*190.,0.)*.4+bruit(p*vec2(16.,60.),0.)*.35; }
// le mont : des pentes qui se creusent, un sommet coupé
float mont(float x){ float a=abs(x); return min(1.02*exp(-a*1.25)-.02+.018*bruit(vec2(x*9.,2.),0.),.80+.020*bruit(vec2(x*22.,7.),0.)); }
// un pin japonais : un tronc qui se tord et des plateaux d'aiguilles
float pin(vec2 p,float h,float g){ p/=h; float d=9.; float cx=.10*sin(p.y*4.2+g*6.)*(1.-.3*p.y); d=max(abs(p.x-cx)-mix(.040,.014,sat(p.y)),max(-p.y,p.y-.93)); float n=.018*bruit(p*vec2(30.,38.)+g*7.,0.)+.012*bruit(p*vec2(70.,80.)+g,0.);
  for(int i=0;i<7;i++){ vec3 r=h3(vec2(float(i),g*31.+3.)); float k=float(i)/6., y=mix(.30,.96,k); float s=(i&1)==1?1.:-1.; vec2 c=vec2(.10*sin(y*4.2+g*6.)+s*mix(.27,.02,k)*(.7+.5*r.x),y+.03*r.y); vec2 q=(p-c)*vec2(1.,3.4); q.y+=.30*abs(q.x); float R=mix(.25,.15,k)*(.8+.4*r.z); d=min(d,length(q*vec2(1.,q.y>0.?.92:1.7))-R+n*3.); d=min(d,sdSeg(p,vec2(.10*sin((y-.06)*4.2+g*6.),y-.06),c)-.012); }
  return d*h*.55; }
float portique(vec2 p,float h){ p/=h; float d=min(sdBoite2(p-vec2(-.34+.03*p.y,.42),vec2(.038,.42)),sdBoite2(p-vec2(.34-.03*p.y,.42),vec2(.038,.42))); d=min(d,sdBoite2(p-vec2(0.,.66),vec2(.47,.028))); d=min(d,sdBoite2(p-vec2(0.,.90+.16*p.x*p.x),vec2(.62,.042))); return min(d,sdBoite2(p-vec2(0.,.78),vec2(.03,.10)))*h; }
// les pétales : k = combien, z = leur taille
vec3 envol(vec3 c,vec2 q,float g,float z,vec2 a,vec2 b,vec3 co,vec3 co2){ for(int i=0;i<22;i++){ vec3 h=h3(vec2(float(i),g)), k=h3(vec2(float(i),g+9.)); vec2 o=mix(a,b,vec2(h.x,h.y)); float r=z*(.6+.9*h.z*h.z); float d=petale(q-o,r,k.x*TAU,.35+.6*k.y); if(d<0.){ vec2 u=rot(k.x*TAU)*(q-o)/r; c=mix(co,co2,sat(.5+.6*u.x+.3*k.z-.2)); } } return c; }
vec3 mer(vec2 q,vec3 fond,vec3 trait,float R,float ep,float force){ vec2 v=vagues(q,R); if(v.x>1.) return fond; float a=(1.-v.x)*4.2; float f=fract(a); float l=smoothstep(ep,.0,min(f,1.-f))*step(.05,v.x)*step(a,3.6); return mix(fond,trait,l*force); }
vec3 nuees(vec2 q,vec3 c){ // de longs nuages plats, qui passent devant le soleil
  for(int i=0;i<7;i++){ vec3 h=h3(float(i)+61.); vec2 o=vec2(mix(-2.3,2.0,fract(h.x+float(i)*.37)),mix(.20,.80,h.y)); float L=mix(.35,.85,h.z); vec2 e=q-o; float t=.030+.020*h.y; float dn=sdSeg(e,vec2(-L,0.),vec2(L,0.))-t*(1.-.55*pow(abs(e.x)/L,2.)); dn=min(dn,sdSeg(e,vec2(-L*.45,t*1.7),vec2(L*.55,t*1.7))-t*.9); vec3 cn=mix(C(0xFFF6E8),C(0xF3C3A4),smoothstep(t*2.4,-t,e.y)); c=mix(c,cn,smoothstep(.012,-.012,dn)*.80); } return c; }
vec3 ciel(vec2 q){ // le grand paysage : ciel de papier crème, soleil rouge, montagnes, crête
  vec2 S=vec2(.46,.47); float RS=.40; float y=q.y;
  vec3 c=mix(C(0xF7D9B8),C(0xF6E9D6),smoothstep(-.05,.55,y)); c=mix(c,C(0xE9A98C),smoothstep(.40,-.10,y)*.75);
  { float ds=length((q-S)*vec2(.80,1.)); c=mix(c,C(0xD96A58),smoothstep(.62,1.10,ds)*.80); c=mix(c,C(0x8A1228),smoothstep(.88,1.42,ds)*.96); }                              // loin du soleil, le ciel rougit : le pseudo s'y lit
  c=mix(c,C(0xA5182F),smoothstep(.62,1.12,y+.10*bruit(vec2(q.x*1.1,3.),0.))*.96);                                                       // le dégradé rouge en haut, comme sur une estampe
  float d=length(q-S); c=mix(c,C(0xFFE9CE),.55*exp(-max(d-RS,0.)*3.6)); vec3 so=mix(C(0xA81429),C(0xE0344A),smoothstep(-RS,RS,q.y-S.y+.12*bruit(q*3.,0.))); c=mix(c,so,smoothstep(.006,-.006,d-RS));
  return c; }
vec3 terres(vec2 q,vec3 c){ float y=q.y;
  // le mont et sa neige
  { float x=q.x+.92, h=mont(x)*.86; if(y<h){ float nei=.50+.085*bruit(vec2(x*7.,4.),0.)+.05*bruit(vec2(x*21.,8.),0.)+.045*abs(fract(x*5.5+.3*bruit(vec2(x*4.,1.),0.))-.5); float om=smoothstep(-.02,.10,x+.10*bruit(vec2(x*5.,y*6.),0.)); vec3 r=mix(C(0xB5636A),C(0x8E3A4B),om); vec3 n=mix(C(0xFFF8EE),C(0xE3B7B0),om*.85); float st=bruit(vec2(x/(1.02-y)*13.,y*2.4),0.); r*=.94+.14*st; n*=.98+.06*st; vec3 m=mix(r,n,smoothstep(-.008,.008,y-nei)); m=mix(C(0xF0BFA0),m,smoothstep(-.06,.40,y)); c=mix(c,m,smoothstep(0.,.008,h-y)); } }
  // les collines dans la brume, de plus en plus sombres
  for(int i=0;i<3;i++){ float g=float(i), k=g/2.; float h=mix(.185,.045,k)+cr(q.x,g+5.,mix(1.3,1.0,k),mix(.13,.10,k))+(i==2?.05*smoothstep(-.2,-1.6,q.x):0.); vec3 co=mix(C(0xC05A5C),C(0x64131F),pow(k,.8)); float z=h-y; vec3 br=mix(C(0xF2B394),C(0xA83A3E),k); co=mix(co,br,smoothstep(.0,.26,z)*.62); float dd=h-y;
    for(int j=0;j<9;j++){ vec3 r=h3(vec2(float(j),g+40.)); float x=-2.35+.52*float(j)+.40*r.x; if(i==0) x=1e3; float b=mix(.185,.045,k)+cr(x,g+5.,mix(1.3,1.0,k),mix(.13,.10,k))+(i==2?.05*smoothstep(-.2,-1.6,x):0.); float dp=pin(q-vec2(x,b-.02),mix(.10,.19,k)*(.75+.6*r.y),r.z); if(dp<0.) dd=max(dd,-dp); }
    if(i==1){ float x=-.36; float b=mix(.185,.045,k)+cr(x,g+5.,mix(1.3,1.0,k),mix(.13,.10,k)); float dp=portique(q-vec2(x,b-.015),.20); if(dp<0.){ dd=1.; co=C(0xB01C33); } }
    c=mix(c,co,smoothstep(0.,.006,dd)); }
  return c; }
vec3 paysage(vec2 q){ vec3 c=ciel(q); if(K<0) c=nuees(q,c); return terres(q,c); }
float crete(float x){ return .02+.10*exp(-pow((x-.50)/.62,2.))+.30*smoothstep(-1.15,-2.1,x)+cr(x,21.,1.6,.055); }
// le samouraï : t = le vent (0 à 1) ; l'écharpe et le bas du manteau ondulent, le corps ne bouge pas
vec3 guerrier(vec2 q,vec3 c,float t){ vec2 pied=vec2(.50,crete(.50)-.012); float H=.60; vec2 u=(q-pied)/H; float dr=smoothstep(.10,.42,u.x)*smoothstep(.33,.41,u.y), ga=smoothstep(-.06,-.34,u.x)*smoothstep(.36,.10,u.y); float on=sin(u.x*17.-t*TAU)*.020+sin(u.x*31.-t*TAU*2.+u.y*5.)*.007; q.y+=H*(dr*on*(.6+1.3*u.x)+ga*.010*sin(u.x*20.+t*TAU)); q.x+=H*dr*.010*sin(t*TAU+u.y*9.);
  float ds=forme(sam,q,pied,H,1.,.70); vec3 cs=C(0x1C0509); cs+=C(0xFF6A4A)*.38*smoothstep(-.012,.0,ds)*smoothstep(.10,.55,q.y); return mix(c,cs,smoothstep(.0025,-.0025,ds)); }
vec3 devant(vec2 q,vec3 c,vec3 noir){ float h=crete(q.x), dd=h-q.y; vec3 co=mix(C(0x2A070E),noir,smoothstep(0.,.55,dd)); co+=C(0x7A1624)*.55*exp(-max(dd,0.)*26.)*smoothstep(-1.4,.5,q.x);
  { float x=-1.27; dd=max(dd,-pin(q-vec2(x,crete(x)-.03),.62,.35)); x=-.80; dd=max(dd,-pin(q-vec2(x,crete(x)-.02),.24,.7)); x=1.30; dd=max(dd,-pin(q-vec2(x,crete(x)-.03),.40,.12)); }
  for(int i=0;i<60;i++){ vec3 r=h3(vec2(float(i),77.)); float x=mix(-2.4,2.2,r.x); vec2 b=vec2(x,crete(x)-.01); vec2 e=q-b; float H=.035+.045*r.y; e.x-=.6*e.y*e.y/H+.25*e.y; dd=max(dd,-(abs(e.x)-.0045*(1.-e.y/H)+max(max(-e.y,e.y-H),0.))); }   // des herbes sur la crête
  c=mix(c,co,smoothstep(0.,.005,dd));
  return K<0?guerrier(q,c,0.):c; }
vec3 scene(vec2 p){
  if(K>0){ vec2 q=ici(p*MARGE); vec3 c=vec3(FD); if(K==1) return nuees(q,c); if(K==2){ c=devant(q,terres(q,c),NUIT); return mix(vec3(FD),c,smoothstep(-.16,-.06,q.y)); } return guerrier(q,c,T); }
  if(F<=1){ vec2 q=ici(p); vec3 nuit=NUIT; vec3 c=paysage(q); // sous la crête : la mer de vagues, à peine plus claire que la nuit
    float bas=smoothstep(-.35,-1.5,q.y); vec3 m=mer(q*vec2(1.,1.)+vec2(.0,.0),nuit,C(0x7E2233),F==0?.235:.20,.16,.55*smoothstep(-.55,-1.7,q.y)); m=mix(m,C(0x24050B),smoothstep(-2.5,-4.6,q.y)*.6); c=devant(q,c,m);
    if(K<0) c=envol(c,q,3.,.040,vec2(-1.4,.10),vec2(1.9,1.),C(0xC41E3A),C(0xE8697F)); if(K<0) c=envol(c,q,5.,.034,vec2(-1.6,-1.2),vec2(1.9,.0),C(0x8E1B30),C(0xC4485E)); c*=1.+.022*papier(p*(F==0?1.:1.6)); return c; }
  if(F==2){ // le dos des cartes, comme une carte japonaise ancienne : ciel rouge, grande lune crème, colline noire, vagues
    vec3 c=mix(C(0xB2182F),C(0xD3283F),smoothstep(-.4,.5,p.y)); vec2 L=vec2(.0,.035); float d=length(p-L); c=mix(c,C(0xE0505A),.35*exp(-max(d-.215,0.)*9.)); vec3 lu=mix(C(0xF3DDC2),C(0xFBF3E8),smoothstep(-.2,.2,p.y)); c=mix(c,lu,smoothstep(.002,-.002,d-.215));
    for(int i=0;i<4;i++){ vec3 h=h3(float(i)+81.); vec2 e=p-vec2(i<2?-.22:.23,i%2==0?.26:.17-.02*float(i)); float L2=.10+.05*h.x; float dn=min(sdSeg(e,vec2(-L2,0.),vec2(L2,0.))-.011,sdSeg(e,vec2(-L2*.4,.018),vec2(L2*.6,.018))-.010); c=mix(c,C(0xEE8E86),smoothstep(.002,-.002,dn)*.55); }
    float h=-.205+.055*sin(p.x*5.+.6)+cr(p.x,31.,3.,.02); float dd=h-p.y; for(int i=0;i<90;i++){ vec3 r=h3(vec2(float(i),17.)); float x=mix(-.37,.37,r.x); float b=-.205+.055*sin(x*5.+.6)+cr(x,31.,3.,.02)-.004; vec2 e=p-vec2(x,b); float H=.035+.055*r.y; e.x-=(r.z-.25)*1.1*e.y*e.y/H; dd=max(dd,-(abs(e.x)-.0024*(1.-e.y/H)+max(max(-e.y,e.y-H),0.))); }
    c=mix(c,C(0x22060B),smoothstep(0.,.0025,dd)); float b2=-.335+.014*sin(p.x*9.); if(p.y<b2){ c=mer(p+vec2(.03,.0),C(0x8E1427),C(0xF0B9A6),.082,.15,.80); c=mix(c,C(0x22060B),smoothstep(.012,.0,b2-p.y)*.9); }
    c=envol(c,p,8.,.020,vec2(-.30,-.12),vec2(.32,.44),C(0xF7C9C2),C(0xFFF0E6)); return c*(1.+.03*papier(p*1.2)); }
  if(F==3){ // le haut des pages : du papier crème, un soleil pâle dans la brume, à droite
    vec3 c=CREME; vec2 S=vec2(2.10,.22); float d=length(p-S); float bas=smoothstep(-.50,.12,p.y), g=smoothstep(.2,1.6,p.x); vec3 so=mix(C(0xE58A83),C(0xD9505C),smoothstep(-.3,.4,p.y-S.y)); c=mix(c,so,smoothstep(.004,-.004,d-.40)*.80*bas); c=mix(c,C(0xF3CDB4),.30*exp(-max(d-.40,0.)*2.6)*bas*g);
    for(int i=0;i<9;i++){ vec3 h=h3(float(i)+21.); vec2 o=vec2(mix(-1.6,2.5,fract(h.x+float(i)*.29)),mix(-.10,.40,h.y)); float L=mix(.22,.55,h.z); vec2 e=p-o; float t=.022+.012*h.y; float dn=min(sdSeg(e,vec2(-L,0.),vec2(L,0.))-t,sdSeg(e,vec2(-L*.4,t*1.7),vec2(L*.6,t*1.7))-t*.9); c=mix(c,mix(C(0xFBF5EC),C(0xF0DCC4),smoothstep(t*2.,-t,e.y)),smoothstep(.008,-.008,dn)*.85*bas); }
    { vec2 q=(p-vec2(1.16,-.42))/.62; float h=mont(q.x)*.86; if(q.y<h){ float nei=.50+.085*bruit(vec2(q.x*7.,4.),0.)+.05*bruit(vec2(q.x*21.,8.),0.); vec3 m=mix(C(0xDDB49F),C(0xFFFAF2),smoothstep(-.01,.01,q.y-nei)); m=mix(CREME,m,smoothstep(.05,.62,q.y)); c=mix(c,m,smoothstep(0.,.01,h-q.y)); } }
    c=envol(c,p,12.,.026,vec2(.3,-.15),vec2(2.5,.5),C(0xD9485C),C(0xEF9AA0)); return c*(1.+.012*papier(p)); }
  // le bas des pages : les collines et leurs pins dans la brume claire
  vec3 c=CREME; for(int i=0;i<4;i++){ float g=float(i), k=g/3.; float h=mix(.16,-.26,k)+cr(p.x,g+2.,mix(1.3,.9,k),mix(.16,.12,k)); vec3 co=mix(C(0xEBCDB8),C(0x9A2438),pow(k,1.25)); float z=h-p.y; co=mix(co,mix(CREME,C(0xD98A80),k),smoothstep(0.,.34,z)*.75); float dd=z;
    if(i>0) for(int j=0;j<13;j++){ vec3 r=h3(vec2(float(j),g+140.)); float x=-2.1+.34*float(j)+.26*r.x; float b=mix(.16,-.26,k)+cr(x,g+2.,mix(1.3,.9,k),mix(.16,.12,k)); if(r.y>.35) dd=max(dd,-pin(p-vec2(x,b-.02),mix(.10,.26,k)*(.7+.6*r.y),r.z)); }
    if(i==2){ float x=.66, b=mix(.16,-.26,k)+cr(x,g+2.,mix(1.3,.9,k),mix(.16,.12,k)); if(portique(p-vec2(x,b-.02),.30)<0.){ dd=1.; co=C(0xC41E3A); } } c=mix(c,co,smoothstep(0.,.006,dd)); }
  return c*(1.+.015*papier(p)); }` };
