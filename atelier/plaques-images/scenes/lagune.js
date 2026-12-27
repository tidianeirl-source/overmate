/* Lagune : vue du ciel. Eau profonde à gauche, turquoise puis sable blanc à droite ; les vagues viennent mourir sur la plage, une pirogue et ses deux mates se balancent. */
{
 PLAQUES.lagune={ nom:'Lagune', pa:'#03272F', pb:'#19A79B', duree:6, ips:24, ech:28, obt:.5, halo:.28, seuil:1.5, bord:[0,.2], affiche:.0, uni:'uniform sampler2D PIR;',
 textures:async m=>{ const c=new OffscreenCanvas(1024,256), x=c.getContext('2d'); // la pirogue vue de dessus
   const coque=(k)=>{ x.beginPath(); x.moveTo(512-490*k,128); x.bezierCurveTo(512-330*k,128-104*k,512+300*k,128-104*k,512+490*k,128); x.bezierCurveTo(512+300*k,128+104*k,512-330*k,128+104*k,512-490*k,128); x.closePath(); };
   coque(1); x.fillStyle='#F4F1E6'; x.fill(); x.save(); x.clip(); const bandes=[['#E4572E',20,70],['#1E8F6E',95,40],['#F2B632',150,34],['#E4572E',835,46],['#1E8F6E',895,40],['#F2B632',948,60]]; bandes.forEach(([k,a,l])=>{ x.fillStyle=k; x.fillRect(a,0,l,256); }); x.restore();
   x.save(); coque(.86); x.clip(); const g=x.createLinearGradient(0,50,0,206); g.addColorStop(0,'#3A2412'); g.addColorStop(.35,'#7A5230'); g.addColorStop(.75,'#8E6238'); g.addColorStop(1,'#4A3018'); x.fillStyle=g; x.fillRect(0,0,1024,256); x.strokeStyle='rgba(30,16,6,.45)'; x.lineWidth=3; for(let i=0;i<7;i++){ x.beginPath(); x.moveTo(40,70+i*20); x.quadraticCurveTo(512,40+i*30,984,70+i*20); x.stroke(); } x.fillStyle='#C79A63'; for(const a of [250,430,610,770]) { x.fillRect(a,20,34,216); x.fillStyle='rgba(40,20,8,.45)'; x.fillRect(a+34,20,8,216); x.fillStyle='#C79A63'; } x.restore();
   return { PIR:m.texture(0,0,'8',{image:c}) }; },
 glsl:`
vec3 h2(float a){ return h3(a); }
float rive(vec2 p){ return p.x-(1.62+.20*sin(p.y*2.3+.6)+.07*sin(p.y*6.1+2.)); }          // positif = la plage
float ligne(float t){ return .10*sin(TAU*t)-.02; }                                         // l'eau monte et descend
float caustique(vec2 p){ vec2 w=.10*vec2(bruit(p*1.6,T),bruit(p*1.6+9.,T)); vec4 a=cellules((p+w)*4.6,T), b=cellules((p-w)*7.4+3.,T); return pow(a.x,3.2)*1.5+pow(b.x,3.2)*.8; }
vec3 hauteur(vec2 p){ vec2 e=vec2(.012,0.); float a=fbm(p*vec2(3.6,3.),T,3), b=fbm((p+e.xy)*vec2(3.6,3.),T,3), c=fbm((p+e.yx)*vec2(3.6,3.),T,3); return normalize(vec3((a-b)/e.x*.085,(a-c)/e.x*.085,1.)); }
// un palmier vu de dessus : des palmes en étoile, chacune avec ses folioles
vec2 palmier(vec2 q,float r,float g){ float al=0., cl=0.; q/=r; float d=length(q); if(d>1.2) return vec2(0.);      // cocotier vu du ciel : de longues palmes souples, à folioles fines (présence, clarté)
  for(int i=0;i<15;i++){ vec3 h=h3(float(i)+g*40.); float a=TAU*(float(i)*.381966+.05*h.x)+.045*sin(TAU*(T+h.y)); float haut=float(i)/14.; float L=mix(1.10,.72,haut)*(.92+.12*h.z); vec2 u=q*rot(a); float s=h.y>.5?1.:-1.; u.y+=s*(.30+.25*h.x)*u.x*u.x; if(u.x<.02||u.x>L) continue;
    float x=u.x/L, larg=(.150+.02*h.x)*smoothstep(.0,.22,x)*sqrt(sat(1.-pow(x,3.2)))*(1.-.18*x); float v=abs(u.y)/(larg+.001); if(v>1.05) continue;
    float fol=.5+.5*cos((u.x*7.5-abs(u.y)*9.5)*TAU*4.2); float plein=smoothstep(1.04,.90,v)*mix(1.,smoothstep(.15,.55,fol),smoothstep(.18,.8,v));      // les folioles s'écartent vers le bord
    if(plein>.03){ float c=.20+.42*haut+.13*(u.y*s>0.?1.:-.8)*(1.-.5*x)+.15*(fol-.5)+.14*x; c=mix(c,1.,.8*smoothstep(.012,.003,abs(u.y))*(1.-x)); cl=mix(cl,c,plein); al=max(al,plein); } }
  for(int i=0;i<4;i++){ vec3 h=h3(float(i)+g*9.); float n=smoothstep(.058,.045,length(q-.055*vec2(cos(h.x*TAU),sin(h.x*TAU)))); cl=mix(cl,.02+.10*h.y,n); al=max(al,n); } return vec2(al,cl); }
vec3 scene(vec2 p){ float tt=TAU*T; float s=rive(p); float lac=.018*bruit(p*vec2(5.,7.),0.)+.012*bruit(p*17.,0.); float eau=ligne(T)+lac;       // bord de l'eau
  float prof=max(0.,-(s-eau)); vec3 N=hauteur(p); vec2 pr=p+N.xy*.10*min(prof*2.,1.);
  vec3 sable=mix(C(0xF3E2BC),C(0xE3C48C),.5+.5*bruit(p*2.3,0.)); sable*=1.+.05*bruit(p*60.,0.)+.05*bruit(p*24.,0.); float mou=smoothstep(.13,.0,s-ligne(T))*smoothstep(-.2,.0,s-ligne(T)); float trace=smoothstep(.02,-.05,s-.085); sable=mix(sable,sable*vec3(.62,.60,.58),max(mou*.9,trace*.75));
  float cau=caustique(pr); vec3 fond=mix(C(0xF3E2BC),C(0xE3C48C),.5+.5*bruit(pr*2.3,0.)); float recif=smoothstep(.12,.42,fbm(pr*vec2(1.5,2.)+4.,0.,4))*smoothstep(.55,1.5,prof); fond=mix(fond,C(0x2A5A4C),recif*.75); fond*=.62+1.15*cau*exp(-prof*.55);
  float z=prof*1.05+.02; vec3 abso=exp(-z*vec3(2.55,.52,.60)*1.25); vec3 diff=C(0x0A8E95)*(1.-exp(-z*1.1))*exp(-z*.62)*1.05+C(0x02323E)*(1.-exp(-z*.75)); vec3 e=fond*abso+diff*.9; vec3 f=mix(sable,e,smoothstep(-.004,.012,prof));
  // reflets du soleil sur la surface
  float pente=bruit(p*vec2(3.2,2.6),T); float sp=pow(sat(.5+.5*bruit(p*vec2(23.,29.)+N.xy*3.,T)+.10*pente),9.)*smoothstep(-.25,.5,pente); f+=vec3(1.,.98,.9)*sp*2.2*smoothstep(.02,.4,prof); f+=vec3(.55,.8,.85)*.05*sat(N.x*3.+N.y*2.)*smoothstep(.0,.5,prof);
  // l'écume : trois rouleaux qui arrivent, et la dentelle sur le bord
  for(int k=0;k<3;k++){ float t=fract(T+float(k)/3.); float x0=mix(-1.05,.0,t)+.05*bruit(vec2(p.y*3.,float(k)*5.),T); float d=(s-ligne(T))-x0; float force=smoothstep(.1,.75,t)*smoothstep(1.,.93,t); float cr=smoothstep(.030,.0,abs(d))*smoothstep(-.55,.25,bruit(vec2(p.y*7.+float(k)*3.,p.x*5.),T)+.25*force); float tr=smoothstep(-.20,.0,d)*step(d,.0); vec4 v=cellules(p*vec2(13.,15.)+float(k)*3.,T); float dent=smoothstep(.10,.0,abs(v.y-v.x)*.55); f+=vec3(1.)*force*(cr*.75+tr*dent*.30)*smoothstep(.0,.06,prof); f*=1.+.10*force*smoothstep(.05,.0,abs(d-.035)); }
  { float d=s-eau; vec4 v=cellules(p*vec2(16.,18.),T); float dent=smoothstep(.20,.02,(v.y-v.x)); float b=smoothstep(.016,.0,abs(d+.006)); float ar=smoothstep(-.16,-.01,d)*step(d,.0); f=mix(f,vec3(.98,1.,1.)*1.02,sat(b+ar*dent*.85)); }
  // la pirogue, son ombre, et deux mates sous leur chapeau
  { vec2 c=vec2(1.02+.012*sin(tt),-.02+.018*cos(tt)); float a=.42+.05*sin(tt+.8); vec2 q=(p-c)*rot(a); vec2 L=vec2(.86,.215); vec2 qo=(p-c-vec2(.050,-.060))*rot(a); vec2 uo=qo/L+.5; if(all(greaterThan(uo,vec2(0.)))&&all(lessThan(uo,vec2(1.)))) f*=1.-.55*texture(PIR,uo).a;
    float ond=0.; float de=max(abs(q.x)-.40,0.)+abs(q.y)*.0+length(vec2(max(abs(q.x)-.30,0.),q.y)); for(int k=0;k<2;k++){ float t=fract(T+.5*float(k)); ond+=smoothstep(.012,.0,abs(de-.08-.18*t))*(1.-t)*smoothstep(0.,.2,t); } f+=vec3(.7,.95,1.)*.16*ond;
    vec2 u=q/L+.5; if(all(greaterThan(u,vec2(0.)))&&all(lessThan(u,vec2(1.)))){ vec4 k=texture(PIR,u); vec3 cc=lin(k.rgb)*(1.02+.25*(u.y-.5)); f=mix(f,cc,k.a); }
    for(int i=0;i<2;i++){ vec2 h=q-vec2(i==0?-.155:.135,.004); float ph=TAU*(2.*T+.5*float(i)); // pagaie
      vec2 b=vec2(.045*sin(ph),(i==0?1.:-1.)*.125); float pg=smoothstep(.0065,.004,sdSeg(h,vec2(0.),b))+smoothstep(.016,.012,length((h-b*1.12)*vec2(.8,1.))); f=mix(f,C(0xD9B07A),sat(pg)); float d=length(h); float om=smoothstep(.062,.05,length(h-vec2(.014,-.012)));
      f*=1.-.5*om; vec3 ch=i==0?C(0xF7C948):C(0xFFF3DC); float an=atan(h.y,h.x); ch*=.78+.22*sin(an*26.)*smoothstep(.0,.03,d)*.5+.30*sat(dot(normalize(vec3(h/.05,.8)),normalize(vec3(-.5,.6,.6)))); ch=mix(ch,i==0?C(0xE4572E):C(0x1E8F6E),smoothstep(.026,.024,d)*smoothstep(.018,.020,d)); f=mix(f,ch,smoothstep(.050,.046,d)); } }
  // palmiers et leurs ombres
  for(int i=0;i<3;i++){ vec2 c=i==0?vec2(2.62,.40):i==1?vec2(2.66,-.36):vec2(2.02,.80); float r=i==0?.66:i==1?.58:.46; vec2 o=palmier(p-c-vec2(.105,-.125),r,float(i)+1.); f*=1.-.52*o.x; }
  for(int i=0;i<3;i++){ vec2 c=i==0?vec2(2.62,.40):i==1?vec2(2.66,-.36):vec2(2.02,.80); float r=i==0?.66:i==1?.58:.46; vec2 o=palmier(p-c,r,float(i)+1.); vec3 v=mix(mix(C(0x0A2A17),C(0x2F6B32),sat(o.y*1.5)),C(0xC9CB78),sat(o.y*2.2-1.35)); f=mix(f,v,o.x); }
  // un banc de poissons dans le bleu
  for(int i=0;i<12;i++){ vec3 h=h3(float(i)+70.); float a=TAU*(T+.05*h.x)+h.y*1.1; vec2 c=vec2(-.62,.02)+vec2(.62+.16*h.z,.23+.10*h.x)*vec2(cos(a),sin(a)); vec2 di=normalize(vec2(-(.62+.16*h.z)*sin(a),(.23+.10*h.x)*cos(a))); vec2 q=p-c; q=vec2(dot(q,di),dot(q,vec2(-di.y,di.x))); q.y+=.006*sin(q.x*60.+TAU*(T*10.+h.x)); float d=length(q*vec2(1.,3.6))-.040*(.7+.5*h.z); f=mix(f,C(0x01222B),smoothstep(.010,-.006,d)*.65); }
  f*=mix(.42,1.,smoothstep(-2.3,.9,p.x)); return f*.92; }` };
}
