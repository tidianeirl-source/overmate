/* Sunset (demande d'Aki : comme l'ancienne, un tout petit peu plus réaliste, mêmes couleurs).
   Même dessin que l'ancienne plaque : le demi-soleil en bas à droite, ses neuf rayons, les cinq nuages, les trois oiseaux, l'indigo qui passe au magenta puis à l'orange.
   Aki a choisi la version 1 (la plus proche de l'ancienne) parmi trois. Les versions 2 (nuages de coton) et 3 (longs nuages) sont restées dans le code : N = 2 ou 3. */
{
const GLSL=N=>`
#define N ${N}
vec3 S(int h){ return vec3(float((h>>16)&255),float((h>>8)&255),float(h&255))/255.; }                    // couleur d'écran, comme dans l'ancien dessin
vec2 V(float X,float Y){ return vec2(2.66667-(240.-X)/60.,.5-Y/60.); }                                    // point de l'ancien dessin (240 x 60)
const vec2 SO=vec2(2.06667,-.53333); const float RS=.35;
vec3 ciel(vec2 p){ float t=(p.x*.9848-p.y*.1736)/5.426+.5; vec3 a=S(0x2B1463), b=S(0x8E1F7A), c=S(0xDE5A22); vec3 k=vec3(0.); for(int i=-2;i<=2;i++){ float u=t+float(i)*.016; k+=u<.58?mix(a,b,sat((u-.22)/.36)):mix(b,c,sat((u-.58)/.42)); } return k/5.; }
#if N==1
// 1 : les trois bandes rondes de l'ancien nuage, fondues ensemble, bords doux, un côté éclairé par le soleil
float barre(vec2 p,vec2 c,float w,float h){ vec2 q=abs(p-c)-vec2(w-h,0.); return length(vec2(max(q.x,0.)*.80,q.y))-h; }
float forme(vec2 p,vec4 r,float g){ float w=r.z/60., h=r.w/60.; vec2 q=p+vec2(.030,.007)*vec2(bruit(vec2(p.x*3.+g,p.y*9.),T),bruit(vec2(p.x*4.5+g,p.y*6.+7.),T)); float a=barre(q,V(r.x+.5*r.z,r.y+.5*r.w),.5*w,.5*h*1.08), b=barre(q,V(r.x+.43*r.z,r.y-.2*r.w),.26*w,.5*h*1.02), c=barre(q,V(r.x+.625*r.z,r.y+r.w),.24*w,.42*h); return smin(a,smin(b,c,.012),.022); }
void nuage(inout vec3 f,vec2 p,vec4 r,float g,vec2 o,int coul,int cl,float op){ vec2 q=p-o, c=V(r.x+.5*r.z,r.y+.5*r.w), e=abs(q-c)/vec2(r.z/60.*.5+.08,.16); if(e.x>1.||e.y>1.) return; float d=forme(q,r,g), s=.0035; vec2 n=vec2(forme(q+vec2(s,0.),r,g)-d,forme(q+vec2(0.,s),r,g)-d)/s; vec2 L=normalize(SO-p); float dans=smoothstep(.010,-.012,d); float cote=dot(n,L); float lis=smoothstep(-.034,.0,d)*sat(cote*.9+.15); float vol=sat(.5+.5*cote*smoothstep(-.050,.0,d)); vec3 k=S(coul); vec3 cc=mix(mix(k,ciel(p),.30),mix(k,S(cl),.45),vol); cc=mix(cc,S(cl),.75*lis); f=mix(f,cc,dans*op*(.80+.28*lis)); }
#elif N==2
// 2 : des nuages de coton bien ronds, à fond plat, en volume
float coton(vec3 p,vec4 r,float g){ float w=r.z/60., h=r.w/60.*1.22, d=9.; for(int i=0;i<9;i++){ vec3 k=h3(vec2(float(i),g)); float u=(float(i)+.5)/9.; float ta=1.-pow(abs(2.*u-1.),2.); float ra=h*(.36+.76*ta*(.34+.80*k.y*k.y)); vec3 c=vec3(mix(-.405,.405,u)*w+(k.x-.5)*.10*w,-.50*h+ra*.72,(k.z-.5)*.9*h); vec3 q=p-c; q.x*=.80; d=smin(d,length(q)-ra,.30*h); } return smax(d,-(p.y+.62*h),.10*h); }
float dens(vec3 p,vec4 r,float g,int n){ float s=-coton(p,r,g); if(s<-.045) return 0.; float k=n>0?bruit(p*vec3(13.,17.,13.)+g,T)*.6+bruit(p*vec3(27.,33.,27.)+g,T)*.3:0.; return sat((s+k*.022)*26.+.18); }
#else
// 3 : de vrais nuages, longs et effilés, mais plus doux et plus lisses
float boudin(vec3 p,float x0,float y0,float l,float r){ float x=abs(p.x-x0)-l; vec3 q=vec3(max(x,0.)*.50,(p.y-y0)*(p.y<y0?1.25:.95),p.z*.8); return r-length(q)-.16*r*smoothstep(-l,0.,x); }
float dens(vec3 p,vec4 r,float g,int n){ float w=r.z/60., h=r.w/60.*1.18; vec3 q=p+vec3(.05,.010,0.)*vec3(bruit(vec3(p.xy*vec2(3.,8.),g),T),bruit(vec3(p.xy*vec2(4.,6.),g+5.),T),0.); float a=boudin(q,0.,0.,.42*w,.50*h), b=boudin(q,-.08*w,.60*h,.20*w,.48*h), c=boudin(q,.15*w,-.44*h,.18*w,.34*h); float s=-smin(-a,smin(-b,-c,.6*h),.6*h); if(s<-.06) return 0.; vec3 u=p*vec3(4.6,13.,8.)+vec3(g,g*1.7,g*.6); float k=0., am=.5; for(int i=0;i<n;i++){ k+=am*bruit(u,T); u=u*2.1+vec3(3.1,1.7,5.2); am*=.46; } return sat((s+k*.055)*22.); }
#endif
#if N>1
void nuage(inout vec3 f,vec2 p,vec4 r,float g,vec2 o,int coul,int cl,float op){ vec2 c=V(r.x+.5*r.z,r.y+.5*r.w)+o, q=p-c; vec2 e=abs(q)/vec2(r.z/60.*.5+.14,.17); if(e.x>1.||e.y>1.) return;
  vec3 L=normalize(vec3(SO-p,-.30)); float tr=1., li=0., am=0.; const int NP=16; float dz=.24/float(NP), jit=alea().x; for(int i=0;i<NP;i++){ vec3 x=vec3(q,.12-(float(i)+jit)*dz); float d=dens(x,r,g,3); if(d<.004) continue; float om=0.; for(int j=1;j<4;j++) om+=dens(x+L*.024*float(j*j)*.55,r,g,0)*.024*float(2*j-1)*.55; float a=1.-exp(-d*dz*52.); li+=tr*a*(exp(-om*26.)*.80+exp(-om*7.)*.28); am+=tr*a*sat(.55+x.y*7.); tr*=1.-a; if(tr<.01) break; }
  float al=1.-tr; if(al<.003) return; li/=al; am/=al; vec3 k=S(coul); vec3 ombre=mix(ciel(p),k,.46)*mix(.90,1.04,am), clair=mix(k,S(cl),.70); vec3 cc=mix(ombre,clair,smoothstep(.05,.90,li)); f=mix(f,cc,al*op); }
#endif
// un oiseau : deux ailes qui battent puis planent, un petit corps
float oiseau(vec2 p,vec2 c,float w,float ph){ vec2 z=(p-c)/w; if(abs(z.x)>1.3||abs(z.y)>1.2) return 0.; float bat=sin(TAU*(3.*T+ph)); float env=.35+.65*smoothstep(-.2,.6,sin(TAU*(T+ph))); if(${N}==1) env*=.55; float e=.24+.20*bat*env, b=.08+.60*bat*env-.22*(1.-env); float x=abs(z.x); float y=x<.42?e*(1.-pow((x-.42)/.42,2.)):e+(b-e)*pow((x-.42)/.58,1.7);
  float ep=${N}==1?mix(.22,.07,pow(x,.9)):mix(.16,.028,pow(x,.75)); float px=.0054/w; float d=max(abs(z.y-y)-ep*.5,x-1.); float co=length((z-vec2(-.02,-.015))/vec2(.17,.10))-1.; return max(smoothstep(px,-px,d),smoothstep(px*7.,-px*7.,co)); }
vec3 scene(vec2 p){ float tt=TAU*T; vec2 q=p-SO; float d=length(q); vec3 f=ciel(p);
  // la lueur autour du soleil : les couleurs et la taille de l'ancienne
  float g=d/.767; f=mix(f,mix(S(0xFFE08A),S(0xFF9A4D),sat(g*1.8)),.70*exp(-g*g*2.9));
  // les neuf rayons, au même endroit, qui s'éteignent doucement au bout
  float an=degrees(atan(q.y,q.x)), k=floor((an-7.5)/20.+.5); float ec=abs(an-7.5-20.*k); vec3 h=h3(k+40.); float dou=${N}==1?.30+.25*d:.55+1.15*smoothstep(.35,1.6,d); float ray=smoothstep(2.5+dou,2.5-dou,ec)*step(-.5,k)*step(k,8.5); ray*=1.-smoothstep(${N}==1?.80:.55,1.20,d); ray*=.74+.26*sin(tt+h.x*(${N}==1?1.5:TAU)); f=mix(f,S(0xFFE9A8),${N}==1?.31*ray*smoothstep(RS*.94,RS*1.06,d):.33*ray*smoothstep(RS*.92,RS*1.2,d));
  float s1=.045*sin(tt), s2=.035*sin(tt+1.7), s3=.040*sin(tt+3.1);
  nuage(f,p,vec4(20.,14.,52.,4.8),3.1,vec2(s1,0.),0xFFD3E2,0xFFDDE8,${N}==1?.34:.40);
  nuage(f,p,vec4(108.,40.,46.,4.2),17.3,vec2(s2,0.),0xFFC1D9,0xFFDCCF,${N}==1?.58:.78);
  nuage(f,p,vec4(128.,30.,42.,3.8),9.7,vec2(s3,0.),0xFFB199,0xFFE0B0,${N}==1?.62:.80);
  nuage(f,p,vec4(190.,8.,34.,3.4),23.9,vec2(s1,0.),0xFFE1C4,0xFFF0CC,${N}==1?.60:.80);
  // le soleil : le même dégradé
  float ds=length(q); vec3 cs=mix(S(0xFFF0A0),S(0xFF8A3D),sat((RS-q.y)/(2.*RS))); cs=mix(cs,S(0xFFF7C8),.55*exp(-pow(ds/(RS*.72),2.))); cs=mix(cs,S(0xFFB25C),.40*pow(sat(ds/RS),7.)); f=mix(f,cs,smoothstep(RS+.005,RS-.005,ds));
  nuage(f,p,vec4(196.,50.,50.,4.7),31.4,vec2(s2*.8,0.),0xC9418F,0xE2609C,${N}==1?.66:.84);
  vec3 co=S(0x3B1259); f=mix(f,co,.95*oiseau(p,V(156.4,15.2)+vec2(.030*sin(tt),.012*sin(2.*tt)),.086,.10)); f=mix(f,co,.92*oiseau(p,V(167.5,10.3)+vec2(.026*sin(tt+.8),.010*sin(2.*tt+1.)),.070,.43)); f=mix(f,co,.90*oiseau(p,V(144.1,22.3)+vec2(.028*sin(tt+1.7),.011*sin(2.*tt+2.)),.062,.76));
  return lin(max(f,0.)); }`;
const base={ nom:'Sunset', pa:'#2B1463', pb:'#D9541E', duree:6, ips:20, ech:28, obt:.5, halo:.10, seuil:.90, brut:true, satur:1, bord:[-2,-1], affiche:.06 };
PLAQUES.aurore={...base,glsl:GLSL(1)};
}
