import * as T from 'three';
const $=i=>document.getElementById(i),clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,
 sstep=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const TACTIL=matchMedia('(pointer:coarse)').matches;
/* Guardado: cada dato en su llave y una copia completa aparte. Si una llave se daña, se lee de la copia. */
const guarda={resp:null,
 copiaK(k){if(!this.resp){try{this.resp=JSON.parse(localStorage.getItem('brecha.resp'))||{}}catch{this.resp={}}}return this.resp.k?.[k]},
 get(k,d){try{const v=localStorage.getItem('brecha.'+k);if(v==null)return d;const j=JSON.parse(v);if(j!==null)return j}catch{}try{return this.copiaK(k)??d}catch{return d}},
 set(k,v){try{localStorage.setItem('brecha.'+k,JSON.stringify(v))}catch{}},
 todo(){const o={};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith('brecha.')&&k!='brecha.resp')try{o[k.slice(7)]=JSON.parse(localStorage.getItem(k))}catch{}}}catch{}return o},
 copia(){try{const k=this.todo();if(Number.isFinite(k.pesos))localStorage.setItem('brecha.resp',JSON.stringify({v:1,k}))}catch{}},
 borra(){try{for(const k of Object.keys(localStorage))if(k.startsWith('brecha.'))localStorage.removeItem(k)}catch{}},
 pon(d){this.borra();for(const k in d)this.set(k,d[k]);this.copia()}};
const TIPS=['La carretera es más rápida, la brecha es más corta.','Si se atasca, busca un árbol: el winch te saca.','Los auxilios del mapa pagan bien y están cerca del camino.','Con lluvia las llantas resbalan más. Frena antes de la curva.','En el taller también se reparan los golpes.','Toca el centro del volante para pitar.','En la arena, bájale aire a las llantas y no sueltes el gas.','La carga frágil siente cada golpe. Llévala con calma.','Tu partida se guarda sola, también el encargo que llevas.'];let nTip=Math.random()*9|0;const progreso=async(p,t)=>{if(p<4||p>55)$('cargaTip').textContent=TIPS[nTip++%TIPS.length];$('barra').firstChild.style.width=p+'%';$('cargaTxt').textContent=t;await new Promise(r=>setTimeout(r,16))};

/* ───────── Ajustes de manejo y sonido ───────── */
const AJ={ctrl:'volante',sens:1,trans:'auto',estilo:'normal',autogas:false,clima:'auto',brillo:1,hora:'auto',mudo:false,voz:true,guia:true,locutor:false,ritmo:'auto',cuenta:false,sacude:true,vibra:true,part:'normal',motor:1,musica:.55,tam:1,...guarda.get('ajustes',{})};
const ESTILOS={facil:[20,22],normal:[15,16.5],real:[2.5,9]};
const aplicaAj=()=>{[AJ.asist,AJ.agarre]=ESTILOS[AJ.estilo]||ESTILOS.normal;const{asist,agarre,...q}=AJ;guarda.set('ajustes',q)};aplicaAj();

/* ───────── Calidad: los 12 efectos están en los tres niveles; cambia el número de muestras ───────── */
const NIVELES={
 bajo :{pr:.8,msaa:0,sombra:1024,refl:.3,pasto:2500,vol:10,ao:6,arboles:260},
 medio:{pr:1.35,msaa:2,sombra:1536,refl:.45,pasto:6000,vol:16,ao:9,arboles:360},
 alto :{pr:1.75,msaa:4,sombra:2048,refl:.6,pasto:15000,vol:26,ao:14,arboles:480}};
let calidad=guarda.get('calidad',TACTIL?'medio':'alto');if(!NIVELES[calidad])calidad='medio';
let Q=NIVELES[calidad];

let renderer;
try{renderer=new T.WebGLRenderer({canvas:$('c'),antialias:false,powerPreference:'high-performance'})}
catch(e){$('cargaTxt').textContent='Este navegador no tiene WebGL 2 activo. Ábrelo en Safari o Chrome actualizado.';throw e}
renderer.toneMapping=T.NoToneMapping;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false;
renderer.info.autoReset=false;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(62,1,.25,2400);

/* Sol bajo de atardecer, al oeste */
const EL=21*Math.PI/180,AZ=20*Math.PI/180;
const SOL=new T.Vector3(-Math.cos(EL)*Math.cos(AZ),Math.sin(EL),Math.cos(EL)*Math.sin(AZ));
const SOLC=new T.Color(1,.6,.32);
const U={uT:{value:0},uH:{value:null},uMac:{value:null},uSpl:{value:null},uRoad:{value:null},uSol:{value:SOL},uCar:{value:new T.Vector4()},uNub:{value:0},uLlu:{value:0},uMoj:{value:0},uVi:{value:1},uFo:{value:new T.Vector3()},uBio:{value:null},uAsf:{value:null},uTA:{value:null},uNoc:{value:0},uFar:{value:0},uFaD:{value:new T.Vector3(0,0,1)},uFa1:{value:new T.Vector3()},uFa2:{value:new T.Vector3()},uRip:{value:1},tR:{value:null},mR:{value:new T.Matrix4()},uEsp:{value:0},uEy:{value:0},uDes:{value:1},uRef:{value:1},uWet:{value:1}};

/* ───────── Ruido ───────── */
let semilla=77123;const rnd=()=>{semilla=(semilla*1664525+1013904223)>>>0;return semilla/4294967296};
const P=new Uint8Array(512);{const a=[...Array(256).keys()];for(let i=255;i>0;i--){const j=rnd()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}for(let i=0;i<512;i++)P[i]=a[i&255]}
const GX=[],GY=[];for(let i=0;i<256;i++){GX[i]=Math.cos(i*2.399);GY[i]=Math.sin(i*2.399)}
function per(x,y){const X=Math.floor(x),Y=Math.floor(y);x-=X;y-=Y;const i=X&255,j=Y&255,u=x*x*x*(x*(x*6-15)+10),v=y*y*y*(y*(y*6-15)+10);
 const a=P[P[i]+j],b=P[P[i+1]+j],c=P[P[i]+j+1],d=P[P[i+1]+j+1];
 const n0=GX[a]*x+GY[a]*y,n1=GX[b]*(x-1)+GY[b]*y,n2=GX[c]*x+GY[c]*(y-1),n3=GX[d]*(x-1)+GY[d]*(y-1);
 const p=n0+(n1-n0)*u;return 1.5*(p+(n2+(n3-n2)*u-p)*v)}
const fbm=(x,y,o)=>{let s=0,a=.5;for(;o--;){s+=a*per(x,y);x=x*2.03+17.1;y=y*2.03+9.7;a*=.5}return s};
const ridge=(x,y,o)=>{let s=0,a=.55,w=1;for(;o--;){let n=1-Math.abs(per(x,y));n*=n*w;w=clamp(n*1.6);s+=a*n;x=x*2.07+5.3;y=y*2.07+1.9;a*=.5}return s};

/* ───────── Sombras PCSS: la penumbra crece con la distancia al objeto que la proyecta ───────── */
const S_R=68,S_D=320;// medio ancho y profundidad de la cámara de sombra, en metros
const nB=TACTIL?9:14,nF=TACTIL?10:18;
T.ShaderChunk.shadowmap_pars_fragment=T.ShaderChunk.shadowmap_pars_fragment.replace('float getShadow(',`
 vec2 vogel(int i,int n,float g){float r=sqrt((float(i)+.5)/float(n)),t=float(i)*2.39996+g;return r*vec2(cos(t),sin(t));}
 float getShadow( sampler2D m, vec2 sz, float si, float bias, float rad, vec4 sc ) {
  vec3 c=sc.xyz/sc.w; c.z+=bias;
  if(c.x<0.||c.x>1.||c.y<0.||c.y>1.||c.z>1.) return 1.;
  float g=6.2832*fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
  float busca=6./${(S_R*2).toFixed(1)}*.27, zb=0., n=0.;
  for(int i=0;i<${nB};i++){float d=unpackRGBAToDepth(texture2D(m,c.xy+vogel(i,${nB},g)*busca)); if(d<c.z-.0006){zb+=d;n++;}}
  if(n<.5) return 1.;
  zb/=n;
  float pen=clamp((c.z-zb)*${S_D.toFixed(1)}*.045,.035,2.2)/${(S_R*2).toFixed(1)};
  float s=0.;
  for(int i=0;i<${nF};i++) s+=step(c.z-pen*.12,unpackRGBAToDepth(texture2D(m,c.xy+vogel(i,${nF},g)*pen)));
  s/=float(${nF});
  vec2 e=abs(c.xy-.5)*2.; return mix(s,1.,smoothstep(.82,1.,max(e.x,e.y)));
 }
 float getShadowOrig(`);

/* ───────── Mejora común de materiales: sombra de cerros, translucidez, máscara de nitidez ───────── */
const GL_H=`uniform sampler2D uH;uniform float uT,uNub,uLlu,uMoj,uVi,uNoc,uRip,uDes,uRef,uWet;
vec2 hAt(vec2 p){return texture2D(uH,(p/2.+768.5)/1537.).rg;}`;
const GL_SUN=`float sunVis(vec3 p){return smoothstep(-2.6,.3,p.y-hAt(p.xz).g);}`;
function lit(m,o={}){
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,U,o.uni||{});
  s.vertexShader='varying vec3 vWP;'+GL_H+(o.vp||'')+'\n'+s.vertexShader
   .replace('#include <begin_vertex>',o.vb||'#include <begin_vertex>')
   .replace('#include <project_vertex>','#include <project_vertex>\n vec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\n wq=instanceMatrix*wq;\n#endif\n vWP=(modelMatrix*wq).xyz;');
  let f=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;'+GL_H+GL_SUN+(o.fp||''));
  f=f.replace('#include <lights_fragment_begin>',T.ShaderChunk.lights_fragment_begin.replace('getShadow( directionalShadowMap',o.sss?'sunVis(vWP)*mix(.3,1.,1.)*sombraHoja( directionalShadowMap':'sunVis(vWP)*getShadow( directionalShadowMap'));
  if(o.sss)f=f.replace('#include <shadowmap_pars_fragment>',`#include <shadowmap_pars_fragment>
   #ifdef USE_SHADOWMAP
   float sombraHoja(sampler2D a,vec2 b,float c,float d,float e,vec4 g){return mix(.3,1.,getShadow(a,b,c,d,e,g));}
   #endif`)
   /* Subsurface scattering: la luz atraviesa la hoja cuando el sol queda detrás */
   .replace('#include <lights_physical_pars_fragment>',T.ShaderChunk.lights_physical_pars_fragment.replace('vec3 irradiance = dotNL * directLight.color;',`vec3 irradiance = dotNL * directLight.color;
    float tras=pow(saturate(dot(geometryViewDir,-normalize(directLight.direction+geometryNormal*.3))),4.);
    float env=saturate(.5-.5*dot(geometryNormal,directLight.direction));
    reflectedLight.directDiffuse+=directLight.color*material.diffuseColor*(tras*${(o.sss*1.5).toFixed(2)}+env*${(o.sss*.22).toFixed(2)})*vec3(1.15,1.05,.55);`));
  /* luz de farolas horneada en un mapa del mundo */
  if(!/uAsf/.test(o.fp||''))f=f.replace('#include <common>','#include <common>\nuniform sampler2D uAsf;');
  f=f.replace('#include <opaque_fragment>','if(uNoc>.01){vec2 lm=(vWP.xz/2.+768.5)/1537.;float ll_=texture2D(uAsf,lm).b*exp(-max(vWP.y-hAt(vWP.xz).r-3.2,0.)*.42);outgoingLight+=diffuseColor.rgb*vec3(1.,.6,.27)*ll_*uNoc*2.1*(.55+.45*clamp(dot(normal,(viewMatrix*vec4(0.,1.,0.,0.)).xyz),0.,1.));\n#ifdef SUELO_\nif(gMj>.02){vec3 vv=normalize(vWP-cameraPosition),rr=reflect(vv,normalize(mix(vec3(0.,1.,0.),gN,.55)));if(rr.y>.015){vec2 rq=vWP.xz+rr.xz/rr.y*4.2;float b_=texture2D(uAsf,(rq/2.+768.5)/1537.).b;outgoingLight+=vec3(1.,.62,.28)*pow(b_,5.)*(.12+.88*pow(1.-max(-vv.y,0.),3.))*gMj*uNoc*9.*smoothstep(70.,30.,length(rr.xz/rr.y*4.2));}}\n#endif\n}\n#include <opaque_fragment>');
  if(/SUELO_/.test(o.fp||''))f=f.replace('#include <opaque_fragment>',`if(uEsp>.01&&gMj>.02&&abs(vWP.y-uEy)<1.2){vec3 ve=normalize(cameraPosition-vWP);vec4 rr=mR*vec4(vWP.x,uEy,vWP.z,1.);vec2 ru=rr.xy/rr.w+vec2(gN.x,gN.z)*.09;float ch=smoothstep(.5,1.,gMj),bl=mix(.02,.0025,ch);vec3 rf=vec3(0.);for(int i=0;i<5;i++)rf+=min(texture2D(tR,clamp(ru+vec2(0.,(float(i)-2.)*bl),.002,.998)).rgb,vec3(5.));rf/=5.;float fr=.05+.95*pow(1.-clamp(dot(ve,normalize(mix(vec3(0.,1.,0.),gN,.35))),0.,1.),3.6);outgoingLight=mix(outgoingLight,rf,clamp(fr*mix(.55,1.15,ch)*gMj*uEsp,0.,.92));}
#include <opaque_fragment>`);
  if(o.map)f=f.replace('#include <map_fragment>',o.map);
  if(o.rough)f=f.replace('#include <roughnessmap_fragment>',o.rough);
  if(o.nor)f=f.replace('#include <normal_fragment_begin>',o.nor);
  if(o.ao)f=f.replace('#include <aomap_fragment>',o.ao);
  if(o.nitido)f=f.replace('#include <dithering_fragment>','gl_FragColor.a=0.;');
  s.fragmentShader=f;
 };
 m.customProgramCacheKey=()=>(o.id||'')+(o.sss||0)+(o.nitido?1:0);
 return m}
const nitido=m=>lit(m,{nitido:1,id:'n'});
/* Transparentes: conservan el alfa del destino, que sirve de máscara para el motion blur */
const MEZCLA={transparent:true,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor};

/* ───────── Pasada de pantalla completa ───────── */
const fsCam=new T.OrthographicCamera(-1,1,1,-1,0,1),fsGeo=new T.BufferGeometry();
fsGeo.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));
const fsMesh=new T.Mesh(fsGeo);fsMesh.frustumCulled=false;const fsScene=new T.Scene();fsScene.add(fsMesh);
const paso=(frag,uniforms={})=>new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,toneMapped:false,
 vertexShader:'varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;\n'+frag});
function pinta(m,rt){fsMesh.material=m;renderer.setRenderTarget(rt);renderer.render(fsScene,fsCam)}
const GL_N=`
float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
vec2 h2(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float vn(vec2 p,float per){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
 #define Hh(o) h1(mod(i+o,per)+.5)
 return mix(mix(Hh(vec2(0)),Hh(vec2(1,0)),f.x),mix(Hh(vec2(0,1)),Hh(vec2(1)),f.x),f.y);}
float fb(vec2 u,float p,int o){float s=0.,a=.5;for(int i=0;i<o;i++){s+=a*vn(u*p,p);p*=2.;a*=.5;u+=.37;}return s;}
vec4 vor(vec2 u,float p){vec2 x=u*p,i=floor(x),f=fract(x);float a=9.,b=9.;vec2 id=vec2(0);
 for(int y=-1;y<2;y++)for(int k=-1;k<2;k++){vec2 g=vec2(k,y),o=h2(mod(i+g,p)+.5)*.8+.1,r=g+o-f;float d=dot(r,r);if(d<a){b=a;a=d;id=mod(i+g,p);}else if(d<b)b=d;}
 return vec4(sqrt(a),sqrt(b),h2(id+7.));}`;
