/* ───────── Terreno: ruido procedural en 7 capas + río, caminos, pueblo y dunas ───────── */
const N=1536,N1=N+1,CEL=2,MIT=1536,LADO=3072,TOPE=1500;
const H=new Float32Array(N1*N1),RD=new Float32Array(N1*N1).fill(99),RH=new Float32Array(N1*N1),SH=new Float32Array(N1*N1);
const PUEBLO={x:0,z:250,r:88,h:9};
const rio=x=>90+70*Math.sin(x/170)+40*Math.sin(x/67+1.3);
const rioAncho=x=>7.5+48*Math.exp(-(((x+425)/80)**2));
function rioDist(x,z){const e=1.5,m=(rio(x+e)-rio(x-e))/(2*e);return Math.abs(z-rio(x))/Math.sqrt(1+m*m)}
const ZD={x:1165,z:345};const wDes=(x,z)=>x<860?0:sstep(265,195,Math.hypot(x-ZD.x,z-ZD.z))*sstep(18,80,rioDist(x,z));
const dunaM=(x,z)=>Math.max(sstep(230,90,Math.hypot((x-460)*.9,z-440)),wDes(x,z));
/* ───────── Zonas: cada una con su propio relieve, suelo y vegetación ───────── */
const ZV={x:-1080,z:-960},ZC={x:1150,z:-300},ZS={x:1130,z:960},ZA={x:-1080,z:970},ZI={x:-1190,z:110};
const dz_=(o,x,z)=>Math.hypot(x-o.x,z-o.z);
const wVol=(x,z)=>sstep(400,300,dz_(ZV,x,z)),wCan=(x,z)=>sstep(380,280,dz_(ZC,x,z)+30*per(x/90,z/90)),wSal=(x,z)=>sstep(400,310,dz_(ZS,x,z)+24*per(x/80,z/80)),wAga=(x,z)=>sstep(390,300,dz_(ZA,x,z)),wCie=(x,z)=>sstep(350,240,dz_(ZI,x,z)),
 wNev=(x,z)=>sstep(-930,-1090,z)*sstep(-440,-220,x)*sstep(1000,780,x),costa=(x,z)=>z+42*per(x/190,3)+14*per(x/52,8);
function altura(x,z){let h=alturaBase(x,z);const m=Math.max(Math.abs(x),Math.abs(z));if(m<620)return h;let w;
 if((w=wNev(x,z))>0)h+=w*(34+130*ridge(x/330+3,z/330,5));                       // sierra nevada
 if((w=wVol(x,z))>0){const d=dz_(ZV,x,z),a=Math.atan2(z-ZV.z,x-ZV.x),su=9*per(a*7+20,d/90)*sstep(60,150,d);let c=8+215*Math.pow(clamp(1-d/370),1.35)+su+1.2*per(x/8,z/8);if(d<92)c=Math.min(c,lerp(132,176,sstep(46,90,d)))+.4*per(x/5,z/5);h=lerp(h,c,w)} // volcán con cráter
 if((w=wCan(x,z))>0){const v=Math.abs(per(x/165+7,z/165)+.25*per(x/60,z/60)),c=lerp(9,92,sstep(.05,.3,v))+10*fbm(x/70,z/70,2),s=c/14,f=s-Math.floor(s);h=lerp(h,(Math.floor(s)+sstep(.6,.98,f))*14+.5*per(x/9,z/9),w)} // cañón en terrazas
 if((w=wSal(x,z))>0)h=lerp(h,3.4+.04*per(x/20,z/20),w);                            // salar plano
 if((w=wDes(x,z))>0){const du=(L,a,s,o)=>{const q=(x*.86+z*.5)/L+a*per(x/150+o,z/150)+.35*per(x/47,z/47+o),f=q-Math.floor(q),c=f<.68?f/.68:(1-f)/.32;return s*sstep(0,1,c)};const c=11+du(118,1.1,21,2)*(.55+.75*(.5+.5*per(x/105+3,z/105)))+du(41,.8,2.6,7)+.1*Math.sin((x+z*.4)*1.1);h=lerp(h,c,w)} // desierto: dunas altas
 if((w=wAga(x,z))>0)h=lerp(h,20+17*fbm(x/170+2,z/170,2)+.16*Math.sin((x*.35+z)*1.25),w); // lomas de agave con surcos
 if((w=wCie(x,z))>0)h=lerp(h,.42+1.25*fbm(x/42,z/42,3)+.35*per(x/11,z/11),w);      // ciénega
 const c=costa(x,z);if(c>1020){h=lerp(h,3+.5*per(x/30,z/30),sstep(1020,1165,c));if(c>1165)h=Math.min(h,3-(c-1165)*.052)+.1*per(x/14,z/14);h=Math.max(h,-7)}
 h+=sstep(1395,1530,Math.max(Math.abs(x),-z))*(70+40*per(x/90,z/90))*sstep(1230,1080,c);return h}
function alturaBase(x,z){
 const wx=x+34*per(x/170,z/170+4),wz=z+34*per(x/170+9,z/170);          // deformación de dominio
 let h=17+24*per(wx/520,wz/520+2);                                        // 1 relieve general
 h+=15*fbm(wx/190,wz/190,3);                                              // 2 lomas
 h+=sstep(-160,-520,z+60*per(x/200,3))*(18+92*ridge(wx/360,wz/360,5)*.95);// 3 sierra con crestas
 h+=2.1*fbm(x/44,z/44,3);                                                 // 4 ondulación
 h+=.42*per(x/9,z/9)+.13*per(x/4.1,z/4.1);                                // 5 baches
 const du=dunaM(x,z);
 if(du>0){const q=(x*.8+z*.6)/46+1.3*per(x/90,z/90),f=q-Math.floor(q),c=f<.72?f/.72:(1-f)/.28;h=lerp(h,9+8.5*sstep(0,1,c)*(.6+.6*per(x/70+3,z/70))+.12*Math.sin((x+z*.4)*1.1),du)} // 6 dunas
 h=h<4?4+(h-4)*.25:h;
 const p=Math.hypot(x-PUEBLO.x,z-PUEBLO.z);h=lerp(PUEBLO.h+.05*per(x/6,z/6),h,sstep(PUEBLO.r-14,PUEBLO.r+50,p));
 const d=rioDist(x,z),w=rioAncho(x);                                      // 7 cauce del río
 const lecho=-1.7+1.75*Math.min(1,(d/w)**2)+.22*per(x/5,z/5);
 return lerp(lecho,h,sstep(w*.96,w+58,d))}
const idx=(i,j)=>j*N1+i;
function hAt(x,z){let fx=clamp(x/CEL+N/2,0,N-.001),fz=clamp(z/CEL+N/2,0,N-.001);const i=fx|0,j=fz|0;fx-=i;fz-=j;const k=j*N1+i;
 return fx+fz<1?H[k]+(H[k+1]-H[k])*fx+(H[k+N1]-H[k])*fz:H[k+N1+1]+(H[k+N1]-H[k+N1+1])*(1-fx)+(H[k+1]-H[k+N1+1])*(1-fz)}
function nAt(x,z,o){const e=.8;return o.set(hAt(x-e,z)-hAt(x+e,z),2*e,hAt(x,z-e)-hAt(x,z+e)).normalize()}
const bil=(A,x,z)=>{let fx=clamp(x/CEL+N/2,0,N-.001),fz=clamp(z/CEL+N/2,0,N-.001);const i=fx|0,j=fz|0;fx-=i;fz-=j;const k=j*N1+i;return lerp(lerp(A[k],A[k+1],fx),lerp(A[k+N1],A[k+N1+1],fx),fz)};

/* Caminos */
const CAM_DEF=[
 {n:'Camino Real',c:1,p:[[0,250],[-90,262],[-190,235],[-250,150],[-262,60],[-262,-4],[-270,-80],[-330,-170],[-300,-270],[-190,-330],[-70,-310],[30,-370],[140,-400],[250,-340],[320,-230],[330,-110],[322,0],[318,150],[332,240],[400,330],[380,440],[260,480],[130,430],[60,340]]},
 {n:'Brecha del Lodo',p:[[0,250],[10,185],[8,134],[20,60],[-30,-40],[-10,-140],[-60,-230],[-70,-310]]},
 {n:'Subida al Mirador',p:[[140,-400],[185,-470],[150,-545],[75,-560],[30,-515],[60,-470]]},
 {n:'Dunas',p:[[400,330],[490,360],[560,450],[520,550],[400,565],[310,530],[260,480]]},
 {n:'La Mina',p:[[-330,-170],[-395,-215],[-455,-262],[-478,-318]]},
 {n:'La Pista',p:[[250,-340],[310,-385],[350,-412],[372,-420]]},
 {n:'El Yonke',p:[[330,-110],[400,-112],[450,-78],[492,-58]]},
 {n:'El Tazón',p:[[-270,-80],[-370,-120],[-440,-105],[-497,-108]]},
 {n:'Piedras Pintadas',p:[[-30,-40],[50,-75],[110,-55],[152,-68]]},
 {n:'El Rancho',p:[[60,340],[20,395],[-25,425],[-72,438]]},
 {n:'El Panteón',p:[[-90,262],[-128,290],[-148,325]]},
 {n:'El Taller',p:[[60,340],[72,322],[88,305]]},
 {n:'La Cochera',p:[[-90,262],[-92,235],[-88,204]]},
 {n:'Carretera',c:1,asf:1,p:[[-780,640],[-870,390],[-830,130],[-800,-180],[-870,-500],[-710,-790],[-400,-930],[-60,-890],[300,-950],[640,-880],[850,-640],[850,-320],[800,-20],[840,260],[880,540],[740,800],[420,890],[60,860],[-300,910],[-600,830]]},
 {n:'Al Volcán',p:(()=>{const p=[[-710,-790],[-770,-840]];for(let i=0;i<=14;i++){const t=i/14,a=.5-t*7.6,r=lerp(290,98,t);p.push([ZV.x+Math.cos(a)*r,ZV.z+Math.sin(a)*r])}const q=p[p.length-1];p.push([lerp(q[0],ZV.x,.55),lerp(q[1],ZV.z,.55)],[ZV.x+8,ZV.z+6]);return p})()},
 {n:'Las Cabañas',p:[[300,-950],[295,-1040],[262,-1140]]},
 {n:'Pico Nevado',p:[[262,-1140],[340,-1230],[450,-1260],[560,-1215],[640,-1240]]},
 {n:'El Cañón',p:[[850,-320],[950,-360],[1050,-330],[1130,-310],[1165,-290]]},
 {n:'El Salar',p:[[880,540],[960,690],[1020,820],[1060,900]]},
 {n:'Puerto Arena',p:[[60,860],[95,960],[130,1050],[122,1105]]},
 {n:'La Hacienda',p:[[-780,640],[-880,730],[-960,820],[-1005,870]]},
 {n:'La Ciénega',p:[[-812,-60],[-920,-30],[-1010,20],[-1072,48]]},
 {n:'Salida Poniente',p:[[-497,-108],[-590,-215],[-690,-215],[-800,-180]]},
 {n:'Salida Sur',p:[[-25,425],[20,530],[5,660],[25,770],[60,860]]},
 {n:'Salida Oriente',p:[[450,-78],[520,-140],[640,-160],[740,-90],[800,-20]]},
 {n:'Salida Norte',p:[[310,-385],[325,-520],[380,-680],[470,-800],[560,-900]]},
 {n:'Camino del Minero',p:[[-455,-262],[-560,-300],[-660,-390],[-770,-460],[-866,-490]]},
 {n:'Salida al Agave',p:[[-350,400],[-450,470],[-600,590],[-780,640]]},
 {n:'Salida al Desierto',p:[[560,450],[680,480],[790,510],[880,540]]},
 {n:'La Laguna',p:[[-190,235],[-300,285],[-420,250],[-500,190],[-510,120]]},
 {n:'El Baile',p:[[-300,285],[-345,340],[-350,400],[-338,430]]},
 {n:'Dunas Altas',p:[[845,262],[905,285],[960,303],[1010,306],[1075,285],[1150,228],[1240,205],[1318,262],[1335,350],[1300,430],[1205,478],[1110,452],[1030,482],[950,520],[880,540]]},
 {n:'Brecha del Compadre',p:[[-125,470],[-190,500],[-250,492],[-292,474]]}];
const caminos=[],RES2=4096,ROAD=new Uint8Array(RES2*RES2);
function hacerCaminos(){for(const d of CAM_DEF){
 const cv=new T.CatmullRomCurve3(d.p.map(p=>new T.Vector3(p[0],0,p[1])),!!d.c,'centripetal'),L=cv.getLength(),n=Math.round(L),pts=[];
 for(let i=0;i<=n;i++){const q=cv.getPointAt(i/n);pts.push({x:q.x,z:q.z})}
 let hs=pts.map(p=>bil(H,p.x,p.z));const ini=hs[0],fin=hs[n];
 const suav=(a,w)=>{const s=[0];a.forEach((v,i)=>s.push(s[i]+v));return a.map((_,i)=>{if(d.c){let t=0;for(let k=-w;k<=w;k+=2)t+=a[(i+k+(n+1)*4)%(n+1)];return t/(w+1)}const m=Math.min(w,i,n-i);return(s[i+m+1]-s[i-m])/(2*m+1)})};
 hs=suav(suav(hs,22),14);
 hs=hs.map((h,i)=>{const p=pts[i],r=rioDist(p.x,p.z),w=rioAncho(p.x);if(d.asf)return Math.max(h,3.4);return r<w+2?-.5:lerp(-.5,Math.max(h,.7),sstep(w+2,w+46,r))});
 // pendiente máxima manejable: promedio entre cortar y rellenar
 {const g=d.asf?.13:/Mirador|Volcán|Pico/.test(d.n)?.3:.25,lo=hs.slice(),hi=hs.slice(),W=(i)=>(i+n+1)%(n+1);for(let v=0;v<2;v++){for(let i=1;i<=n;i++){lo[i]=Math.min(lo[i],lo[i-1]+g);hi[i]=Math.max(hi[i],hi[i-1]-g)}if(d.c){lo[0]=Math.min(lo[0],lo[n]+g);hi[0]=Math.max(hi[0],hi[n]-g)}for(let i=n-1;i>=0;i--){lo[i]=Math.min(lo[i],lo[i+1]+g);hi[i]=Math.max(hi[i],hi[i+1]-g)}if(d.c){lo[n]=Math.min(lo[n],lo[0]+g);hi[n]=Math.max(hi[n],hi[0]-g)}}
  if(!d.c){for(const a of[lo,hi]){a[0]=ini;a[n]=d.n[0]=='S'?a[n]:fin;for(let i=1;i<=n;i++)a[i]=clamp(a[i],a[i-1]-g,a[i-1]+g);if(d.n[0]!='S')a[n]=fin;if(d.n[0]!='S')for(let i=n-1;i>=0;i--)a[i]=clamp(a[i],a[i+1]-g,a[i+1]+g)}}
  hs=hs.map((h,i)=>{const r=rioDist(pts[i].x,pts[i].z);return lerp(lo[i],hi[i],sstep(50,150,r)*.5)})}
 hs=suav(hs,5);if(!d.c){hs[0]=ini;if(d.n[0]!='S')hs[n]=fin}
 pts.forEach((p,i)=>{p.h=hs[i];const c=Math.round(p.x/CEL+N/2),e=Math.round(p.z/CEL+N/2);
  for(let b=-13;b<=13;b++)for(let a=-13;a<=13;a++){const I=c+a,J=e+b;if(I<0||J<0||I>N||J>N)continue;const D=Math.hypot((I-N/2)*CEL-p.x,(J-N/2)*CEL-p.z),k=idx(I,J);
   if(D<RD[k]){p.t=1;RD[k]=D;RH[k]=hs[i]}}
  const g=RES2/LADO,u=Math.round((p.x+MIT)*g-.5),v=Math.round((p.z+MIT)*g-.5);
  for(let b=-9;b<=9;b++)for(let a=-9;a<=9;a++){const I=u+a,J=v+b;if(I<0||J<0||I>=RES2||J>=RES2)continue;
   const A=pts[Math.max(0,i-1)],B=pts[Math.min(n,i+1)],tx=B.x-A.x,tz=B.z-A.z,l=Math.hypot(tx,tz)||1,X=(I+.5)/g-MIT-p.x,Z=(J+.5)/g-MIT-p.z;
   if(Math.abs(X*tx+Z*tz)/l>1.2)continue;const D=Math.abs(X*tz-Z*tx)/l,q=clamp(255*(1-D/6.4),0,255),k=J*RES2+I;if(q>ROAD[k])ROAD[k]=q}});
 if(d.asf)pts.forEach(p=>porCelda(p.x,p.z,9,(k,x,z)=>{if(Math.hypot(x,z)<8)ASF[k]=255}));
 // aplicar al relieve
 for(let k=0;k<H.length;k++)if(RD[k]<25){H[k]=lerp(H[k],RH[k],(1-sstep(4.2,25,RD[k]))*sstep(3,15,RDT[k]))}
 caminos.push({n:d.n,c:!!d.c,pts});RDT.forEach((v,k)=>{if(RD[k]<v)RDT[k]=RD[k]});RD.fill(99)}
}
function porCelda(x,z,r,f){const a=Math.round(x/CEL+N/2),b=Math.round(z/CEL+N/2),R=Math.ceil(r/CEL);for(let j=Math.max(0,b-R);j<=Math.min(N,b+R);j++)for(let i=Math.max(0,a-R);i<=Math.min(N,a+R);i++)f(idx(i,j),(i-N/2)*CEL-x,(j-N/2)*CEL-z)}
const ZL=new Uint8Array(N1*N1);// 1 = explanada de un lugar (sin árboles)
function aplanar(){for(const l of LUGARES){if(l.pl){let s=0,n=0;porCelda(l.x,l.z,l.pl,(k,x,z)=>{if(Math.hypot(x,z)<l.pl){s+=H[k];n++}});const h=l.id=='cienega'?1.3:Math.max(s/n,l.id=='campa'?1.6:3);porCelda(l.x,l.z,l.pl+34,(k,x,z)=>{const d=Math.hypot(x,z);H[k]=lerp(h+.1*per(x/7,z/7),H[k],sstep(l.pl,l.pl+34,d));if(d<l.pl+2)ZL[k]=/gas|taller|cochera/.test(l.id)?2:1})}
  if(l.pista){let s=0,n=0;porCelda(l.x,l.z,130,(k,x,z)=>{if(Math.abs(z)<24){s+=H[k];n++}});const h=s/n;porCelda(l.x,l.z,205,(k,x,z)=>{const d=Math.hypot(Math.max(0,Math.abs(x)-128),Math.max(0,Math.abs(z)-25));H[k]=lerp(h,H[k],sstep(0,62,d));if(d<2)ZL[k]=2})}
  if(l.id=='tazon'){const c=hAt(l.x,l.z),h=Math.max(c,17);porCelda(l.x,l.z,105,(k,x,z)=>{const d=Math.hypot(x,z),b=h-13*(1-Math.min(1,(d/50)**2))+1.6*Math.exp(-(((d-55)/8)**2))+(d<14?0:.35*per(x/5,z/5));H[k]=lerp(b,H[k],sstep(62,104,d));if(d<62)ZL[k]=1})}
  if(l.id=='oasis')porCelda(l.x,l.z,82,(k,x,z)=>{const d=Math.hypot(x,z)+3*per(x/12,z/12),b=d<20?-1.5+1.5*(d/20)**2:sstep(20,34,d)*2.2;H[k]=lerp(b,H[k],sstep(32,82,d));if(d<34)ZL[k]=1});
  if(l.id=='laguna')porCelda(l.x,l.z,26,(k,x,z)=>{if(H[k]>.9&&Math.hypot(x,z)<24)ZL[k]=1})}}
function hacerRampas(){const y=lug('yonke'),t=lug('tazon'),p=lug('pista');for(const[x,z,a,L,h]of[[y.x+27,y.z+4,0,9,2.2],[p.x+60,p.z,1.5708,11,2.4],[p.x-95,p.z,-1.5708,11,2],[t.x+70,t.z+40,-2.2,9,2],[430,300,2.4,10,2.6],[540,500,-.6,11,3],[-60,-190,3.0,8,1.6],[-210,-355,.9,9,1.8]]){RAMPAS.push({x,z,a,L,h});const s=Math.sin(a),c=Math.cos(a),h0=hAt(x-s*L*.5,z-c*L*.5);porCelda(x,z,L+4,(k,X,Z)=>{const u=(X*s+Z*c)/L+.5,v=Math.abs(X*c-Z*s);if(u>-.05&&u<1.02){const w=1-sstep(2.1,3.7,v);H[k]=lerp(H[k],Math.max(H[k],h0+h*clamp(u)**1.35),w);if(v<4)ZL[k]=ZL[k]||1}})}}
const RDT=new Float32Array(N1*N1).fill(99),ASF=new Uint8Array(N1*N1),WET=new Uint8Array(N1*N1*4);
let wetT,hTex,macTex,splTex,roadTex;const MAC=new Uint8Array(N1*N1*4),SPL=new Uint8Array(N1*N1*4);
const manchaLodo=(x,z)=>sstep(.12,.42,per(x/31+5,z/31)+.25*per(x/9,z/9)+.5*sstep(95,55,Math.abs(x))*sstep(-260,-200,z)*sstep(215,190,z)*sstep(-.45,.1,per(x/40,z/26)));
async function hacerTerreno(){
 for(let j=0;j<=N;j++){for(let i=0;i<=N;i++)H[idx(i,j)]=altura((i-N/2)*CEL,(j-N/2)*CEL);if(j%48==0)await progreso(4+j/N*34,'Levantando la sierra…')}
 await progreso(40,'Abriendo brechas…');aplanar();aplanaTiendas();hacerCaminos();hacerRampas();
 // oclusión de huecos: altura media alrededor contra la propia
 await progreso(46,'Asentando sombras…');
 const B=new Float32Array(H),C=new Float32Array(H.length),w=5;
 for(let r=0;r<2;r++){for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){let s=0;for(let k=-w;k<=w;k++)s+=B[idx(clamp(i+k,0,N),j)];C[idx(i,j)]=s/(2*w+1)}
  for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){let s=0;for(let k=-w;k<=w;k++)s+=C[idx(i,clamp(j+k,0,N))];B[idx(i,j)]=s/(2*w+1)}}
 // sombra de los cerros: barrido desde el sol
 const lh=Math.hypot(SOL.x,SOL.z),dj=SOL.z/-SOL.x,baja=SOL.y/lh*CEL*Math.hypot(1,dj);SH.fill(-50);
 for(let i=1;i<=N;i++)for(let j=0;j<=N;j++){const q=clamp(j+dj,0,N-.001),a=q|0,f=q-a,k=idx(i-1,a);SH[idx(i,j)]=Math.max(lerp(H[k],H[k+N1],f),lerp(SH[k],SH[k+N1],f))-baja}
 const hh=new Uint16Array(H.length*2);
 for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const k=idx(i,j),x=(i-N/2)*CEL,z=(j-N/2)*CEL,h=H[k];
  hh[k*2]=T.DataUtils.toHalfFloat(h);hh[k*2+1]=T.DataUtils.toHalfFloat(SH[k]);
  const nx=H[idx(Math.max(i-1,0),j)]-H[idx(Math.min(i+1,N),j)],nz=H[idx(i,Math.max(j-1,0))]-H[idx(i,Math.min(j+1,N))],l=Math.hypot(nx,2*CEL,nz),ny=2*CEL/l;
  const rd=RDT[k],pu=Math.hypot(x-PUEBLO.x,z-PUEBLO.z),du=dunaM(x,z),cob=sstep(74,68,pu)*sstep(6.6,5,rd);
  let mojado=sstep(1.5,.15,h);
  const lodo=manchaLodo(x,z)*(1-du)*sstep(95,115,pu)*sstep(48,30,h)*sstep(.86,.95,ny);mojado=Math.max(mojado,lodo*sstep(7.5,3,rd)*.95,lodo*.35);
  const verde=clamp(.82+.9*fbm(x/60+4,z/60,3)+sstep(9,1.5,h)*.35)*sstep(3.2,6,rd)*(ASF[k]?sstep(5.3,7,rd):1)*(1-du)*sstep(.7,.86,ny)*sstep(.5,1.1,h)*(1-.85*sstep(74,60,pu))*(ZL[k]>1?0:ZL[k]?.22:1)*zonaVerde(x,z,h);
  MAC[k*4]=128+127*nx/l;MAC[k*4+1]=128+127*nz/l;MAC[k*4+2]=255*clamp(1-Math.max(0,B[k]-h)*.2,.3,1);MAC[k*4+3]=255*verde;
  SPL[k*4]=255*Math.max(sstep(9,2,rd),ZL[k]?.8:0);SPL[k*4+1]=255*mojado;SPL[k*4+2]=255*cob;SPL[k*4+3]=255*Math.max(du,sstep(1070,1150,costa(x,z)),sstep(2.2,1,h)*.6*sstep(.25,.6,h))}
 const BN=769,BIO=new Uint8Array(BN*BN*4);for(let j=0;j<BN;j++)for(let i=0;i<BN;i++){const x=i*4-MIT,z=j*4-MIT;if(Math.max(Math.abs(x),Math.abs(z))<600)continue;const h=H[idx(i*2,j*2)],o=(j*BN+i)*4,n=per(x/26,z/26);BIO[o]=255*wCan(x,z);BIO[o+1]=255*wNev(x,z)*sstep(58,86,h+16*n);BIO[o+2]=255*sstep(430,330,dz_(ZV,x,z)+26*n);BIO[o+3]=255*wSal(x,z)}
 const tx=(d,f,t,n=N1)=>{const q=new T.DataTexture(d,n,n,f,t);q.minFilter=q.magFilter=T.LinearFilter;q.needsUpdate=true;return q};
 hTex=tx(hh,T.RGFormat,T.HalfFloatType);roadTex=tx(ROAD,T.RedFormat,T.UnsignedByteType,RES2);
 U.uBio.value=tx(BIO,T.RGBAFormat,T.UnsignedByteType,BN);for(let k=0;k<H.length;k++){WET[k*4]=ASF[k];WET[k*4+1]=255*clamp((B[k]-H[k])*.55+.12);WET[k*4+3]=255}U.uAsf.value=wetT=tx(WET,T.RGBAFormat,T.UnsignedByteType);U.uH.value=hTex;U.uRoad.value=roadTex}
const zonaVerde=(x,z,h)=>Math.max(Math.abs(x),Math.abs(z))<600?1:(1-.93*wCan(x,z))*(1-sstep(420,330,dz_(ZV,x,z)))*(1-wSal(x,z))*(1-wNev(x,z)*sstep(58,86,h))*(1-.75*sstep(1080,1160,costa(x,z)));
function oscurecer(x,z,r,f){const c=x/CEL+N/2,e=z/CEL+N/2,R=Math.ceil(r/CEL);for(let j=Math.floor(e)-R;j<=e+R;j++)for(let i=Math.floor(c)-R;i<=c+R;i++){if(i<0||j<0||i>N||j>N)continue;const d=Math.hypot(i-c,j-e)*CEL/r;if(d<1){const k=idx(i,j)*4+2;MAC[k]*=lerp(f,1,d*d)}}}

/* ───────── Texturas procedurales: albedo + rugosidad, y normal map + altura ───────── */
const AF=Math.min(8,renderer.capabilities.getMaxAnisotropy());
function hornear(alt,col,n=TACTIL?512:1024){const r=[];for(let m=0;m<2;m++){
 const rt=new T.WebGLRenderTarget(n,n,{wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,depthBuffer:false,anisotropy:AF});
 pinta(paso(GL_N+`vec2 extra;float A(vec2 u){${alt}}
 void main(){float h=A(v);vec2 x=extra;
 ${m?`float e=1./${n}.;vec3 q=normalize(vec3(h-A(v+vec2(e,0)),h-A(v+vec2(0,e)),FZ*e));gl_FragColor=vec4(q.xy*.5+.5,h,1.);`:col}}`.replace('FZ*e',alt.match(/FZ=([\d.]+)/)[1]+'*e')),rt);r.push(rt.texture)}return r}
let TX={uni:{tC:{value:null},tNo:{value:null}}};const IMG_={};
/* Fotos: se decodifican una vez. Capas: 0 tierra, 1 roca, 2 empedrado, 3 zacate, 4 asfalto, 5 zacate seco, 6 terracería, 7 concreto */
async function cargaFotos(){await Promise.all(Object.keys(FOTO_).filter(k=>typeof FOTO_[k]=='string').map(async k=>{const i=new Image();i.src='data:image/webp;base64,'+FOTO_[k];await i.decode();IMG_[k]=i;FOTO_[k]=''}));
 const b=Uint8Array.from(atob(FOTO_.arbG[0]),c=>c.charCodeAt(0));FOTO_.arbG=0;ARB_.buf=await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}
const ARB_={};
/* árbol horneado: posiciones en 16 bits; aquí solo se vuelven geometría */
function geoArb(d){const B=ARB_.buf,n=d.nv,g=new T.BufferGeometry(),p=new Float32Array(new Int16Array(B,d.p,n*3)).map(v=>v*24/32767),no=new Float32Array(new Int8Array(B,d.n,n*3)).map(v=>v/127),c=new Float32Array(n*3).fill(1),u=new Float32Array(d.c==null?new Int16Array(B,d.u,n*2):new Uint8Array(B,d.u,n*2)).map(v=>v/(d.c==null?1024:255));
 if(d.c!=null){const q=new Uint8Array(B,d.c,n);for(let i=0;i<n;i++)c[i*3]=c[i*3+1]=c[i*3+2]=q[i]/255}
 g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(no,3));g.setAttribute('uv',new T.BufferAttribute(u,2));g.setAttribute('color',new T.BufferAttribute(c,3));g.setIndex(new T.BufferAttribute(new Uint16Array(B.slice(d.i,d.i+d.ni*2)),1));return g}
const GL_CAPA=`precision highp sampler2DArray;uniform sampler2DArray tC,tNo;
#define TC(l,u) texture(tC,vec3(u,l))
#define TN(l,u) texture(tNo,vec3(u,l))
`;
function hacerTexturas(){const NC=8,rug=[.93,.86,.74,.9,.86,.94,.95,.84],capa=(pre,n,srgb)=>{const d=new Uint8Array(n*n*4*NC),c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d',{willReadFrequently:true});
  for(let l=0;l<NC;l++){g.drawImage(IMG_[pre+l],0,0,n,n);const q=g.getImageData(0,0,n,n).data;if(srgb)for(let i=0;i<q.length;i+=4)q[i+3]=clamp(rug[l]*255-(q[i+1]-110)*.25,90,255);d.set(q,l*n*n*4);IMG_[pre+l]=null}
  const t=new T.DataArrayTexture(d,n,n,NC);t.format=T.RGBAFormat;t.type=T.UnsignedByteType;t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=AF;if(srgb)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;t.onUpdate=()=>{t.image.data=null;t.onUpdate=null};return t};
 TX.C=capa('c',1024,1);TX.N=capa('n',512,0);TX.uni.tC.value=TX.C;TX.uni.tNo.value=TX.N;
 const f2=(k,s)=>{const t=new T.Texture(IMG_[k]);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=AF;if(s)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t};TX.yeso=f2('yeso',1);TX.yesoN=f2('yesoN');TX.teja=f2('teja',1);TX.tejaN=f2('tejaN');TX.corteza=f2('corteza',1);TX.cortezaN=f2('cortezaN');for(const k of['h_fresno','h_roble','h_pino']){const t=TX[k]=f2(k,1);t.wrapS=t.wrapT=T.ClampToEdgeWrapping}}

/* ───────── Cielo HDRI: panorama equirectangular en punto flotante, con sol, nubes y sierra lejana ───────── */
let cieloRT,cielo;
function hacerCielo(){
 const w=2048,foto=new T.Texture(IMG_.cielo);foto.minFilter=foto.magFilter=T.LinearFilter;foto.wrapS=T.RepeatWrapping;foto.generateMipmaps=false;foto.needsUpdate=true;
 cieloRT=new T.WebGLRenderTarget(w,w/2,{type:T.HalfFloatType,depthBuffer:false,wrapS:T.RepeatWrapping});
 pinta(paso(GL_N+`uniform vec3 uSol;uniform sampler2D foto;
 void main(){float a=(v.x-.5)*6.28318,e=(v.y-.5)*3.14159;vec3 d=vec3(cos(e)*cos(a),sin(e),cos(e)*sin(a));
  /* la foto se gira y se ajusta en altura para que su sol quede donde está el del juego */
  float es=asin(uSol.y),ef=${(FOTO_.solEl*Math.PI/180).toFixed(4)},e2=e<es?e*ef/es:ef+(e-es)*(1.5708-ef)/(1.5708-es);
  vec2 u=vec2(${(FOTO_.solAz/360).toFixed(5)}+(a-atan(uSol.z,uSol.x))/6.28318,1.-(.5-max(e2,.004)/3.14159)/${FOTO_.cieloH.toFixed(5)});
  vec3 q=pow(textureLod(foto,u,0.).rgb,vec3(2.2)),c=q/max(1.-q,.08);c=mix(c,vec3(dot(c,vec3(.25,.6,.15))),.22);
  float az=.5+.5*dot(normalize(d.xz+1e-4),normalize(uSol.xz));vec3 br=mix(vec3(.56,.66,.78),vec3(.82,.84,.84),az*az);c=mix(br,c,smoothstep(-.02,.16,d.y));
  // sierras en capas, azuladas por la distancia
  for(int i=0;i<3;i++){float k=float(i),hh=.012+(.075-.021*k)*fb(vec2(a/6.28318+.5+k*.31,.2+k*.13),7.+k*5.,6)*1.25-.004*k;
   if(d.y<hh){float cr=fb(vec2(a/6.28318+k*.2,.3+d.y*1.4),64.,4);c=mix(mix(vec3(.2,.27,.3),vec3(.24,.31,.27),cr),br,.72-.2*k);}}
  if(d.y<-.002)c=vec3(.16,.155,.11);
  gl_FragColor=vec4(c,1.);}`,{uSol:U.uSol,foto:{value:foto}}),cieloRT);foto.dispose();
 cieloRT.texture.mapping=T.EquirectangularReflectionMapping;
 const pm=new T.PMREMGenerator(renderer);scene.environment=pm.fromEquirectangular(cieloRT.texture).texture;scene.environmentIntensity=ENVI;
 cielo=new T.Mesh(new T.SphereGeometry(1,32,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthFunc:T.LessEqualDepth,uniforms:{t:{value:cieloRT.texture},uSol:U.uSol,uNub:U.uNub,uT:U.uT,uNoc:U.uNoc},
  vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*viewMatrix*vec4(cameraPosition+position*900.,1.);gl_Position=p.xyww;}',
  fragmentShader:GL_N+`varying vec3 d;uniform sampler2D t;uniform vec3 uSol;uniform float uNub,uT,uNoc;void main(){vec3 n=normalize(d);vec3 c=textureLod(t,vec2(atan(n.z,n.x)*.1591549+.5,asin(clamp(n.y,-1.,1.))*.3183099+.5),0.).rgb;
   c+=vec3(42.,39.,34.)*smoothstep(.99985,.99994,dot(n,uSol))*pow(1.-uNub,3.);
   if(uNub>.01){vec2 p=n.xz/(max(n.y,0.)+.22)*1.7+vec2(uT*.018,uT*.007)+60.;float q=0.,a=.5;for(int i=0;i<5;i++){q+=a*vn(p,4096.);p=mat2(1.6,1.2,-1.2,1.6)*p+uT*.004;a*=.5;}
    float cal=pow(max(dot(normalize(n.xz+1e-4),normalize(uSol.xz)),0.),2.);vec3 g=mix(vec3(.24,.26,.29),vec3(.62,.64,.67),smoothstep(.28,.72,q))*mix(1.,.62,smoothstep(.8,1.,uNub));g+=vec3(.12,.11,.09)*cal*(1.-uNub*.8)*exp(-max(n.y,0.)*4.);
    float cub=smoothstep(.0,.09,n.y)*smoothstep(.95-uNub*1.1,1.1-uNub*.9,q+.25);c=mix(c,g,cub*min(1.,uNub*1.25));float l=dot(c,vec3(.3,.6,.1));c=mix(c,vec3(l)*vec3(.72,.78,.92)*.62,uNub*.8*(1.-cub));}
   if(uNoc>.001){float l=dot(c,vec3(.3,.6,.1));vec3 nn=mix(vec3(l),c,.25)*vec3(.035,.055,.12)+vec3(.004,.007,.018)*(1.-.5*max(n.y,0.));nn=min(nn,vec3(.09,.12,.22));vec3 q=n*170.,i=floor(q);float h=h1(i.xy+i.z*37.7),e=length(fract(q)-.5);nn+=step(.9955,h)*smoothstep(.3,.02,e)*(.5+.5*sin(uT*2.+h*900.))*smoothstep(.02,.25,n.y)*pow(1.-uNub,2.)*vec3(.8,.9,1.2);float md=dot(n,normalize(uSol+vec3(0.,.18,0.)));nn+=vec3(1.5,1.7,2.1)*smoothstep(.99955,.99968,md)*(1.-uNub*.92)+vec3(.06,.08,.14)*pow(max(md,0.),90.);c=mix(c,nn,uNoc);}
   gl_FragColor=vec4(c,1.);}`}));
 cielo.frustumCulled=false;cielo.renderOrder=20;scene.add(cielo)}

const SOLI=4.9,ENVI=.82;const sol=new T.DirectionalLight(SOLC,SOLI);sol.castShadow=true;scene.add(sol,sol.target);
{const c=sol.shadow.camera;c.left=c.bottom=-S_R;c.right=c.top=S_R;c.near=1;c.far=S_D+1;sol.shadow.bias=-.0007;sol.shadow.normalBias=.05;sol.shadow.mapSize.set(Q.sombra,Q.sombra)}

/* ───────── Material del suelo ───────── */
const chunks=[];let matSuelo;
function hacerSuelo(){
 const tt=(d,ani)=>{const q=new T.DataTexture(d,N1,N1,T.RGBAFormat);q.minFilter=T.LinearMipmapLinearFilter;q.magFilter=T.LinearFilter;q.generateMipmaps=true;q.anisotropy=ani;q.needsUpdate=true;return q};
 U.uMac.value=macTex=tt(MAC,4);U.uSpl.value=splTex=tt(SPL,4);
 matSuelo=lit(new T.MeshStandardMaterial({metalness:0,roughness:1}),{id:'suelo',
  uni:TX.uni,
  fp:GL_CAPA+`uniform sampler2D tR;uniform mat4 mR;uniform float uEsp,uEy;uniform sampler2D uMac,uSpl,uRoad,uBio,uAsf;
#define SUELO_
float gMj=0.;vec3 gN,gM;float gR,gAO;`,
  map:`{
   vec2 P=vWP.xz,mu=(P/2.+768.5)/1537.;
   vec4 mac=texture2D(uMac,mu),sp=texture2D(uSpl,mu);
   vec2 nx=mac.rg*2.-1.;vec3 Nw=normalize(vec3(nx.x,sqrt(max(.02,1.-dot(nx,nx))),nx.y));gM=Nw;
   float rv=texture2D(uRoad,P/3072.+.5).r, dc=(1.-rv)*6.4;
   mat2 R=mat2(.8,.6,-.6,.8);
   float lejos=smoothstep(45.,260.,length(cameraPosition-vWP));
   vec4 a1=TC(0.,P/2.9),a2=TC(0.,R*P/11.7+.3),n1=TN(0.,P/2.9),n2=TN(0.,R*P/11.7+.3);
   float grande=texture2D(uRoad,P/3072.*0.).r*0.+clamp(.5+.9*(TN(0.,P/97.).b-.45)+.7*(TN(3.,R*P/41.).b-.5),0.,1.);
   vec3 al=mix(a1.rgb,a2.rgb,.35+.5*lejos)*(.95+.5*grande);
   vec2 dn=(n1.xy*2.-1.)+((n2.xy*2.-1.)*R)*.6;float ro=a1.a,hh=n1.b*.55+n2.b*.45;
   // zacate: verde donde hay humedad, seco en lo alto
   float g=smoothstep(.22,.62,mac.a*1.15+(hh-.5)*.55+(grande-.5)*.35);
   if(g>.01){vec4 z1=TC(3.,P/1.7),z2=TC(3.,R*P/8.3),s1=TC(5.,P/2.6);vec3 zn=TN(3.,P/1.7).xyz;float se=smoothstep(.5,.95,grande+.35*(z2.g-.4)+.25*(1.-mac.a));
    vec3 ve=mix(z1.rgb,z2.rgb,.35+.5*lejos)*mix(vec3(.92,.95,1.3),vec3(1.02,.98,1.1),grande);ve=mix(ve,mix(s1.rgb*vec3(.72,.74,.5),ve,.35),se*.75);
    al=mix(al,ve,g);dn=mix(dn,(zn.xy*2.-1.)*1.1,g);ro=mix(ro,.88,g);hh=mix(hh,zn.z*.7+.2,g*.6);}
   // zonas: roca roja, ceniza volcánica y sal
   vec4 bio=texture2D(uBio,(P/4.+384.5)/769.);
   if(bio.r>.01){float ban=.5+.5*sin(vWP.y*.95+3.*grande+.6*n2.b);al=mix(al,mix(vec3(.46,.165,.075),vec3(.6,.3,.16),ban)*(.6+.85*hh),bio.r*.92);}
   if(bio.b>.01){al=mix(al,vec3(.062,.055,.055)*(.5+1.3*hh)+vec3(.05,.012,.0)*smoothstep(.55,.7,grande),bio.b);ro=mix(ro,.88,bio.b);}
   if(bio.a>.01){vec4 gs=TN(1.,P/21.);float gri=smoothstep(.3,.05,gs.b);al=mix(al,vec3(.66,.63,.6)*(.86+.2*grande)*(1.-.28*gri),bio.a);dn=mix(dn,(gs.xy*2.-1.)*.35,bio.a);ro=mix(ro,.62,bio.a);hh=mix(hh,.5,bio.a);}
   // arena con rizos
   float ar=sp.a;if(ar>.01){float r1=sin(dot(P,vec2(5.1,2.4))+6.*n2.b+3.*grande*9.);al=mix(al,(vec3(.52,.385,.25)*.45+TC(6.,P/2.3).rgb*vec3(.6,.72,.9)*.62)*(.85+.3*grande+.05*r1),ar*.94);dn=mix(dn,vec2(.9,.42)*r1*.16+dn*.22,ar);ro=mix(ro,.9,ar);}
   // camino: rodadas compactas y centro más suelto
   float asf=smoothstep(.4,.6,texture2D(uAsf,mu).r);float cam=smoothstep(4.4,2.7,dc+(hh-.4)*2.2)*(1.-sp.b)*(1.-asf);
   float rod=smoothstep(.62,.1,abs(dc-1.05))*cam;
   vec3 tc=mix(TC(6.,P/2.4).rgb*vec3(.72,.86,1.12),a1.rgb*1.5,.35);al=mix(al,tc*(.82+.3*grande),cam*.88);dn=mix(dn,(TN(6.,P/2.4).xy*2.-1.)*1.1,cam*.7);al*=1.-.16*rod;dn*=1.-.45*rod;
   if(asf>.01){float pv=smoothstep(4.15,3.95,dc+(hh-.4)*.25)*asf;vec3 av=mix(TC(4.,P/3.1).rgb,TC(4.,R*P/13.).rgb,.4);av=av*av*1.6+av*.16;al=mix(al,av*(.9+.3*grande)*(1.-.2*smoothstep(.55,.1,abs(dc-1.6))),pv);dn=mix(dn,(TN(4.,P/3.1).xy*2.-1.)*2.,pv);dn*=1.-.72*pv;ro=mix(ro,.8,pv);hh=mix(hh,.42,pv);}
   // empedrado del pueblo
   if(sp.b>.01){vec4 pa=TC(2.,P/2.6),pn=TN(2.,P/2.6);pa.rgb*=mix(vec3(.82),vec3(1.1,1.02,.92),grande);float k=smoothstep(.3,.6,sp.b+(pn.b-.4)*.5);al=mix(al,pa.rgb,k);dn=mix(dn,(pn.xy*2.-1.)*1.3,k);ro=mix(ro,pa.a,k);hh=mix(hh,pn.b,k);}
   // roca triplanar en pendientes
   float ladera=smoothstep(.8,.62,Nw.y+(hh-.42)*.35)*(1.-sp.r)*(1.-ar);
   vec3 det=vec3(dn.x,0.,dn.y);
   if(ladera>.005){vec3 b=pow(abs(Nw),vec3(4.));b/=b.x+b.y+b.z;vec3 q=vWP/mix(7.5,46.,step(.5,lejos));
    vec4 ax=TC(1.,q.zy),az=TC(1.,q.xy),ay=TC(1.,q.xz);
    vec2 mx=TN(1.,q.zy).xy*2.-1.,mz=TN(1.,q.xy).xy*2.-1.,my=TN(1.,q.xz).xy*2.-1.;
    vec4 ro4=ax*b.x+az*b.z+ay*b.y;vec3 rk=mix(ro4.rgb,vec3(dot(ro4.rgb,vec3(.3,.6,.1))),.45)*(.95+.5*grande);if(bio.r>.01){float b1=.5+.5*sin(vWP.y*1.35+2.*grande),b2=smoothstep(.72,.9,.5+.5*sin(vWP.y*.47+1.));rk=mix(rk,mix(mix(vec3(.5,.17,.075),vec3(.66,.31,.15),b1),vec3(.74,.55,.37),b2)*(.4+2.6*ro4.g),bio.r);}rk=mix(rk,rk*vec3(.3,.27,.28),bio.b);al=mix(al,rk,ladera);ro=mix(ro,ro4.a,ladera);
    det=mix(det,(vec3(0.,mx.y,mx.x)*b.x+vec3(mz,0.)*b.z+vec3(my.x,0.,my.y)*b.y)*1.5,ladera);}
   float nv=bio.g*smoothstep(.5,.78,Nw.y+(hh-.4)*.3);if(nv>.01){al=mix(al,vec3(.7,.75,.84)*(.9+.15*hh),nv);ro=mix(ro,.55,nv);det*=1.-.65*nv;}
   // agua en el suelo: lo mojado oscurece y brilla, lo seco queda mate
   float dren=texture2D(uAsf,mu).g*uWet;float w=max(sp.g,uMoj*(.5+.2*cam+.12*rod+.62*dren+.12*asf))*(1.-ladera*.6);
   float charco=smoothstep(.52,.66,w*1.12-hh*.62-grande*.18+.06+rod*.12+uMoj*uWet*(.34*dren+.2*sp.b*(1.-hh)+.07))*smoothstep(.9,.97,Nw.y);
   float moj=max(smoothstep(.12,.75,w+(.45-hh)*.5*step(.05,w)),charco);
   gMj=max(charco,moj*.42)*uWet;al*=mix(1.,.4,moj);ro=mix(ro,mix(.36,.15,max(asf,sp.b)),moj);ro=mix(ro,.045,charco);det*=mix(1.,.8,moj)*(1.-.97*charco);al=mix(al,al*vec3(.8,.72,.62),charco);
   gN=normalize(Nw+det*mix(.95,0.,smoothstep(160.,520.,length(cameraPosition-vWP))*.6));float agu=max(charco,moj*max(asf,sp.b)*.45)*uRip;if(uLlu>0.&&agu>.03&&length(cameraPosition-vWP)<38.){for(int c_=0;c_<2;c_++){float e_=c_==0?2.3:4.1;vec2 q=P*e_+float(c_)*17.3,i=floor(q),f=fract(q)-.5;float h=fract(sin(dot(i,vec2(12.98,78.2)))*43758.5),t=fract(uT*(1.3+.5*h)+h*7.),r=length(f+.34*vec2(h-.5,fract(h*9.7)-.5));float o=sin((r-t*.5)*44.)*smoothstep(.13,0.,abs(r-t*.5))*(1.-t);gN=normalize(gN+vec3(f.x,0.,f.y)/max(r,.05)*o*.42*uLlu*agu);}}
   gR=ro;gAO=mac.b*mix(.72,1.,smoothstep(.15,.5,hh));
   diffuseColor.rgb=al;}`,
  rough:'float roughnessFactor=gR;',
  nor:'float faceDirection=1.;vec3 normal=normalize((viewMatrix*vec4(gN,0.)).xyz);vec3 nonPerturbedNormal=normalize((viewMatrix*vec4(gM,0.)).xyz);',
  ao:'reflectedLight.indirectDiffuse*=gAO;reflectedLight.indirectSpecular*=gAO;reflectedLight.directDiffuse*=mix(.75,1.,gAO);'});
 const ind={};for(const s of[64,32,16,8]){const m=s+3,a=[];for(let j=0;j<m-1;j++)for(let i=0;i<m-1;i++){const k=j*m+i;a.push(k,k+m,k+1,k+1,k+m,k+m+1)}ind[s]=new T.BufferAttribute(new Uint16Array(a),1)}
 for(let cz=0;cz<24;cz++)for(let cx=0;cx<24;cx++){const me=new T.Mesh(new T.BufferGeometry(),matSuelo);me.receiveShadow=true;me.matrixAutoUpdate=false;me.renderOrder=1;/* el piso va al final: lo tapado no se calcula */scene.add(me);
  chunks.push({me,cx,cz,lod:-1,g:[],x:(cx+.5)*128-MIT,z:(cz+.5)*128-MIT,build(l){const s=64>>l,m=s+3,p=new Float32Array(m*m*3),st=64/s;let mi=1e9,ma=-1e9;
   for(let j=0;j<m;j++)for(let i=0;i<m;i++){const a=clamp(i-1,0,s),b=clamp(j-1,0,s),I=cx*64+a*st,J=cz*64+b*st,h=H[idx(I,J)],f=(a!=i-1||b!=j-1)?3.5:0,o=(j*m+i)*3;p[o]=(I-N/2)*CEL;p[o+1]=h-f;p[o+2]=(J-N/2)*CEL;mi=Math.min(mi,h-f);ma=Math.max(ma,h)}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setIndex(ind[s]);g.boundingSphere=new T.Sphere(new T.Vector3(this.x,(mi+ma)/2,this.z),Math.hypot(91,(ma-mi)/2));return g}})}}
function lodSuelo(p){for(const c of chunks){const d=Math.max(Math.abs(p.x-c.x),Math.abs(p.z-c.z))-64,l=d<80?0:d<230?1:d<520?2:3;if(l!==c.lod){c.lod=l;c.me.geometry=c.g[l]||(c.g[l]=c.build(l))}}}

/* ───────── Agua: reflejo planar, Fresnel y ondas ───────── */
let agua,rtRefl,aguaN=0;const camR=new T.PerspectiveCamera(),matR=new T.Matrix4();
function hacerAgua(){
 const g=(()=>{const n=TACTIL?150:220,p=new Float32Array((n+1)**2*3),I=[];for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const f=t=>{const u=t/n*2-1,s=Math.sign(u),a=Math.abs(u);return s*(a*46+a**6*2300)};p.set([f(i),0,f(j)],(j*(n+1)+i)*3)}for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i;I.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2)}const q=new T.BufferGeometry();q.setAttribute('position',new T.BufferAttribute(p,3));q.setIndex(I);return q})();(()=>{return;const a=new T.PlaneGeometry(LADO,760,420,90);a.rotateX(-Math.PI/2);a.translate(0,0,100);const b=new T.PlaneGeometry(LADO+3000,1900,260,110);b.rotateX(-Math.PI/2);b.translate(0,0,2060);return unir([a,b])})();
 const uni={...U,tR:{value:null},mR:{value:matR},uSc:{value:SOLC},tCie:{value:cieloRT.texture},...TX.uni};
 agua=new T.Mesh(g,new T.ShaderMaterial({...MEZCLA,uniforms:uni,
 vertexShader:`varying vec3 vWP;varying vec4 vR;uniform mat4 mR;uniform vec4 uCar;`+GL_H+`void main(){vec3 p=position;vec2 cc=floor(cameraPosition.xz*.5)*2.;p.xz+=cc;float dc=length(p.xz-cameraPosition.xz),ce=smoothstep(170.,60.,dc)*uDes,fon=clamp(-hAt(p.xz).r,0.,1.),mar=smoothstep(1130.,1290.,p.z);
  p.y+=ce*fon*((.045*sin(p.x*.55+uT*1.3+p.z*.3)+.03*sin(p.z*.9-uT*1.7+p.x*.2))*(1.+uVi*.5)+mar*(.3*sin(p.z*.19+uT*1.05+.6*sin(p.x*.03))+.13*sin(p.z*.43+p.x*.11+uT*1.6))*(.7+.2*uVi));
  vec2 dq=p.xz-uCar.xy;float rq=length(dq);p.y+=ce*uCar.z*.2*cos(rq*1.9-uT*7.5)*exp(-rq*.2)*smoothstep(.0,1.6,rq);vWP=p;vR=mR*vec4(p.x,0.,p.z,1.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
 fragmentShader:GL_N+GL_H+GL_SUN+`varying vec3 vWP;varying vec4 vR;uniform sampler2D tR,tCie;`+GL_CAPA+`uniform vec3 uSol,uSc;uniform vec4 uCar;
 float ola(vec2 p){float t=uT;mat2 r=mat2(.8,.6,-.6,.8);float s=vn(p*.5+vec2(t*.5,t*.12),4096.)*.5;p=r*p;s+=vn(p*.93+vec2(-t*.6,t*.4)+31.,4096.)*.3;p=r*p;s+=vn(p*1.9+vec2(t*.9,-t*.35)+9.,4096.)*.15;p=r*p;return s+vn(p*4.1+vec2(t*1.3,t*.7)+3.,4096.)*.055;}
 void main(){float prof=-hAt(vWP.xz).r;if(prof<-.12)discard;
  vec3 V=cameraPosition-vWP;float dist=length(V);V/=dist;vec2 p=vWP.xz+500.;float e=.06+dist*.004;
  float o=ola(p);vec2 g=vec2(ola(p+vec2(e,0.))-o,ola(p+vec2(0.,e))-o)/e;
  vec2 q=vWP.xz-uCar.xy;float r=length(q);g+=q/max(r,.3)*cos(r*3.2-uT*11.)*exp(-r*.24)*uCar.z*.9;   // ondas que levanta la troca
  if(uLlu>0.)g+=(vec2(vn(p*6.+uT*5.,4096.),vn(p*6.-uT*5.+40.,4096.))-.5)*1.5*uLlu;g*=1.+.25*(uVi-1.);g*=smoothstep(-.1,.5,prof)*.8+.2;g/=1.+dist*.02;
  vec3 n=normalize(vec3(-g.x*.42,1.,-g.y*.42));
  float F=.02+.98*pow(1.-max(dot(n,V),0.),5.);F=min(F*1.15+.03,1.);                                     // Fresnel
  vec2 uv=vR.xy/vR.w+n.xz*vec2(.16,.22)*clamp(prof*1.6+.25,0.,1.);
  vec3 refl=texture2D(tR,clamp(uv,.002,.998)).rgb;
  float sv=sunVis(vWP);vec3 hv=normalize(V+uSol);
  vec3 spec=uSc*sv*(pow(max(dot(n,hv),0.),900.)*60.+pow(max(dot(n,hv),0.),120.)*1.6);
  float bra=1.;vec3 fondo=mix(vec3(.2,.13,.06),vec3(.028,.055,.045),smoothstep(0.,1.5,prof))*(.5+.8*sv);
  float a=clamp(1.-exp(-prof*2.1),0.,1.);
  if(uRef>.5&&prof>0.){vec3 tr=refract(-V,n,.752);vec2 rp=vWP.xz+tr.xz/max(-tr.y,.25)*min(prof,2.2);float pr2=max(-hAt(rp).r,.02);vec3 ds=TC(0.,(rp+n.xz*.26)/3.4).rgb*1.3;float cau=pow(1.-abs(2.*vn(rp*1.7+uT*.55,4096.)-1.),5.);ds*=(.5+.8*sv)*(1.+1.3*cau*sv);fondo=mix(fondo,ds*exp(-pr2*vec3(1.5,1.,1.25)),exp(-pr2*.75));a=max(a,smoothstep(.02,.22,prof));}
  fondo*=mix(1.,.09,uNoc);
  float esp=smoothstep(.2,0.,prof+.09*(o-.5)*3.)*smoothstep(.42,.62,vn(p*4.+uT*.4,4096.)+.15*sin(prof*42.-uT*2.));
  esp=max(esp*.55,smoothstep(.5,.95,vn(p*3.,4096.)+.25)*exp(-r*.55)*uCar.z*.9);
  vec3 c=mix(fondo,refl,F)+spec;c=mix(c,vec3(.75,.58,.46)*(.4+.8*sv)*mix(1.,.16,uNoc),esp);
  float al=max(max(a*.9,F),esp)*smoothstep(-.12,-.02,prof);
  gl_FragColor=vec4(c,al);}`}));
 agua.renderOrder=5;
 /* consulta de oclusión: si las casas tapan el agua, no hace falta calcular su reflejo */
 {const gl=renderer.getContext();let q=null,act=false;agua.onBeforeRender=()=>{if(renderer.getRenderTarget()!==rtMain)return;if(q){if(!gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE))return;const v=gl.getQueryParameter(q,gl.QUERY_RESULT);aguaN=v?0:aguaN+1}else q=gl.createQuery();gl.beginQuery(gl.ANY_SAMPLES_PASSED_CONSERVATIVE,q);act=true};agua.onAfterRender=()=>{if(act){gl.endQuery(gl.ANY_SAMPLES_PASSED_CONSERVATIVE);act=false}}}
 agua.frustumCulled=false;agua.material.depthWrite=true;scene.add(agua)}
const _pl=new T.Plane(),_q=new T.Vector4(),_cp=new T.Vector4(),_fr=new T.Frustum(),_m4=new T.Matrix4(),_v=new T.Vector3(),_v2=new T.Vector3(),_sp=new T.Sphere();
function hayAgua(){_fr.setFromProjectionMatrix(_m4.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));{const o=lug('oasis');if(Math.hypot(o.x-cam.position.x,o.z-cam.position.z)<220&&_fr.intersectsSphere(_sp.set(_v.set(o.x,0,o.z),22)))return true}if(cam.position.z>620)for(let i=-7;i<=7;i++)if(_fr.intersectsSphere(_sp.set(_v.set(cam.position.x+i*150,0,1330),130)))return true;_fr.setFromProjectionMatrix(_m4.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
 if(cam.position.x<-820&&Math.abs(cam.position.z-110)<420)return true;
 for(let x=-1536;x<=1536;x+=16){const z=rio(x);if(Math.hypot(x-cam.position.x,z-cam.position.z)<420&&_fr.intersectsSphere(_sp.set(_v.set(x,0,z),rioAncho(x)+12)))return true}return false}
function reflejo(oc,y0=0){U.mR.value=matR;U.tR.value=null;const e0=U.uEsp.value;U.uEsp.value=0;
 camR.position.set(cam.position.x,2*y0-cam.position.y,cam.position.z);
 _v.set(0,0,-1).applyQuaternion(cam.quaternion);_v2.set(0,1,0).applyQuaternion(cam.quaternion);
 camR.up.set(_v2.x,-_v2.y,_v2.z).multiplyScalar(1);camR.up.negate();
 camR.lookAt(camR.position.x+_v.x,camR.position.y-_v.y,camR.position.z+_v.z);
 camR.near=cam.near;camR.far=900;camR.updateMatrixWorld();camR.projectionMatrix.copy(cam.projectionMatrix);
 matR.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(camR.projectionMatrix).multiply(camR.matrixWorldInverse);
 // plano cercano oblicuo para no reflejar lo que está bajo el agua
 _pl.setFromNormalAndCoplanarPoint(_v.set(0,1,0),_v2.set(0,y0-.05,0)).applyMatrix4(camR.matrixWorldInverse);
 _cp.set(_pl.normal.x,_pl.normal.y,_pl.normal.z,_pl.constant);const e=camR.projectionMatrix.elements;
 _q.set((Math.sign(_cp.x)+e[8])/e[0],(Math.sign(_cp.y)+e[9])/e[5],-1,(1+e[10])/e[14]);_cp.multiplyScalar(2/_cp.dot(_q));
 e[2]=_cp.x;e[6]=_cp.y;e[10]=_cp.z+1;e[14]=_cp.w;camR.projectionMatrixInverse.copy(camR.projectionMatrix).invert();
 oc.forEach(o=>o.visible=false);renderer.setRenderTarget(rtRefl);renderer.clear();renderer.render(scene,camR);oc.forEach(o=>o.visible=true);U.uEsp.value=e0}
