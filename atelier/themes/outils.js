/* Les outils de dessin communs aux cinq thèmes (GLSL).
   F : le format. 0 téléphone (0,5 de large pour 1 de haut), 1 ordinateur (2 pour 1), 2 dos de carte (0,7 pour 1), 3 haut des pages (5 pour 1), 4 bas des pages (4 pour 1), 5 calque posé dessus.
   ici(p) : le repère du paysage, le même pour le téléphone et l'ordinateur. L'horizon est à 0, le haut de l'image à 1 ; sur téléphone la colonne va de -2.1 à -1.45. */
window.OUTILS_THEMES=`
uniform int F, K; uniform float FD; const float MARGE=1.08;   // K : le calque. -1 tout le dessin, 0 le fond (sans ce qui bouge), 1 et plus : un calque seul, dessiné sur du noir puis sur du blanc (FD) pour en tirer la transparence
vec2 ici(vec2 p){ return (F==0||F==5)?(p-vec2(.045,.358))/.142:(p-vec2(.10,.05))/.45; }
float cr(float x,float g,float f,float a){ float y=0.; for(int i=0;i<6;i++){ y+=a*bruit(vec2(x*f+g*13.7,g*3.1+float(i)*5.3),0.); f*=2.07; a*=.48; } return y; }                     // une ligne de collines
float nuee(vec2 p,int n){ return .5+.5*fbm(p,0.,n)*1.6; }
vec3 vers(vec3 a,vec3 b,float k){ return mix(a,b,sat(k)); }
// la distance à une silhouette dessinée à la main (texture faite par champDistance) : c = ses pieds, h = sa hauteur, s = -1 pour la retourner
float forme(sampler2D t,vec2 p,vec2 c,float h,float s,float larg){ vec2 u=(p-c)/h; u.x=u.x*s/larg+.5; vec2 k=clamp(u,.004,.996); return (texture(t,k).r+length((u-k)*vec2(larg,1.)))*h; }
// un pétale de cerisier : r sa taille, a son angle, t s'il est vu de biais (0,3 à 1)
float petale(vec2 p,float r,float a,float t){ p=rot(a)*p/r; p.y/=t; float d=length(vec2(p.x*1.25-.10*p.y*p.y,p.y*(1.5-.35*p.x)))-1.; float n=length(p-vec2(.93,0.))-.20; return max(d,-n)*r*.8; }
// la mer de vagues japonaises : x = l'anneau (0 au bord, 1 au centre), y = la rangée
vec2 vagues(vec2 p,float R){ p/=R; float l=floor(p.y*2.); vec2 r=vec2(9.,0.); for(int k=-1;k<=2;k++){ float j=l+float(k)-1.; float cy=j*.5; float dx=mod(j,2.)*1.; float cx=(floor((p.x-dx)/2.)+.5)*2.+dx; float d=length(p-vec2(cx,cy)); if(d<1.&&p.y>=cy-.001){ if(j<r.y||r.x>1.){ r=vec2(d,j); } } } return r; }
// ---- les gros nuages : des boules de coton en volume, éclairées par le soleil (LS : vers le soleil) ----
float coton(vec3 p,int n){ float s=0., a=.5; for(int i=0;i<n;i++){ s+=a*abs(bruit(p,0.))*2.; p=p*2.17+vec3(3.1,1.7,4.3); a*=.52; } return s; }
// la forme : n boules, w = demi-largeur, h = hauteur, g = lequel ; tour = 0 (long et bas) à 1 (haut comme une montagne)
float tas(vec3 p,float w,float h,float g,float tour,int n){ float d=9.; for(int i=0;i<n;i++){ vec3 r=h3(vec2(float(i),g*37.+3.)), k=h3(vec2(float(i),g*37.+8.)); float t=(float(i)+.5)/float(n)*2.-1., x=t*w*(.86+.2*r.x); float ht=h*pow(max(1.-t*t,0.),mix(.8,1.7,tour))*(.55+.5*r.y); float R=h*mix(.20,.34,k.x)*mix(1.,.72,abs(t)); float y=ht*(k.y>.42?1.:.45*k.z+.15); vec3 c=vec3(x,max(y,R*.55),(k.z-.5)*w*.55*(1.-abs(t))); d=smin(d,length((p-c)*vec3(.92,1.,1.))-R,h*.10); } return smax(d,-(p.y+.02*h),h*.10); }
vec2 nuage(vec2 q,float w,float h,float g,float tour,int n,vec3 LS){ // x = la lumière reçue, y = l'opacité
  if(abs(q.x)>w*1.35+h*.3||q.y<-h*.22||q.y>h*1.45) return vec2(0.); float T1=1., L=0.; float zm=w*.55+h*.35, dz=2.*zm/44.; float z=zm+dz*(alea().x-.5); float fr=2.6/h, am=h*.17;
  for(int i=0;i<44;i++){ vec3 p=vec3(q,z); z-=dz; float d=tas(p,w,h,g,tour,n); if(d>am*.9) continue; d-=am*(coton(p*fr+g*5.,5)-.42)*1.35; float ro=sat(-d/(h*.030)); if(ro<=.002) continue;
    float o=0.; for(int j=0;j<4;j++){ float s=h*(j==0?.05:j==1?.13:j==2?.28:.55); vec3 e=p+LS*s; float f=tas(e,w,h,g,tour,n); if(j<2) f-=am*(coton(e*fr+g*5.,3)-.42)*1.35; o+=sat(-f/(h*.11))*(j==0?.55:j==1?.75:j==2?.85:.75); }
    float li=exp(-o*1.30); li*=mix(.62,1.,smoothstep(-.05,.75,p.y/h)); float al=1.-exp(-ro*dz*34./h); L+=T1*al*li; T1*=1.-al; if(T1<.02) break; }
  float a=1.-T1; return vec2(a>.001?L/a:0.,a); }
`;
