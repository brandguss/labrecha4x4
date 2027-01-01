/* ───────── Partículas ─────────
   Un solo sistema para polvo, lodo, agua, humo, chispas y hojas; y otro, calculado en la tarjeta, para el ambiente.
   tipo: 0 nube con volumen, 1 gota o grumo, 2 chispa, 3 hojita */
const NP=TACTIL?1300:2600,par={p:new Float32Array(NP*3),v:new Float32Array(NP*3),d:new Float32Array(NP*4),c:new Float32Array(NP*3),e:new Float32Array(NP*2),vida:new Float32Array(NP),max:new Float32Array(NP),tm:new Float32Array(NP),cr:new Float32Array(NP),gr:new Float32Array(NP),i:0};
const canP=()=>denP*({muchas:1.5,normal:1,pocas:.45}[AJ.part]||1);
let mPart,motas;
/* cuatro nubes de humo distintas: R = densidad, GB = relieve para que la luz les dé de un lado */
function texNubes(){const S=128,N=S*2,o=new Uint8Array(N*N*4),D=new Float32Array(N*N);for(let k=0;k<4;k++)for(let j=0;j<S;j++)for(let i=0;i<S;i++){const x=i/S*2-1,y=j/S*2-1,r=Math.hypot(x,y),q=k*37.3+5;let f=0,a=.5,z=2.1;for(let n=0;n<5;n++){f+=a*(1-Math.abs(per(x*z+q,y*z+q*1.7)));a*=.5;z*=2.07}const v=clamp((f-.28)*1.75)*sstep(1,.25,r+(.5-f)*.55)*sstep(.98,.8,r);D[((k>>1)*S+j)*N+(k&1)*S+i]=v}
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const g=(a,b)=>D[clamp(b,0,N-1)*N+clamp(a,0,N-1)],k=(j*N+i)*4,x=(i%S)/S*2-1,y=(j%S)/S*2-1;o[k]=D[j*N+i]*255;o[k+1]=clamp(.5+x*.34-(g(i+2,j)-g(i-2,j))*.9)*255;o[k+2]=clamp(.5+y*.34-(g(i,j+2)-g(i,j-2))*.9)*255;o[k+3]=255}
 const t=new T.DataTexture(o,N,N,T.RGBAFormat);t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t}
function hacerParticulas(){const g=new T.BufferGeometry();for(const[k,n]of[['p',3],['d',4],['c',3],['e',2]]){const a=new T.BufferAttribute(par[k],n);a.setUsage(T.DynamicDrawUsage);g.setAttribute(k=='p'?'position':k,a)}
 const m=new T.ShaderMaterial({...MEZCLA,depthWrite:false,uniforms:{...U,t:{value:texNubes()},alto:{value:800},uSc:{value:SOLC}},
 vertexShader:GL_H+GL_SUN+`attribute vec4 d;attribute vec3 c;attribute vec2 e;uniform float alto;varying vec4 vd;varying vec3 vc,vp;varying vec2 ve;varying float vs,vh;
 void main(){vd=d;vc=c;ve=e;vp=position;vs=sunVis(position);vh=position.y-hAt(position.xz).r;vec4 q=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*q;float z=max(-q.z,.3);
  if(d.w<.5)vd.y*=smoothstep(.7,3.2,z);gl_PointSize=vd.y>0.?min(d.x*projectionMatrix[1][1]*alto*.5/z,alto*.6):0.;if(d.w>.5&&vd.y>0.)gl_PointSize=max(gl_PointSize,1.6);if(-q.z<.6)gl_Position=vec4(2.,2.,2.,1.);}`,
 fragmentShader:`uniform sampler2D t,uAsf;uniform float uNoc,uFar;uniform vec3 uSol,uSc,uFaD,uFa1,uFa2;varying vec4 vd;varying vec3 vc,vp;varying vec2 ve;varying float vs,vh;
 float fL_(){vec3 l=vp-(uFa1+uFa2)*.5;float d=length(l);return uFar*smoothstep(.86,.98,dot(l/max(d,.01),uFaD))/(1.+.03*d*d);}
 void main(){vec2 u=gl_PointCoord-.5;float s=sin(vd.z),c=cos(vd.z);mat2 G=mat2(c,-s,s,c);vec2 p=G*u;float a;
  float f=pow(max(dot(normalize(vp-cameraPosition),uSol),0.),4.),dia=mix(1.,.1,uNoc);vec3 am=vec3(.56,.49,.52)*dia+texture2D(uAsf,(vp.xz/2.+768.5)/1537.).b*uNoc*vec3(.8,.5,.25)+fL_()*vec3(1.6,1.5,1.3);
  if(vd.w>1.5&&vd.w<2.5){float r=length(p*vec2(1.,1.));a=smoothstep(.5,.1,r);gl_FragColor=vec4(vc*(2.+5.*smoothstep(.3,0.,r)),a*vd.y);return;}
  if(vd.w<.5){if(length(p)>.5)discard;float k=floor(ve.y*4.);vec4 q=texture2D(t,(p*.98+.5+vec2(mod(k,2.),floor(k*.5)))*.5);
   /* se deshilacha con la edad y se funde con el piso */
   float er=ve.x*.62;a=.84*smoothstep(er,er+.5,q.r)*smoothstep(-.12,.4,vh+(.5-gl_PointCoord.y)*vd.x*.9);
   vec2 n=(q.gb-.5)*2.;n=n*G;vec3 nv=normalize(vec3(n.x,-n.y,.75)),sv=normalize((viewMatrix*vec4(uSol,0.)).xyz);float l=dot(nv,sv);
   vec3 L=am*(.72+.28*nv.y)+uSc*vs*(.28+1.25*smoothstep(-.35,1.,l)+f*1.5*(1.-q.r*.55));gl_FragColor=vec4(vc*L*(.72+.42*q.r),a*vd.y);return;}
  if(vd.w>2.5){p.y/=.28+.6*abs(sin(vd.z*2.3));a=smoothstep(.5,.4,length(p*vec2(1.,2.)));gl_FragColor=vec4(vc*(am+uSc*vs*(.8+f*2.)),a*vd.y);return;}
  a=smoothstep(.5,.3,length(p*vec2(1.,1.4)));gl_FragColor=vec4(vc*(am+uSc*vs*(1.+f*2.6)*(.65-.5*u.y)),a*vd.y);}`});
 mPart=new T.Points(g,m);mPart.frustumCulled=false;mPart.renderOrder=30;scene.add(mPart);hacerMotas()}
function suelta(x,y,z,vx,vy,vz,tam,crece,vida,alfa,c,tipo,gra){const i=par.i=(par.i+1)%NP;par.p.set([x,y,z],i*3);par.v.set([vx,vy,vz],i*3);par.d.set([tam,alfa,Math.random()*6.28,tipo],i*4);par.c.set(c,i*3);par.e[i*2]=0;par.e[i*2+1]=Math.random()*.999;par.vida[i]=par.max[i]=vida;par.tm[i]=alfa;par.cr[i]=crece;par.gr[i]=gra}
function pasoPart(dt){const vi=U.uVi.value*.35;for(let i=0;i<NP;i++){const q=i*4;if(par.vida[i]<=0){par.d[q+1]=0;continue}par.vida[i]-=dt;const j=i*3,t=Math.max(0,par.vida[i]/par.max[i]),w=par.d[q+3],ar=w<.5?1.7:w>2.5?1.5:.25;par.v[j+1]-=par.gr[i]*dt;const k=1-Math.min(ar*dt,.9);par.v[j]=par.v[j]*k+(w<.5||w>2.5?vi*dt:0);par.v[j+1]*=k;par.v[j+2]*=k;for(let a=0;a<3;a++)par.p[j+a]+=par.v[j+a]*dt;
  if(par.gr[i]>5&&par.p[j+1]<hAt(par.p[j],par.p[j+2])){if(w>1.5&&w<2.5&&par.v[j+1]<-1){par.v[j+1]*=-.35;par.p[j+1]+=.05}else par.vida[i]=0}
  par.d[q]+=par.cr[i]*dt*(w<.5?.45+t:1);par.e[i*2]=1-t;par.d[q+1]=par.tm[i]*(w<.5?Math.min(1,t*2.2):Math.min(1,t*4))*Math.min(1,(1-t)*14+.15);par.d[q+2]+=dt*(w>2.5?5:.22)*(i%2?1:-1)}
 const A=mPart.geometry.attributes;for(const k in A)A[k].needsUpdate=true;motas.visible=!agAb;motas.geometry.instanceCount=NMO*Math.min(1,canP())|0}
const CPOL={tierra:[.6,.5,.39],arena:[.74,.62,.47],nieve:[.95,.97,1],sal:[.95,.92,.88],ceniza:[.25,.225,.215]};const cPolvo=CPOL.tierra,cArena=CPOL.arena,cLodo=[.115,.078,.05],cAgua=[.74,.75,.76],cHoja=[[.42,.4,.12],[.5,.34,.12],[.3,.34,.12]],R1=()=>Math.random()-.5;
/* lo que avienta cada llanta: v = velocidad de la troca, f = hacia dónde ve, int = qué tanto (las de atrás levantan más) */
function polvoRueda(r,v,f,dt,int=1){const cP=canP();if(FX[7]&&(cl.moj>.22&&r.t!='nieve'||r.t=='agua')&&r.t){/* gotas y bruma */const s=Math.hypot(v.x,v.z),m=r.t=='agua'?1:cl.moj;if(s>3){const e=clamp((s-2)/16)*m*130*dt*int*denP*(TACTIL?.55:1),N=Math.floor(e)+(Math.random()<e%1?1:0),W_=.16;for(let i=N;i--;){const l=Math.random()<.5?-1:1,gi=Math.random();lanza(r.P.x+f.z*l*W_*Math.random()-f.x*.2,r.P.y+.05+gi*.3,r.P.z-f.x*l*W_*Math.random()-f.z*.2,v.x*.42-f.x*s*.3*gi+f.z*l*(.6+s*.09)*Math.random()+R1(),1.1+Math.random()*(1.6+s*.13),v.z*.42-f.z*s*.3*gi-f.x*l*(.6+s*.09)*Math.random()+R1(),.007+Math.random()**2*.02);if(Math.random()<.45)lanza(r.P.x+R1()*.3,r.P.y+.12,r.P.z+R1()*.3,v.x*.5+R1()*1.6,.7+Math.random()*(.8+s*.05),v.z*.5+R1()*1.6,1.12+Math.random()*.16)}}}
 const sp=Math.hypot(v.x,v.z),pat=r.pat,des=pat+r.lat*.8,R_=.42,x=r.P.x-f.x*R_*.6,y=r.P.y,z=r.P.z-f.z*R_*.6,n=k=>{const e=k*dt*int*cP*(TACTIL?.72:1);return Math.floor(e)+(Math.random()<e%1?1:0)},rem=v.x*v.x+v.z*v.z>1?.52:.12;
 if(CPOL[r.t]){const c=CPOL[r.t],sec=r.t=='nieve'?1:1-clamp(cl.moj*1.6),are=r.t=='arena'||r.t=='nieve'?1.35:1,q=clamp(sp/13)*26+clamp(des/6)*30;
  if(sp+des>1.6&&sec>.05)for(let i=n(q*sec);i--;){const g=.82+Math.random()*.3;const la=R1()*(2.2+sp*.16);suelta(x+R1()*.45,y+.16,z+R1()*.45,v.x*rem+f.z*la+R1()-f.x*pat*.28,.7+Math.random()*(1.3+sp*.075)*are,v.z*rem-f.x*la+R1()-f.z*pat*.28,.45+Math.random()*.4,1.3+Math.random()*1.3+sp*.05,1.4+Math.random()*1.6,(.3+.36*clamp(sp/15+des/8))*sec,[c[0]*g,c[1]*g,c[2]*g],0,-.16)}
  /* chorro de arena, nieve o piedritas cuando la llanta patina o vas recio */
  if(des>2.4||sp>7)for(let i=n(clamp(des/7)*(are>1?62:30)+clamp((sp-7)/14)*10);i--;)suelta(x+R1()*.25,y+.08,z+R1()*.25,v.x*.42-f.x*(pat*.55+1)*(.4+Math.random())+R1()*1.7,1.4+Math.random()*(1.8+pat*.3+sp*.05),v.z*.42-f.z*(pat*.55+1)*(.4+Math.random())+R1()*1.7,are>1?.03+Math.random()*.05:.025+Math.random()**2*.09,0,1,.95,are>1?c:[.3,.22,.15],1,9.8);
  if(r.t=='tierra'&&sp>6&&Math.random()<dt*int*2.2*cP){const h=cHoja[Math.random()*3|0];suelta(x+R1(),y+.2,z+R1(),v.x*.5+R1()*3,1.4+Math.random()*2,v.z*.5+R1()*3,.07+Math.random()*.06,0,2.4,.95,h,3,1.5)}}
 else if(r.t=='lodo'){const k=clamp(sp/9)*46+clamp(des/5)*105;if(sp+des>1){for(let i=n(k);i--;){const e=.35+Math.random()*.6;suelta(x+R1()*.35,y+.12,z+R1()*.35,v.x*.52-f.x*(pat+sp*.3)*e+R1()*2.8,1.4+Math.random()*(1.9+des*.32+sp*.2),v.z*.52-f.z*(pat+sp*.3)*e+R1()*2.8,.05+Math.random()**3*.26,0,1.6,.97,cLodo,1,9.8)}
   for(let i=n(k*.3);i--;)suelta(x+R1()*.3,y+.2,z+R1()*.3,v.x*.45-f.x*pat*.3+R1()*2,1+Math.random()*(1.2+sp*.09),v.z*.45-f.z*pat*.3+R1()*2,.35,1.7,.55+Math.random()*.4,.5,[.24,.155,.095],0,3.5)}}
 else if(r.t=='agua'){for(let i=n(clamp(sp/7)*48);i--;){const l=R1()*2;suelta(x+R1()*.5,.05,z+R1()*.5,v.x*.55+f.z*l*sp*.34+R1(),1.2+Math.random()*sp*.46,v.z*.55-f.x*l*sp*.34+R1(),.03+Math.random()*.08,0,1.2,.8,cAgua,1,9.8);if(Math.random()<.34)suelta(x,.25,z,v.x*.42+f.z*l*sp*.2+R1()*2,.9+Math.random()*sp*.2,v.z*.42-f.x*l*sp*.2+R1()*2,.5,2,.7+Math.random()*.4,.42,cAgua,0,2.4)}}
 else if((r.t=='asfalto'||r.t=='piedra')&&des>2.6&&cl.moj<.25)for(let i=n(clamp((des-2)/5)*26);i--;){const g=.7+Math.random()*.2;suelta(x+R1()*.3,y+.1,z+R1()*.3,v.x*.25+R1(),.5+Math.random()*.7,v.z*.25+R1(),.35,1.9+Math.random(),1.2+Math.random()*1.2,.34,[g,g,g*1.02],0,-.3)}}
/* chispas de lámina contra piedra */
function chispas(x,y,z,vx,vz,n){for(let i=n*canP()|0;i--;)suelta(x+R1()*.4,y+R1()*.2,z+R1()*.4,vx*.4+R1()*7,1+Math.random()*4,vz*.4+R1()*7,.02+Math.random()*.03,0,.35+Math.random()*.6,1,[1,.42+Math.random()*.25,.1],2,9.8)}
/* mofle: humo gris parejo, más oscuro al acelerar a fondo o con el motor dañado */
let tMof=0;function mofle(a,dt){if(aPie&&!a.gas)return;const g=a.gas>.1?a.gas:0,carga=g*clamp(1-a.v.length()/16),k=(1.6+carga*17+dan()*8)*canP()*dt;tMof+=k;if(tMof<1)return;const f=V3(0,0,1).applyQuaternion(a.q),p=V3(a.d.tipo=='moto'?.12:.48,-.12-a.d.R*.35,a.d.tail+.06).applyQuaternion(a.q).add(a.p),os=clamp(carga*1.1*(a.d.m>2000?1:.4)+dan()*.8),c=lerp(.62,.1,os);for(;tMof>=1;tMof--)suelta(p.x,p.y,p.z,a.v.x*.6-f.x*(.9+g*2)+R1()*.4,.25+Math.random()*.5,a.v.z*.6-f.z*(.9+g*2)+R1()*.4,.1,.75+carga,.8+Math.random()*.9,.13+.24*os+carga*.1,[c,c,c*1.03],0,-.45)}

/* ───────── Ambiente: motas al sol, luciérnagas de noche, brasas en el volcán y escarcha arriba ───────── */
const NMO=TACTIL?420:900,moK={value:new T.Vector4(1,0,0,0)};let tMo=0;
function hacerMotas(){motas=new T.Mesh(cuadros(NMO,{s:azarA(NMO)}),new T.ShaderMaterial({...MEZCLA,depthWrite:false,side:T.DoubleSide,uniforms:{...U,k:moK,uSc:{value:SOLC}},vertexShader:GL_H+GL_SUN+GL_LUZ+`attribute vec4 s;uniform vec4 k;uniform vec3 uSol,uSc;varying vec4 cc;varying vec2 q2;
 void main(){vec3 B=vec3(26.,8.,26.);float w=s.w*6.283;
  vec3 v=vec3(.35*uVi,0.,.12*uVi)+vec3(sin(uT*.6+w),sin(uT*.43+w*2.),cos(uT*.51+w*3.))*.12;v.y+=k.z*(1.1+s.w)-k.w*.5-.03;vec3 q=s.xyz*B+vec3(v.x,v.y,v.z)*0.+vec3((.35*uVi)*uT,(k.z*(1.1+s.w)-k.w*.55)*uT,(.12*uVi)*uT)+vec3(sin(uT*.6+w),sin(uT*.43+w*2.),cos(uT*.51+w*3.))*.35;
  vec3 c0=cameraPosition;q.xz=mod(q.xz-c0.xz,B.xz)-B.xz*.5+c0.xz;float g=max(hAt(q.xz).r,0.);q.y=g+.15+mod(q.y,B.y)*mix(1.,.45,k.y);float d=length(q-c0),fa=smoothstep(.5,1.6,d)*smoothstep(13.,8.,d);
  float f=pow(max(dot(normalize(q-c0),uSol),0.),3.),sv=sunVis(q);vec3 mo=uSc*sv*(.5+2.6*f)+luzG(q)*.35;float br=smoothstep(.55,1.,sin(uT*(1.1+s.x)+w));
  float lu=step(s.y,.16)*k.y;vec3 col=mo;float al=k.x*(.4+.6*f)*.85,tm=.011+.012*s.w;
  if(lu>.5){col=vec3(1.1,1.5,.25)*(.3+3.2*br);al=br;tm=.03;}
  else if(k.z>.05&&s.y<.55*k.z){col=vec3(3.4,.85,.12)*(.6+.8*br);al=k.z;tm=.014+.012*s.w;}
  else if(k.w>.05){col=vec3(.85,.92,1.)*(.55+luzG(q));al=k.w*(.35+.6*br);tm=.012+.008*s.w;}
  cc=vec4(col,al*fa);q2=position.xy*vec2(1.,2.)-vec2(0.,1.);vec3 r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),u=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);q+=(r*q2.x+u*q2.y)*tm;gl_Position=cc.a>.01?projectionMatrix*viewMatrix*vec4(q,1.):vec4(2.,2.,2.,1.);}`,
 fragmentShader:'varying vec4 cc;varying vec2 q2;void main(){gl_FragColor=vec4(cc.rgb,cc.a*smoothstep(1.,.15,length(q2)));}'}));motas.frustumCulled=false;motas.renderOrder=29;scene.add(motas)}
function pasoMotas(dt){if((tMo-=dt)>0)return;tMo=.25;const p=yo(),k=moK.value,v=lug('volcan'),se=1-clamp(cl.ll*2);k.x=(1-U.uNoc.value*.85)*se;k.y=U.uNoc.value*se*(p.y<40?1:0);k.z=sstep(260,120,Math.hypot(p.x-v.x,p.z-v.z));k.w=sstep(70,100,p.y)*(1-k.z)}
