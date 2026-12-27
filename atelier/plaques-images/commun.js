/* Studio des plaques Coopô — la boîte à outils de dessin (GLSL), partagée par toutes les scènes.
   Repère d'une scène : la hauteur de la plaque vaut 1 (y de -0.5 à 0.5), x va de -2.667 à +2.667. Le sujet est à droite, vers x = 1.9.
   T = moment de la boucle, de 0 à 1. Tout ce qui bouge doit revenir à sa place quand T passe de 1 à 0. */
window.COMMUN = `
const float PI=3.14159265359, TAU=6.28318530718;
uniform vec2 R; uniform float T; uniform float DUREE; uniform int ECH; uniform int NECH;
#define sat(x) clamp(x,0.,1.)

/* ---- hasard ---- */
uvec3 pcg(uvec3 v){ v=v*1664525u+1013904223u; v.x+=v.y*v.z; v.y+=v.z*v.x; v.z+=v.x*v.y; v^=v>>16u; v.x+=v.y*v.z; v.y+=v.z*v.x; v.z+=v.x*v.y; return v; }
vec3 h3(ivec3 i){ return vec3(pcg(uvec3(i+ivec3(40000))))*(1./4294967296.); }
vec3 h3(float a){ return h3(ivec3(int(floor(a)),17,91)); }
vec3 h3(vec2 a){ return h3(ivec3(ivec2(floor(a)),53)); }
vec3 h3(vec3 a){ return h3(ivec3(floor(a))); }
float h1(float a){ return h3(a).x; }
float h1(vec2 a){ return h3(a).x; }
float h1(vec3 a){ return h3(a).x; }
uvec3 _al; int _pas;
vec3 alea(){ _al.z+=7919u; return vec3(pcg(_al))*(1./4294967296.); }          // un tirage par passe et par appel, le même pour tous les pixels : pas de grain
// un point dans l'objectif : les passes se répartissent régulièrement sur un disque (spirale), pour un flou propre
vec2 disque(){ _pas++; float k=float(ECH)+.5, r=sqrt(k/float(NECH)), t=k*2.39996323+float(_pas)*1.7; return r*vec2(cos(t),sin(t)); }
vec3 sphere(){ vec3 a=alea(); float z=a.x*2.-1., t=a.y*TAU, r=sqrt(max(0.,1.-z*z)); return vec3(r*cos(t),r*sin(t),z); }

/* ---- formes de base ---- */
mat2 rot(float a){ float c=cos(a), s=sin(a); return mat2(c,-s,s,c); }
float remap(float x,float a,float b,float c,float d){ return c+(d-c)*sat((x-a)/(b-a)); }
float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float smax(float a,float b,float k){ return -smin(-a,-b,k); }
float sdBoite(vec3 p,vec3 b){ vec3 q=abs(p)-b; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.); }
float sdBoite2(vec2 p,vec2 b){ vec2 q=abs(p)-b; return length(max(q,0.))+min(max(q.x,q.y),0.); }
float sdCapsule(vec3 p,vec3 a,vec3 b,float r){ vec3 q=p-a, d=b-a; return length(q-d*sat(dot(q,d)/dot(d,d)))-r; }
float sdCone(vec3 p,vec3 a,vec3 b,float ra,float rb){ vec3 q=p-a, d=b-a; float h=sat(dot(q,d)/dot(d,d)); return length(q-d*h)-mix(ra,rb,h); }   // tige qui s'affine
float sdSeg(vec2 p,vec2 a,vec2 b){ vec2 q=p-a, d=b-a; return length(q-d*sat(dot(q,d)/dot(d,d))); }
float sdTore(vec3 p,vec2 t){ return length(vec2(length(p.xz)-t.x,p.y))-t.y; }
float sdCyl(vec3 p,float r,float h){ vec2 d=abs(vec2(length(p.xz),p.y))-vec2(r,h); return min(max(d.x,d.y),0.)+length(max(d,0.)); }
float sdEllipse(vec3 p,vec3 r){ float k0=length(p/r), k1=length(p/(r*r)); return k0*(k0-1.)/k1; }

/* ---- bruits : tous peuvent boucler ---- */
// bruit « qui coule » : à chaque point de la grille, la pente tourne d'un tour complet (ou k tours) pendant la boucle
float bruit(vec2 p,float t){ vec2 i=floor(p), f=p-i, u=f*f*f*(f*(f*6.-15.)+10.); float r[4];
  for(int k=0;k<4;k++){ vec2 o=vec2(k&1,k>>1); vec3 h=h3(i+o); float a=TAU*(h.x+t*(h.y>.5?1.:-1.)); r[k]=dot(vec2(cos(a),sin(a)),f-o); }
  return mix(mix(r[0],r[1],u.x),mix(r[2],r[3],u.x),u.y)*1.4; }
float bruit(vec3 p,float t){ vec3 i=floor(p), f=p-i, u=f*f*f*(f*(f*6.-15.)+10.); float r[8];
  for(int k=0;k<8;k++){ vec3 o=vec3(k&1,(k>>1)&1,k>>2); vec3 h=h3(i+o); float a=TAU*(h.x+t*(h.y>.5?1.:-1.)), z=h.z*2.-1., q=sqrt(max(0.,1.-z*z)); r[k]=dot(vec3(q*cos(a),q*sin(a),z),f-o); }
  return mix(mix(mix(r[0],r[1],u.x),mix(r[2],r[3],u.x),u.y),mix(mix(r[4],r[5],u.x),mix(r[6],r[7],u.x),u.y),u.z)*1.5; }
// bruit qui se répète tous les « per » points de grille (pour ce qui défile)
float bruitP(vec3 p,vec3 per){ vec3 i=floor(p), f=p-i, u=f*f*f*(f*(f*6.-15.)+10.); float r[8];
  for(int k=0;k<8;k++){ vec3 o=vec3(k&1,(k>>1)&1,k>>2), c=i+o; c=mix(c,mod(c,max(per,vec3(1.))),step(.5,per)); vec3 h=h3(c); float a=TAU*h.x, z=h.z*2.-1., q=sqrt(max(0.,1.-z*z)); r[k]=dot(vec3(q*cos(a),q*sin(a),z),f-o); }
  return mix(mix(mix(r[0],r[1],u.x),mix(r[2],r[3],u.x),u.y),mix(mix(r[4],r[5],u.x),mix(r[6],r[7],u.x),u.y),u.z)*1.5; }
float fbm(vec2 p,float t,int n){ float s=0., a=.5; mat2 m=mat2(1.6,1.2,-1.2,1.6); for(int i=0;i<n;i++){ s+=a*bruit(p,t*float(i<2?1:i)); p=m*p+3.7; a*=.5; } return s; }
float fbm(vec3 p,float t,int n){ float s=0., a=.5; for(int i=0;i<n;i++){ s+=a*bruit(p,t*float(i<2?1:i)); p=p*2.03+vec3(3.7,1.9,5.3); p.xy*=mat2(.8,.6,-.6,.8); a*=.5; } return s; }
float fbmP(vec3 p,vec3 per,int n){ float s=0., a=.5; for(int i=0;i<n;i++){ s+=a*bruitP(p,per); p*=2.; per*=2.; a*=.5; } return s; }
// cellules : x = distance au point le plus proche, y = au deuxième, zw = numéro de la cellule
vec4 cellules(vec2 p,float t){ vec2 i=floor(p); vec4 r=vec4(9.,9.,0.,0.);
  for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 c=i+vec2(x,y); vec3 h=h3(c); vec2 q=c+.5+.38*sin(TAU*(h.xy+t*(h.z>.5?1.:-1.)))-p; float d=dot(q,q); if(d<r.x){ r=vec4(d,r.x,c); } else if(d<r.y) r.y=d; }
  return vec4(sqrt(r.xy),r.zw); }
vec4 cellules3(vec3 p){ vec3 i=floor(p); vec4 r=vec4(9.,9.,0.,0.);
  for(int z=-1;z<=1;z++) for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec3 c=i+vec3(x,y,z), h=h3(c), q=c+h-p; float d=dot(q,q); if(d<r.x){ r=vec4(d,r.x,h.xy); } else if(d<r.y) r.y=d; }
  return vec4(sqrt(r.xy),r.zw); }

/* ---- couleurs ---- */
vec3 lin(vec3 c){ return pow(c,vec3(2.2)); }                 // une couleur « d'écran » vers la lumière réelle
#define C(h) lin(vec3(float((h>>16)&255),float((h>>8)&255),float(h&255))/255.)
float lum(vec3 c){ return dot(c,vec3(.2126,.7152,.0722)); }
vec3 feu(float t){ t=max(t,0.); return vec3(1.,.36,.08)*pow(t,1.4)*vec3(1.,sat(t*1.1),sat(t*t*.9))*3.2+vec3(0.,.25,.5)*pow(sat(t-.7),2.); }   // rouge sombre -> orange -> jaune -> blanc
vec3 pal(float t,vec3 a,vec3 b,vec3 c,vec3 d){ return a+b*cos(TAU*(c*t+d)); }

/* ---- matières ---- */
float ggx(float nh,float r){ float a=r*r; a*=a; float d=nh*nh*(a-1.)+1.; return a/(PI*d*d+1e-6); }
float ombreG(float nv,float nl,float r){ float k=(r+1.)*(r+1.)*.125; return .25/((nv*(1.-k)+k)*(nl*(1.-k)+k)+1e-4); }
vec3 fresnel(float c,vec3 f0){ return f0+(1.-f0)*pow(1.-sat(c),5.); }
// une lampe sur une matière : n = normale, v = vers l'œil, l = vers la lampe
vec3 eclaire(vec3 n,vec3 v,vec3 l,vec3 base,float rug,float metal){ float nl=dot(n,l); if(nl<=0.) return vec3(0.); vec3 h=normalize(v+l); float nv=max(dot(n,v),1e-3);
  vec3 f0=mix(vec3(.04),base,metal), F=fresnel(dot(h,v),f0); return ((1.-F)*(1.-metal)*base/PI+F*ggx(sat(dot(n,h)),rug)*ombreG(nv,nl,rug))*nl; }
vec3 lobe(vec3 n,float rug){ return normalize(n+sphere()*rug*rug*.9); }   // reflet flou : on dévie un peu le rayon à chaque passe
vec3 cosinus(vec3 n){ return normalize(n+sphere()*.999); }

/* ---- éclats de lumière à branches ---- */
float etoile(vec2 p,float r,float fin){ p=abs(p); float d=length(p); return (pow(sat(1.-p.x/r),3.)*exp(-p.y*p.y*fin)+pow(sat(1.-p.y/r),3.)*exp(-p.x*p.x*fin))+.35*exp(-d*d*fin*.25); }
float pulse(float t,float c,float l){ float d=abs(fract(t-c+.5)-.5); return exp(-d*d/(l*l)); }          // un coup de lumière au moment c de la boucle
float bosse(float t,float a,float b){ return smoothstep(0.,a,t)*smoothstep(1.,1.-b,t); }
`;
