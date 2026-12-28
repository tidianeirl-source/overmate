/* Les bannières de profil de Coopô : douze paysages dessinés par la carte graphique, avec le studio des plaques (../plaques-images).
   Repère : la hauteur vaut 1 (y de -0.5 à 0.5), x va de -1.5 à 1.5. Le sujet est plutôt à droite et au-dessus du milieu :
   en bas à gauche il y a la photo du joueur, et le bas se fond dans la couleur de sa fiche (pf). Jamais de violet. */
const OUTILS=`
float cr(float x,float g,float f,float a){ float y=0.; for(int i=0;i<6;i++){ y+=a*bruit(vec2(x*f+g*13.7,g*3.1+float(i)*5.3),0.); f*=2.07; a*=.48; } return y; }                       // une ligne de collines
float crv(float x,float g,float f,float a){ float y=0.; for(int i=0;i<7;i++){ y+=a*(.5-1.7*abs(bruit(vec2(x*f+g*13.7,g*3.1+float(i)*5.3),0.))); f*=2.05; a*=.47; } return y; }     // une ligne de montagnes
float nuee(vec2 p,int n){ return .5+.5*fbm(p,0.,n)*1.6; }
vec3 etoiles(vec2 p,float d,float g){ vec2 i=floor(p*d); vec3 h=h3(i+g*77.); vec2 c=(i+.2+.6*h.xy)/d; float r=length(p-c), e=pow(h.z,7.), s=.0019+.0021*pow(h.z,26.); return mix(vec3(1.,.82,.62),vec3(.68,.86,1.),h.x)*e*exp(-r*r/(s*s))*(1.2+5.*pow(h.z,30.)); }
float acacia(vec2 p,float h,float g){ p/=h; float d=sdSeg(p,vec2(0.),vec2(.04,.42))-mix(.036,.02,sat(p.y/.42)); d=min(d,sdSeg(p,vec2(.04,.42),vec2(-.28,.82))-.013); d=min(d,sdSeg(p,vec2(.04,.42),vec2(.32,.84))-.013); d=min(d,sdSeg(p,vec2(.03,.36),vec2(.06,.9))-.013);
  float n=.055*bruit(p*vec2(7.,11.)+g*9.,0.)+.035*bruit(p*19.+g*5.,0.)+.022*bruit(p*43.+g,0.); float c=min(length((p-vec2(-.26,.86))*vec2(.62,2.7))-.28,min(length((p-vec2(.34,.89))*vec2(.60,2.8))-.29,length((p-vec2(.04,.97))*vec2(.56,2.6))-.30)); return min(d,c+n); }
float palmier(vec2 p,float h,float g){ p/=h; float pen=(g-.5)*.5; vec2 q=p; q.x-=pen*p.y*p.y; float d=max(abs(q.x)-mix(.030,.016,sat(p.y)),max(-p.y,p.y-1.)); vec2 t=p-vec2(pen,1.);
  for(int i=0;i<11;i++){ vec3 r=h3(vec2(float(i),g*50.)); float a=mix(-.55,PI+.55,(float(i)+.5*r.x)/10.5); float L=.48+.12*r.y; vec2 u=t*rot(a); float x=u.x/L; if(x<0.||x>1.) continue; float s=cos(a)>0.?1.:-1.; float ch=u.y+s*(.62*x*x)*L*.75; float w=.075*sin(PI*pow(x,.6))*(.55+.45*step(.35,fract(x*17.+abs(ch)*6.))); d=min(d,abs(ch)-w); }
  return d; }
float sapin(vec2 p,float h,float g){ p/=h; if(p.y<-.02||p.y>1.) return 1.; float e=1.-p.y, dent=.5+.5*fract(p.y*9.+.15*bruit(vec2(p.x*20.,g),0.)); return abs(p.x+.02*bruit(vec2(p.y*8.,g*9.),0.))-e*.23*(1.35-dent*.75)-.012; }
`;
const banniere=(id,nom,pf,o)=>{ PLAQUES[id]={ nom, pf, pa:pf, pb:pf, duree:1, ips:24, ech:56, obt:0, halo:.34, seuil:1.2, bord:[-2,-1], satur:1.04, uni:OUTILS, ...o }; };

banniere('soleil','Coucher de soleil','#2B0D08',{ halo:.42, glsl:`
vec3 scene(vec2 p){ float y=p.y; vec2 S=vec2(.52,.055);
  vec3 c=mix(C(0xFFC765)*1.25,C(0xF2662B),smoothstep(-.16,.12,y)); c=mix(c,C(0xB32C22),smoothstep(.04,.30,y)); c=mix(c,C(0x4A1210),smoothstep(.22,.52,y));
  float d=length(p-S); c+=C(0xFFB04A)*.55*exp(-d*3.2); float so=smoothstep(.196,.192,d); vec3 sol=mix(C(0xFF9A3C),C(0xFFF0B0),smoothstep(-.12,.2,y-S.y+.02))*2.1; c=mix(c,sol,so);
  float n=nuee(vec2(p.x*1.1+3.,y*10.),5), m=nuee(vec2(p.x*2.3,y*17.+4.),4); float nu=smoothstep(.56,.86,n)*smoothstep(-.12,.02,y); c=mix(c,mix(C(0x8E2420),C(0xFFB45E),smoothstep(.95,.62,n)*smoothstep(.45,.0,y))*1.1,nu*.72); c=mix(c,C(0xD9452A),so*smoothstep(.55,.75,m)*.55);
  for(int i=0;i<4;i++){ float g=float(i), k=g/3.; float h=mix(-.12,-.40,k)+cr(p.x,g+2.,mix(1.5,.8,k),mix(.05,.10,k)); vec3 co=mix(C(0xC2452A),C(0x1C0705),pow(k,.62)); co+=C(0xFF9A48)*.35*(1.-k)*exp(-abs(p.x-S.x)*1.6)*smoothstep(-.12,.0,y-h); if(y<h) c=co*(1.-.35*smoothstep(0.,.2,h-y));
    if(i==2){ for(int j=0;j<5;j++){ float x=-1.18+.52*float(j)+.16*h1(float(j)+4.); float b=mix(-.12,-.40,k)+cr(x,g+2.,mix(1.5,.8,k),mix(.05,.10,k)); if(acacia(p-vec2(x,b-.01),.15+.09*h1(float(j)+9.),float(j))<0.) c=co*.72; } }
    if(i==3){ vec2 b=vec2(1.06,-.40+cr(1.06,g+2.,.8,.10)); if(acacia(p-b+vec2(0.,.02),.50,3.)<0.) c=co*.7; } }
  for(int i=0;i<7;i++){ vec3 h=h3(float(i)+3.); vec2 q=(p-vec2(-.05+.62*h.x,.15+.18*h.y))/(.016+.012*h.z); q.x=abs(q.x); if(q.x<1.&&abs(q.y-(.75*q.x-.8*q.x*q.x))<.16*(1.-q.x)+.03) c=C(0x3A0D0A); }
  return c; }` });

banniere('ville','Ville de nuit','#071827',{ halo:.5, seuil:1., glsl:`
vec3 rang(vec2 p,vec3 c,float g,float l,float a,float b,vec3 corps,float brume,float vit){ float u=p.x/l+g*7.31; float i=floor(u), f=fract(u); vec3 h=h3(vec2(i,g*31.)); float ht=mix(a,b,pow(h.x,1.7)); float m=.04+.10*h.y; float x=(f-m)/(1.-2.*m);
  if(h.z>.62&&abs(f-.5)*l<.0022&&p.y<ht+.055) c=mix(c,corps*.7,.9); if(h.z>.62){ float r=length(p-vec2((i+.5-g*7.31)*l,ht+.057)); c+=vec3(1.,.10,.06)*exp(-r*r*32000.)*6.*vit; }
  if(x>0.&&x<1.&&p.y<ht-(h.z<.25?.03*step(.72,abs(x-.5)*2.):0.)){ vec3 k=corps*(.75+.5*smoothstep(-.3,.4,p.y)); k*=1.-.35*smoothstep(.55,1.,x); vec2 w=vec2(.0105,.0165)*(.8+.5*h.y); vec2 q=vec2(x*l*(1.-2.*m),p.y); vec2 ci=floor(q/w), cf=fract(q/w); vec3 t=h3(ci+vec2(i*17.,g*5.)); float bande=h1(vec2(i,floor(ci.y/7.)));
      float on=step(.60+.25*bande,t.x)*step(.24,cf.x)*step(cf.x,.80)*step(.22,cf.y)*step(cf.y,.74); vec3 lu=t.y>.80?C(0x8FE0FF):t.y>.30?C(0xFFC66A):C(0xFFE3B0); k+=lu*on*vit*(.45+1.6*t.z*t.z); c=mix(k,c,brume); }
  return c; }
vec3 pano(vec2 p){ float y=p.y; vec3 c=mix(C(0xF09A4E)*.95,C(0x1C5F80),smoothstep(-.24,.02,y)); c=mix(c,C(0x0C2C4C),smoothstep(-.06,.24,y)); c=mix(c,C(0x04101F),smoothstep(.16,.52,y)); c+=etoiles(p,26.,1.)*smoothstep(.10,.34,y)*.8+etoiles(p,44.,2.)*smoothstep(.12,.34,y)*.5;
  float n=nuee(vec2(p.x*1.4+7.,y*7.),5); c=mix(c,mix(C(0xC46E3A),C(0x1A4866),smoothstep(-.15,.12,y)),smoothstep(.55,.9,n)*.45*smoothstep(.40,.05,y)); { float d=length(p-vec2(-.42,.30)); c+=C(0xFFF2D2)*(smoothstep(.047,.044,d)*1.9*(.86+.14*nuee(p*30.,3))+.16*exp(-d*9.)); }
  c=rang(p,c,1.,.085,-.10,.13,C(0x2A6C86),.42,.55); c=rang(p,c,2.,.115,-.14,.24,C(0x14405A),.16,.85); c=rang(p,c,3.,.150,-.17,.33,C(0x0A2438),.0,1.15); c=rang(p,c,4.,.21,-.25,-.02,C(0x050F1A),.0,1.); return c; }
vec3 scene(vec2 p){ p.y-=.075; float H=-.245; if(p.y>H) return pano(p); float z=H-p.y; float o=bruit(vec2(p.x*5.,p.y*70.),0.)*.5+bruit(vec2(p.x*13.,p.y*150.),0.)*.3; vec3 c=pano(vec2(p.x+o*(.008+.10*z),H+z*1.25+o*.05*z)); c*=vec3(.50,.60,.68)*(1.-.9*z); return c+C(0x0A2C40)*.25*sat(o+.2); }` });

banniere('lagon','Lagon','#02303A',{ halo:.22, seuil:1.6, glsl:`
vec3 scene(vec2 p){ float y=p.y, H=.045; vec3 c=mix(C(0xCDEFF2),C(0x3FA9DC),smoothstep(H,.32,y)); c=mix(c,C(0x1576B8),smoothstep(.22,.55,y));
  // les nuages : gros flocons éclairés par en haut
  { vec2 q=vec2(p.x*1.7+.7,(y-H)*3.4); float b=fbm(q+vec2(0.,2.),0.,6), b2=fbm(q+vec2(-.05,2.16),0.,6); float dn=smoothstep(.02,.30,b*.95+.40*exp(-pow((y-.17)*8.,2.))-.17); vec3 k=mix(C(0x9CC4D8),vec3(1.05),sat(.62+(b-b2)*3.4)); c=mix(c,k,dn*smoothstep(H-.01,H+.05,y)); }
  if(y<H){ float z=.055/(H-y+.004); vec2 w=vec2(p.x*z*2.2,z*5.); float prof=smoothstep(.0,.34,H-y); c=mix(C(0x0D6FA0),C(0x19B7B4),smoothstep(.02,.22,H-y)); c=mix(c,C(0x7DE3CF),smoothstep(.20,.46,H-y)); vec2 q=vec2(p.x*9.,0.)/(1.+0.*z); float v=bruit(vec2(p.x*(7.+18./(1.+prof*12.)),(H-y)*(180.-300.*(H-y))),0.); float r=smoothstep(.22,.75,v+.20); c+=vec3(.85,1.,1.)*r*.17; c-=C(0x0A5A78)*.35*smoothstep(.1,.7,-v);
    float cau=cellules(vec2(p.x*7.,(y-H)*17.)+.35*vec2(v,0.),0.).x; c+=vec3(.75,1.,.92)*pow(cau,3.)*.55*prof; float gl=pow(sat(.5+.6*bruit(vec2(p.x*34.,y*150.),0.)),7.)*exp(-pow((p.x-.45)*2.0,2.))*(1.-prof*.6); c+=vec3(1.,.97,.86)*gl*3.2; }
  // l'île, sa plage et ses palmiers
  { vec2 q=p-vec2(.78,H-.012); float h=.075*exp(-q.x*q.x*6.5)*(1.+.25*bruit(vec2(p.x*7.,3.),0.)); if(q.y<h&&q.y>-.02*exp(-q.x*q.x*5.)-.006*step(abs(q.x),.62)) c=mix(C(0xF6E3B4),C(0xD9B777),smoothstep(.02,.07,q.y)); float n=.10*exp(-q.x*q.x*13.)+.018*bruit(vec2(p.x*24.,9.),0.)+.012*bruit(vec2(p.x*60.,2.),0.); if(q.y>.022&&q.y<n) c=mix(C(0x0F5A3A),C(0x2F9A4E),sat((q.y-.02)*9.+.35*bruit(p*50.,0.)));
    if(abs(q.y+.018)<.0035&&abs(q.x)<.60+.02*bruit(vec2(p.x*20.,0.),0.)) c=vec3(1.); }
  for(int i=0;i<5;i++){ vec3 h=h3(float(i)+21.); vec2 b=vec2(.56+.125*float(i)+.03*h.x,H+.028); float t=.17+.13*h.y+(i==2?.05:0.); if(palmier(p-b,t,h.z)<0.) c=mix(C(0x0B3B2C),C(0x2E8A4A),sat((p.y-b.y)/t*.9-.25+.5*bruit(p*40.,0.))); }
  // une voile au loin
  { vec2 q=(p-vec2(-.30,H+.002))/.085; if(q.y>.12&&q.y<1.&&q.x>-.02&&q.x<.42*(1.-q.y)) c=C(0xFFF6E2); if(q.y>.12&&q.y<.86&&q.x<-.04&&q.x>-.26*(1.-q.y)) c=C(0xF2703C); if(abs(q.x-.04)<.34-.3*max(.1-q.y,0.)&&q.y>.0&&q.y<.1) c=C(0x7A2E1C); }
  return c; }` });

banniere('montagnes','Montagnes','#0B1C31',{ halo:.28, ech:40, glsl:`
// un vrai relief en 3D : le rayon avance jusqu'à la montagne
float relief(vec2 p,int n){ float s=0., a=.5, w=1.; mat2 m=mat2(1.6,1.2,-1.2,1.6); for(int i=0;i<n;i++){ float b=1.-abs(bruit(p,0.))*1.55; b*=b; s+=a*b*w; w=sat(b*1.35); p=m*p+3.1; a*=.47; } return s; }
float haut(vec2 q,int n){ float v=smoothstep(2.4,7.,q.y+.35*abs(q.x)); return relief(q*.30+vec2(4.3,1.7),n)*2.75*v-.15; }
vec3 scene(vec2 p){ float y=p.y; vec3 L=normalize(vec3(-.75,.52,-.30)); vec3 c=mix(C(0xFFDDB8),C(0x86B9DB),smoothstep(-.06,.20,y)); c=mix(c,C(0x2E70AE),smoothstep(.12,.38,y)); c=mix(c,C(0x123A70),smoothstep(.30,.55,y)); { float n=nuee(vec2(p.x*1.3,y*8.+2.),5); c=mix(c,C(0xFFF0E2),smoothstep(.55,.95,n)*.55*smoothstep(.46,.12,y)); }
  vec3 o=vec3(0.,1.05,0.), d=normalize(vec3(p.x*.98,p.y+.035,1.55)); float t=2.2, pas=0.; bool ok=false; for(int i=0;i<170;i++){ vec3 q=o+d*t; float h=q.y-haut(q.xz,7); if(h<.0012*t){ ok=true; break; } if(t>19.||q.y>3.2) break; t+=max(h*.34,.004*t); }
  if(ok){ vec3 q=o+d*t; vec2 e=vec2(.0022*t,0.); float h=haut(q.xz,10); vec3 N=normalize(vec3(h-haut(q.xz+e.xy,10),e.x,h-haut(q.xz+e.yx,10))); float s=1.; { float k=.04; for(int i=0;i<34;i++){ vec3 u=q+L*k; float g=u.y-haut(u.xz,6); s=min(s,sat(.5+9.*g/k)); if(s<.01||u.y>3.) break; k+=max(g*.5,.05); } }
    float l=sat(dot(N,L))*s; float neige=smoothstep(.40,.66,N.y+.10*bruit(q.xz*7.,0.))*smoothstep(.55,1.05,q.y+.22*bruit(q.xz*2.3,0.)); vec3 ro=mix(C(0x4A3F3A),C(0x7C6E63),.5+.5*bruit(q.xz*5.+q.y*3.,0.)); vec3 b=mix(ro,C(0xF4F8FF),neige); vec3 k=b*(l*C(0xFFE2BC)*2.1+C(0x5E8FC4)*.42*(.55+.45*N.y)); float br=1.-exp(-pow(t*.088,1.7)); k=mix(k,mix(C(0xF2DAC6),C(0x8FBAD8),smoothstep(-.12,.16,y)),br*.86); float bas=smoothstep(.75,-.05,q.y); k=mix(k,C(0xA9C8DC),bas*.72); c=k; }
  for(int j=0;j<2;j++){ float G=float(j); float l=mix(.052,.085,G); for(int o=-1;o<=1;o++){ float i=floor(p.x/l)+float(o); vec3 h=h3(vec2(i,G+60.)); vec2 b=vec2((i+.5+.5*(h.x-.5))*l,mix(-.34,-.47,G)+cr((i+.5)*l,G+20.,1.,.09)); if(sapin(p-b,mix(.12,.24,G)*(.65+.6*h.y),h.z)<0.||y<b.y+.01) c=mix(C(0x1E4A64),C(0x061222),G); } }
  return c; }` });

banniere('espace','Espace','#04121C',{ halo:.42, seuil:1., glsl:`
vec3 gaz(vec3 n){ float b=n.y*5.2+.55*fbm(vec3(n.x*1.6,n.y*5.,n.z*1.6),0.,5); float t=.5+.5*sin(b*2.4+.6*sin(b*5.3)); vec3 c=mix(C(0xE9A25C),C(0xFBE8C6),t); c=mix(c,C(0x2E8C94),smoothstep(.55,.9,sin(b*1.15+1.7)*.5+.5)*.72); c=mix(c,C(0xA8432A),smoothstep(.75,1.,.5+.5*sin(b*3.7+2.))*.6); float o=length((n.xy-vec2(-.30,-.32))*vec2(1.,2.1)); c=mix(c,C(0xC2492B),smoothstep(.20,.12,o)); c=mix(c,C(0xF7D9A8),smoothstep(.04,.0,abs(o-.21))*.7); return c; }
vec3 scene(vec2 p){ vec3 c=C(0x030A14)*.6; float n=nuee(p*1.1+vec2(3.,1.),7), m=nuee(p*1.7+vec2(9.,4.),6); c+=C(0x0F6F86)*pow(sat(n*1.25-.45),2.2)*1.15; c+=C(0xE07A34)*pow(sat(m*1.2-.58),2.)*1.5*smoothstep(-1.4,.4,p.x); c*=.35+.9*nuee(p*3.1,5); c+=etoiles(p,14.,1.)*1.5+etoiles(p,27.,2.)+etoiles(p,48.,3.)*.7; { vec2 q=p-vec2(-.62,.17); c+=vec3(.75,.93,1.)*etoile(q,.16,900.)*1.1; }
  vec2 P=vec2(.60,.045); float r=.335; vec2 q=p-P; vec3 L=normalize(vec3(-.72,.50,.48)); vec2 a=q*rot(-.36); float e=length(a*vec2(1.,3.9)); float an=smoothstep(.43,.45,e)*smoothstep(.70,.675,e); float ra=.55+.45*sin(e*95.+2.*sin(e*31.)); ra*=.55+.45*bruit(vec2(e*60.,1.),0.); an*=mix(.25,1.,ra)*(1.-.92*smoothstep(.012,.004,abs(e-.585))); vec3 ann=mix(C(0xF1D3A2),C(0x9FC7C9),smoothstep(.45,.70,e))*1.05; float ombre=smoothstep(.0,.05,length(q-dot(q,L.xy)/dot(L.xy,L.xy)*L.xy)-r*.92+step(0.,dot(q,L.xy))*9.); ann*=mix(.10,1.,ombre);
  if(a.y>0.) c=mix(c,ann,an*.92); float d=length(q); if(d<r){ vec3 N=vec3(q/r,sqrt(1.-d*d/r/r)); vec3 M=N; M.xy*=rot(-.36); M.xz*=rot(.6); float l=sat(dot(N,L)*1.15+.06); float om=smoothstep(.0,.05,abs(a.y+.055+.05*a.x)-.022); c=gaz(M)*(l*1.35+.012)*mix(.55,1.,om)+C(0x5FC6D8)*pow(1.-N.z,3.2)*sat(dot(N,L)+.35)*1.3; } else c+=C(0x59C3D6)*exp(-(d-r)*26.)*.5*sat(dot(normalize(q),L.xy)*.9+.35);
  if(a.y<=0.) c=mix(c,ann,an*.92);
  { vec2 u=p-vec2(-.18,-.12); float R2=.062, k=length(u); if(k<R2){ vec3 N=vec3(u/R2,sqrt(1.-k*k/R2/R2)); float cr=cellules(u*52.,0.).x; c=C(0xBFD3D6)*(.62+.45*cr)*(sat(dot(N,L)*1.2)+.01); } }
  return c; }` });

banniere('lave','Lave','#230602',{ halo:.55, seuil:1., glsl:`
float roche(vec2 p){ return fbm(p*3.1,0.,6)+.5*fbm(p*8.+4.,0.,5); }
vec3 scene(vec2 p){ vec2 w=.16*vec2(fbm(p*1.6,0.,4),fbm(p*1.6+7.,0.,4)); float per=1.+.55*(.5-p.y); vec2 q=(p+w)*vec2(2.1,2.9)*per; vec4 a=cellules(q,0.), b=cellules(q*2.6+3.,0.); float f=a.y-a.x, g=b.y-b.x; float ch=smoothstep(-1.3,1.1,p.x+.6*fbm(p*.9,0.,3)); float l1=exp(-f*mix(26.,8.5,ch)), l2=exp(-g*22.)*smoothstep(.1,.9,ch)*.65; float e=.006; float h=roche(p), hx=roche(p+vec2(e,0.)), hy=roche(p+vec2(0.,e)); vec3 N=normalize(vec3((h-hx)/e*.22,(h-hy)/e*.22,1.));
  float bo=smoothstep(.0,.30,f); vec3 k=C(0x2A1512)*(.35+.65*bo); vec3 c=k*(.25+1.1*sat(dot(N,normalize(vec3(-.5,.7,.55))))); c+=C(0xFF6A28)*.42*sat(dot(N,normalize(vec3(.6,-.4,.3))))*exp(-f*3.4)*ch; float ch2=max(l1,l2); float t=pow(ch2,1.25)*(.72+.55*nuee(p*6.,4))*mix(.62,1.18,ch); c+=feu(t*1.12)*1.25; c+=C(0xFF3A10)*.20*exp(-f*4.)*ch;
  for(int i=0;i<34;i++){ vec3 r=h3(float(i)+5.); vec2 u=p-vec2(mix(-1.4,1.5,r.x),mix(-.45,.5,r.y)); u*=rot(r.z*3.); float s=mix(.0016,.0042,r.z*r.z); c+=feu(.95)*exp(-dot(u*vec2(1.,.45),u*vec2(1.,.45))/(s*s))*1.7; }
  return c; }` });

banniere('foret','Forêt','#06200F',{ halo:.36, glsl:`
vec3 scene(vec2 p){ float y=p.y; vec2 S=vec2(.62,.46); float d=length((p-S)*vec2(.8,1.)); vec3 c=mix(C(0xFFF6A8)*1.5,C(0x8FD07A),smoothstep(.0,.62,d)); c=mix(c,C(0x1F7A50),smoothstep(.45,1.35,d)); float an=atan(p.y-S.y,p.x-S.x);
  for(int i=0;i<6;i++){ float g=float(i), k=g/5.; float b=mix(.16,-.40,pow(k,.9)); float x=p.x+g*.37; float h=b+cr(x,g+5.,1.1,.13)+mix(.028,.05,k)*(1.-2.*abs(bruit(vec2(x*mix(13.,6.,k),g*4.),0.)))+.018*bruit(vec2(x*40.,g),0.); vec3 co=mix(C(0x86C46A),C(0x03150A),pow(k,.52)); if(i>=2&&i<=4){ float l=mix(.17,.42,k); for(int o=-1;o<=1;o++){ float j=floor(p.x/l)+float(o); vec3 r=h3(vec2(j,g+9.)); vec2 q=vec2((j+.5+.7*(r.x-.5))*l,b+cr((j+.5)*l+g*.37,g+5.,1.1,.13)-.02); if(r.z>.35&&palmier(p-q,mix(.16,.30,k)*(.8+.5*r.y),r.z)<0.) h=9.; } }
    if(y<h){ float f=.5+.5*fbm(vec2(p.x*mix(30.,14.,k),y*mix(42.,20.,k))+g*3.,0.,4); vec3 t=co*(.70+.75*f); float lu=smoothstep(.10,.0,(h>5.?.05:h-y))*exp(-d*1.5); t+=C(0xE8F08A)*lu*.32*(1.-k*.7); float br=smoothstep(.02,.30,h>5.?0.:h-y)*(1.-k); c=mix(t,mix(C(0xD8EBAE),C(0x4E9A72),sat(d*.8)),br*.72); } 
    float ra=pow(sat(.5+.5*bruit(vec2(an*11.+g*.6,1.),0.)+.32*bruit(vec2(an*29.,g),0.)),3.); c+=C(0xF6F08C)*ra*exp(-d*1.5)*.24*(1.-k*.55); }
  for(int i=0;i<26;i++){ vec3 r=h3(float(i)+33.); vec2 u=p-vec2(mix(-1.4,1.4,r.x),mix(-.42,.10,r.y)); float s=mix(.0022,.005,r.z); c+=vec3(.95,1.,.45)*exp(-dot(u,u)/(s*s))*2.6; }
  return c; }` });

banniere('arcade','Arcade','#02161D',{ halo:.5, seuil:.75, satur:1., glsl:`
vec3 scene(vec2 p){ float y=p.y, H=-.10; vec3 cy=C(0x25E0E0); vec3 c=mix(C(0x0E5A66),C(0x04222C),smoothstep(H,.22,y)); c=mix(c,C(0x01090F),smoothstep(.12,.52,y)); c+=C(0xFF7A2E)*.34*exp(-abs(y-H)*9.)*exp(-pow((p.x-.42)*1.0,2.)); c+=etoiles(p,30.,4.)*.8*smoothstep(-.05,.2,y);
  { vec2 q=p-vec2(.42,.095); float d=length(q); float r=.262; float f=step(.0,sin((q.y+.02)*78./(1.+.0*q.y))+mix(1.25,-.62,sat((.12-q.y)/.34))); vec3 so=mix(C(0xFF4A22),C(0xFFE06A),smoothstep(-.2,.24,q.y))*1.35; c=mix(c,so,smoothstep(r,r-.004,d)*f); c+=C(0xFF7A2E)*.20*exp(-max(d-r,0.)*9.)*step(r,d); }
  // des sommets en fil de fer
  for(int i=0;i<2;i++){ float g=float(i), l=mix(.17,.25,g); float u=p.x/l+g*3.3, j=floor(u), f=fract(u); float a=h1(vec2(j,g+4.)), b=h1(vec2(j+1.,g+4.)); float am=mix(.15,.21,g)*smoothstep(.05,.85,abs(p.x-.42)+.08); float h=H+am*mix(a,b,f)+.006; if(y<h&&y>H){ vec3 k=mix(C(0x063642),C(0x021820),g); float e=(h-y); float li=smoothstep(.0055,.001,abs(e))+.55*smoothstep(.0045,.0008,abs(fract((e)/.034)-.0)*.034)+.6*smoothstep(.0035,.0006,min(f,1.-f)*l); c=k+cy*li*mix(.45,1.05,g); } }
  // le sol quadrillé
  if(y<H){ float z=.115/(H-y); vec2 q=vec2((p.x-.42)*z*3.4,z*2.6); vec2 w=vec2(z*3.4/400.,z*z*2.6/.115/400.); vec2 g=abs(fract(q)-.5); vec2 li=smoothstep(w*1.4+.010,w*.3+.002,.5-g); float br=exp(-z*.10); c=mix(C(0x02303A),C(0x010C12),smoothstep(H,-.5,y)); c+=cy*max(li.x,li.y)*br*1.25; c+=C(0xFF7A2E)*.55*exp(-(H-y)*16.)*exp(-pow((p.x-.42)*2.2,2.)); }
  c+=cy*smoothstep(.0035,.0,abs(y-H))*1.1; return c*.92; }` });

banniere('stade','Stade','#04200F',{ halo:.55, seuil:1.2, glsl:`
vec3 scene(vec2 p){ float y=p.y, H=.03; vec3 c=mix(C(0x15405A),C(0x030B14),smoothstep(.12,.52,y)); float toit=.265+.05*p.x*p.x*.6; float bas=H+.018*p.x*p.x;
  // les tribunes
  if(y<toit&&y>bas-.02){ float v=(y-bas)/(toit-bas); vec2 s=vec2(p.x*(150.-30.*v),v*30.); vec2 i=floor(s), f=fract(s)-.5; vec3 h=h3(i+3.); float t=length(f*vec2(1.,.9)); vec3 m=h.x>.72?C(0xF2F2EA):h.x>.46?C(0xF08A2A):h.x>.24?C(0x1FA04A):C(0x12324A); float vide=step(.12,h.y); c=mix(C(0x0A1A26),m*(.20+.42*(1.-v)),smoothstep(.46,.30,t)*vide); c*=.55+.6*nuee(vec2(p.x*3.,v*2.),3); c+=vec3(1.,.98,.9)*step(.988,h.z)*smoothstep(.4,.0,t)*7.; if(abs(v-.50)<.035) c=C(0x0B2233)+C(0x46E0B0)*.55*step(.45,h1(vec2(floor(p.x*44.),7.)))*step(abs(v-.50),.022); if(v>.93) c=C(0x0A1620); }
  if(y>toit&&y<toit+.012) c=C(0x9FC4D0)*.55;
  // la pelouse, en perspective : X = largeur, Z = profondeur (en mètres)
  if(y<bas){ float z=3.2/(H+.012-y+.012*p.x*p.x*0.+.004), X=p.x*z*.36*3.; float Z=z; float b=step(.5,fract(Z/11.)); vec3 g=mix(C(0x178038),C(0x26A048),b); g*=.80+.28*nuee(vec2(X*1.6,Z*2.2),4); float lx=.045*z*.10+.10; vec2 q=vec2(X,Z-31.); float li=smoothstep(lx*1.6,lx*.6,abs(length(q*vec2(1.,1.))-11.)); li=max(li,smoothstep(lx*2.4,lx,abs(q.y))); li=max(li,smoothstep(lx*2.,lx*.8,abs(abs(X)-36.))); li=max(li,smoothstep(.75,.45,length(q))); float e=step(abs(X),36.8); g=mix(g,vec3(.95),li*e*.85); if(abs(X)>38.5) g=C(0x124A2A)*.7; g*=.55+.75*exp(-pow((p.x-.25)*.85,2.)); c=g*1.05; if(y>bas-.030){ float k=(bas-y)/.030; float t=h1(vec2(floor(p.x*13.),2.)); c=mix(C(0x0B2A3E),t>.66?C(0xF08A2A):t>.33?C(0xF4F4EC):C(0x18A05A),step(.12,k)*step(k,.90)*step(.06,fract(p.x*13.)))*.85; } }
  // les projecteurs
  for(int i=0;i<4;i++){ float s=i<2?1.:-1.; vec2 P=vec2(i<2?mix(.62,1.22,float(i)):mix(-.62,-1.22,float(i-2)),mix(.355,.405,float(i&1))); float e=mix(.75,1.05,float(i&1)); vec2 q=(p-P)/e; if(abs(p.x-P.x)<.0045&&p.y<P.y&&p.y>toit) c=C(0x23414E); if(abs(q.x)<.088&&abs(q.y)<.040){ vec2 g=q/vec2(.0252,.0268); vec2 f=fract(g+.5)-.5; c=C(0x0A161E)+vec3(1.,.98,.90)*smoothstep(.40,.26,length(f))*9.; } float d=length((p-P)*vec2(.8,1.)); c+=C(0xDDF2FF)*(.030/(d*d*16.+.05)+.16*exp(-d*4.2)); vec2 r=p-P; float an=atan(r.x,-r.y); c+=C(0xCFEAF6)*.07*smoothstep(.42,.0,abs(an+s*.55))*exp(-d*1.4)*step(bas,y+.2); }
  return c; }` });

banniere('wax','Wax','#0A1B33',{ brut:true, halo:.0, satur:1., contraste:.1, glsl:`
vec3 scene(vec2 p){ p*=rot(.10); vec2 g=p*2.05+vec2(.30,.12); float l=floor(g.y); g.x+=.5*mod(l,2.); vec2 i=floor(g), f=fract(g)-.5; vec3 bleu=C(0x0E2F6B), or=C(0xF6A821), or2=C(0xE4572E), cr=C(0xFFF1D6), nuit=C(0x081A3C), vert=C(0x12806A); vec3 c=bleu;
  // le fond : petites feuilles
  { vec2 q=p*13.; float k=floor(q.y); q.x+=.5*mod(k,2.); vec2 u=fract(q)-.5; float a=h1(floor(q)+3.)*TAU; u*=rot(a); if(length(u*vec2(1.,2.6))<.34) c=C(0x2C63B4); if(length(u*vec2(1.,2.6))<.34&&abs(u.y)<.025) c=bleu; }
  float r=length(f), t=atan(f.y,f.x), al=mod(i.x+i.y,2.); float n=16.; float pe=.405+.045*cos(t*n);
  if(r<pe+.030) c=nuit; if(r<pe){ c=al>.5?or:or2; float ra=abs(sin(t*n*.5)); if(r>.30&&ra<.16) c=nuit; if(r>.335&&r<.385&&ra>.80) c=cr; }
  if(r<.300) c=nuit; if(r<.286){ c=cr; float m=24.; vec2 q=vec2(fract(t/TAU*m)-.5,(r-.253)*m/TAU/.253*.253*4.); if(length(vec2((fract(t/TAU*m)-.5)*TAU*.253/m,r-.253))<.017) c=al>.5?vert:bleu; }
  if(r<.216) c=nuit; if(r<.204){ float q=.150+.052*cos(t*8.); c=al>.5?vert:C(0x1C59B8); if(r<q) c=or; if(r<q-.022) c=al>.5?or2:cr; }
  if(r<.092) c=nuit; if(r<.080) c=al>.5?cr:or; if(r<.036) c=or2;
  // les petites craquelures du tissu wax
  vec4 v=cellules(p*vec2(5.2,6.)+.5*vec2(bruit(p*4.,0.),bruit(p*4.+9.,0.)),0.); float k=smoothstep(.020,.004,v.y-v.x)*smoothstep(.1,.5,nuee(p*2.6,3)); c=mix(c,c*.72+C(0x2C63B4)*.18,k*.75); c*=.94+.10*bruit(p*vec2(230.,8.),0.)+.05*bruit(p*vec2(8.,230.),0.); return c; }` });

banniere('pixel','Pixel','#0B1E3A',{ brut:true, halo:.10, seuil:.9, satur:1., ech:16, glsl:`
vec3 scene(vec2 P){ float N=58.; vec2 p=(floor(P*N)+.5)/N; float y=p.y; float b=floor(sat((y+.30)/.80)*9.)/9.; vec3 c=mix(C(0xFFD98A),C(0xF58B4C),sat(b*2.6)); c=mix(c,C(0x3E8FC4),smoothstep(.26,.62,b)); c=mix(c,C(0x1F4F98),smoothstep(.62,1.,b)); vec2 ce=floor(P*N); 
  { vec2 q=abs(p-vec2(.46,.10)); float d=max(max(q.x,q.y),(q.x+q.y)*.72); if(d<.165) c=C(0xFFF3C0); if(d<.140) c=C(0xFFE27A); }
  for(int i=0;i<7;i++){ vec3 h=h3(float(i)+2.); vec2 o=floor(vec2(mix(-1.4,1.3,(float(i)+h.x*.7)/6.8),.16+.26*h.y)*N)/N; vec2 q=(p-o)*N; float L=6.+floor(9.*h.z); if(q.y>=0.&&q.y<2.&&abs(q.x)<L) c=C(0xFFF6E8); if(q.y>=2.&&q.y<4.&&abs(q.x+1.)<L*.62) c=C(0xFFFFFF); if(q.y>=4.&&q.y<5.&&abs(q.x-1.)<L*.30) c=C(0xFFFFFF); if(q.y>=-1.&&q.y<0.&&abs(q.x)<L-1.) c=C(0xCFE2EE); }
  for(int i=0;i<3;i++){ float g=float(i), k=g/2.; float h=mix(-.02,-.22,k)+floor(crv(p.x,g+6.,mix(1.3,.9,k),mix(.17,.13,k))*N)/N; if(y<h){ c=mix(C(0x4E86B8),C(0x1C5B66),k); if(h-y<mix(3.,2.,k)/N&&i<2) c=mix(C(0xFFFFFF),C(0x7CC2A8),k); else if(mod(ce.x+ce.y,2.)<1.&&h-y<9./N) c*=1.14; } }
  { float h=-.30+floor(cr(p.x,3.,1.3,.10)*N*.5)*2./N; if(y<h){ float k=(h-y)*N; c=k<2.?C(0x7BE05A):k<4.?C(0x3DAE4C):C(0x8A5030); if(k>=4.){ float t=h1(ce+1.); if(t>.86) c=C(0x6E3C22); if(t<.08) c=C(0xB4713F); } if(k>=2.&&k<4.&&h1(vec2(ce.x,3.))>.55) c=C(0x7BE05A); if(k>=4.&&k<6.&&h1(vec2(ce.x,8.))>.6) c=C(0x3DAE4C); } 
    for(int i=0;i<9;i++){ vec3 r=h3(float(i)+12.); float x=floor(mix(-1.45,1.45,(float(i)+r.x*.8)/8.8)*N)/N; float s=-.30+floor(cr(x,3.,1.3,.10)*N*.5)*2./N; vec2 q=(p-vec2(x,s))*N; float T=5.+floor(4.*r.y); if(abs(q.x)<1.&&q.y>0.&&q.y<T) c=C(0x7A4426); vec2 u=abs(q-vec2(0.,T+2.5)); if(max(u.x*.86,u.y)<4.&&u.x+u.y<6.2){ c=C(0x2F9A48); if(q.x<0.&&q.y>T+2.) c=C(0x5FCB58); if(h1(ce+5.)>.93) c=C(0xFFD24A); } } }
  // des îles qui flottent, avec un cristal
  for(int i=0;i<3;i++){ vec2 o=floor((i==0?vec2(-.42,.03):i==1?vec2(-.10,.17):vec2(1.08,.06))*N)/N; vec2 q=(p-o)*N; float L=i==1?6.:9.; if(q.y<0.&&q.y>-7.&&abs(q.x)<L+q.y*1.2+floor(1.5*h1(vec2(ce.x,float(i))))){ c=q.y>-2.?C(0x7BE05A):q.y>-3.?C(0x3DAE4C):C(0x9A5C38); if(q.y<-3.&&h1(ce+2.)>.8) c=C(0x74402A); } vec2 u=abs(q-vec2(0.,4.5)); if(i!=2&&u.x*1.5+u.y<4.6){ c=q.x<0.?C(0x8CF4FF):C(0x26B8D8); if(u.x*1.5+u.y<1.6) c=C(0xFFFFFF); } }
  return c; }` });

banniere('nord','Aurore du nord','#03201F',{ halo:.4, seuil:1., glsl:`
float mont(float x){ return -.13+crv(x,4.,1.2,.19); }
vec3 ciel(vec2 p){ float y=p.y; vec3 c=mix(C(0x0E4650),C(0x04141F),smoothstep(-.15,.42,y)); c+=etoiles(p,22.,1.)*1.2+etoiles(p,40.,2.)*.8;
  for(int i=0;i<4;i++){ float g=float(i); float x=p.x*1.05+g*.63; float b=.015+.055*g+.12*sin(x*1.55+g*2.1)+.05*sin(x*3.7+g)+.02*bruit(vec2(x*5.,g),0.); float u=y-b; float s=.55+.45*bruit(vec2(x*17.+2.*u,g*3.),0.)+.35*bruit(vec2(x*47.+3.*u,g),0.); float v=.45+.75*nuee(vec2(x*1.3,g*5.),3); float a=smoothstep(-.012,.02,u)*exp(-max(u,0.)*mix(5.5,8.5,h1(g+3.))); vec3 k=mix(C(0x5CFF9A),C(0x1FC9C4),smoothstep(.0,.30,u)); k=mix(k,C(0xD8FF7A),smoothstep(.05,.0,u)*.55); c+=k*a*sat(s)*v*mix(1.15,.55,g/3.); }
  float h=mont(p.x), h2=mont(p.x+.01); if(y<h){ float s=sat(.5+1.6*(crv(p.x+.03,4.,1.2,.19)-crv(p.x-.03,4.,1.2,.19))/.06*.12+.5*bruit(vec2(p.x*9.+(h-y)*16.,y*9.),0.)); float n=smoothstep(.0,.05,.075-(h-y)+.05*bruit(p*vec2(15.,22.),0.)); c=mix(mix(C(0x03141B),C(0x0A3038),s),mix(C(0x124A50),C(0x7FDCC0),s),n*.6); c=mix(c,C(0x0C4A4C),smoothstep(.05,.26,h-y)*.6); } return c; }
vec3 scene(vec2 p){ float H=-.235; if(p.y>H) return ciel(p); float z=H-p.y; float o=bruit(vec2(p.x*4.,p.y*55.),0.)*.6+bruit(vec2(p.x*10.,p.y*120.),0.)*.3; vec3 c=ciel(vec2(p.x+o*(.006+.08*z),H+z*1.3+.05*o*z)); return c*vec3(.62,.74,.76)*(1.-.8*z)+C(0x0B4A4C)*.10*sat(o+.3); }` });
