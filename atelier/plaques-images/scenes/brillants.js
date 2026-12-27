/* Or, Chrome, Holo : trois matières qui prennent vraiment la lumière. Fonds clairs, écriture foncée (comme avant). */
{
 const OUTILS=`
mat3 tourne(float ry,float rx,float rz){ float a=sin(ry),b=cos(ry),c=sin(rx),d=cos(rx),e=sin(rz),f=cos(rz); return mat3(f,e,0.,-e,f,0.,0.,0.,1.)*mat3(1.,0.,0.,0.,d,c,0.,-c,d)*mat3(b,0.,-a,0.,1.,0.,a,0.,b); }
`;
 PLAQUES.or={ nom:'Or', pa:'#E9BF55', pb:'#D9A32E', tx:'#2A1A00', duree:5, ips:24, ech:36, obt:.5, halo:.22, seuil:1.5, brut:true, satur:1.0, bord:[0,.2], affiche:.1, glsl:OUTILS+`
const vec3 OR=vec3(1.,.560,.105);
vec3 salle(vec3 d){ vec3 c=mix(vec3(.10,.07,.05),vec3(.74,.72,.68),smoothstep(-.7,.9,d.y)); c+=vec3(1.,.98,.92)*3.8*smoothstep(.70,.82,dot(d,normalize(vec3(-.45,.75,.5)))); c+=vec3(1.,.9,.7)*1.6*smoothstep(.72,.95,dot(d,normalize(vec3(.85,.2,.4)))); c*=1.-.75*smoothstep(.13,.02,abs(d.y+.05+.1*d.x)); return c; }
// la couronne : huit pointes, un bandeau de pierres, des perles d'or
vec2 U(vec2 a,vec2 b){ return a.x<b.x?a:b; }
vec2 carte(vec3 p){ float a=atan(p.z,p.x), sec=TAU/8.; float k=a/sec; float f=abs(fract(k)-.5)*2.; float r=length(p.xz); float ev=.045*(p.y+.05); float R=.36+ev; float haut=.02+.27*pow(f,1.7); float coq=max(abs(r-R)-.016,max(p.y-haut,-p.y-.20)); coq=smax(coq,-(length(vec2((fract(k)-.5)*sec*R,p.y-.0+.03))-.050),.012); vec2 m=vec2(coq*.8,1.);
  m=U(m,vec2(length(vec2(r-R,p.y+.195))-.030,1.)); m=U(m,vec2(length(vec2(r-R,p.y+.085))-.017,1.));
  float an=(floor(k)+.0)*sec; float ai=a-an; if(ai>sec*.5) an+=sec; vec3 q=p-vec3(cos(an)*(.36+.045*.35),.325,sin(an)*(.36+.045*.35)); m=U(m,vec2(length(q)-.040,1.));
  float am=(floor(k)+.5)*sec; vec3 d=vec3(cos(am),0.,sin(am)); vec3 g=p-d*(R+.012)-vec3(0.,-.14,0.); vec3 h=vec3(dot(g,vec3(-d.z,0.,d.x)),g.y,dot(g,d)); float pi=sdEllipse(h,vec3(.040,.034,.022)); m=U(m,vec2(pi*.9,2.+mod(floor(k)+8.,2.)));
  float am2=an; vec3 d2=vec3(cos(am2),0.,sin(am2)); vec3 g2=p-d2*(R+.010)-vec3(0.,-.14,0.); m=U(m,vec2(length(g2)-.020,1.)); return m; }
vec3 nor(vec3 p){ vec2 e=vec2(.0014,-.0014); return normalize(e.xyy*carte(p+e.xyy).x+e.yyx*carte(p+e.yyx).x+e.yxy*carte(p+e.yxy).x+e.xxx*carte(p+e.xxx).x); }
vec4 couronne(vec2 q,mat3 m){ if(dot(q,q)>.36) return vec4(0.); vec3 o=vec3(q,1.3)*m, d=vec3(0.,0.,-1.)*m; float t=.6; vec2 h; bool ok=false; for(int i=0;i<110;i++){ h=carte(o+d*t); if(h.x<.0006){ ok=true; break; } t+=h.x*.75; if(t>2.1) break; } if(!ok) return vec4(0.); vec3 p=o+d*t, n=nor(p), N=m*n, V=vec3(0.,0.,1.); float ao=.45+.55*sat(carte(p+n*.04).x/.035);
  vec3 r=reflect(-V,lobe(N,.20)); vec3 e=salle(r); if(h.y<1.5) return vec4(OR*(pow(e,vec3(1.15))*1.25+.10)*mix(.55,1.,ao)+vec3(1.,.85,.5)*.16*sat(e.r-1.4),1.); vec3 g=h.y<2.5?vec3(.85,.02,.05):vec3(.02,.22,.80); return vec4(g*(.30+.9*sat(dot(N,normalize(vec3(-.4,.7,.6))))+.8*pow(sat(1.-N.z),2.))+fresnel(N.z,vec3(.10))*e*1.3,1.); }
float onde(vec2 p){ return .55*bruit(p*vec2(.75,1.5)+.3*bruit(p*1.3,T),T)+.20*bruit(p*vec2(1.7,3.2)+4.,T)+.05*bruit(p*vec2(4.,6.)+9.,T); }
vec3 scene(vec2 p){ float tt=TAU*T; vec2 c=vec2(1.92,-.035); vec2 e=vec2(.01,0.); float am=mix(.10,.62,smoothstep(-1.8,1.8,p.x)); float a=onde(p), b=onde(p+e.xy), d=onde(p+e.yx); vec3 n=normalize(vec3((a-b)/e.x*am,(a-d)/e.x*am,1.));
  vec3 r=reflect(vec3(0.,0.,-1.),lobe(n,.34)); vec3 e2=vec3(.62+.34*r.y)+vec3(1.,.95,.86)*1.9*pow(sat(dot(r,normalize(vec3(-.40,.62,.68)))),7.)+vec3(1.,.85,.6)*.7*pow(sat(dot(r,normalize(vec3(.62,-.25,.74)))),9.); e2*=mix(1.,.55+.9*smoothstep(-.35,.45,r.y+.25*r.x),smoothstep(-.8,1.2,p.x)); vec3 f=OR*(mix(vec3(.62),e2,.70)*1.02+.06)+vec3(.9,.72,.35)*.16*pow(sat(e2.r-1.1),1.)*1.; f=mix(f,C(0xF0B93A),mix(.72,.0,smoothstep(-2.,1.1,p.x)));
  // fines gravures dans le métal, qui accrochent la lumière qui passe
  float gr=abs(fract((p.x+p.y*.9)*13.)-.5); float pass=exp(-pow((p.x+.5*p.y-mix(-4.4,4.6,T))/.42,2.)); f*=1.+.05*smoothstep(.10,.02,gr); f+=vec3(1.,.85,.45)*.40*pass;
  vec2 o=p-c-vec2(.0,-.03); { float mx=max(f.r,max(f.g,f.b)); f=mix(f/max(1.,mx),vec3(1.,.90,.62),sat((mx-1.25)*.55)); } float pro=smoothstep(.15,1.75,p.x); f=mix(f,f*f*vec3(.72,.46,.22)+vec3(.030,.012,.001),pro*.93); f+=vec3(1.,.52,.10)*.16*exp(-dot(o,o)*5.5); o=p-c-vec2(.06,-.09); f*=1.-.55*exp(-dot(o*vec2(1.,1.3),o*vec2(1.,1.3))*9.); vec4 K=couronne((p-c)/1.06,tourne(T*TAU/8.,.40+.05*sin(tt),-.13+.04*sin(tt))); { float mx=max(K.r,max(K.g,K.b)); K.rgb=mix(K.rgb/max(1.,mx),vec3(1.,.93,.70),sat((mx-1.15)*.60)); } f=mix(f,K.rgb,K.a);
  f+=vec3(1.,.97,.85)*etoile(p-vec2(1.60,.27),.20,4200.)*2.6*pulse(T,.10,.07)+vec3(1.,.97,.85)*etoile(p-vec2(2.20,.24),.15,6000.)*2.4*pulse(T,.44,.06)+vec3(1.,.97,.85)*etoile(p-vec2(1.88,-.20),.12,8000.)*2.2*pulse(T,.76,.06);
  for(int i=0;i<16;i++){ vec3 h=h3(float(i)+610.), k=h3(float(i)+640.); vec2 y=vec2(mix(-1.6,2.6,h.x),mix(-.44,.44,h.y)); f+=vec3(1.,.96,.82)*etoile(p-y,mix(.03,.07,k.x),30000.)*1.6*pulse(T,k.y,.05); }
  return f; }` };

 PLAQUES.chrome={ nom:'Chrome', pa:'#D3D9DF', pb:'#AEB8C5', tx:'#0F141B', duree:6, ips:24, ech:36, obt:.5, halo:.16, seuil:1.6, brut:true, satur:1., bord:[0,.2], affiche:.42, glsl:OUTILS+`
vec3 salle(vec3 d){ float y=d.y+.07*sin(d.x*4.+1.)+.03*sin(d.x*11.); vec3 haut=mix(vec3(1.25,1.30,1.36),vec3(.20,.25,.32),smoothstep(.02,.52,y)); haut=mix(haut,vec3(.95,1.,1.06),smoothstep(.60,.95,y)); vec3 bas=mix(vec3(.010,.013,.018),vec3(.52,.57,.64),smoothstep(.0,.75,-y)); vec3 c=mix(bas,haut,smoothstep(-.012,.012,y)); c+=vec3(1.)*3.*smoothstep(.84,.90,dot(d,normalize(vec3(-.5,.70,.5)))); c+=vec3(1.)*1.6*smoothstep(.045,.0,abs(d.x-.66))*smoothstep(-.2,.3,d.y); c+=vec3(.55,1.,.04)*.45*smoothstep(.82,.97,dot(d,normalize(vec3(.75,-.45,.3)))); return c; }
vec3 bille(int i){ float t=TAU*T; if(i==0) return vec3(0.,.0,.315); if(i==1) return vec3(-.60+.20*sin(t),-.07+.08*cos(t),.170); if(i==2) return vec3(.50+.09*cos(t+1.),.20+.09*sin(t+1.),.120); if(i==3) return vec3(.47+.09*sin(t+2.4),-.27+.06*cos(t),.095); if(i==4) return vec3(-1.05+.16*sin(t+.9),.10+.12*sin(t+2.),.110); if(i==5) return vec3(-.36+.10*cos(t),.34+.06*sin(t*2.+1.),.075); return vec3(-1.52+.14*sin(t+3.),-.15+.10*cos(t+1.),.075); }
float carte(vec3 p){ float d=1e3; for(int i=0;i<7;i++){ vec3 b=bille(i); float s=length(p-vec3(b.xy,0.))-b.z; d=i==0?s:smin(d,s,.13); } return d; }
vec3 nor(vec3 p){ vec2 e=vec2(.0015,-.0015); return normalize(e.xyy*carte(p+e.xyy)+e.yyx*carte(p+e.yyx)+e.yxy*carte(p+e.yxy)+e.xxx*carte(p+e.xxx)); }
float relief(vec2 p){ return .5*bruit(p*vec2(.8,1.3)+2.,T)+.18*bruit(p*vec2(2.,3.)+6.,T); }
vec3 scene(vec2 p){ vec2 c=vec2(1.92,.0); vec2 q=p-c; vec2 e=vec2(.01,0.); float am=mix(.10,.55,smoothstep(-1.8,1.4,p.x)); float a=relief(p), b=relief(p+e.xy), g=relief(p+e.yx); vec3 n=normalize(vec3((a-b)/e.x*am,(a-g)/e.x*am,1.)); vec3 r=reflect(vec3(0.,0.,-1.),lobe(n,.40)); vec3 fo=vec3(.58,.63,.69)*(1.+.55*n.y+.35*n.x); fo+=vec3(.55)*pow(sat(dot(n,normalize(vec3(-.30,.36,1.)))),60.)*am*1.2; vec3 f=fo; f*=1.+.05*bruit(vec2(p.x*2.,p.y*190.),0.); f*=mix(1.02,.80,smoothstep(-.5,2.4,p.x));
  // ombre douce des gouttes sur le métal
  float om=1.; { float d=1e3; for(int i=0;i<7;i++){ vec3 b=bille(i); d=smin(d,length(q-b.xy-vec2(.045,-.075))-b.z,.13); } om=1.-.62*smoothstep(.16,-.10,d); } f*=om;
  vec3 o=vec3(q,1.2), d=vec3(0.,0.,-1.); float t=.7; bool ok=false; for(int i=0;i<80;i++){ float h=carte(o+d*t); if(h<.0006){ ok=true; break; } t+=h*.85; if(t>1.7) break; }
  if(ok){ vec3 x=o+d*t, N=nor(x); vec3 rr=reflect(d,lobe(N,.10)); vec3 s=salle(rr); // un deuxième rebond : les gouttes se reflètent l'une dans l'autre
    float u=.02; for(int i=0;i<18;i++){ float h=carte(x+N*.01+rr*u); if(h<.002){ s=salle(reflect(rr,nor(x+rr*u)))*.55; break; } u+=max(h,.02); if(u>1.2) break; } f=vec3(.93,.96,1.)*s*.92; }
  f+=vec3(1.)*etoile(q-vec2(-.11,.15),.22,3800.)*1.6*(.7+.3*sin(TAU*T)); return f; }` };

 const pts=[]; for(let i=0;i<10;i++){ const a=Math.PI/2+i*Math.PI/5, r=i%2?.40:.80; pts.push([Math.cos(a)*r,Math.sin(a)*r]); }
 PLAQUES.holo={ nom:'Holo', pa:'#D9FBF6', pb:'#FFD9DF', tx:'#131A20', duree:5, ips:24, ech:36, obt:.5, halo:.14, seuil:1.6, brut:true, satur:1.05, bord:[0,.2], affiche:.2, uni:'uniform sampler2D ET;', textures:async m=>({ET:champDistance(m,768,768,(x,w)=>{ x.setTransform(w/2,0,0,-w/2,w/2,w/2); x.lineJoin='round'; x.lineWidth=.20; x.strokeStyle='#fff'; x.beginPath(); pts.forEach(([a,b],i)=>i?x.lineTo(a*.92,b*.92-.03):x.moveTo(a*.92,b*.92-.03)); x.closePath(); x.fill(); x.stroke(); })}), glsl:OUTILS+`
// l'arc-en-ciel du film holographique, sans violet : cyan, menthe, citron, pêche, rose, blanc
vec3 irise(float t){ t=fract(t)*6.; vec3 a[7]=vec3[7](vec3(.40,.93,1.),vec3(.45,1.,.74),vec3(.96,1.,.45),vec3(1.,.74,.42),vec3(1.,.50,.56),vec3(1.,.90,.88),vec3(.40,.93,1.)); int i=int(t); return pow(mix(a[i],a[i+1],smoothstep(0.,1.,fract(t))),vec3(1.7)); }
float pli(vec2 p){ return .60*bruit(p*vec2(.7,1.1)+1.,T)+.22*bruit(p*vec2(1.9,2.6)+5.,T)+.08*bruit(p*vec2(5.,6.)+8.,T); }
float et2(vec2 q){ vec2 c=clamp(q,-.98,.98); return texture(ET,c*.5+.5).r*2.+length(q-c); }
float carte(vec3 p){ float d=et2(p.xy); float h=.035+.27*sat(-d/.36); return max(d,abs(p.z)-h)*.6; }
vec3 nor(vec3 p){ vec2 e=vec2(.003,-.003); return normalize(e.xyy*carte(p+e.xyy)+e.yyx*carte(p+e.yyx)+e.yxy*carte(p+e.yxy)+e.xxx*carte(p+e.xxx)); }
vec3 salle(vec3 d){ vec3 c=irise(d.x*.55+d.y*.75+T)*mix(.55,1.05,smoothstep(-.6,.6,d.y)); c+=vec3(1.)*2.8*smoothstep(.76,.86,dot(d,normalize(vec3(-.45,.72,.52)))); c*=1.-.55*smoothstep(.16,.02,abs(d.y+.12)); return c; }
vec3 scene(vec2 p){ float tt=TAU*T; vec2 c=vec2(1.92,.0); vec2 e=vec2(.01,0.); float am=mix(.12,.60,smoothstep(-1.8,1.6,p.x)); float a=pli(p), b=pli(p+e.xy), g=pli(p+e.yx); vec3 n=normalize(vec3((a-b)/e.x*am,(a-g)/e.x*am,1.)); 
  // film holographique froissé : la couleur dépend de l'angle, les plis accrochent la lumière
  float ph=.62*bruit(p*vec2(.42,.75)+3.,T)+p.x*.24+p.y*.42+.16*n.x+.12*n.y+T; vec3 ir=mix(irise(ph),vec3(1.),.16); vec3 l1=normalize(vec3(.40*sin(tt),.40*cos(tt),1.)); float br=pow(sat(dot(n,l1)),50.), br2=pow(sat(dot(n,normalize(vec3(-.45,.35,1.)))),90.);
  vec3 f=ir*(.86+.20*n.y)+vec3(1.)*.20*br+vec3(1.)*.55*br2*am*1.6; f*=1.-.20*smoothstep(.75,.45,n.z); f=mix(mix(f,vec3(.74,.95,.92),.50),f,smoothstep(-2.,.6,p.x));
  // trame du film : fines lignes croisées
  f*=1.+.05*sin((p.x+p.y)*150.)*sin((p.x-p.y)*150.);
  // étoiles imprimées dans le film, comme sur une carte rare
  for(int i=0;i<13;i++){ vec3 k=h3(float(i)+910.), l=h3(float(i)+940.); vec2 y=vec2(mix(-1.7,1.35,(float(i)+.7*k.x)/13.),mix(-.36,.36,k.y)); float r=mix(.030,.085,l.x*l.x); vec2 q=(p-y)*rot(l.y*3.)/r; float d=et2(q*.9); float b2=.35+.65*pow(.5+.5*sin(tt*(1.+floor(l.z*2.))+k.z*TAU),2.); f=mix(f,vec3(1.),smoothstep(.04,-.04,d)*b2*.72); }
  vec2 o=p-c-vec2(.04,-.07); f*=1.-.50*smoothstep(.30,-.35,et2(o/.50)*.5);
  // la grande étoile en métal irisé
  { mat3 m=tourne(.55*sin(tt),.28*cos(tt),.10*sin(tt+1.)); vec2 q=(p-c)/.53; if(dot(q,q)<1.45){ vec3 oo=vec3(q,1.2)*m, d=vec3(0.,0.,-1.)*m; float t=.6; bool ok=false; for(int i=0;i<110;i++){ float h=carte(oo+d*t); if(h<.0010){ ok=true; break; } t+=h; if(t>2.2) break; } if(ok){ vec3 x=oo+d*t, N=m*nor(x); vec3 r=reflect(vec3(0.,0.,-1.),lobe(N,.16)); vec3 ic=irise(N.x*.75+N.y*.55+.25*x.y+T+.1); float cle=sat(dot(N,normalize(vec3(-.45,.65,.65)))); f=ic*(.42+.75*cle)+ic*.35*salle(r)+vec3(1.)*.9*pow(sat(dot(r,normalize(vec3(-.45,.72,.52)))),14.)+vec3(1.)*.35*smoothstep(.022,.0,abs(et2(x.xy)))*0.; } } }
  f+=vec3(1.)*etoile(p-vec2(1.72,.24),.24,3600.)*2.*pulse(T,.2,.08)+vec3(1.)*etoile(p-vec2(2.18,-.05),.16,5600.)*1.8*pulse(T,.62,.07);
  return f; }` };
}
