/* Foudre (demande d'Aki : comme l'ancienne, un tout petit peu plus réaliste, mêmes couleurs).
   Même dessin que l'ancienne plaque : les gros nuages ronds et bleus en haut à droite, la pluie fine en biais, les éclairs jaunes en zigzag aux mêmes places.
   Ce qui change : les nuages ont du volume et s'allument de l'intérieur, l'éclair a un cœur blanc, une lueur jaune et de fines branches. Deux coups en quatre secondes, jamais plus de deux éclats par seconde. */
{
 const alea=g=>()=>{ g=(g+0x6D2B79F5)|0; let t=Math.imul(g^g>>>15,1|g); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
 const W=1792, H=672, X0=0;                                                                    // zone des éclairs : x de 0 à 2,667, toute la hauteur
 const vx=X=>2.66667-(240-X)/60, vy=Y=>.5-Y/60;
 const casse=(r,a,b,n,k)=>{ let p=[a,b], e=Math.hypot(b[0]-a[0],b[1]-a[1])*k; for(let i=0;i<n;i++){ const q=[p[0]]; for(let j=1;j<p.length;j++){ const [x0,y0]=p[j-1],[x1,y1]=p[j], d=Math.hypot(x1-x0,y1-y0)||1, s=(r()-.5)*2*e; q.push([(x0+x1)/2-(y1-y0)/d*s,(y0+y1)/2+(x1-x0)/d*s],[x1,y1]); } p=q; e*=.55; } return p; };
 // l'éclair : le zigzag de l'ancienne plaque (mêmes coins), un peu plus fin, avec des bords irréguliers et de petites branches
 const eclair=(x,px,py,k,g,coins,lar,br)=>{ const r=alea(g), t=[]; for(let i=1;i<coins.length;i++){ const q=casse(r,coins[i-1],coins[i],4,i%2?.040:.030); if(i>1) q.shift(); t.push(...q); } const L=[0]; for(let i=1;i<t.length;i++) L.push(L[i-1]+Math.hypot(t[i][0]-t[i-1][0],t[i][1]-t[i-1][1])); const tot=L[L.length-1];
   const cot=s=>t.map((p,i)=>{ const a=t[Math.max(0,i-1)], b=t[Math.min(t.length-1,i+1)], d=Math.hypot(b[0]-a[0],b[1]-a[1])||1, u=L[i]/tot, w=lar*(u<.06?.55+7.5*u:1)*Math.pow(1-u,.62)*(.86+.28*r()); return [px(p[0]-(b[1]-a[1])/d*w*s),py(p[1]+(b[0]-a[0])/d*w*s)]; }); const A=cot(1), B=cot(-1).reverse(); x.beginPath(); [...A,...B].forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p)); x.closePath(); x.fill(); x.lineWidth=k*.0035; x.stroke();
   for(const [u,an,l,e] of br){ let i=0; while(i<L.length-1&&L[i]/tot<u) i++; const o=t[i], pousse=(o,an,l,e,n)=>{ const f=[o[0]+Math.cos(an)*l,o[1]+Math.sin(an)*l], q=casse(r,o,f,5,.13); for(let j=1;j<q.length;j++){ x.lineWidth=k*e*(1-.80*j/q.length); x.beginPath(); x.moveTo(px(q[j-1][0]),py(q[j-1][1])); x.lineTo(px(q[j][0]),py(q[j][1])); x.stroke(); } if(n) for(const v of [.35,.62]) pousse(q[Math.floor(q.length*v)],an+(r()<.5?-1:1)*(.45+.4*r()),l*.45,e*.55,n-1); }; pousse(o,an,l,e,1); } };
 const champ=(m,f)=>champDistance(m,W,H,(x,w,h)=>{ x.strokeStyle='#fff'; x.lineCap='round'; x.lineJoin='round'; f(x,v=>(v-X0)*h,v=>(.5-v)*h,h); });
 const zig=(P)=>P.map(([X,Y])=>[vx(X),vy(Y)]);
 const A=zig([[196.5,8],[184,33],[193.5,32],[178,52.5],[187,51],[170,67]]), B=zig([[231.5,6],[222,26],[230.5,25.5],[217,43],[225.5,42],[211,61]]), D=zig([[148.5,7],[140.5,23.5],[147.5,23],[133.5,41]]);
 PLAQUES.foudre={ nom:'Foudre', pa:'#0B1322', pb:'#233A66', duree:4, ips:24, ech:20, obt:.5, halo:.42, seuil:.80, brut:true, satur:1, bord:[-2,-1], affiche:.085, uni:'uniform sampler2D E1,E2,E3;',
 textures:async m=>({ E1:champ(m,(x,a,b,k)=>eclair(x,a,b,k,11,A,.034,[[.22,-2.75,.30,.0044],[.52,-.62,.26,.0038],[.71,-2.35,.13,.0030]])), E2:champ(m,(x,a,b,k)=>eclair(x,a,b,k,29,B,.028,[[.40,-2.72,.24,.0038],[.70,-.70,.13,.0030]])), E3:champ(m,(x,a,b,k)=>eclair(x,a,b,k,53,D,.021,[[.55,-.62,.18,.0032]])) }),
 glsl:`
vec3 S(int h){ return vec3(float((h>>16)&255),float((h>>8)&255),float(h&255))/255.; }
vec2 V(float X,float Y){ return vec2(2.66667-(240.-X)/60.,.5-Y/60.); }
// le coup, puis une seule reprise plus douce
float coup(float t,float c){ float d=fract(t-c+.5)-.5; if(d<0.) return 0.; return exp(-d*26.)+.50*smoothstep(.060,.072,d)*exp(-max(d-.072,0.)*30.); }
float trace(sampler2D s,vec2 p){ vec2 u=vec2(p.x/2.66667,p.y+.5), c=clamp(u,.001,.999); return max(texture(s,c).r,-.03)+length((u-c)*vec2(2.66667,1.)); }
// les nuages : les mêmes boules que l'ancien dessin (deux rangées), en relief, avec des bosses de coton
const vec3 AR[6]=vec3[6](vec3(120.,-2.,14.),vec3(142.,2.,16.),vec3(166.,-1.,15.),vec3(188.,4.,18.),vec3(212.,0.,17.),vec3(234.,5.,16.));
const vec3 AV[5]=vec3[5](vec3(132.,-6.,13.),vec3(158.,-8.,15.),vec3(180.,-5.,14.),vec3(204.,-8.,16.),vec3(228.,-6.,15.));
float bosses(vec3 p){ float s=0., a=.5; for(int i=0;i<3;i++){ vec4 c=cellules3(p); s+=a*(1.-c.x*c.x*1.35); p=p*2.17+vec3(3.1,1.7,2.3); a*=.46; } return s; }
float boules(vec3 p){ float d=9.; for(int i=0;i<6;i++){ vec3 b=AR[i]; vec2 c=V(b.x,b.y)+vec2(.010*sin(TAU*T+float(i)*1.9),0.); d=smin(d,length(p-vec3(c,-.13))-b.z/60.,.026); } for(int i=0;i<5;i++){ vec3 b=AV[i]; vec2 c=V(b.x,b.y)+vec2(.014*sin(TAU*T+2.+float(i)*2.3),0.); d=smin(d,length(p-vec3(c,.10))-b.z/60.,.022); } return d; }
float dN(vec3 p,int det){ float d=boules(p); if(d>.10) return 0.; vec3 q=p*4.6+vec3(0.,0.,.25*sin(TAU*T)); float k=det>0?bosses(q)-.42:.22-.42+.20; float n=det>0?fbm(p*vec3(11.,13.,11.),T,3):0.; return sat((-d+k*.092+n*.026)*30.); }
vec3 scene(vec2 p){ float tt=TAU*T; float t=(p.x*.9848-p.y*.1736)/5.426+.5; vec3 f=mix(S(0x0B1322),S(0x233A66),sat((t-.3)/.7));
  float f1=coup(T,.070), f2=coup(T,.570)*.95; float t1=fract(T-.070+.5)-.5, t2=fract(T-.570+.5)-.5; float a1=mix(.55,-.62,smoothstep(-.022,.0,t1)), a2=mix(.55,-.62,smoothstep(-.022,.0,t2)); float g1=f1+.30*step(-.022,t1)*step(t1,0.), g2=f2+.30*step(-.022,t2)*step(t2,0.);
  // fond d'orage, un peu de brume, le ciel qui s'éclaire à chaque coup
  float br=fbm(vec2(p.x*.9+3.,p.y*2.2),T,5)*1.5; float vis=smoothstep(-1.2,1.2,p.x); f*=1.+.16*br*vis; vec2 c1=V(186.,30.), c2=V(224.,28.), c3=V(142.,20.); float l1=exp(-length((p-c1)*vec2(.75,1.1))*1.7), l2=exp(-length((p-c2)*vec2(.75,1.1))*1.8)+.6*exp(-length((p-c3)*vec2(.85,1.1))*2.2); f+=S(0x9FB8E8)*(.30*g1*l1+.27*g2*l2)*(1.+.5*br);
  // pluie du fond
  float pl=0.; for(int k=0;k<4;k++){ float K=float(k), n=15.+9.*K, v=6.+2.*K; vec2 q=p; q.x-=.2857*q.y; float c=floor(q.x*n); vec3 h=h3(vec2(c,K+9.)); float y=q.y*(1.05+.35*K)+T*v+h.x*7.; float id=floor(y); vec3 g=h3(vec2(c*3.+K,mod(id,v))); float fy=fract(y), fx=(fract(q.x*n)-.5-.7*(g.x-.5))/n; float lo=.12+.10*g.y; float s=(fy-.5*g.y)/lo; pl+=smoothstep(.0050-.0006*K,.0012,abs(fx))*smoothstep(0.,.30,s)*smoothstep(1.,.75,s)*step(.70,g.z)*(1.-.17*K); }
  // les nuages, traversés tranche par tranche
  float tr=1.; vec3 nu=vec3(0.); if(p.x>.10&&p.y>-.10){ const int N=16; float dz=.86/float(N), jit=alea().x; vec3 L=normalize(vec3(-.42,.80,.55)); for(int i=0;i<N;i++){ vec3 x=vec3(p,.46-(float(i)+jit)*dz); if(boules(x)>.10) continue; float d=dN(x,1); if(d<.01) continue; float om=0.; for(int j=1;j<4;j++) om+=dN(x+L*.050*float(j),0)*.050+.0*float(j); float oc=dN(x+L*.028,1)*.028; float a=1.-exp(-d*dz*34.); float lu=exp(-(om*5.2+oc*26.)); vec3 c=mix(S(0x1E2E52),S(0x6785C4),lu); c=mix(c,S(0x2B3F66),.35*sat(.25-x.y*1.6)); 
      vec3 z1=x-vec3(V(193.,12.),-.02), z2=x-vec3(V(229.,11.),-.02), z3=x-vec3(V(147.,10.),-.02); float e=g1*exp(-dot(z1,z1)*9.)+g2*(exp(-dot(z2,z2)*11.)+.8*exp(-dot(z3,z3)*14.)); c+=mix(S(0xB9CCF6),S(0xFFF6CF),sat(e*.7))*e*(.42+.75*lu)*.95; nu+=tr*a*c; tr*=1.-a; if(tr<.01) break; } }
  // les éclairs, derrière le bas des nuages : cœur blanc, bord jaune, lueur jaune (mêmes jaunes que l'ancienne)
  vec3 ec=vec3(0.); float al=0.; if(p.x>-.4){ for(int k=0;k<3;k++){ float d=k==0?trace(E1,p):k==1?trace(E2,p):trace(E3,p); float ff=k==0?f1:f2, av=k==0?a1:a2; float v=smoothstep(av-.03,av+.03,p.y); float corps=smoothstep(.0035,-.0035,d); float vif=sat(ff*1.35); vec3 c=mix(S(0xFFE94A),S(0xFFFDE8),smoothstep(.0,-.010,d)*.65+.45*vif); float o=v*sat(ff*2.6); f=mix(f,c,corps*o*(1.-.0)); ec+=v*ff*(S(0xFFE94A)*(.62*exp(-max(d,0.)*46.)+.26*exp(-max(d,0.)*13.))+S(0xFFFDE8)*.9*corps); } }
  f+=ec*.75; f=f*tr+nu; f+=ec*.10*(1.-tr);
  f+=S(0xA9C4FF)*pl*(.30+.55*(g1*l1+g2*l2))*mix(.10,1.,vis);
  return lin(max(f,0.)); }` };
}
