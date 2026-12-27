/* Onyx : un dé à vingt faces taillé dans l'onyx noir, arêtes et chiffres incrustés d'or */
{
 const phi=(1+Math.sqrt(5))/2, V=[]; for(const a of [-1,1]) for(const b of [-phi,phi]) V.push([0,a,b],[a,b,0],[b,0,a]); const len=v=>Math.hypot(...v), nz=v=>v.map(x=>x/len(v)), dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], moins=(a,b)=>a.map((x,i)=>x-b[i]), croix=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const F=[]; for(let i=0;i<12;i++) for(let j=i+1;j<12;j++) for(let k=j+1;k<12;k++) if([[i,j],[j,k],[i,k]].every(([a,b])=>Math.abs(len(moins(V[a],V[b]))-2)<.01)){ const c=[0,1,2].map(x=>(V[i][x]+V[j][x]+V[k][x])/3), n=nz(c); F.push({n,c,h:nz(moins(V[i],c))}); }
 const R0=len(V[0]);
 PLAQUES.onyx={ nom:'Onyx', pa:'#08080A', pb:'#25252C', duree:5, ips:24, ech:48, obt:.5, halo:.5, seuil:1., bord:[0,.2], affiche:.0, uni:'uniform vec4 PF[20]; uniform vec3 PH[20]; uniform sampler2D NUM;',
 textures:async m=>{ const c=new OffscreenCanvas(2048,256), x=c.getContext('2d'); x.fillStyle='#000'; x.fillRect(0,0,2048,256); x.fillStyle='#fff'; x.textAlign='center'; x.textBaseline='middle'; x.font='700 92px Georgia,serif'; const no=[20,8,14,2,16,10,18,4,12,6,1,19,7,15,3,17,11,5,13,9]; for(let i=0;i<20;i++) x.fillText(String(no[i]),(i%16)*128+64,(i>>4)*128+68); return { PF:F.flatMap(f=>[...f.n,dot(f.n,f.c)/R0]), PH:F.flatMap(f=>f.h), NUM:m.texture(0,0,'8',{image:c}) }; },
 glsl:`
const vec3 OR=vec3(1.,.66,.22);
vec3 salle(vec3 d){ vec3 c=mix(vec3(.008),vec3(.10,.105,.12),smoothstep(-.3,1.,d.y)); c+=vec3(1.,.97,.92)*7.*smoothstep(.80,.86,dot(d,normalize(vec3(-.5,.72,.5)))); c+=vec3(1.,.72,.35)*3.5*smoothstep(.80,.92,dot(d,normalize(vec3(.92,.05,.25)))); c+=vec3(.6,.75,1.)*1.6*smoothstep(.05,.0,abs(d.y+.25+.3*d.x))*smoothstep(.0,.4,d.z); return c; }
vec4 de(vec2 q,float r,mat3 m,float flou){ q+=disque()*flou; q/=r; if(dot(q,q)>1.02) return vec4(0.); vec3 o=vec3(q,3.)*m, d=vec3(0.,0.,-1.)*m; float a=-1e3,b=1e3,a2=-1e3; int id=0,i2=0;
  for(int i=0;i<20;i++){ vec4 f=PF[i]; float k=dot(f.xyz,d), s=f.w-dot(f.xyz,o); float t=s/k; if(k<0.){ if(t>a){ a2=a; i2=id; a=t; id=i; } else if(t>a2){ a2=t; i2=i; } } else b=min(b,t); } if(a>=b) return vec4(0.);
  vec3 p=o+d*a, n=PF[id].xyz; // distance à l'arête la plus proche : écart avec les plans voisins
  float ar=1e3; vec3 nv=n; for(int i=0;i<20;i++) if(i!=id){ float g=(PF[i].w-dot(PF[i].xyz,p)); if(g<ar){ ar=g; nv=PF[i].xyz; } }
  float bord=smoothstep(.024,.016,ar); vec3 N=normalize(mix(n,normalize(n+nv),smoothstep(.028,.0,ar)*.9));
  vec3 h=PH[id], e=cross(n,h); vec2 u=vec2(-dot(p,e),dot(p,h))/.62; float num=0.; if(max(abs(u.x),abs(u.y))<.5){ vec2 z=(vec2(float(id%16),float(id/16))+vec2(u.x+.5,.5-u.y))/vec2(16.,2.); z.y=1.-z.y; num=texture(NUM,z).r; }
  float veine=smoothstep(.035,.0,abs(bruit(p*2.1+vec3(3.,1.,2.),0.)+.35*bruit(p*5.,0.)))*.0; float met=max(bord,smoothstep(.35,.65,num));
  vec3 M=m*N, Vv=vec3(0.,0.,1.); vec3 rn=reflect(-Vv,lobe(M,met>.5?.34:.10)); vec3 env=salle(rn);
  vec3 noir=vec3(.012,.012,.016)*(1.+1.4*sat(M.y))+fresnel(dot(M,Vv),vec3(.055))*env; vec3 or=OR*(env*1.15+.10+.35*sat(dot(M,normalize(vec3(-.4,.7,.6)))));
  return vec4(mix(noir,or,met),1.); }
mat3 tourne(float ry,float rx,float rz){ float a=sin(ry),b=cos(ry),c=sin(rx),d=cos(rx),e=sin(rz),f=cos(rz); return mat3(f,e,0.,-e,f,0.,0.,0.,1.)*mat3(1.,0.,0.,0.,d,c,0.,-c,d)*mat3(b,0.,-a,0.,1.,0.,a,0.,b); }
vec3 scene(vec2 p){ float tt=TAU*T; vec2 c=vec2(1.92,0.);
  vec3 f=mix(C(0x060608),C(0x2A2A32),smoothstep(-2.3,2.4,p.x+.35*p.y)); f*=1.-.5*exp(-dot(p-c,p-c)*4.);
  // marbre noir veiné d'or
  vec2 q=p*vec2(.9,1.5)+1.7; q+=.5*vec2(fbm(q*1.1,0.,3),fbm(q*1.1+5.,0.,3)); float v=abs(bruit(q*1.5,0.)), v2=abs(bruit(q*3.1+9.,0.)); float ep=.5+.5*bruit(q*1.3+3.,0.); float ve=smoothstep(.030*ep+.004,.0,v)+.4*smoothstep(.02*ep,.0,v2)*smoothstep(-.1,.3,bruit(q*.9,0.));
  float ref=.25+1.7*exp(-pow((p.x+.45*p.y-mix(-4.2,4.6,T))/.55,2.)); f+=OR*ve*.42*ref*smoothstep(-2.5,.8,p.x); f+=vec3(.5,.52,.6)*.018*sat(fbm(q*1.4,0.,4)+.3);
  for(int i=0;i<4;i++){ vec3 h=h3(float(i)+33.); vec2 y=vec2(1.02-.66*float(i)-.12*h.x,mix(-.24,.24,h.y)+.03*sin(tt+h.x*TAU)); vec4 s=de(p-y,mix(.17,.11,h.z),tourne(h.x*6.+.8*sin(tt),h.y*6.+.6*cos(tt),h.z*6.),.001+.0025*float(i)); s.rgb*=mix(.9,.35,float(i)/4.); f=mix(f,s.rgb,s.a); }
  vec4 G=de(p-c,.475,tourne(.33*sin(tt)+.18,.36+.20*cos(tt),.06),0.); f=mix(f,G.rgb,G.a);
  for(int i=0;i<26;i++){ vec3 h=h3(float(i)+500.), k=h3(float(i)+800.); vec2 y=vec2(mix(-2.6,2.6,h.x)+.05*sin(tt+h.z*TAU),mod(h.y+T*(h.z>.5?1.:0.),1.)-.5); float z=mix(.002,.0055,k.y*k.y); f+=OR*1.1*exp(-dot(p-y,p-y)/(z*z))*(.25+.75*pow(.5+.5*sin(tt*(1.+floor(k.z*3.))+k.x*TAU),3.))*bosse(y.y+.5,.12,.12); }
  f+=vec3(1.,.9,.7)*etoile(p-vec2(1.70,.27),.16,5000.)*2.*pulse(T,.06,.07)+vec3(1.,.85,.6)*etoile(p-vec2(2.27,-.02),.12,7000.)*1.6*pulse(T,.55,.06);
  return f; }` };
}
