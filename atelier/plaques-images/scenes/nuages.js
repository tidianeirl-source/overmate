/* Nuages : les nuages porte-bonheur, découpés dans du papier et cousus d'or, devant une grande lune. Chaque couche flotte à son rythme et porte son ombre. */
{
 const W=1792, H=672, X0=0;                                                                   // zone dessinée : x de 0 à 2,667, toute la hauteur
 const rep=(x,w,h)=>x.setTransform(h,0,0,-h,-X0*h,h/2);
 // un nuage : des bosses rondes, un ventre, une ou deux traînes
 const forme=(x,n)=>{ for(const [a,b,r] of n.b){ x.beginPath(); x.arc(a,b,r,0,7); x.fill(); } for(const t of n.t||[]){ x.beginPath(); x.moveTo(t[0],t[1]); x.bezierCurveTo(t[2],t[3],t[4],t[5],t[6],t[7]); x.bezierCurveTo(t[8],t[9],t[10],t[11],t[12],t[13]); x.closePath(); x.fill(); } if(n.v){ x.beginPath(); x.moveTo(...n.v[0]); for(const p of n.v.slice(1)) x.lineTo(...p); x.closePath(); x.fill(); } };
 // les volutes : une spirale dans chaque bosse
 const volutes=(x,n,ep)=>{ x.strokeStyle='#fff'; x.lineCap='round'; x.lineJoin='round'; x.lineWidth=ep; for(const [a,b,r,s,a0] of n.s||[]){ x.beginPath(); for(let i=0;i<=110;i++){ const u=i/110, an=(a0??1.2)+s*u*3.05*Math.PI, q=r*(.80-.62*Math.pow(u,.80)); const X=a+q*Math.cos(an), Y=b+q*Math.sin(an); i?x.lineTo(X,Y):x.moveTo(X,Y); } x.stroke(); } for(const l of n.l||[]){ x.beginPath(); x.moveTo(l[0],l[1]); x.bezierCurveTo(l[2],l[3],l[4],l[5],l[6],l[7]); x.stroke(); } };
 const ROUGE={ b:[[1.17,-.215,.085],[1.31,-.110,.125],[1.52,-.005,.165],[1.79,.030,.190],[2.05,-.065,.150],[2.23,-.175,.105],[1.44,-.225,.110],[1.68,-.235,.120],[1.93,-.230,.115],[2.10,-.235,.090],[1.42,-.13,.11],[1.64,-.12,.14],[1.88,-.12,.14],[2.08,-.16,.10]], t:[[1.20,-.135,1.02,-.150,.86,-.265,.50,-.262,.80,-.330,1.02,-.310,1.25,-.300],[2.20,-.110,2.36,-.150,2.46,-.262,2.66,-.250,2.50,-.320,2.34,-.322,2.10,-.318]], v:[[1.17,-.20],[2.2,-.17],[2.18,-.318],[1.2,-.300]], s:[[1.31,-.110,.125,-1,2.6],[1.52,-.005,.165,-1,2.4],[1.79,.030,.190,1,.7],[2.05,-.065,.150,1,.5],[2.23,-.175,.105,1,.4],[1.17,-.215,.085,-1,2.8]], l:[[.62,-.268,.86,-.275,1.0,-.235,1.12,-.262],[1.30,-.255,1.42,-.205,1.50,-.265,1.62,-.222],[1.62,-.222,1.74,-.180,1.84,-.265,1.96,-.215],[1.96,-.215,2.08,-.185,2.20,-.290,2.50,-.272]] };
 const petit=(a,b,k,s=1)=>({ b:[[a-.13*k*s,b-.02*k,.060*k],[a-.03*k*s,b+.035*k,.085*k],[a+.09*k*s,b+.005*k,.070*k],[a+.17*k*s,b-.035*k,.045*k]], v:[[a-.13*k*s,b-.08*k],[a+.17*k*s,b-.08*k],[a+.17*k*s,b-.03*k],[a-.13*k*s,b-.02*k]], t:[[a+.16*k*s,b+.005*k,a+.26*k*s,b-.01*k,a+.30*k*s,b-.065*k,a+.46*k*s,b-.062*k,a+.32*k*s,b-.10*k,a+.22*k*s,b-.085*k,a+.10*k*s,b-.08*k]], s:[[a-.03*k*s,b+.035*k,.085*k,s,1.4+.6*s],[a+.09*k*s,b+.005*k,.070*k,s,1.4-.8*s],[a-.13*k*s,b-.02*k,.058*k,-s,1.4+1.2*s]] });
 const LOIN=[petit(.42,.24,.95),petit(1.02,.36,.60,-1),petit(2.44,.34,.95,-1)], DEVANT=[petit(2.36,-.415,1.45,-1),petit(.96,-.470,1.25),petit(.22,-.42,.85,-1)];
 const champs=(m,ns,ep)=>[champDistance(m,W,H,(x,w,h)=>{ rep(x,w,h); ns.forEach(n=>forme(x,n)); }),champDistance(m,W,H,(x,w,h)=>{ rep(x,w,h); ns.forEach(n=>volutes(x,n,ep)); })];
 PLAQUES.nuages={ nom:'Nuages', pa:'#04161A', pb:'#0F4F50', duree:7, ips:20, ech:14, obt:.6, halo:.40, seuil:.95, bord:[0,.2], affiche:.12, uni:'uniform sampler2D N0,V0,N1,V1,N2,V2;',
 textures:async m=>{ const [a,b]=champs(m,LOIN,.0058), [c,d]=champs(m,[ROUGE],.0095), [e,f]=champs(m,DEVANT,.0080); return {N0:a,V0:b,N1:c,V1:d,N2:e,V2:f}; }, glsl:`
const vec2 LU=vec2(1.98,.105);
float lis(sampler2D s,vec2 p){ vec2 u=vec2(p.x/2.66667,p.y+.5); vec2 c=clamp(u,.001,.999); return texture(s,c).r+length((u-c)*vec2(2.66667,1.)); }
float papier(vec2 p){ return .5+.5*(bruit(p*60.,0.)*.6+bruit(p*150.,0.)*.5+bruit(p*vec2(18.,42.),0.)*.4); }
const vec3 LL=vec3(-.52,.70,.49);
vec3 orOr(vec3 n,float pa){ vec3 r=reflect(vec3(0.,0.,-1.),n); float s=smoothstep(.25,.95,dot(r,normalize(LL))); return vec3(1.,.63,.22)*(.22+.55*sat(.5+.5*n.y)+1.9*s*s+1.2*pa); }
// une couche de papier : ombre portée, découpe, tranche claire, liseré et volutes d'or
vec3 couche(vec3 f,vec2 p,sampler2D N,sampler2D V,vec2 o,vec3 c1,vec3 c2,float ep,float y0,float y1,float or){ vec2 q=p-o; float so=lis(N,q-vec2(.020,-.034)*ep); f*=1.-.66*smoothstep(.050*ep,-.022*ep,so); float d=lis(N,q); if(d>.004) return f; float e=.0016; vec3 n=normalize(vec3(lis(N,q-vec2(e,0.))-lis(N,q+vec2(e,0.)),lis(N,q-vec2(0.,e))-lis(N,q+vec2(0.,e)),2.*e)*vec3(-1.,-1.,.9)); 
  float k=sat((q.y-y0)/(y1-y0)); vec3 c=mix(c1,c2,k)*(.80+.34*papier(q)); c*=1.-.30*smoothstep(-.085*ep,-.012,d); c*=.92+.16*sin((d)*210.)*smoothstep(-.012,-.03,d)*.35;
  float pa=exp(-pow((q.x+.55*q.y-mix(-.6,3.6,T))/.16,2.)); float v=lis(V,q); vec3 nv=normalize(vec3(lis(V,q-vec2(e,0.))-lis(V,q+vec2(e,0.)),lis(V,q-vec2(0.,e))-lis(V,q+vec2(0.,e)),2.*e)*vec3(-1.,-1.,1.1)); float vs=lis(V,q-vec2(.004,-.007)); c*=1.-.45*smoothstep(.008,-.002,vs); c=mix(c,orOr(nv,pa*.8)*or,smoothstep(.0014,-.0014,v));
  float li=smoothstep(-.0125*ep-.002,-.0095*ep-.002,d); c=mix(c,orOr(normalize(vec3(n.xy*1.3,n.z*.6+.12)),pa)*or,li); return mix(f,c,smoothstep(.0014,-.0014,d)); }
vec3 scene(vec2 p){ float tt=TAU*T; float g=smoothstep(-2.5,1.2,p.x); vec3 f=mix(C(0x03141A),C(0x135E62),g*.80+.20*smoothstep(-.5,.5,p.y)*g); float rl=length(p-LU); f+=vec3(.95,.80,.45)*.30*exp(-max(rl-.33,0.)*3.4)*(.95+.05*sin(tt)); f*=.86+.26*papier(p*.8);
  // étoiles d'or et halos dessinés autour de la lune
  for(int i=0;i<34;i++){ vec3 h=h3(float(i)+310.); vec2 y=vec2(mix(-2.5,2.6,h.x),mix(-.44,.47,h.y)); float s=pow(.5+.5*sin(tt*(1.+floor(h.z*3.))+h.x*60.),2.); float z=mix(.010,.034,h.z*h.z*h.z); vec2 q=abs(p-y); float l=pow(pow(q.x,.62)+pow(q.y,.62),1./.62); f+=vec3(1.,.78,.36)*smoothstep(z,z*.25,l)*(.25+.95*s); }
  for(int k=0;k<3;k++){ float R0=.42+.085*float(k)+.004*sin(tt+float(k)); f+=vec3(1.,.76,.38)*(.20-.05*float(k))*smoothstep(.0035,.001,abs(rl-R0)); }
  // la lune, en papier nacré, avec ses mers
  f*=1.-.45*smoothstep(.40,.30,length(p-LU-vec2(.014,-.022))); if(rl<.345){ vec2 q=(p-LU)/.335; float r=length(q); float me=fbm(q*2.1+vec2(3.1,1.4),0.,5)*1.8; vec3 c=mix(C(0xF9E3A6),C(0xE2B765),smoothstep(-.05,.55,me)); vec4 cr=cellules(q*3.4+5.,0.); c*=1.-.13*smoothstep(.34,.22,cr.x)+.10*smoothstep(.05,.0,abs(cr.x-.33)); c*=1.02-.32*r*r+.20*dot(q,normalize(vec2(-.5,.8))); c*=.86+.26*papier(p); f=mix(f,c*1.10,smoothstep(1.012,1.,r)); f+=vec3(1.,.9,.6)*.20*smoothstep(.03,.0,abs(r-.985)); }
  f=couche(f,p,N0,V0,vec2(.045*sin(tt),.008*cos(tt)),C(0x0C4348),C(0x2E9088),.70,.12,.44,.62);
  f=couche(f,p,N1,V1,vec2(.030*sin(tt+1.4),.014*sin(tt)),C(0x7E0D0B),C(0xE93A22),1.,-.32,.20,1.);
  f=couche(f,p,N2,V2,vec2(-.060*sin(tt+.5),.010*cos(tt+1.)),C(0x05262B),C(0x17686A),1.15,-.56,-.24,.80);
  // poussière d'or
  for(int i=0;i<26;i++){ vec3 h=h3(float(i)+410.), k=h3(float(i)+450.); float t=fract(T+h.y); vec2 y=vec2(mix(-1.4,2.7,h.x)-.22*t+.03*sin(tt*2.+k.x*TAU),mix(-.55,.55,t)); float l=length(p-y); float z=mix(.0024,.0060,k.z*k.z); f+=vec3(1.,.72,.28)*2.0*exp(-l*l/(z*z))*sin(PI*t)*(.35+.65*pow(.5+.5*sin(tt*3.+k.y*TAU),2.)); }
  return f; }` };
}
