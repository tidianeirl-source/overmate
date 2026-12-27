/* Rubis, Saphir, Émeraude : de vraies pierres taillées. Une pierre = des plans ; la lumière entre, rebondit sur les facettes du dessous, se teinte et ressort. */
{
  const D=Math.PI/180, plan=(az,el,d)=>[Math.cos(el*D)*Math.cos(az*D),Math.sin(el*D),Math.cos(el*D)*Math.sin(az*D),d];     // az = tour, el = inclinaison, d = distance au centre
  const ronde=()=>{ const P=[[0,1,0,.40]]; for(let i=0;i<8;i++){ P.push(plan(i*45,56,.865)); P.push(plan(i*45+22.5,70,.655)); P.push(plan(i*45,-49,.68)); }
    for(let i=0;i<16;i++){ P.push(plan(i*22.5+11.25,48,.965)); P.push(plan(i*22.5+11.25,-46.5,.735)); P.push(plan(i*22.5+11.25,0,1)); } return P; };
  const baguette=()=>{ const P=[[0,1,0,.36],[0,-1,0,.62]]; const c=[[0,1.12],[180,1.12],[90,.80],[270,.80],[45,1.14],[135,1.14],[225,1.14],[315,1.14]];
    for(const [az,r] of c){ P.push(plan(az,0,r)); for(const [el,y] of [[34,.12],[50,.22],[64,.30]]){ const e=el*D; P.push(plan(az,el,Math.cos(e)*(r-(y-.05)*.9)+Math.sin(e)*y)); } for(const [el,y] of [[-38,-.08],[-52,-.30],[-66,-.48]]){ const e=el*D; P.push(plan(az,el,Math.cos(e)*(r-(-y-.05)*1.05)-Math.sin(e)*-y)); } } return P; };
  const uni=P=>({PL:P.flat(),NPL:P.length});
  const GEMME=`
uniform vec4 PL[80]; uniform int NPL;
vec3 studio(vec3 d){ // la pièce autour de la pierre : du noir, et quelques grandes lampes
  float h=d.y*.5+.5; vec3 c=mix(vec3(.02),vec3(.16),h*h)*TEINTE_AIR;
  c+=vec3(1.)*9.*smoothstep(.90,.955,dot(d,normalize(vec3(-.55,.75,.45))));
  c+=vec3(1.)*6.*smoothstep(.93,.965,dot(d,normalize(vec3(.75,.35,.6))));
  c+=LUEUR*5.*smoothstep(.78,.93,dot(d,normalize(vec3(.3,-.8,.35))));
  c+=vec3(1.)*3.5*smoothstep(.05,.0,abs(d.y-.42-.2*d.x))*smoothstep(.1,.5,d.z);
  c+=LUEUR*2.6*smoothstep(.86,.97,dot(d,normalize(vec3(-.9,-.1,-.4)))); c+=vec3(1.)*4.*smoothstep(.95,.985,dot(d,normalize(vec3(.1,.25,-1.))));
  return c; }
bool perce(vec3 o,vec3 d,out float a,out float b,out vec3 na,out vec3 nb){ a=-1e4; b=1e4; na=nb=vec3(0.); for(int i=0;i<NPL;i++){ vec4 q=PL[i]; float k=dot(q.xyz,d), s=q.w-dot(q.xyz,o); if(abs(k)<1e-5){ if(s<0.) return false; continue; } float t=s/k; if(k<0.){ if(t>a){ a=t; na=q.xyz; } } else if(t<b){ b=t; nb=q.xyz; } } return a<b; }
float fres(float c,float n){ float r=(n-1.)/(n+1.); r*=r; return r+(1.-r)*pow(1.-sat(c),5.); }
vec4 gemme(vec2 q,float r,mat3 m,float flou,vec3 abso,float ior,float disp){ q+=disque()*flou; q/=r; if(dot(q,q)>1.75) return vec4(0.);
  vec3 o=vec3(q,4.)*m, d=vec3(0.,0.,-1.)*m; float a,b; vec3 na,nb; if(!perce(o,d,a,b,na,nb)) return vec4(0.);
  vec3 col=vec3(0.), pe=o+d*a; float F0=fres(-dot(d,na),ior); col+=F0*min(studio(m*reflect(d,na)),vec3(5.))*mix(LUEUR,vec3(1.),.45)*.62;
  for(int c=0;c<3;c++){ float n=ior+disp*float(c-1), att=1.-F0, s=0.; vec3 e=refract(d,na,1./n), pos=pe;
    for(int k=0;k<9;k++){ float u,v; vec3 nu,nv; perce(pos-e*.002,e,u,v,nu,nv); v=max(v-.002,0.); pos+=e*v; att*=exp(-abso[c]*v); vec3 z=refract(e,-nv,n); float f=1.; if(dot(z,z)>.1){ f=fres(-dot(z,-nv),n); s+=att*(1.-f)*studio(m*z)[c]; } att*=f; if(att<.004) break; e=reflect(e,-nv); }
    col[c]+=s; }
  return vec4(col,1.); }
mat3 tourne(float ry,float rx,float rz){ float a=sin(ry),b=cos(ry),c=sin(rx),d=cos(rx),e=sin(rz),f=cos(rz); return mat3(f,e,0.,-e,f,0.,0.,0.,1.)*mat3(1.,0.,0.,0.,d,c,0.,-c,d)*mat3(b,0.,-a,0.,1.,0.,a,0.,b); }
vec3 fond(vec3 f,vec3 g,vec2 p){ vec2 q=p-vec2(1.92,0.); float pres=exp(-dot(q,q)*2.6); return f*(1.-.55*exp(-dot(q,q)*5.))+min(g,vec3(2.2))*.15*smoothstep(-2.5,.4,p.x)*(1.-.9*pres)*mix(1.,.55,smoothstep(.6,2.4,p.x)); }
vec3 sur(vec3 fond,vec4 g){ return mix(fond,g.rgb,g.a); }
vec3 poussiere(vec2 p){ vec3 s=vec3(0.); for(int i=0;i<26;i++){ vec3 h=h3(float(i)+300.), k=h3(float(i)+700.); vec2 c=vec2(mix(-2.6,2.6,h.x)+.05*sin(TAU*(T+h.z)),mod(h.y+T*(h.z>.6?1.:0.)+.02*sin(TAU*(T*2.+k.x)),1.)-.5); float z=mix(.0022,.0062,k.y*k.y); float f=.35+.65*pow(.5+.5*sin(TAU*(T*(1.+floor(k.z*3.))+k.x)),3.); s+=exp(-dot(p-c,p-c)/(z*z))*f*bosse(c.y+.5,.12,.12); } return s; }
`;
  const fiche=(o)=>({ duree:5, ips:24, ech:48, obt:.5, halo:.55, seuil:1.1, expo:1, bord:[0,.2], textures:async()=>uni(o.coupe()), ...o, glsl:`#define TEINTE_AIR ${o.air}\n#define LUEUR ${o.lueur}\n`+GEMME+o.dessin });

  PLAQUES.rubis=fiche({ affiche:.43, nom:'Rubis', pa:'#2B040B', pb:'#8E0F24', coupe:ronde, air:'vec3(1.,.5,.55)', lueur:'vec3(1.,.12,.16)', dessin:`
vec3 scene(vec2 p){ float a=T*TAU/8.; vec3 ab=vec3(.10,3.1,2.5);
  vec3 f=mix(C(0x1E0207),C(0x7A0A1E),smoothstep(-2.2,2.4,p.x+.35*p.y)); f+=C(0xFF2A3C)*.30*exp(-dot(p-vec2(1.9,.02),p-vec2(1.9,.02))*1.6);
  vec4 g=gemme(p-vec2(1.95,-.1),3.1,tourne(-a,1.25,0.),.05,ab*.5,1.77,.02); f=fond(f,g.rgb*vec3(.5,.06,.08),p);
  for(int i=0;i<5;i++){ vec3 h=h3(float(i)+11.); float x=1.16-.56*float(i)-.14*h.x, z=mix(.15,.085,h.y); vec2 c=vec2(x,mix(-.26,.26,h.z)+.035*sin(TAU*(T+h.x))); vec4 e=gemme(p-c,z,tourne(a+h.x*6.,.5+h.y+.25*sin(TAU*(T+h.z)),h.z*2.-1.),.001+.0024*float(i),ab*.55,1.77,.03); e.rgb*=mix(.95,.4,float(i)/5.); f=sur(f,e); }
  vec4 G=gemme(p-vec2(1.95,.0),.46,tourne(a,.42+.05*sin(TAU*T),.10),.0,ab*.42,1.77,.035); f=sur(f,G);
  f+=vec3(1.,.75,.75)*etoile(p-vec2(1.70,.20),.16,5000.)*2.2*pulse(T,.22,.07)+vec3(1.,.8,.8)*etoile(p-vec2(2.17,.13),.13,7000.)*2.*pulse(T,.62,.06)+vec3(1.,.8,.8)*etoile(p-vec2(1.95,-.24),.1,9000.)*1.6*pulse(T,.88,.05);
  return f+poussiere(p)*vec3(1.,.5,.5)*.8; }` });

  PLAQUES.saphir=fiche({ nom:'Saphir', pa:'#030C2B', pb:'#0D3BA8', coupe:ronde, air:'vec3(.5,.75,1.)', lueur:'vec3(.1,.45,1.)', dessin:`
vec3 scene(vec2 p){ vec3 ab=vec3(3.2,1.25,.06);
  vec3 f=mix(C(0x020820),C(0x0B3AA6),smoothstep(-2.2,2.4,p.x+.35*p.y)); f+=C(0x2E7BFF)*.28*exp(-dot(p-vec2(1.9,.02),p-vec2(1.9,.02))*1.6);
  vec4 g=gemme(p-vec2(1.9,.0),3.4,tourne(T*TAU/8.,1.57,0.),.05,ab*.5,1.77,.02); f=fond(f,g.rgb*vec3(.05,.17,.5),p);
  for(int i=0;i<5;i++){ vec3 h=h3(float(i)+51.); float x=1.12-.56*float(i)-.14*h.x, z=mix(.15,.085,h.y); vec2 c=vec2(x,mix(-.26,.26,h.z)+.035*sin(TAU*(T+h.x))); vec4 e=gemme(p-c,z,tourne(h.x*6.+T*TAU/8.,1.1+.3*sin(TAU*(T+h.z)),h.z*2.-1.),.001+.0024*float(i),ab*.55,1.77,.03); e.rgb*=mix(.95,.4,float(i)/5.); f=sur(f,e); }
  vec4 G=gemme(p-vec2(1.93,.0),.445,tourne(.2+.22*sin(TAU*T),1.32+.20*cos(TAU*T),.0),.0,ab*.42,1.77,.035); f=sur(f,G);
  f+=vec3(.8,.9,1.)*etoile(p-vec2(1.72,.22),.17,5000.)*2.2*pulse(T,.12,.07)+vec3(.8,.9,1.)*etoile(p-vec2(2.19,-.06),.13,7000.)*2.*pulse(T,.5,.06)+vec3(.8,.9,1.)*etoile(p-vec2(1.86,-.25),.11,9000.)*1.6*pulse(T,.8,.05);
  return f+poussiere(p)*vec3(.5,.75,1.)*.8; }` });

  PLAQUES.emeraude=fiche({ nom:'Émeraude', pa:'#02180F', pb:'#07683F', coupe:baguette, air:'vec3(.6,1.,.8)', lueur:'vec3(.12,1.,.5)', dessin:`
vec3 scene(vec2 p){ vec3 ab=vec3(3.4,.22,1.55);
  vec3 f=mix(C(0x01120B),C(0x066B40),smoothstep(-2.2,2.4,p.x+.35*p.y)); f+=C(0x1FE08A)*.22*exp(-dot(p-vec2(1.9,.02),p-vec2(1.9,.02))*1.6);
  vec4 g=gemme(p-vec2(1.7,.0),2.9,tourne(.12*sin(TAU*T),1.45,.0),.05,ab*.5,1.58,.02); f=fond(f,g.rgb*vec3(.04,.34,.17),p);
  for(int i=0;i<5;i++){ vec3 h=h3(float(i)+91.); float x=.98-.54*float(i)-.14*h.x, z=mix(.14,.08,h.y); vec2 c=vec2(x,mix(-.26,.26,h.z)+.035*sin(TAU*(T+h.x))); vec4 e=gemme(p-c,z,tourne(h.x*6.+.4*sin(TAU*T),1.1+.35*sin(TAU*(T+h.z)),h.z*2.-1.),.001+.0024*float(i),ab*.55,1.58,.03); e.rgb*=mix(.95,.4,float(i)/5.); f=sur(f,e); }
  vec4 G=gemme(p-vec2(1.88,.0),.46,tourne(.18*sin(TAU*T),1.12+.12*cos(TAU*T),-.16),.0,ab*.42,1.58,.03); f=sur(f,G);
  f+=vec3(.8,1.,.9)*etoile(p-vec2(1.56,.2),.16,5000.)*2.2*pulse(T,.3,.07)+vec3(.8,1.,.9)*etoile(p-vec2(2.25,.10),.13,7000.)*2.*pulse(T,.68,.06)+vec3(.8,1.,.9)*etoile(p-vec2(1.98,-.22),.1,9000.)*1.6*pulse(T,.95,.05);
  return f+poussiere(p)*vec3(.5,1.,.75)*.8; }` });
}
