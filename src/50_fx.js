/* ───────── Partículas: polvo, lodo y agua desde las ruedas ───────── */
const NP=TACTIL?650:1300,par={p:new Float32Array(NP*3),v:new Float32Array(NP*3),d:new Float32Array(NP*4),c:new Float32Array(NP*3),vida:new Float32Array(NP),max:new Float32Array(NP),tm:new Float32Array(NP),cr:new Float32Array(NP),gr:new Float32Array(NP),i:0};
let mPart;
function hacerParticulas(){const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(par.p,3));g.setAttribute('d',new T.BufferAttribute(par.d,4));g.setAttribute('c',new T.BufferAttribute(par.c,3));
 const puf=new T.CanvasTexture(lienzo(128,128,(x)=>{for(let i=0;i<70;i++){const a=rnd()*6.28,r=rnd()*34,R=10+rnd()*20,X=64+Math.cos(a)*r,Y=64+Math.sin(a)*r,q=x.createRadialGradient(X,Y,0,X,Y,R),v=170+rnd()*85|0;q.addColorStop(0,`rgba(${v},${v},${v},.2)`);q.addColorStop(1,`rgba(${v},${v},${v},0)`);x.fillStyle=q;x.fillRect(0,0,128,128)}}));
 const m=new T.ShaderMaterial({...MEZCLA,depthWrite:false,uniforms:{...U,t:{value:puf},alto:{value:800},uSc:{value:SOLC}},
 vertexShader:GL_H+GL_SUN+'attribute vec4 d;attribute vec3 c;uniform float alto;varying vec4 vd;varying vec3 vc,vp;varying float vs;void main(){vd=d;vc=c;vp=position;vs=sunVis(position);vec4 q=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*q;gl_PointSize=d.y>0.?min(d.x*projectionMatrix[1][1]*alto*.5/max(-q.z,.3),alto*.7):0.;if(-q.z<1.)gl_Position=vec4(2.,2.,2.,1.);}',
 fragmentShader:`uniform sampler2D t,uAsf;uniform float uNoc,uFar;uniform vec3 uSol,uSc,uFaD,uFa1,uFa2;varying vec4 vd;varying vec3 vc,vp;varying float vs;float fL_(){vec3 l=vp-(uFa1+uFa2)*.5;float d=length(l);return uFar*smoothstep(.86,.98,dot(l/max(d,.01),uFaD))/(1.+.03*d*d);}void main(){vec2 p=gl_PointCoord-.5;float s=sin(vd.z),c=cos(vd.z);p=mat2(c,-s,s,c)*p;
  float a;vec3 n;if(vd.w<.5){vec4 k=texture2D(t,p+.5);a=k.a*k.a*1.25*smoothstep(.5,.3,length(p));n=k.rgb;}else{a=smoothstep(.5,.3,length(p*vec2(1.,1.+vd.w*.4)));n=vec3(1.);}
  float f=pow(max(dot(normalize(vp-cameraPosition),uSol),0.),3.);
  vec3 L=vec3(.5,.42,.46)*mix(1.,.1,uNoc)+texture2D(uAsf,(vp.xz/2.+768.5)/1537.).b*uNoc*vec3(.8,.5,.25)+fL_()*vec3(1.6,1.5,1.3)+uSc*vs*(1.5+f*3.2)*(vd.w<.5?1.:.8)*(.65-.5*p.y);
  gl_FragColor=vec4(vc*n*L,a*vd.y);}`});
 mPart=new T.Points(g,m);mPart.frustumCulled=false;mPart.renderOrder=30;scene.add(mPart)}
function suelta(x,y,z,vx,vy,vz,tam,crece,vida,alfa,c,tipo,gra){const i=par.i=(par.i+1)%NP;par.p.set([x,y,z],i*3);par.v.set([vx,vy,vz],i*3);par.d.set([tam,alfa,Math.random()*6.28,tipo],i*4);par.c.set(c,i*3);par.vida[i]=par.max[i]=vida;par.tm[i]=alfa;par.cr[i]=crece;par.gr[i]=gra}
function pasoPart(dt){for(let i=0;i<NP;i++){if(par.vida[i]<=0){par.d[i*4+1]=0;continue}par.vida[i]-=dt;const j=i*3,t=par.vida[i]/par.max[i],ar=par.d[i*4+3]<.5?1.6:.25;par.v[j+1]-=par.gr[i]*dt;const k=1-Math.min(ar*dt,.9);par.v[j]=par.v[j]*k+.35*dt;par.v[j+1]*=k;par.v[j+2]*=k;for(let a=0;a<3;a++)par.p[j+a]+=par.v[j+a]*dt;
  if(par.gr[i]>5&&par.p[j+1]<hAt(par.p[j],par.p[j+2]))par.vida[i]=0;par.d[i*4]+=par.cr[i]*dt;par.d[i*4+1]=par.tm[i]*Math.min(1,t*1.6)*Math.min(1,(1-t)*12+.1);par.d[i*4+2]+=dt*.25*(i%2?1:-1)}
 for(const k of['position','d','c'])mPart.geometry.attributes[k].needsUpdate=true}
const CPOL={tierra:[.5,.33,.2],arena:[.62,.44,.27],nieve:[.85,.88,.95],sal:[.8,.77,.73],ceniza:[.13,.115,.11]};const cPolvo=[.5,.33,.2],cArena=[.62,.44,.27],cLodo=[.13,.075,.04],cAgua=[.62,.58,.56],R1=()=>Math.random()-.5;
function polvoRueda(r,v,f,dt,int=1){if(FX[7]&&(cl.moj>.22&&r.t!='nieve'||r.t=='agua')&&r.t){/* agua que levanta la llanta: gotas y bruma */const s=Math.hypot(v.x,v.z),m=r.t=='agua'?1:cl.moj;if(s>3){const e=clamp((s-2)/16)*m*130*dt*int*denP*(TACTIL?.55:1),N=Math.floor(e)+(Math.random()<e%1?1:0),W_=.16;for(let i=N;i--;){const l=Math.random()<.5?-1:1,gi=Math.random();lanza(r.P.x+f.z*l*W_*Math.random()-f.x*.2,r.P.y+.05+gi*.3,r.P.z-f.x*l*W_*Math.random()-f.z*.2,v.x*.42-f.x*s*.3*gi+f.z*l*(.6+s*.09)*Math.random()+R1(),1.1+Math.random()*(1.6+s*.13),v.z*.42-f.z*s*.3*gi-f.x*l*(.6+s*.09)*Math.random()+R1(),.007+Math.random()**2*.02);if(Math.random()<.45)lanza(r.P.x+R1()*.3,r.P.y+.12,r.P.z+R1()*.3,v.x*.5+R1()*1.6,.7+Math.random()*(.8+s*.05),v.z*.5+R1()*1.6,1.12+Math.random()*.16)}}}const sp=Math.hypot(v.x,v.z),des=r.pat+r.lat*.8,x=r.P.x,y=r.P.y,z=r.P.z,n=k=>{const e=k*dt*int*(TACTIL?.6:1);return Math.floor(e)+(Math.random()<e%1?1:0)};
 if(CPOL[r.t]){const c=CPOL[r.t],k=clamp(sp/16)*13+clamp(des/7)*20;if(sp+des>2.5)for(let i=n(k);i--;)suelta(x+R1()*.4,y+.15,z+R1()*.4,v.x*.22+R1()*1.5-f.x*des*.15,.5+Math.random()*1.1,v.z*.22+R1()*1.5-f.z*des*.15,.55,1.9+Math.random(),1.3+Math.random()*1.5,.13+.17*clamp(sp/22+des/16),c,0,-.12);
  if(des>4)for(let i=n(des*1.5);i--;)suelta(x,y+.1,z,v.x*.3-f.x*des*.5+R1()*2,1.5+Math.random()*2.5,v.z*.3-f.z*des*.5+R1()*2,.05+Math.random()*.05,0,.8,.9,cPolvo,1,9.8)}
 else if(r.t=='lodo'){const k=clamp(sp/9)*40+clamp(des/5)*95;if(sp+des>1)for(let i=n(k);i--;){const e=.35+Math.random()*.5;suelta(x+R1()*.35,y+.12,z+R1()*.35,v.x*.55-f.x*(des+sp*.35)*e+R1()*2.4,1.2+Math.random()*(1.6+des*.3+sp*.16),v.z*.55-f.z*(des+sp*.35)*e+R1()*2.4,.07+Math.random()**3*.24,0,1.6,.97,cLodo,1,9.8)}}
 else if(r.t=='agua'){for(let i=n(clamp(sp/7)*34);i--;){const l=R1()*2;suelta(x+R1()*.5,.05,z+R1()*.5,v.x*.55+f.z*l*sp*.32+R1(),1.1+Math.random()*sp*.42,v.z*.55-f.x*l*sp*.32+R1(),.04+Math.random()*.09,0,1.2,.7,cAgua,1,9.8);if(Math.random()<.25)suelta(x,.2,z,v.x*.4+R1()*2,.8+Math.random()*sp*.16,v.z*.4+R1()*2,.6,2.2,.8,.2,cAgua,0,2)}}}

/* ───────── Huellas ───────── */
const NH=420;let huellas;
function hacerHuellas(){const p=new Float32Array(NH*2*3*2),a=new Float32Array(NH*2*2),ix=[];for(let s=0;s<2;s++)for(let i=0;i<NH-1;i++){const b=(s*NH+i)*2;ix.push(b,b+1,b+2,b+1,b+3,b+2)}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('a',new T.BufferAttribute(a,1));g.setIndex(ix);
 const m=new T.ShaderMaterial({...MEZCLA,side:T.DoubleSide,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6,vertexShader:'attribute float a;varying float va;void main(){va=a;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',fragmentShader:'varying float va;void main(){gl_FragColor=vec4(.05,.03,.018,va);}'});
 const q=new T.Mesh(g,m);q.frustumCulled=false;q.renderOrder=3;scene.add(q);huellas={q,p,a,i:0,u:V3(1e9,0,0)}}
function pasoHuellas(au){const h=huellas,r=au.r[2];if(h.u.distanceTo(r.P)<.35||!r.toca)return;const salto=h.u.distanceTo(r.P)>3;h.u.copy(r.P);
 if(h.i>=NH-1){for(let s=0;s<2;s++){const o=s*NH*6;h.p.copyWithin(o,o+6,o+NH*6);const b=s*NH*2;h.a.copyWithin(b,b+2,b+NH*2)}h.i=NH-2}
 const iz=V3(1,0,0).applyQuaternion(au.q).multiplyScalar(au.d.W*.42);h.i++;
 for(let s=0;s<2;s++){const w=au.r[2+s];for(let k=0;k<2;k++){const e=k?-1:1,x=w.P.x+iz.x*e,z=w.P.z+iz.z*e,b=(s*NH+h.i)*2+k;h.p.set([x,hAt(x,z)+.018,z],b*3);h.a[b]=salto||!w.toca||w.t=='agua'||w.t=='piedra'||w.t=='asfalto'||!w.t?0:w.t=='tierra'?.2:.38}
  for(let i=h.i+1;i<NH;i++)for(let k=0;k<2;k++){const b=(s*NH+i)*2+k;h.p.copyWithin(b*3,(s*NH+h.i)*6,(s*NH+h.i)*6+3);h.a[b]=0;if(i>h.i+2&&h.lleno)break}}
 h.lleno=0;h.q.geometry.attributes.position.needsUpdate=h.q.geometry.attributes.a.needsUpdate=true}

/* ───────── Posproceso ───────── */
let rtN1,rtN2,rtMain,rtAO,rtAO2,rtC,rtB1,rtB2,PA,PF,PC,PBr,PB,PZ;const invVP=new T.Matrix4(),VP=new T.Matrix4(),prevVP=new T.Matrix4();let hayPrev=false,escala=1;
let desenfoque=guarda.get('blur',!matchMedia('(prefers-reduced-motion:reduce)').matches);
const GL_P=`uniform sampler2D tD;uniform mat4 iVP;uniform vec3 cp;vec3 mundo(vec2 u,float d){vec4 p=iVP*vec4(u*2.-1.,d*2.-1.,1.);return p.xyz/p.w;}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}`;
function hacerPost(){
 const u=o=>({tD:{value:null},iVP:{value:invVP},cp:{value:cam.position},...o});
 /* AO de contacto (R) + luz volumétrica (G): marcha de rayo contra el mapa de sombras de los árboles y de los cerros */
 PA=paso('#include <packing>\n'+GL_P+GL_H+GL_SUN+`uniform sampler2D tS;uniform mat4 mS;uniform vec3 uSol,uFaD,uFa1,uFa2,uFo;uniform float fr,pH,uFar;uniform vec2 rs;
 float cono(vec3 q,vec3 o){vec3 l=q-o;float d=length(l);return smoothstep(.9,.985,dot(l/max(d,.01),uFaD))/(1.+.05*d*d)*smoothstep(46.,20.,d);}
 void main(){float d=texture2D(tD,v).r;vec3 P=mundo(v,d);float g=fract(ign(gl_FragCoord.xy)+fr*.618);float ao=1.;
  float D=length(P-cp);
  if(d<.9999&&D<140.){vec2 e=1.5/rs;vec3 px=mundo(v+vec2(e.x,0.),texture2D(tD,v+vec2(e.x,0.)).r)-P,mx=P-mundo(v-vec2(e.x,0.),texture2D(tD,v-vec2(e.x,0.)).r),py=mundo(v+vec2(0.,e.y),texture2D(tD,v+vec2(0.,e.y)).r)-P,my=P-mundo(v-vec2(0.,e.y),texture2D(tD,v-vec2(0.,e.y)).r);
   vec3 dx=dot(px,px)<dot(mx,mx)?px:mx,dy=dot(py,py)<dot(my,my)?py:my;vec3 n=normalize(cross(dx,dy));
   float R=.75,rp=clamp(R*pH/D,.004,.16),s=0.;const int K=${Q.ao};
   for(int i=0;i<K;i++){float a=(float(i)+g)*2.39996,r=(float(i)+.5)/float(K);vec2 u=v+vec2(cos(a)*rs.y/rs.x,sin(a))*r*rp;vec3 q=mundo(u,texture2D(tD,u).r)-P;float l=dot(q,q);s+=max(0.,dot(q,n)-.02-D*.002)/(l+.03)*smoothstep(R*R*2.5,0.,l);}
   ao=clamp(1.-s*1.35/float(K)*1.6,0.,1.);ao=mix(ao,1.,smoothstep(70.,140.,D));}
  vec3 r=P-cp;float L=min(D,130.);r/=D;float vol=0.;const int M=${Q.vol};float st=L/float(M);
  for(int i=0;i<M;i++){float t=(float(i)+g)*st;vec3 q=cp+r*t;vec4 c=mS*vec4(q,1.);float s=1.;
   if(all(greaterThan(c.xy,vec2(.01)))&&all(lessThan(c.xy,vec2(.99)))&&c.z<1.)s=step(c.z-.002,unpackRGBAToDepth(texture2D(tS,c.xy)));
   vec2 h=hAt(q.xz);float b=exp(-max(q.y-h.r,0.)*.11);vol+=s*sunVis(q)*(.25+b)*exp(-t*.012);}
  vol*=st*.0085;
  /* haces de los faros por raymarching, con pasos concentrados cerca */
  float ha=0.;if(uFar>.01){float LF=min(D,48.);const int MF=22;float sf=LF/float(MF);for(int i=0;i<MF;i++){vec3 q=cp+r*(float(i)+g)*sf;ha+=(cono(q,uFa1)+cono(q,uFa2))*(.7+.5*sin(q.x*.9+uT*.7)*sin(q.z*.8-uT*.5));}ha*=sf*uFar*(.035+.05*uLlu+.07*uFo.x+.05*uFo.y);}float m=dot(r,uSol),ph=.05+.55*pow(max(m,0.),4.)+1.7*pow(max(m,0.),16.);
  gl_FragColor=vec4(ao,vol*ph,D,ha);}`,u({uH:U.uH,uT:U.uT,uLlu:U.uLlu,uFo:U.uFo,uFaD:U.uFaD,uFa1:U.uFa1,uFa2:U.uFa2,uFar:U.uFar,tS:{value:null},mS:{value:null},uSol:U.uSol,fr:{value:0},pH:{value:1},rs:{value:new T.Vector2()}}));
 PF=paso(`uniform sampler2D t;uniform vec2 dx;void main(){vec4 c=texture2D(t,v);vec3 s=vec3(0.);float w=0.;for(int i=-3;i<=3;i++){vec4 q=texture2D(t,v+dx*float(i));float k=exp(-float(i*i)*.14)*exp(-abs(q.b-c.b)/(c.b*.05+.12));s+=q.rga*k;w+=k;}s/=w;gl_FragColor=vec4(s.xy,c.b,s.z);}`,{t:{value:null},dx:{value:new T.Vector2()}});
 /* composición: oclusión + bruma con perspectiva aérea + rayos */
 PC=paso(GL_P+`uniform sampler2D t,tA;uniform vec3 uSol,sc,uFo;uniform float uNoc;void main(){vec4 c=texture2D(t,v);float d=texture2D(tD,v).r;vec4 a=texture2D(tA,v);vec3 P=mundo(v,d),r=P-cp;float D=length(r);r/=D;
  if(d<.99999){float lum=dot(c.rgb,vec3(.3,.6,.1));c.rgb*=mix(a.r,1.,.35*smoothstep(.6,2.5,lum));
   float m=max(dot(r,uSol),0.);float f=1.-exp(-D*(.00088+uFo.x*.013+uFo.y*.017+uFo.z*.0007)*(.35+.65*exp(-max(P.y,0.)*.018)));
   vec3 b=mix(vec3(.27,.27,.42),vec3(.74,.37,.19),pow(m,3.)*.8+.05);b=mix(b,vec3(.33,.35,.4)*(1.05-.35*uFo.z),clamp(uFo.z*.95+uFo.x*.55,0.,1.));b=mix(b,vec3(.66,.36,.17),min(uFo.y,1.)*.9);b*=mix(vec3(1.),vec3(.045,.065,.13),uNoc);c.rgb=mix(c.rgb,b,f);}
  else{float k=clamp(uFo.x*.95+uFo.y*.97+uFo.z*.25,0.,1.)*exp(-max(r.y,0.)*max(6.-3.6*max(uFo.x,uFo.y),.6));vec3 b=mix(vec3(.33,.35,.4)*(1.05-.35*uFo.z),vec3(.66,.36,.17),min(uFo.y,1.)*.9);b*=mix(vec3(1.),vec3(.045,.065,.13),uNoc);c.rgb=mix(c.rgb,b,k);}
  c.rgb+=sc*a.g*3.3+vec3(1.,.93,.8)*a.a*1.05;gl_FragColor=vec4(min(c.rgb,vec3(60.)),c.a);}`,u({t:{value:null},tA:{value:null},uSol:U.uSol,uFo:U.uFo,uNoc:U.uNoc,sc:{value:SOLC}}));
 PBr=paso(`uniform sampler2D t;uniform vec2 e;void main(){vec3 s=vec3(0.);for(int y=0;y<2;y++)for(int x=0;x<2;x++){vec3 c=min(texture2D(t,v+(vec2(x,y)*2.-1.)*e).rgb,vec3(9.));s+=c*smoothstep(1.1,3.2,max(c.r,max(c.g,c.b)));}gl_FragColor=vec4(s*.25,1.);}`,{t:{value:null},e:{value:new T.Vector2()}});
 PB=paso(`uniform sampler2D t;uniform vec2 dx;void main(){vec3 s=vec3(0.);float w=0.;for(int i=-6;i<=6;i++){float k=exp(-float(i*i)*.07);s+=texture2D(t,v+dx*float(i)*1.6).rgb*k;w+=k;}gl_FragColor=vec4(s/w,1.);}`,{t:{value:null},dx:{value:new T.Vector2()}});
 /* final: motion blur por velocidad (alfa 0 = nítido: trocas y rótulos), halo, ACES, etalonaje y grano */
 PZ=paso(GL_P+`uniform sampler2D t,tB,tN;uniform mat4 pVP;uniform float ob,tm,mot,fl,nb,bri,noc,ana,got;uniform vec2 rs;
 float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
 /* gotas sobre el lente: cada una refracta la escena detrás */
 vec3 gotas(vec2 u,float e,float vel){u*=vec2(rs.x/rs.y,1.)*e;u.y+=tm*vel;vec2 i=floor(u),f=fract(u)-.5;float h=hh(i),h_=hh(i+7.7);vec2 c=vec2(h-.5,h_-.5)*.55;float r=.09+.17*hh(i+3.1),d=length((f-c)*vec2(1.,.82)),v_=step(h*2.1,got)*smoothstep(r,r*.55,d);return vec3((f-c)*v_*(1.-d/r*.4),v_);}
 vec3 aces(vec3 x){x*=.6*bri;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
 float gr(vec2 p){p=fract(p*vec2(443.897,441.423));p+=dot(p,p.yx+19.19);return fract((p.x+p.y)*p.x);}
 void main(){vec3 gt=vec3(0.);if(got>.01){gt=gotas(v,7.,.05)+gotas(v+3.3,15.,.0);}vec4 c0=texture2D(t,clamp(v-gt.xy*.3,0.,1.));vec3 c=c0.rgb*(1.+gt.z*.12);
  if(ob>0.&&c0.a>.5&&gt.z<.01){float d=min(texture2D(tD,v).r,.999999);vec4 q=pVP*vec4(mundo(v,d),1.);vec2 w=(v-(q.xy/q.w*.5+.5))*ob;float l=length(w*vec2(rs.x/rs.y,1.));w*=min(1.,.075/max(l,1e-5));
   if(l*rs.y>.8){float g=ign(gl_FragCoord.xy)-.5,n=1.;for(int i=0;i<9;i++){vec2 u=v+w*((float(i)+.5+g)/9.-.5);vec4 s=texture2D(t,u);float k=step(.9,s.a)*step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*step(u.y,1.);c+=min(s.rgb,vec3(12.))*k;n+=k;}c/=n;}}
  c+=texture2D(tB,v).rgb*.22;
  if(ana>0.)c+=texture2D(tN,v).rgb*vec3(.42,.62,1.)*ana*(.5+.7*noc);
  /* noche americana: la escena se filma con luz y se vira a azul, conservando los focos cálidos */
  if(noc>.001){float l=dot(c,vec3(.25,.65,.1)),mx_=max(c.r,max(c.g,c.b)),sat=(mx_-min(c.r,min(c.g,c.b)))/max(mx_,.001),k=noc*(1.-smoothstep(.12,.7,l))*(1.-smoothstep(.45,.8,sat)*step(c.b,c.r));c=mix(c,l*vec3(.52,.78,1.35),k*.72);c*=1.+.25*noc;}
  c=aces(c*(1.+fl*1.6+nb*.22));
  float L=dot(c,vec3(.2126,.7152,.0722));c=mix(c,vec3(L)*vec3(.9,1.,1.13),nb*.36);
  c=mix(c,c*vec3(.8,.97,1.24)+vec3(-.004,.006,.02),(1.-smoothstep(0.,.42,L))*.75);      // sombras frías
  c=mix(c,c*vec3(1.09,1.,.84),smoothstep(.35,.9,L)*.8);                                   // luces cálidas
  c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,.8);c=mix(c,c*c*(3.-2.*c),.38);
  vec2 q=(v-.5)*vec2(1.,.86);c*=1.-dot(q,q)*.62;
  c=pow(max(c,0.),vec3(1./2.2));
  float n=gr(floor(v*rs/mot)/907.+fract(tm*71.3))+gr(floor(v*rs/mot)/613.+fract(tm*37.)+.5)-1.;c+=n*.03*(1.1-L*.75);  // grano fino
  gl_FragColor=vec4(c,1.);}`,u({t:{value:null},tB:{value:null},pVP:{value:prevVP},ob:{value:0},fl:{value:0},nb:{value:0},bri:{value:1},noc:U.uNoc,ana:{value:1},got:{value:0},tN:{value:null},tm:{value:0},mot:{value:1},rs:{value:new T.Vector2()}}));
}
let W=0,Hp=0;
let fovB=60;function tamano(){const w=innerWidth,h=innerHeight;let pr=Math.min(devicePixelRatio||1,Q.pr)*escala;pr=Math.min(pr,Math.sqrt((calidad=='alto'?3.2e6:2.1e6)/(w*h)));renderer.setPixelRatio(pr);renderer.setSize(w,h,false);W=Math.max(2,Math.floor(w*pr));Hp=Math.max(2,Math.floor(h*pr));cam.aspect=w/h;fovB=cam.fov=w<h?74:60;cam.updateProjectionMatrix();
 [rtN1,rtN2,rtMain,rtAO,rtAO2,rtC,rtB1,rtB2,rtRefl].forEach(r=>{if(r){r.depthTexture?.dispose();r.dispose()}});
 const o={type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter};
 rtMain=new T.WebGLRenderTarget(W,Hp,{...o,samples:Q.msaa});rtMain.depthTexture=new T.DepthTexture(W,Hp,T.UnsignedIntType);
 const a=W>>1,b=Hp>>1;rtAO=new T.WebGLRenderTarget(a,b,{...o,depthBuffer:false});rtAO2=rtAO.clone();rtC=new T.WebGLRenderTarget(W,Hp,{...o,depthBuffer:false});rtB1=new T.WebGLRenderTarget(W>>2,Hp>>2,{...o,depthBuffer:false});rtB2=rtB1.clone();rtN1=new T.WebGLRenderTarget(W>>3,Hp>>2,{...o,depthBuffer:false});rtN2=rtN1.clone();
 rtRefl=new T.WebGLRenderTarget(Math.max(2,W*Q.refl|0),Math.max(2,Hp*Q.refl|0),o);hayPrev=false;if(mPart)mPart.material.uniforms.alto.value=Hp}
let VEG_=null;const escR=new T.Scene();let cuadro=0;
function render(dt){cuadro++;renderer.info.reset();cam.updateMatrixWorld();
 renderer.shadowMap.needsUpdate=true;
 agua.visible=hayAgua();if(!agua.visible)aguaN=0;if(agua.visible&&aguaN<4){const lv=lluvia.visible;const sv=salpica.visible,cv=chorro.visible;{const av=arenaG.visible,mv_=muro.visible;reflejo([agua,pasto,mPart,huellas.q,lluvia,salpica,chorro,arenaG,muro]);arenaG.visible=av;muro.visible=mv_}lluvia.visible=lv;salpica.visible=sv;chorro.visible=cv;agua.material.uniforms.tR.value=U.tR.value=rtRefl.texture}
 /* piso mojado: mismo espejo, pero a la altura de la calle, para que los charcos reflejen letreros y fachadas */
 const agV=agua.visible,cy=yo(),en=Math.hypot(cy.x-PUEBLO.x,cy.z-PUEBLO.z)<150,ca=(!agua.visible||aguaN>3)&&!agAb&&cl.moj>.12&&FX[5]&&(en||auto.r[2].t=='asfalto');U.uEsp.value=ca?clamp((cl.moj-.12)*3):0;if(ca&&(!TACTIL||cuadro%2||!U.tR.value)){const yp=hAt(cy.x,cy.z);U.uEy.value=yp;const vs=[lluvia,salpica,chorro].map(m=>m.visible);reflejo([agua,pasto,mPart,huellas.q,lluvia,salpica,chorro,...chunks.map(c=>c.me),...(VEG_||(VEG_=scene.children.filter(o=>o.isInstancedMesh&&!farolas.includes(o))))],yp);[lluvia,salpica,chorro].forEach((m,i)=>m.visible=vs[i]);agua.visible=agV;U.tR.value=rtRefl.texture}
 renderer.setRenderTarget(rtMain);renderer.setClearColor(0,1);renderer.clear();renderer.render(scene,cam);
 VP.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);invVP.copy(VP).invert();if(!hayPrev){prevVP.copy(VP);hayPrev=true}
 const D=rtMain.depthTexture;let u=PA.uniforms;u.tD.value=D;u.tS.value=sol.shadow.map.texture;u.mS.value=sol.shadow.matrix;u.fr.value=cuadro%8;u.pH.value=cam.projectionMatrix.elements[5]*.5;u.rs.value.set(rtAO.width,rtAO.height);pinta(PA,rtAO);
 u=PF.uniforms;u.t.value=rtAO.texture;u.dx.value.set(1/rtAO.width,0);pinta(PF,rtAO2);u.t.value=rtAO2.texture;u.dx.value.set(0,1/rtAO.height);pinta(PF,rtAO);
 u=PC.uniforms;u.tD.value=D;u.t.value=rtMain.texture;u.tA.value=rtAO.texture;pinta(PC,rtC);
 u=PBr.uniforms;u.t.value=rtC.texture;u.e.value.set(1/W,1/Hp);pinta(PBr,rtB1);u=PB.uniforms;/* anamórfico: solo estira en horizontal */u.t.value=rtB1.texture;u.dx.value.set(2.2/rtN1.width,0);pinta(PB,rtN1);u.t.value=rtN1.texture;u.dx.value.set(5.5/rtN1.width,0);pinta(PB,rtN2);u.t.value=rtN2.texture;u.dx.value.set(1.3/rtN1.width,0);pinta(PB,rtN1);for(let i=0;i<2;i++){u.t.value=rtB1.texture;u.dx.value.set((1+i)/rtB1.width,0);pinta(PB,rtB2);u.t.value=rtB2.texture;u.dx.value.set(0,(1+i)/rtB1.height);pinta(PB,rtB1)}
 u=PZ.uniforms;u.tD.value=D;u.t.value=rtC.texture;u.tB.value=rtB1.texture;u.ob.value=desenfoque?.45*clamp((1/60)/Math.max(dt,.004),.25,1.6):0;u.bri.value=AJ.brillo;u.tN.value=rtN1.texture;u.ana.value=FX[12]*1.1;u.got.value=FX[10]*(modCam!=9&&!agAb?Math.min(1,cl.ll*(modCam==3?.12:.4)):0);u.tm.value=U.uT.value%500;u.mot.value=Math.max(1,W/innerWidth*.9);u.rs.value.set(W,Hp);pinta(PZ,null);
 // etiquetas de la caravana: encima de todo el posproceso, siempre nítidas
 renderer.autoClear=false;renderer.setRenderTarget(null);renderer.render(escR,cam);renderer.autoClear=true;
 prevVP.copy(VP)}

/* ───────── Sonido: motor, terreno, claxon y radio con música original ───────── */
let ac,volG,mas,aM,aT,mus,ruido;const radio={on:guarda.get('radio',true),e:0,sig:0,paso:0};
function audioOn(){if(ac){ac.resume();return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ac=new C();try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}mas=ac.createDynamicsCompressor();volG=ac.createGain();volG.gain.value=AJ.mudo?0:1;mas.connect(volG);volG.connect(ac.destination);
 const b=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;ruido=b;
 hacerMotores();
 const n=ac.createBufferSource(),nf=ac.createBiquadFilter(),ng=ac.createGain();n.buffer=b;n.loop=true;nf.type='bandpass';nf.Q.value=.6;ng.gain.value=0;n.connect(nf);nf.connect(ng);ng.connect(mas);n.start();aT={nf,ng};{/* segunda capa: el grano de cada terreno */const f=ac.createBiquadFilter(),g=ac.createGain();f.type='bandpass';f.Q.value=1.1;g.gain.value=0;n.connect(f);f.connect(g);g.connect(mas);aT.gr={f,g,a:0}}{const g=ac.createGain(),f=ac.createBiquadFilter(),f2=ac.createBiquadFilter(),s=ac.createBufferSource(),o=ac.createOscillator(),o2=ac.createOscillator(),og=ac.createGain(),lf=ac.createOscillator(),lg=ac.createGain();g.gain.value=0;s.buffer=b;s.loop=true;f.type='bandpass';f.frequency.value=1150;f.Q.value=5;f2.type='bandpass';f2.frequency.value=2300;f2.Q.value=3;s.connect(f);s.connect(f2);f.connect(g);const h=ac.createGain();h.gain.value=.4;f2.connect(h);h.connect(g);o.type='sawtooth';o.frequency.value=820;o2.type='sawtooth';o2.frequency.value=1015;og.gain.value=.055;lf.frequency.value=17;lg.gain.value=26;lf.connect(lg);lg.connect(o.frequency);lg.connect(o2.frequency);o.connect(og);o2.connect(og);og.connect(f);g.connect(mas);s.start();o.start();o2.start();lf.start();aT.ch={g,f,o,o2,og}}
 mus=ac.createGain();mus.gain.value=AJ.musica;const mf=ac.createBiquadFilter();mf.type='peaking';mf.frequency.value=1500;mf.gain.value=3;hacerRadioBus();mus.connect(mf);mf.connect(rb.ent);hacerInstrumentos();hacerBuses();radio.sig=ac.currentTime+.2}
const hz=m=>440*2**((m-69)/12);
/* ───────── Radio: corridos instrumentales originales, tocados en vivo por el navegador ───────── */
const NOTA_=[40,47,54,61,68,75,82],cuerda=[];let eco;
function hacerInstrumentos(){const sr=ac.sampleRate;for(const m of NOTA_){// cuerda pulsada (Karplus-Strong) para requinto y docerola
  const n=sr*1.7|0,b=ac.createBuffer(1,n,sr),d=b.getChannelData(0),P0=sr/hz(m),N0=Math.floor(P0-.5),fr=P0-.5-N0,l=new Float32Array(N0);let u=0;for(let i=0;i<N0;i++){const r=Math.random()*2-1;u=.35*u+.65*r;l[i]=u}for(let i=N0-1,k=Math.round(N0*.13);i>=k;i--)l[i]-=l[i-k]*.85;
  const c=(1-fr)/(1+fr);let p=0,pr=0,ax=0,ay=0;const am=.9965-Math.max(0,m-60)*.00016;for(let i=0;i<n;i++){const x=l[p];d[i]=x;const y=am*(.52*x+.48*pr);pr=x;const z=c*y+ax-c*ay;ax=y;ay=z;l[p]=z;p=(p+1)%N0}let mx=0;for(let i=0;i<n;i++)mx=Math.max(mx,Math.abs(d[i]));for(let i=0;i<n;i++)d[i]*=.9/mx*Math.min(1,(n-i)/3000);cuerda.push(b)}
 const n=sr*1.5|0,ir=ac.createBuffer(2,n,sr);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**3.2*(i<sr*.012?0:1)}eco=ac.createConvolver();eco.buffer=ir;const g=ac.createGain();g.gain.value=.3;eco.connect(g);g.connect(mus)}
function sal(vol,pan=0,ec=.35){const g=ac.createGain(),p=ac.createStereoPanner?ac.createStereoPanner():ac.createGain();g.gain.value=vol;if(p.pan)p.pan.value=pan;g.connect(p);p.connect(mus);if(ec){const e=ac.createGain();e.gain.value=ec;p.connect(e);e.connect(eco)}return g}
let bus={};function hacerBuses(){bus={req:sal(.86,.28,.45),gui:sal(.5,-.35,.25),tro:sal(.42,-.18,.5),tru:sal(.3,.35,.5),cla:sal(.28,.12,.45),cha:sal(.28,.42,.35),aco:sal(.62,.1,.3),tub:sal(.5,0,.08),per:sal(.56,.05,.2)}}
function pulsa(m,t,d,v,b='req',doble=1){const una=(m,v,de)=>{let k=0;NOTA_.forEach((n,i)=>{if(Math.abs(n-m)<Math.abs(NOTA_[k]-m))k=i});const s=ac.createBufferSource(),g=ac.createGain();s.buffer=cuerda[k];s.playbackRate.value=2**((m-NOTA_[k]+de)/12);g.gain.setValueAtTime(v,t);g.gain.setValueAtTime(v,t+d);g.gain.exponentialRampToValueAtTime(.001,t+d+.12);s.connect(g);g.connect(bus[b]);s.start(t);s.stop(t+d+.14)};una(m,v,.05);if(doble)una(m+(m<67?12:0),v*.42,-.06)}
function metal(m,t,d,v,b='tro',br=1){const g=ac.createGain(),f=ac.createBiquadFilter(),vi=ac.createOscillator(),vg=ac.createGain();f.type='lowpass';f.Q.value=1.1;const c=hz(m);f.frequency.setValueAtTime(c*1.2,t);f.frequency.linearRampToValueAtTime(Math.min(9000,c*(3.2+3.2*br)),t+.05);f.frequency.linearRampToValueAtTime(Math.min(7000,c*(2+1.8*br)),t+Math.max(.09,d*.7));vi.frequency.value=5.4;vg.gain.setValueAtTime(0,t);vg.gain.linearRampToValueAtTime(d>.45?c*.009:0,t+Math.min(d,.55));vi.connect(vg);for(const e of[-5,5]){const o=ac.createOscillator();o.type='sawtooth';o.detune.value=e;o.frequency.setValueAtTime(c*.965,t);o.frequency.exponentialRampToValueAtTime(c,t+.055);vg.connect(o.frequency);o.connect(f);o.start(t);o.stop(t+d+.1)}vi.start(t);vi.stop(t+d+.1);f.connect(g);g.connect(bus[b]);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.03);g.gain.linearRampToValueAtTime(v*.72,t+.13);g.gain.setValueAtTime(v*.72,t+Math.max(.14,d-.03));g.gain.linearRampToValueAtTime(0,t+d+.06)}
function clar(m,t,d,v){const g=ac.createGain(),f=ac.createBiquadFilter(),o=ac.createOscillator();o.type='square';o.frequency.value=hz(m);f.type='lowpass';f.frequency.value=Math.min(6000,hz(m)*3.4);o.connect(f);f.connect(g);g.connect(bus.cla);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.02);g.gain.setValueAtTime(v,t+Math.max(.03,d-.03));g.gain.linearRampToValueAtTime(0,t+d+.03);o.start(t);o.stop(t+d+.06)}
function tuba(m,t,d,v){while(m>50)m-=12;while(m<31)m+=12;const g=ac.createGain(),f=ac.createBiquadFilter(),c=hz(m);f.type='lowpass';f.frequency.setValueAtTime(1500,t);f.frequency.exponentialRampToValueAtTime(520,t+.2);for(const[w,k]of[['triangle',.8],['sawtooth',.42],['sine',.5]]){const o=ac.createOscillator(),q=ac.createGain();o.type=w;q.gain.value=k;o.frequency.setValueAtTime(c*.93,t);o.frequency.exponentialRampToValueAtTime(c,t+.04);o.connect(q);q.connect(f);o.start(t);o.stop(t+d+.1)}f.connect(g);g.connect(bus.tub);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.018);g.gain.linearRampToValueAtTime(v*.62,t+.1);g.gain.setValueAtTime(v*.62,t+Math.max(.11,d-.04));g.gain.linearRampToValueAtTime(0,t+d+.05)}
function golpe(t,f,d,vol,tipo='bandpass',q=.8){const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=ruido;b.type=tipo;b.frequency.value=f;b.Q.value=q;s.connect(b);b.connect(g);g.connect(bus.per);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.start(t,Math.random()*1.5);s.stop(t+d+.02)}
function parche(t,f0,f1,d,v){const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d*.6);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(bus.per);o.start(t);o.stop(t+d+.02)}
const tarola=(t,v)=>{golpe(t,2600,.11,v*.7,'highpass',.5);parche(t,235,170,.08,v*.4)},bombo=(t,v)=>{parche(t,120,48,.22,v);golpe(t,160,.05,v*.3,'lowpass')},plat=(t,v,d=.09)=>golpe(t,7200,d,v,'highpass',.4);
/* acordes: [raíz respecto a la tónica, intervalos] */
const Am=[0,[0,3,7]],Dm=[5,[0,3,7]],Gm_=[10,[0,4,7]],Fm_=[8,[0,4,7]],E7=[7,[0,4,7,10]],Cm_=[3,[0,4,7]],I_=[0,[0,4,7]],IV=[5,[0,4,7]],V7=[7,[0,4,7,10]],I7=[0,[0,4,7,10]],vi=[9,[0,3,7]],ii=[2,[0,3,7]];
const MEN=[0,2,3,5,7,8,10],MAY=[0,2,4,5,7,9,11];
const ESTAC=[
 {n:'La Troca Negra',est:'tumbado',bpm:158,c:3,k:57,men:1,s:11,pr:[Am,Am,Gm_,Gm_,Fm_,Fm_,E7,E7,Am,Am,Dm,Dm,Am,E7,Am,Am]},
 {n:'Puro San Polvo',est:'banda',bpm:236,c:2,k:55,men:0,s:5,pr:[I_,I_,V7,V7,V7,V7,I_,I_,I_,I7,IV,IV,I_,V7,I_,I_]},
 {n:'El de la Sierra',est:'tumbado',bpm:172,c:3,k:52,men:1,s:29,pr:[Am,Gm_,Fm_,E7,Am,Gm_,Fm_,E7,Dm,Dm,Am,Am,E7,E7,Am,Am]},
 {n:'Botas Nuevas',est:'banda',bpm:222,c:2,k:58,men:0,s:17,pr:[I_,vi,ii,V7,I_,vi,ii,V7,IV,IV,I_,I_,V7,V7,I_,I_]},
 {n:'Humo de Fogata',est:'lento',bpm:104,c:3,k:50,men:1,s:41,pr:[Am,Am,Dm,Dm,Gm_,Gm_,Cm_,Cm_,Fm_,Fm_,Dm,Dm,E7,E7,Am,Am]},
 {n:'Cumbia de la Loma',est:'cumbia',bpm:184,c:4,k:57,men:1,s:23,pr:[Am,Am,Am,E7,E7,E7,E7,Am,Am,Am,Dm,Dm,Am,E7,Am,Am]},
 {n:'Placas de Lejos',est:'tumbado',bpm:150,c:3,k:55,men:1,s:61,pr:[Am,Fm_,Gm_,E7,Am,Fm_,Gm_,E7,Dm,Am,E7,Am,Dm,Am,E7,Am]},
 {n:'Tambora y Tierra',est:'banda',bpm:244,c:2,k:53,men:0,s:47,pr:[I_,I_,I_,V7,V7,V7,V7,I_,I_,I7,IV,IV,V7,V7,I_,I_]},
 {n:'La Ley del Camino',est:'norteno',bpm:208,c:2,k:55,men:0,s:71,pr:[I_,I_,I_,V7,V7,V7,V7,I_,I_,I7,IV,IV,I_,V7,I_,I_]},
 {n:'El Puente Viejo',est:'norteno',bpm:176,c:3,k:57,men:0,s:83,pr:[I_,I_,V7,V7,V7,V7,I_,I_,IV,IV,I_,I_,V7,V7,I_,I_]},
 {n:'Polvo en la Bota',est:'norteno',bpm:222,c:2,k:52,men:1,s:37,pr:[Am,Am,E7,E7,E7,E7,Am,Am,Dm,Dm,Am,Am,E7,E7,Am,Am]},
 {n:'La del Farol',est:'cumbia',bpm:192,c:4,k:55,men:1,s:19,pr:[Am,Am,Dm,Dm,E7,E7,Am,Am,Fm_,Fm_,Am,Am,E7,E7,Am,Am]}];
const azar=s=>()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff};
const RIT={3:[[[0,1],[1,.5],[1.5,.5],[2,1]],[[0,1.5],[1.5,.5],[2,1]],[[0,.5],[.5,.5],[1,1],[2,.5],[2.5,.5]],[[.5,.5],[1,1],[2,1]]],2:[[[0,.5],[.5,.5],[1,1]],[[0,1],[1,.5],[1.5,.5]],[[0,.5],[.5,.5],[1,.5],[1.5,.5]],[[0,1.5],[1.5,.5]]],4:[[[0,1],[1,.5],[1.5,1],[2.5,.5],[3,1]],[[0,1.5],[1.5,.5],[2,1],[3,1]],[[0,.5],[.5,.5],[1,1],[2,.5],[2.5,.5],[3,1]]]};
/* melodía fija por canción: motivo de 4 compases, respuesta y cierre; tiempos fuertes caen en notas del acorde */
function melodia(S){const r=azar(S.s*7919),esc=S.men?MEN:MAY,out=[],rit=[0,1,2,3].map(()=>RIT[S.c][r()*RIT[S.c].length|0]);let m=12;const cont=[0,1,2,3].map(i=>rit[i].map(()=>(r()*5|0)-2));
 for(let b=0;b<16;b++){const[ra,iv]=S.pr[b],fin=b%8==7,q=fin?[[0,S.c-.4]]:rit[b%4],n=[];const enAc=x=>iv.some(i=>((x-ra-i)%12+12)%12==0),enEs=x=>esc.includes(((x%12)+12)%12)||enAc(x);
  q.forEach(([t,d],i)=>{let o=m+(cont[b%4][i%cont[b%4].length]||0)*(b%8>3?-1:1)*(i?1.2:1);o=clamp(Math.round(o),5,21);const f=t%1==0?enAc:enEs;let k=0;while(k<9&&!f(o+k)&&!f(o-k))k++;m=f(o-k)?o-k:o+k;n.push([m,t,d])});out.push(n)}return out}
ESTAC.forEach(S=>{S.mel=melodia(S);S.r=azar(S.s)});
const FORMA=['intro','tema','verso','tema','solo','verso','tema','puente'];
function tercera(S,m,ac_,paso=2){const e=S.men?MEN:MAY;let n=0,x=m;while(n<paso){x--;if(e.includes(((x%12)+12)%12))n++}return x}
function compas(S,k,t){const s=60/S.bpm,b=k%16,sec=FORMA[Math.floor(k/16)%FORMA.length],[ra,iv]=S.pr[b],sg=S.pr[(b+1)%16][0],K=S.k,r=S.r,ac_=iv.map(i=>K+ra+i),hum=()=>(r()-.5)*.012,mel=S.mel[b],alta=sec=='tema';
 const reqArp=(v,den=1)=>{const n=S.c*2*den,pool=[...iv,...iv.map(i=>i+12),...iv.map(i=>i+24)].map(i=>K+12+ra+i).filter(m=>m>=K+7&&m<=K+34);let i=(r()*pool.length*.6)|0,d=r()<.5?1:-1;for(let q=0;q<n;q++){if(i<=0)d=1;if(i>=pool.length-1)d=-1;pulsa(pool[i],t+q*s/2/den+hum(),s*.5/den+.12,v*(q%2?.75:1));i=clamp(i+d*(r()<.8?1:2),0,pool.length-1);if(r()<.12)d=-d}};
 const reqMel=(v,oct=12)=>mel.forEach(([m,a,d])=>{pulsa(K+m+oct,t+a*s+hum(),d*s+.15,v);pulsa(K+tercera(S,m)+oct,t+a*s+.008,d*s+.12,v*.6,'req',0);if(d>=1&&r()<.5)for(let e=1;e<4;e++)pulsa(K+m+oct,t+(a+e*.25)*s,.16,v*.55,'req',0)});
 const metMel=(v,bs,br=1,oct=0)=>mel.forEach(([m,a,d])=>{metal(K+m+oct,t+a*s,d*s*.92,v,bs,br);metal(K+tercera(S,m)+oct,t+a*s+.006,d*s*.92,v*.8,bs,br)});
 if(S.est=='tumbado'||S.est=='lento'){const L=S.est=='lento';
  const tb=[[0,ra,.85],[1.5,ra+7,.4],[2,ra+(b%2?12:7),.7]];if(b%4==3){tb.splice(1,2,[1,ra+7,.45],[1.5,ra+5,.45],[2,ra+(S.men?3:4),.45],[2.5,(ra+sg)/2|0,.4])}if(sec!='intro'||k>=8)tb.forEach(([a,m,d])=>tuba(K-24+m,t+a*s,d*s,.62));
  pulsa(K-12+ra,t,s*.9,.6,'gui');for(const a of L?[1,1.5,2,2.5]:[1,2])ac_.forEach((m,i)=>pulsa(m+(i==0?12:0),t+a*s+i*.009,s*.28,.42,'gui'));
  if(sec=='intro'){k%16<8?reqArp(.62):reqMel(.7)}else if(sec=='verso'){reqArp(.42);if(b%4>1&&!L)metal(K+ac_[b%iv.length]-K,t+s*.0,s*2.6,.42,'tro',.5)}else if(sec=='solo'||sec=='puente')reqArp(.66,r()<.35?1.5:1);
  if(alta){metMel(L?.5:.75,'tro',L?.5:1);reqArp(.34)}if(sec=='puente'&&!L)[1,2].forEach(a=>ac_.slice(0,3).forEach(m=>metal(m,t+a*s,s*.3,.5,'cha',.8)));
  if(!L&&sec!='intro'){for(const a of[1,2])tarola(t+a*s,alta?.3:.18);bombo(t,.5);if(alta)for(let a=0;a<6;a++)plat(t+a*s/2,.08);if(b==15||b==7)for(let a=0;a<6;a++)tarola(t+(1.5+a*.25)*s,.12+a*.04)}else if(L)bombo(t,.3)}
 else if(S.est=='banda'){tuba(K-24+(b%2?ra-5:ra),t,s*.8,.72);if(b%4==3){tuba(K-24+ra+4,t+s,s*.4,.55);tuba(K-24+ra+2,t+s*1.5,s*.4,.55)}
  if(sec!='intro')ac_.slice(0,3).forEach(m=>metal(m,t+s,s*.32,.62,'cha',.9));bombo(t,.75);plat(t+s,.2,.12);tarola(t+s,.34);tarola(t+s*1.5,.15);if(b%8==7)for(let a=0;a<8;a++)tarola(t+a*s/4,.1+a*.035);if(k%16==0)plat(t,.4,.9);
  const cl=(v,o=12)=>mel.forEach(([m,a,d])=>{const p=K+m+o,g=K+tercera(S,m)+o;if(d>=1)for(let e=0;e<d*4;e++){clar(p+(e%2?(S.men?2:2):0),t+(a+e/4)*s,s*.22,v)}else clar(p,t+a*s,d*s*.85,v);clar(g,t+a*s,d*s*.85,v*.75)});
  if(sec=='intro'){cl(.6);if(b%4>1)metMel(.5,'tru',1.1,0)}else if(sec=='tema'){cl(.55);if(b%8>3)metMel(.62,'tro',1,-12)}else if(sec=='verso'){metMel(.6,'tro',.7,-12);if(b%4==3)cl(.45)}else if(sec=='solo')metMel(.7,'tru',1.2);else reqMel(.62)}
 else{for(let a=0;a<4;a++){golpe(t+a*s,4200,.16,.16,'bandpass',2);golpe(t+(a+.5)*s,5200,.05,.13,'bandpass',2);golpe(t+(a+.75)*s,5200,.05,.1,'bandpass',2)}bombo(t,.5);bombo(t+s*2.5,.35);tarola(t+s*2,.16);[[0,ra,.9],[2,ra+7,.5],[3,ra+(S.men?3:4),.5]].forEach(([a,m,d])=>tuba(K-24+m,t+a*s,d*s,.6));for(const a of[1,3])ac_.forEach((m,i)=>pulsa(m,t+a*s+i*.006,s*.3,.5,'gui'));
  if(sec=='tema'||sec=='puente')metMel(.55,'tru',.8);else if(sec=='verso')reqArp(.4);else reqMel(.62);if(sec=='tema')metMel(.3,'tro',.7,-12)}
 return S.c*s}
/* Mi música: canciones del propio jugador, solo en su dispositivo */
const mios=[];let aud,miI=0;
function tocaMia(){if(!aud){aud=new Audio();aud.onended=()=>{miI=(miI+1)%mios.length;tocaMia();pintaRadio()};aud.onerror=()=>avisa('No pude abrir esa canción',2);try{ac.createMediaElementSource(aud).connect(rb.ent)}catch{}}aud.src=mios[miI].u;aud.volume=Math.min(1,AJ.musica*1.4);aud.play().catch(()=>0)}
/* ───────── Motores ─────────
   Se sintetiza cada explosión del cilindro con las resonancias del escape; dos grabaciones (bajas y altas vueltas) se funden según las rpm y la carga. */
const MOT={v8:{c:8,ph:[0,1,2.12,3,3.9,5,6,7.1],res:[[88,1,.05],[176,.8,.03],[410,.5,.016],[1150,.26,.006]],ru:.35},v6:{c:6,ph:[0,1.05,2,3.05,4,5.05],res:[[118,1,.04],[250,.75,.024],[620,.5,.012],[1500,.28,.005]],ru:.3},l4:{c:4,ph:[0,1,2,3],res:[[132,1,.034],[300,.7,.02],[760,.45,.01],[1900,.22,.004]],ru:.28},bi:{c:2,ph:[0,1.1],res:[[150,1,.03],[390,.9,.018],[980,.65,.009],[2300,.35,.004]],ru:.5},mono:{c:1,ph:[0],res:[[165,1,.034],[430,.8,.02],[1150,.55,.008],[2600,.25,.004]],ru:.45}};
const TIPOM=[['bi',1.2],['v6',1],['mono',1.1],['v8',1.02],['v6',1.05],['v8',.9],['v8',.78],['v6',1.1]];
const bufM={};function grabaMotor(id,rpm,dura){const q=id+rpm;if(bufM[q])return bufM[q];const M=MOT[id],sr=ac.sampleRate,cic=120/rpm,nc=Math.max(6,Math.round(1.5/cic)),n=Math.round(nc*cic*sr),b=ac.createBuffer(1,n,sr),d=b.getChannelData(0),am=M.ph.map(()=>.8+Math.random()*.4);
 for(let k=0;k<nc;k++)M.ph.forEach((p,c)=>{const t0=Math.round((k+p/M.c)*cic*sr+(Math.random()-.5)*sr*.0004),a=am[c]*(.88+Math.random()*.24),L=Math.min(n,sr*.16|0);let lp=0;for(let i=0;i<L;i++){const t=i/sr;let y=0;for(const[f,g,de]of M.res)y+=g*Math.sin(6.2832*f*t)*Math.exp(-t/de);lp+=((Math.random()*2-1)-lp)*.45;y+=lp*M.ru*Math.exp(-t/.011)*2.4;d[(t0+i+n)%n]+=y*a*Math.min(1,i/22)}});
 let mx=0,me=0;for(let i=0;i<n;i++)me+=d[i]/n;for(let i=0;i<n;i++){d[i]-=me;mx=Math.max(mx,Math.abs(d[i]))}for(let i=0;i<n;i++)d[i]=Math.tanh(d[i]/mx*(1.3+dura*2.6))*.8;return bufM[q]=b}
class Motor{constructor(sal_){this.g=ac.createGain();this.g.gain.value=0;this.f=ac.createBiquadFilter();this.f.type='lowpass';this.f.frequency.value=900;this.h=ac.createBiquadFilter();this.h.type='highshelf';this.h.frequency.value=700;this.h.gain.value=0;this.p=ac.createStereoPanner?ac.createStereoPanner():ac.createGain();this.f.connect(this.h);this.h.connect(this.g);this.g.connect(this.p);this.p.connect(sal_);this.s=[]}
 tipo(k){if(this.k===k)return;this.k=k;for(const x of this.s){x.s.stop();x.g.disconnect()}const[id,to]=TIPOM[k]||TIPOM[0];this.to=to;this.s=[[1300,.25],[3600,1]].map(([r,du])=>{const s=ac.createBufferSource(),g=ac.createGain();s.buffer=grabaMotor(id,r,du);s.loop=true;s.connect(g);g.connect(this.f);g.gain.value=0;s.start(0,Math.random());return{s,g,r}})}
 va(rpm,carga,vol,pan=0,bri=0){const t=ac.currentTime,m=clamp((rpm-1500)/2300);this.s[0].s.playbackRate.setTargetAtTime(rpm/1300*this.to,t,.025);this.s[1].s.playbackRate.setTargetAtTime(rpm/3600*this.to,t,.025);this.s[0].g.gain.setTargetAtTime(Math.cos(m*1.57),t,.04);this.s[1].g.gain.setTargetAtTime(Math.sin(m*1.57),t,.04);this.f.frequency.setTargetAtTime(520+rpm*.42+carga*(2600+rpm*.7)+bri*1500,t,.05);this.h.gain.setTargetAtTime(-5+carga*8+bri*3,t,.06);this.g.gain.setTargetAtTime(vol,t,.05);if(this.p.pan)this.p.pan.setTargetAtTime(clamp(pan,-.9,.9),t,.08)}}
let mYo,mOtros=[],busM,turbo,carAnt=0,rpmAnt=0,marAnt=1;
function hacerMotores(){busM=ac.createGain();busM.connect(mas);mYo=new Motor(busM);mOtros=[0,1,2].map(()=>new Motor(busM));const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=3000;g.gain.value=0;o.connect(g);g.connect(busM);o.start();turbo={o,g}}
function arranque(){if(!ac||!busM)return;const t=ac.currentTime;for(let i=0;i<7;i++){const o=ac.createOscillator(),g=ac.createGain();o.type='sawtooth';o.frequency.setValueAtTime(95,t+i*.085);o.frequency.linearRampToValueAtTime(150,t+i*.085+.07);g.gain.setValueAtTime(.12,t+i*.085);g.gain.linearRampToValueAtTime(.02,t+i*.085+.08);o.connect(g);g.connect(busM);o.start(t+i*.085);o.stop(t+i*.085+.085)}tArr=.62}
let tArr=0;function tronido(v){const t=ac.currentTime,n=2+Math.random()*4|0;for(let i=0;i<n;i++){const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),a=t+i*(.05+Math.random()*.07);s.buffer=ruido;f.type='bandpass';f.frequency.value=240+Math.random()*500;f.Q.value=.7;g.gain.setValueAtTime(v*(.5+Math.random()),a);g.gain.exponentialRampToValueAtTime(.001,a+.07);s.connect(f);f.connect(g);g.connect(busM);s.start(a,Math.random());s.stop(a+.08)}}
function sonido(au,dt){if(!ac)return;const t=ac.currentTime,k=au.g.userData.k,mo=modDe(k),dist=yo().distanceTo?yo().distanceTo(au.p):0,v=au.v.length(),pat=Math.max(...au.r.map(r=>r.pat+r.lat*.6));mus.gain.setTargetAtTime(AJ.musica,t,.1);busM.gain.setTargetAtTime(AJ.motor,t,.1);
 mYo.tipo(k);tArr=Math.max(0,tArr-dt);const pr=jugando&&!tArr?1:0,rp=au.rpm+Math.sin(t*37)*14+(au.gas<.1&&v<1?Math.sin(t*5)*25:0);
 if(aPie)mYo.va(850,0,0);else mYo.va(rp,au.gas,pr*(.3+.34*au.gas+.1*mo.esc)*(au.cambio>.25?.45:1),0,mo.esc);
 const ca=au.gas;if(jugando&&!aPie){if(carAnt>.6&&ca<.45&&rpmAnt>3300&&(mo.esc>1||mo.esc&&Math.random()<.5))tronido(.22+.12*mo.esc);if(au.mar!=marAnt&&mo.esc>1&&ca>.5)tronido(.2)}carAnt=lerp(carAnt,ca,.35);rpmAnt=au.rpm;marAnt=au.mar;
 const tu=(au.d.turbo||mo.motor>1)&&!aPie&&jugando?clamp((au.rpm-1800)/3600)*ca:0;turbo.o.frequency.setTargetAtTime(2400+au.rpm*.95,t,.12);turbo.g.gain.setTargetAtTime(tu*.035,t,.1);
 // motores de los demás, según distancia y lado
 const L=[];for(const b of bots)if(b.g.visible&&!b.abajo)L.push([b.g,b.v,b.g.userData.k]);for(const b of traf)if(b.g.visible)L.push([b.g,b.v,b.g.userData.k]);L.forEach(x=>x[3]=x[0].position.distanceTo(cam.position));L.sort((a,b)=>a[3]-b[3]);mOtros.forEach((m,i)=>{const x=L[i];if(!x||!jugando){if(m.s.length)m.va(900,0,0);return}m.tipo(x[2]);x[0].userData.va=lerp(x[0].userData.va||0,x[1],.1);const r=900+(x[1]%7.5)/7.5*2600+(x[1]>7.5?500:0),ac_=clamp((x[1]-x[0].userData.va)*1.2+.25);_v.copy(x[0].position).applyMatrix4(cam.matrixWorldInverse);m.va(lerp(m.r||900,r,.12),ac_,.42/(1+(x[3]/7)**1.7),_v.x/Math.max(4,x[3]));m.r=lerp(m.r||900,r,.12)});
 const r=au.r[2],TE=SUENA[r.t]||SUENA.tierra;aT.nf.frequency.setTargetAtTime(TE[0],t,.1);aT.nf.Q.value=TE[1];const an_=jugando&&r.toca&&!aPie?clamp(v/22)*.26+clamp(pat/10)*.2:0;aT.ng.gain.setTargetAtTime(an_*TE[2],t,.08);
 {/* grano: piedritas sueltas, lodo que chupa, costillas del empedrado, nieve que cruje, arena que sisea */const G=aT.gr,vr=clamp(v/12)+clamp(pat/9)*.7;let k=0;if(TE[6]=='grano')k=Math.random()<.16+.4*clamp(v/16)?.35+Math.random()*.9:.1;else if(TE[6]=='golpe')k=Math.max(0,Math.sin(G.a+=v*dt*TE[7]))**3*1.3;else if(TE[6]=='chupa')k=Math.max(0,Math.sin(G.a+=(2+v*.7+pat*.8)*dt)*.8+Math.random()*.4);else k=.8+.2*Math.sin(t*3);G.f.frequency.setTargetAtTime(TE[3]*(.85+.3*Math.random()),t,.02);G.f.Q.value=TE[4];G.g.gain.setTargetAtTime(jugando&&r.toca&&!aPie?k*Math.min(vr,1.2)*TE[5]:0,t,.012)}
 /* rechinido: hace falta volante a fondo, velocidad y que la llanta resbale sobre piso duro */
 const duro=r.t=='asfalto'||r.t=='piedra',giro=clamp((Math.abs(ent.dir)-.55)/.35),re=jugando&&!aPie&&duro?giro*clamp((v-6)/7)*clamp((r.lat+au.r[0].lat+au.r[1].lat-.5)/2.5):0;chirr=re;aT.ch.g.gain.setTargetAtTime(re*(.5-.24*cl.moj),t,re>.01?.05:.09);aT.ch.og.gain.setTargetAtTime(.055*(1-.75*cl.moj),t,.2);aT.ch.f.frequency.setTargetAtTime(900+v*22+cl.moj*700,t,.08);aT.ch.o.frequency.setTargetAtTime(700+v*11,t,.1);aT.ch.o2.frequency.setTargetAtTime(870+v*13,t,.1)}
let chirr=0;function mudo(m){AJ.mudo=m;aplicaAj();if(volG)volG.gain.setTargetAtTime(m?0:1,ac.currentTime,.03);const b=$('bMudo');b.setAttribute('aria-pressed',m);ET('bMudo',m?'Sin sonido':'Sonido: sí')}
function claxon(){if(!ac)return;const t=ac.currentTime;[[60,0,.13],[64,.14,.13],[67,.28,.13],[72,.42,.34],[67,.8,.13],[72,.95,.5]].forEach(([m,a,d])=>{for(const x of[0,4]){const o=ac.createOscillator(),g=ac.createGain();o.type='sawtooth';o.frequency.value=hz(m+x-12);g.gain.setValueAtTime(0,t+a);g.gain.linearRampToValueAtTime(.13,t+a+.01);g.gain.setValueAtTime(.13,t+a+d-.02);g.gain.linearRampToValueAtTime(0,t+a+d);o.connect(g);g.connect(mas);o.start(t+a);o.stop(t+a+d+.05)}})}
/* [tono, ancho, volumen, tono del grano, ancho, volumen del grano, tipo, ritmo] */
const SUENA={tierra:[640,.6,.85,2700,1.4,.16,'grano'],ceniza:[560,.6,.85,2100,1.5,.2,'grano'],asfalto:[190,.6,1,1250,.8,.05,'siseo'],piedra:[260,.7,.9,480,1.6,.42,'golpe',7],lodo:[380,.7,.9,230,2.2,.7,'chupa'],arena:[1300,.4,.5,4300,.6,.17,'siseo'],nieve:[900,.5,.6,1900,1.3,.3,'golpe',4.2],sal:[430,.6,.8,3300,1,.09,'siseo'],agua:[1100,.6,1.1,620,1.2,.35,'chupa']};
/* golpe con peso: se siente, se oye y se ve según qué tan fuerte fue */
let pausaG=0,bajC=0,bajV=0;function vibra(ms,f=.6){if(!AJ.vibra)return;try{const g=[...(navigator.getGamepads?.()||[])].find(Boolean);g?.vibrationActuator?.playEffect?.('dual-rumble',{duration:ms,strongMagnitude:clamp(f),weakMagnitude:clamp(f*.7)})?.catch?.(()=>{})}catch{}try{if(TACTIL)navigator.vibrate?.(Math.round(ms*clamp(f+.3)))}catch{}}
function impacto(v){if(v>4){pausaG=Math.max(pausaG,clamp((v-3)*.008,.02,.085));vibra(40+v*9,v/12)}else if(v>1.5)vibra(25,.25);bajV+=v*.1;if(v>5){const a=auto,f=V3(0,0,1).applyQuaternion(a.q),s=a.v.dot(f)<0?a.d.tail:a.d.nose;for(let i=0;i<Math.min(16,v*1.6)*denP;i++)suelta(a.p.x+f.x*s+R1()*.8,a.p.y+R1()*.4,a.p.z+f.z*s+R1()*.8,-f.x*3*Math.random()+R1()*3,1+Math.random()*3,-f.z*3*Math.random()+R1()*3,.03+Math.random()*.04,0,.8,.9,[.12,.1,.09],1,9.8);if(ac&&v>7){const t=ac.currentTime;[[310,.32],[467,.22],[731,.14]].forEach(([q,k])=>tono(t+Math.random()*.02,q*(.9+Math.random()*.2),.22+k,.05*clamp(v/14),'triangle'))}}}
function aterriza(v){if(v<1.6)return;sacude(clamp(v*.055,0,.5));bajV+=clamp(v*.16,0,1.5);vibra(30+v*12,v/9);if(ac){const t=ac.currentTime;tono(t,70+Math.random()*12,.2,Math.min(.34,v*.05),'sine');if(v>4)tono(t+.05,118,.12,.07,'triangle')}for(const r of auto.r)if(r.toca)for(let i=0;i<3*denP;i++)suelta(r.P.x+R1()*.3,r.P.y+.1,r.P.z+R1()*.3,auto.v.x*.3+R1()*2,.5+Math.random(),auto.v.z*.3+R1()*2,.3,1.9,.9,.2,r.t=='nieve'?[.7,.74,.8]:cPolvo,0,0)}
function trancazo(v){sacude(clamp(v*.075));impacto(v);if(!ac||v<1.5)return;const s=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime;s.buffer=ruido;q.type='lowpass';q.frequency.value=380;g.gain.setValueAtTime(Math.min(.7,v*.06),t);g.gain.exponentialRampToValueAtTime(.001,t+.3);s.connect(q);q.connect(g);g.connect(mas);s.start(t);s.stop(t+.3)}

function tono(t,f,d,v,w='triangle'){const o=ac.createOscillator(),g=ac.createGain();o.type=w;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(mas);o.start(t);o.stop(t+d+.02)}
function tin(){if(!ac)return;const t=ac.currentTime;[72,76,79,84].forEach((m,i)=>tono(t+i*.08,hz(m),.5,.16))}
function pita(){if(!ac)return;const t=ac.currentTime;for(const f of[392,494]){tono(t,f,.16,.05,'square');tono(t+.22,f,.35,.05,'square')}}
