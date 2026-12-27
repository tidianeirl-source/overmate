/* Classique (offerte) : le logo de Coopô en relief, blanc brillant, avec son étoile allumée en citron */
PLAQUES.base={ nom:'Classique', pa:'#101114', pb:'#2A2C33', duree:5, ips:24, ech:40, obt:.5, halo:.55, seuil:.9, bord:[0,.2], affiche:.12, uni:'uniform sampler2D LOGO;', textures:async m=>({LOGO:logoChamp(m)}), glsl:`
const vec3 CIT=vec3(.66,1.,.05);
float logo2(vec2 q){ return texture(LOGO,q+.5).r; }
float carte(vec3 p){ float d=logo2(clamp(p.xy,-.49,.49))+max(0.,max(abs(p.x),abs(p.y))-.49); float e=.028; vec2 w=vec2(d+e,abs(p.z)-.085+e); return min(max(w.x,w.y),0.)+length(max(w,0.))-e; }
vec3 nor(vec3 p){ vec2 e=vec2(.0025,0.); return normalize(vec3(carte(p+e.xyy)-carte(p-e.xyy),carte(p+e.yxy)-carte(p-e.yxy),carte(p+e.yyx)-carte(p-e.yyx))); }
vec3 salle(vec3 d){ vec3 c=mix(vec3(.05,.055,.065),vec3(.30,.32,.36),smoothstep(-.6,1.,d.y)); c+=vec3(1.)*5.5*smoothstep(.55,.75,dot(d,normalize(vec3(-.45,.7,.55))))*smoothstep(.0,.06,abs(d.x+.42)); c+=CIT*3.2*smoothstep(.62,.9,dot(d,normalize(vec3(.95,-.15,.05)))); c+=vec3(.6,.75,1.)*1.2*smoothstep(.7,.95,dot(d,normalize(vec3(-.9,-.35,.1)))); return c; }
vec4 logo3(vec2 q,float r,vec2 inc,float flou,float allume){ q+=disque()*flou; q/=r; if(dot(q,q)>.36) return vec4(0.);
  mat3 m=mat3(1.); m[1].yz=vec2(cos(inc.y),sin(inc.y)); m[2].yz=vec2(-sin(inc.y),cos(inc.y)); mat3 k=mat3(cos(inc.x),0.,-sin(inc.x),0.,1.,0.,sin(inc.x),0.,cos(inc.x)); m=m*k;      // objet -> monde
  vec3 o=vec3(q,1.)*m, d=vec3(0.,0.,-1.)*m; float t=.4; bool ok=false; for(int i=0;i<70;i++){ float h=carte(o+d*t); if(h<.0006){ ok=true; break; } t+=h*.9; if(t>1.8) break; }
  // l'étoile du milieu : une lampe citron posée au fond du trou
  float tz=(-.05-o.z)/d.z; vec2 e=(o+d*tz).xy; float trou=abs(e.x)+abs(e.y); float dans=logo2(clamp(e,-.49,.49)); bool etoileVue=trou<.215&&dans>0.&&(!ok||tz<t);
  if(etoileVue){ float c=length(e); return vec4(CIT*allume*(1.6+5.*exp(-c*c*90.))+vec3(1.)*allume*3.*exp(-c*c*260.),1.); }
  if(!ok) return vec4(0.);
  vec3 p=o+d*t, n=nor(p), N=m*n, V=vec3(0.,0.,1.); float ao=sat(carte(p+n*.05)/.05)*.6+.4;
  vec3 base=vec3(.86,.87,.9); vec3 dif=base*(.16+.75*sat(dot(N,normalize(vec3(-.45,.7,.75))))+.10*sat(N.y*.5+.5))*ao; vec3 r3=reflect(-V,lobe(N,.28)); vec3 F=fresnel(dot(N,V),vec3(.06)); vec3 c=dif+F*salle(r3)*ao*1.5;
  float el=length(p.xy); c+=CIT*allume*1.5*exp(-el*el*34.)*sat(-dot(n,normalize(vec3(p.xy,.25)))*.9+.35);      // la lumière de l'étoile déborde sur les bords du trou
  return vec4(c,1.); }
vec3 scene(vec2 p){ float tt=TAU*T; vec2 c=vec2(1.93,0.);
  vec3 f=mix(C(0x0B0C0F),C(0x33363F),smoothstep(-2.3,2.3,p.x+.45*p.y)); f*=1.-.35*exp(-dot(p-c,p-c)*3.); f+=CIT*.10*exp(-dot(p-c-vec2(.12,-.1),p-c-vec2(.12,-.1))*2.6)*(.85+.15*sin(tt));
  // de grands logos flous dans le noir, puis des petits qui flottent
  vec2 g=(p-vec2(.55,.12+.02*sin(tt)))/2.1; g*=rot(.25); float b=smoothstep(.02,-.02,logo2(clamp(g,-.49,.49))); f+=vec3(.55,.6,.7)*.028*b*smoothstep(-2.2,.2,p.x);
  vec2 g2=(p-vec2(-1.15,-.18-.02*sin(tt)))/1.5; g2*=rot(-.4); f+=vec3(.55,.6,.7)*.016*smoothstep(.02,-.02,logo2(clamp(g2,-.49,.49)));
  float al=.9+.18*sin(tt*2.)+.5*pulse(T,.12,.05);
  for(int i=0;i<4;i++){ vec3 h=h3(float(i)+21.); vec2 q=vec2(1.10-.72*float(i)-.10*h.x,mix(-.24,.24,h.y)+.035*sin(tt+h.x*TAU)); vec4 s=logo3(p-q,mix(.30,.20,h.z),vec2(.7*sin(tt+h.x*9.),.5*cos(tt+h.z*9.)),.001+.0025*float(i),.35); s.rgb*=mix(.62,.22,float(i)/3.); f=mix(f,s.rgb,s.a); }
  vec4 L=logo3(p-c,.93,vec2(-.30+.42*sin(tt),.20+.14*cos(tt)),0.,al); f=mix(f,L.rgb,L.a);
  f+=CIT*.9*etoile(p-c,.34,2600.)*pulse(T,.12,.06)*1.6;
  return f; }` };
