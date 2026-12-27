/* Studio des plaques Coopô — le moteur : calcule une image d'une scène avec beaucoup de passes (lissage, flou de mouvement, reflets doux),
   ajoute le halo des lumières, règle les couleurs, puis range l'animation dans un fichier AVIF et l'image fixe dans un WebP. */
window.PLAQUES = {};
const L=896, HT=168;                                   // taille d'une plaque : deux fois celle de Discord (448 × 84)

const SOMMET=`#version 300 es
in vec2 a; void main(){ gl_Position=vec4(a,0.,1.); }`;
const TETE=`#version 300 es
precision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DArray;
`;

class Moteur{
  constructor(){
    const c=this.toile=document.createElement('canvas'); c.width=L; c.height=HT; document.body.appendChild(c);
    const g=this.gl=c.getContext('webgl2',{powerPreference:'high-performance',antialias:false,alpha:false,preserveDrawingBuffer:true});
    if(!g) throw new Error('pas de WebGL2'); for(const e of ['EXT_color_buffer_float','OES_texture_float_linear','EXT_float_blend']) if(!g.getExtension(e)) throw new Error('il manque '+e);
    const b=g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER,b); g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
    this.progs={}; this.somme=this.cible(L,HT,'32F');
    this.halos=[]; let w=L, h=HT; for(let i=0;i<6;i++){ w=Math.max(2,w>>1); h=Math.max(2,h>>1); this.halos.push([this.cible(w,h),this.cible(w,h)]); }
  }
  programme(src,nom){ if(this.progs[src]) return this.progs[src]; const g=this.gl, p=g.createProgram();
    const f=(t,s)=>{ const o=g.createShader(t); g.shaderSource(o,s); g.compileShader(o); if(!g.getShaderParameter(o,g.COMPILE_STATUS)){ const log=g.getShaderInfoLog(o); const li=s.split('\n'); const n=+((/ERROR: \d+:(\d+)/.exec(log)||[])[1]||0);
        throw new Error(nom+' : '+log.slice(0,500)+'\n'+li.slice(Math.max(0,n-3),n+2).map((x,i)=>(Math.max(0,n-3)+i+1)+' | '+x.slice(0,260)).join('\n')); } g.attachShader(p,o); };
    f(g.VERTEX_SHADER,SOMMET); f(g.FRAGMENT_SHADER,src); g.bindAttribLocation(p,0,'a'); g.linkProgram(p); if(!g.getProgramParameter(p,g.LINK_STATUS)) throw new Error(nom+' : '+g.getProgramInfoLog(p));
    const u={}; const n=g.getProgramParameter(p,g.ACTIVE_UNIFORMS); for(let i=0;i<n;i++){ const a=g.getActiveUniform(p,i); u[a.name.replace('[0]','')]={loc:g.getUniformLocation(p,a.name),type:a.type,size:a.size}; }
    return this.progs[src]={p,u}; }
  texture(w,h,fmt='16F',opt={}){ const g=this.gl, t=g.createTexture(); g.bindTexture(g.TEXTURE_2D,t);
    const F={ '16F':[g.RGBA16F,g.RGBA,g.HALF_FLOAT], '32F':[g.RGBA32F,g.RGBA,g.FLOAT], '8':[g.RGBA8,g.RGBA,g.UNSIGNED_BYTE], 'R32F':[g.R32F,g.RED,g.FLOAT] }[fmt];
    g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,!!opt.image); if(opt.image) g.texImage2D(g.TEXTURE_2D,0,F[0],F[1],F[2],opt.image); else g.texImage2D(g.TEXTURE_2D,0,F[0],w,h,0,F[1],F[2],opt.data||null); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false);
    const fil=opt.net?g.NEAREST:g.LINEAR; g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,fil); g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,fil); const wr=opt.repete?g.REPEAT:g.CLAMP_TO_EDGE; g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,wr); g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,wr);
    return {t,w,h}; }
  cible(w,h,fmt='16F',opt){ const g=this.gl, x=this.texture(w,h,fmt,opt); x.f=g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER,x.f); g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,x.t,0); g.clearColor(0,0,0,0); g.clear(g.COLOR_BUFFER_BIT); return x; }
  passe(prog,cible,unis={},ajoute=false){ const g=this.gl; g.bindFramebuffer(g.FRAMEBUFFER,cible?cible.f:null); g.viewport(0,0,cible?cible.w:L,cible?cible.h:HT); g.useProgram(prog.p);
    let n=0; for(const k in unis){ const u=prog.u[k]; if(!u) continue; const v=unis[k];
      if(v&&v.t!==undefined){ g.activeTexture(g.TEXTURE0+n); g.bindTexture(v.tab?g.TEXTURE_2D_ARRAY:g.TEXTURE_2D,v.t); g.uniform1i(u.loc,n++); }
      else if(u.type===g.INT||u.type===g.BOOL) g.uniform1i(u.loc,v); else if(u.type===g.FLOAT&&u.size>1) g.uniform1fv(u.loc,v); else if(typeof v==='number') g.uniform1f(u.loc,v);
      else if(u.type===g.FLOAT_VEC2) g.uniform2fv(u.loc,v); else if(u.type===g.FLOAT_VEC3) g.uniform3fv(u.loc,v); else if(u.type===g.FLOAT_VEC4) g.uniform4fv(u.loc,v); }
    if(ajoute){ g.enable(g.BLEND); g.blendFunc(g.ONE,g.ONE); } else g.disable(g.BLEND); g.drawArrays(g.TRIANGLES,0,3); }
  vide(c){ const g=this.gl; g.bindFramebuffer(g.FRAMEBUFFER,c.f); g.clearColor(0,0,0,0); g.clear(g.COLOR_BUFFER_BIT); }

  async prepare(s){ if(s._pret) return; s._pret=true; s._tex=s.textures?await s.textures(this,s):{}; if(s.sim) await s.sim(this,s); }

  // une image de la scène s, au moment t (0 à 1) de sa boucle
  async image(s,t,n){ await this.prepare(s); const g=this.gl; n=n||s.ech||32;
    const src=TETE+COMMUN+(s.uni||'')+s.glsl+`
      uniform vec2 jit; out vec4 sortie;
      void main(){ vec2 px=gl_FragCoord.xy; _al=uvec3(uint(ECH)*9277u+5u,uint(ECH)*131u+77u,uint(ECH)*7u+3u); _pas=0;
        vec3 c=scene((px+jit-.5*R)/R.y); if(!(c.x<1e5&&c.y<1e5&&c.z<1e5)||c.x!=c.x) c=vec3(0.); sortie=vec4(clamp(c,0.,${(s.max||40).toFixed(1)}),1.); }`;
    const p=this.programme(src,s.id); this.vide(this.somme);
    const extra=s.avant?await s.avant(this,s,t):{}; const obt=(s.obt??.5)/(s.duree*(s.ips||24));      // le temps pendant lequel l'image « reste ouverte » : flou de mouvement
    for(let i=0;i<n;i++){ const hx=halton(i+1,2)-.5, hy=halton(i+1,3)-.5, ht=halton(i+1,5)-.5; let tt=t+ht*obt; tt-=Math.floor(tt);
      this.passe(p,this.somme,{R:[L,HT],T:tt,DUREE:s.duree,ECH:i,NECH:n,jit:[hx*1.15,hy*1.15],...s._tex,...extra},true); if(i%8===7) g.flush(); }
    // halo : on garde ce qui brille, on le floute de plus en plus large, on additionne
    const clair=this.programme(TETE+`uniform sampler2D x; uniform float n, seuil; uniform vec2 R; out vec4 o; void main(){ vec2 u=gl_FragCoord.xy/R; vec2 e=.5/R; vec3 c=vec3(0.); for(int k=0;k<4;k++) c+=min(texture(x,u+e*vec2(k&1?1.:-1.,k>>1?1.:-1.)*.5).rgb/n,vec3(30.)); c*=.25; float l=max(c.r,max(c.g,c.b)); o=vec4(c*smoothstep(seuil*.5,seuil*1.5,l),1.); }`.replace('k&1?','(k&1)==1?').replace('k>>1?','(k>>1)==1?'),'halo');
    const flou=this.programme(TETE+`uniform sampler2D x; uniform vec2 R, d; out vec4 o; void main(){ vec2 u=gl_FragCoord.xy/R; vec3 c=vec3(0.); float s=0.; for(int i=-6;i<=6;i++){ float w=exp(-float(i*i)/9.); c+=w*texture(x,u+d*float(i)/R).rgb; s+=w; } o=vec4(c/s,1.); }`,'flou');
    let prec=null; this.halos.forEach(([a,b],i)=>{ if(!i) this.passe(clair,a,{x:this.somme,n,seuil:s.seuil??1,R:[a.w,a.h]}); else this.passe(flou,a,{x:prec,R:[a.w,a.h],d:[0,0]}); this.passe(flou,b,{x:a,R:[a.w,a.h],d:[1,0]}); this.passe(flou,a,{x:b,R:[a.w,a.h],d:[0,1]}); prec=a; });
    const fin=this.programme(TETE+`uniform sampler2D x,h0,h1,h2,h3,h4,h5; uniform float n,expo,halo,contraste,satur; uniform vec2 R; uniform vec3 pa; uniform vec4 bord; out vec4 o;
      vec3 aces(vec3 c){ c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c; vec3 a=c*(c+.0245786)-.000090537, b=c*(.983729*c+.432951)+.238081; return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/b),0.,1.); }
      void main(){ vec2 u=gl_FragCoord.xy/R; vec3 c=texture(x,u).rgb/n; vec3 b=texture(h0,u).rgb*.30+texture(h1,u).rgb*.24+texture(h2,u).rgb*.18+texture(h3,u).rgb*.13+texture(h4,u).rgb*.09+texture(h5,u).rgb*.06;
        c=(c+b*halo)*expo; ${s.brut?'c=clamp(c,0.,1.);':'c=aces(c*1.7);'} c=pow(c,vec3(1./2.2)); float l=dot(c,vec3(.2126,.7152,.0722)); c=mix(vec3(l),c,satur); c=mix(c,c*c*(3.-2.*c),contraste);
        ${s.tx?'':'if(bord.x>-1.) c=1.-(1.-c)*(1.-pa*(1.-smoothstep(0.,.62,u.x)));'} c=mix(pa,c,mix(1.,smoothstep(bord.x,bord.y,u.x),bord.z)); float d=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5; o=vec4(clamp(c,0.,1.)+d/255.,1.); }`,'fin');
    const pa=couleur(s.pa), h=this.halos.map(x=>x[0]);
    this.passe(fin,null,{x:this.somme,h0:h[0],h1:h[1],h2:h[2],h3:h[3],h4:h[4],h5:h[5],n,R:[L,HT],expo:s.expo??1,halo:s.halo??.5,contraste:s.contraste??0,satur:s.satur??1.08,pa,bord:[...(s.bord||[0,.16]),1,0]});
    await new Promise(r=>{ const sy=g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE,0); g.flush(); const att=()=>{ const e=g.clientWaitSync(sy,0,0); if(e===g.TIMEOUT_EXPIRED) setTimeout(att,0); else { g.deleteSync(sy); r(); } }; att(); });
  }
}
const halton=(i,b)=>{ let f=1,r=0; while(i>0){ f/=b; r+=f*(i%b); i=Math.floor(i/b); } return r; };
const couleur=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const b64=async bl=>{ const u=new Uint8Array(await bl.arrayBuffer()); let s=''; for(let i=0;i<u.length;i+=32768) s+=String.fromCharCode(...u.subarray(i,i+32768)); return btoa(s); };

/* ---- fichier AVIF animé : une image fixe + une piste d'images AV1 (norme MIAF / AVIS) ---- */
function avif(chunks,cfg,w,h,ips,cs){
  const te=new TextEncoder(), u8=(...a)=>new Uint8Array(a), u16=v=>u8(v>>8&255,v&255), u32=v=>u8(v>>>24&255,v>>>16&255,v>>>8&255,v&255), u64=v=>{ const hi=Math.floor(v/4294967296); return cat(u32(hi),u32(v>>>0)); }, PLEIN=u8(255,255,255,255,255,255,255,255);
  function cat(...a){ let n=0; a.forEach(x=>n+=x.length); const r=new Uint8Array(n); let o=0; a.forEach(x=>{ r.set(x,o); o+=x.length; }); return r; }
  const boite=(t,...c)=>{ const d=cat(...c); return cat(u32(d.length+8),te.encode(t),d); }, plein=(t,v,f,...c)=>boite(t,u8(v,f>>16&255,f>>8&255,f&255),...c);
  const ech=1000, pas=Math.round(ech/ips), n=chunks.length, dur=pas*n;
  const mat=cat(u32(0x10000),u32(0),u32(0),u32(0),u32(0x10000),u32(0),u32(0),u32(0),u32(0x40000000));
  const av1C=boite('av1C',cfg), colr=boite('colr',te.encode('nclx'),u16(cs.p),u16(cs.t),u16(cs.m),u8(cs.plein?128:0));
  const ftyp=boite('ftyp',te.encode('avis'),u32(0),te.encode('avif'),te.encode('avis'),te.encode('msf1'),te.encode('iso8'),te.encode('mif1'),te.encode('miaf'),te.encode('MA1B'));
  const total=chunks.reduce((a,c)=>a+c.data.length,0);
  const fabrique=debut=>{
    const meta=plein('meta',0,0, plein('hdlr',0,0,u32(0),te.encode('pict'),u32(0),u32(0),u32(0),u8(0)), plein('pitm',0,0,u16(1)),
      plein('iloc',0,0,u8(0x44,0),u16(1),u16(1),u16(0),u16(1),u32(debut),u32(chunks[0].data.length)), plein('iinf',0,0,u16(1),plein('infe',2,0,u16(1),u16(0),te.encode('av01'),u8(0))),
      boite('iprp',boite('ipco',plein('ispe',0,0,u32(w),u32(h)),plein('pixi',0,0,u8(3,8,8,8)),av1C,colr),plein('ipma',0,0,u32(1),u16(1),u8(4,1,2,0x83,4))));
    const stsd=plein('stsd',0,0,u32(1),boite('av01',u8(0,0,0,0,0,0),u16(1),u16(0),u16(0),u32(0),u32(0),u32(0),u16(w),u16(h),u32(0x480000),u32(0x480000),u32(0),u16(1),new Uint8Array(32),u16(24),u16(0xffff),av1C,colr,plein('ccst',0,0,u32(0x7c000000))));
    const stbl=boite('stbl',stsd,plein('stts',0,0,u32(1),u32(n),u32(pas)),plein('stsc',0,0,u32(1),u32(1),u32(n),u32(1)),plein('stsz',0,0,u32(0),u32(n),...chunks.map(c=>u32(c.data.length))),plein('stco',0,0,u32(1),u32(debut)),
      plein('stss',0,0,u32(chunks.filter(c=>c.cle).length),...chunks.map((c,i)=>c.cle?u32(i+1):new Uint8Array(0))));
    const moov=boite('moov',plein('mvhd',1,0,u64(0),u64(0),u32(ech),PLEIN,u32(0x10000),u16(0x100),new Uint8Array(10),mat,new Uint8Array(24),u32(2)),
      boite('trak',plein('tkhd',1,1,u64(0),u64(0),u32(1),u32(0),PLEIN,u32(0),u32(0),u16(0),u16(0),u16(0),u16(0),mat,u32(w*65536),u32(h*65536)),
        boite('edts',plein('elst',0,1,u32(1),u32(dur),u32(0),u16(1),u16(0))),
        boite('mdia',plein('mdhd',1,0,u64(0),u64(0),u32(ech),u64(dur),u16(21956),u16(0)),plein('hdlr',0,0,u32(0),te.encode('pict'),u32(0),u32(0),u32(0),u8(0)),
          boite('minf',plein('vmhd',0,1,new Uint8Array(8)),boite('dinf',plein('dref',0,0,u32(1),plein('url ',0,1))),stbl))));
    return cat(ftyp,meta,moov); };
  const tete=fabrique(0).length+8, debut=fabrique(tete); return cat(debut,u32(total+8),te.encode('mdat'),...chunks.map(c=>c.data)); }

/* Distance signée au bord d'une forme dessinée en blanc sur noir (négative dedans). dessine(ctx,w,h) ; résultat en unités où la hauteur vaut 1. */
function champDistance(m,w,h,dessine){ const c=new OffscreenCanvas(w,h), x=c.getContext('2d',{willReadFrequently:true}); x.fillStyle='#fff'; dessine(x,w,h); const a=x.getImageData(0,0,w,h).data, INF=1e12;
  const une=(f,n)=>{ const d=new Float64Array(n), v=new Int32Array(n), z=new Float64Array(n+1); let k=0; v[0]=0; z[0]=-INF; z[1]=INF; for(let q=1;q<n;q++){ let s; do{ const r=v[k]; s=(f[q]+q*q-f[r]-r*r)/(2*q-2*r); }while(s<=z[k]&&--k>=0); k++; v[k]=q; z[k]=s; z[k+1]=INF; } k=0; for(let q=0;q<n;q++){ while(z[k+1]<q) k++; const r=v[k]; d[q]=(q-r)*(q-r)+f[r]; } return d; };
  const edt=g=>{ const col=new Float64Array(h); for(let i=0;i<w;i++){ for(let j=0;j<h;j++) col[j]=g[j*w+i]; const d=une(col,h); for(let j=0;j<h;j++) g[j*w+i]=d[j]; } const li=new Float64Array(w); for(let j=0;j<h;j++){ for(let i=0;i<w;i++) li[i]=g[j*w+i]; const d=une(li,w); for(let i=0;i<w;i++) g[j*w+i]=d[i]; } return g; };
  const de=new Float64Array(w*h), dd=new Float64Array(w*h); for(let i=0;i<w*h;i++){ const v=a[i*4+3]/255; de[i]=v>=1?0:v<=0?INF:Math.max(0,.5-v)**2; dd[i]=v<=0?0:v>=1?INF:Math.max(0,v-.5)**2; } edt(de); edt(dd);
  const o=new Float32Array(w*h); for(let j=0;j<h;j++) for(let i=0;i<w;i++){ const k=(h-1-j)*w+i; o[k]=(Math.sqrt(de[j*w+i])-Math.sqrt(dd[j*w+i]))/h; } return m.texture(w,h,'R32F',{data:o}); }

let MOT=null; const moteur=()=>MOT||(MOT=new Moteur());
// une photo de la plaque (PNG)
window.photo=async(id,t,n)=>{ const s=PLAQUES[id]; s.id=id; const m=moteur(); await m.image(s,t??s.affiche??0,n); return b64(await new Promise(r=>m.toile.toBlob(r,'image/png'))); };
// le film complet : on calcule les images une seule fois, puis on range avec la meilleure qualité qui tient dans le poids voulu (Ko)
window.film=async(id,{max=150,qmin=96,qmax=205,n,qf=.88}={})=>{ const s=PLAQUES[id]; s.id=id; const m=moteur(), ips=s.ips||24, N=Math.round(s.duree*ips), t0=s.affiche||0, deb=performance.now(); let fixe=null; const im=[], min=[]; const pt=new OffscreenCanvas(224,42), px=pt.getContext('2d',{willReadFrequently:true});
  for(let i=0;i<N;i++){ await m.image(s,(t0+i/N)%1,n); if(!i) fixe=await b64(await new Promise(r=>m.toile.toBlob(r,'image/webp',qf))); im.push(await createImageBitmap(m.toile)); px.drawImage(m.toile,0,0,224,42); min.push(px.getImageData(0,0,224,42).data); }
  const t1=performance.now();
  // la boucle : l'écart entre la dernière et la première image doit ressembler aux écarts ordinaires d'une image à la suivante
  const ec=(a,b)=>{ let e=0; for(let k=0;k<a.length;k+=4) e+=Math.abs(a[k]-b[k])+Math.abs(a[k+1]-b[k+1])+Math.abs(a[k+2]-b[k+2]); return e/(a.length*.75); }; const pas=min.slice(1).map((x,i)=>ec(min[i],x)).sort((a,b)=>a-b); const boucle={raccord:+ec(min[N-1],min[0]).toFixed(2),ordinaire:+pas[pas.length>>1].toFixed(2),fort:+pas[Math.floor(pas.length*.97)].toFixed(2)};
  const range=async q=>{ const chunks=[]; let cfg=null, cs=null, bug=null; const enc=new VideoEncoder({ output:(c,meta)=>{ const d=new Uint8Array(c.byteLength); c.copyTo(d); chunks.push({data:d,cle:c.type==='key'}); if(meta&&meta.decoderConfig){ if(meta.decoderConfig.description) cfg=new Uint8Array(meta.decoderConfig.description.slice?meta.decoderConfig.description.slice(0):meta.decoderConfig.description); cs=meta.decoderConfig.colorSpace; } }, error:e=>{ bug=e; } });
    enc.configure({codec:'av01.0.04M.08',width:L,height:HT,framerate:ips,bitrateMode:'quantizer',latencyMode:'quality',hardwareAcceleration:'prefer-software'});
    for(let i=0;i<N;i++){ if(bug) throw bug; const f=new VideoFrame(im[i],{timestamp:Math.round(i*1e6/ips),duration:Math.round(1e6/ips)}); enc.encode(f,{keyFrame:i===0,av1:{quantizer:i?q:Math.max(40,q-50)}}); f.close(); while(enc.encodeQueueSize>6) await new Promise(r=>setTimeout(r,2)); } await enc.flush(); enc.close(); if(bug) throw bug; return {chunks,cfg,cs,q,ko:chunks.reduce((a,c)=>a+c.data.length,0)/1024}; };
  let bas=qmin, ht=qmax, bon=null, r=await range(136); const essais=[[r.q,Math.round(r.ko)]]; // dichotomie sur la qualité
  if(r.ko<=max){ bon=r; ht=136; } else bas=136;
  for(let k=0;k<4&&ht-bas>5;k++){ const q=Math.round((bas+ht)/2); r=await range(q); essais.push([q,Math.round(r.ko)]); if(r.ko<=max){ bon=r; ht=q; if(r.ko>max*.90) break; } else bas=q; } if(!bon) bon=await range(qmax);
  im.forEach(x=>x.close()); const chunks=bon.chunks, cs=bon.cs; let cfg=bon.cfg;
  // l'encodeur ne donne pas toujours la fiche technique : on la fabrique (profil principal, 8 bits, 4:2:0)
  const seq=(()=>{ let d=chunks[0].data,o=0; while(o<d.length){ const t=d[o]>>3&15, ex=d[o]>>2&1; let p=o+1+ex, v=0, k=0; for(;k<8;k++){ const b=d[p+k]; v|=(b&127)<<(7*k); if(!(b&128)) break; } p+=k+1; if(t===1) return d.slice(o,p+v); o=p+v; } return new Uint8Array(0); })();
  if(!cfg||cfg.length<4) cfg=new Uint8Array([0x81,0x04,0x0c,0x00]); if(cfg.length===4){ const c=new Uint8Array(4+seq.length); c.set(cfg); c.set(seq,4); cfg=c; }
  const P={bt709:1,smpte170m:6,bt470bg:5}, TR={bt709:1,'iec61966-2-1':13,smpte170m:6}, M={rgb:0,bt709:1,smpte170m:6,bt470bg:5}; const col={p:P[cs&&cs.primaries]||1,t:TR[cs&&cs.transfer]||13,m:M[cs&&cs.matrix]??1,plein:!!(cs&&cs.fullRange)};
  const f=avif(chunks,cfg,L,HT,ips,col); return { avif:await b64(new Blob([f])), fixe, n:N, ko:Math.round(f.length/1024), q:bon.q, essais, boucle, dessin:+((t1-deb)/1000).toFixed(1), s:+((performance.now()-deb)/1000).toFixed(1), col, cs:cs&&cs.toJSON?cs.toJSON():cs }; };
