/* ───────── Utilería de geometría ───────── */
function unir(gs){let n=0,ni=0;for(const g of gs){n+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count}
 const p=new Float32Array(n*3),no=new Float32Array(n*3),u=new Float32Array(n*2),c=new Float32Array(n*3).fill(1),ix=new Uint32Array(ni);let o=0,q=0;
 for(const g of gs){const a=g.attributes,k=a.position.count;p.set(a.position.array,o*3);no.set(a.normal.array,o*3);if(a.uv)u.set(a.uv.array,o*2);if(a.color)c.set(a.color.array,o*3);
  if(g.index)for(let i=0;i<g.index.count;i++)ix[q++]=g.index.array[i]+o;else for(let i=0;i<k;i++)ix[q++]=i+o;o+=k}
 const r=new T.BufferGeometry();r.setAttribute('position',new T.BufferAttribute(p,3));r.setAttribute('normal',new T.BufferAttribute(no,3));r.setAttribute('uv',new T.BufferAttribute(u,2));r.setAttribute('color',new T.BufferAttribute(c,3));r.setIndex(new T.BufferAttribute(ix,1));return r}
const tinta=(g,c)=>{const k=new T.Color(c),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)k.toArray(a,i*3);g.setAttribute('color',new T.BufferAttribute(a,3));return g};
const caja=(w,h,d,x,y,z,c='#fff',ry=0)=>{const g=new T.BoxGeometry(w,h,d);g.translate(x,y,z);if(ry)g.rotateY(ry);return tinta(g,c)};
function tubo(a,b,r0,r1,s=6,c='#fff'){const d=new T.Vector3().subVectors(b,a),L=d.length(),g=new T.CylinderGeometry(r1,r0,L,s,1,true);g.translate(0,L/2,0);
 const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setY(i,uv.getY(i)*L*.6);
 g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));g.translate(a.x,a.y,a.z);return tinta(g,c)}
const V3=(x,y,z)=>new T.Vector3(x,y,z);
function lienzo(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c}
function texLienzo(w,h,f){const t=new T.CanvasTexture(lienzo(w,h,f));t.colorSpace=T.SRGBColorSpace;t.anisotropy=AF;return t}
/* textura con recorte: rellena el color bajo lo transparente para que no salgan orillas negras */
function texHoja(w,h,f){const d=lienzo(w,h,f).getContext('2d').getImageData(0,0,w,h).data;for(let i=0;i<d.length;i+=4)if(d[i+3]<8){d[i]=d[i+1]=d[i+2]=165}else if(d[i+3]<250){const k=255/Math.max(d[i+3],60);for(let c=0;c<3;c++)d[i+c]=Math.max(d[i+c],150)}
 const t=new T.DataTexture(new Uint8Array(d.buffer),w,h);t.flipY=true;t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=AF;t.needsUpdate=true;return t}
function hoja(g,x,y,a,l,w,s){g.save();g.translate(x,y);g.rotate(a);const v=s|0,q=g.createLinearGradient(0,-w,0,w);q.addColorStop(0,`rgb(${v+28},${v+28},${v+18})`);q.addColorStop(.5,`rgb(${v},${v},${v})`);q.addColorStop(1,`rgb(${v-30},${v-30},${v-26})`);g.fillStyle=q;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(l*.45,-w,l,0);g.quadraticCurveTo(l*.45,w,0,0);g.fill();g.strokeStyle=`rgba(${v+45},${v+45},${v+35},.7)`;g.lineWidth=1.2;g.beginPath();g.moveTo(0,0);g.lineTo(l*.9,0);g.stroke();g.restore()}

/* ───────── Vegetación ───────── */
const obst=new Map();// rejilla de obstáculos
const celdaO=(x,z)=>((x/16+100)|0)*1000+((z/16+100)|0);
const poner=(o,r=0)=>{const R=Math.ceil(r/16);for(let a=-R;a<=R;a++)for(let b=-R;b<=R;b++){const k=celdaO(o.x+a*16,o.z+b*16);let l=obst.get(k);if(!l)obst.set(k,l=[]);if(!l.includes(o))l.push(o)}};
let mRocaG;const tipos=[];let pasto;
function hacerVida(){
 const tHoja=texHoja(256,256,(g)=>{g.strokeStyle='rgb(110,95,80)';g.lineWidth=4;for(let r=0;r<6;r++){const a=r*1.05+rnd()*.4;let x=128,y=128;for(let i=0;i<8;i++){const nx=x+Math.cos(a+Math.sin(i+r)*.25)*14,ny=y+Math.sin(a+Math.sin(i+r)*.25)*14;g.beginPath();g.moveTo(x,y);g.lineTo(nx,ny);g.stroke();x=nx;y=ny;for(const s of[-1,1])hoja(g,x,y,a+s*(.75+rnd()*.5),30+rnd()*16,9+rnd()*4,150+rnd()*75)}}});
 const tPalma=texHoja(512,128,(g)=>{for(let i=0;i<70;i++){const t=i/70,x=8+t*480,l=(1-t*.72)*62*Math.min(1,t*6+.35);for(const s of[-1,1])hoja(g,x,64,s*(.95-t*.45),l,5,140+rnd()*80)}g.strokeStyle='rgb(190,180,130)';g.lineWidth=4;g.beginPath();g.moveTo(0,64);g.lineTo(500,64);g.stroke()});
 const tCort=texLienzo(128,256,(g,w,h)=>{g.fillStyle='#8a7765';g.fillRect(0,0,w,h);for(let i=0;i<420;i++){const x=rnd()*w,y=rnd()*h,l=14+rnd()*50;g.strokeStyle=rnd()<.55?`rgba(45,32,24,${.2+rnd()*.5})`:`rgba(200,180,155,${.1+rnd()*.3})`;g.lineWidth=1+rnd()*3;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+rnd()*8-4,y+l/2,x+rnd()*6-3,y+l);g.stroke()}});tCort.wrapS=tCort.wrapT=T.RepeatWrapping;
 const viento='vec3 transformed=position;{vec4 io=vec4(0.);\n#ifdef USE_INSTANCING\n io=instanceMatrix[3];\n#endif\n float s=.05*position.y*.16*uVi;transformed.x+=s*sin(uT*1.4+io.x+position.y*.5);transformed.z+=s*sin(uT*1.1+io.z*1.3)+.02*sin(uT*4.+position.x*3.+io.x);}';
 const mTronco=lit(new T.MeshStandardMaterial({map:tCort,bumpMap:tCort,bumpScale:3,roughness:.95,vertexColors:true}),{id:'tr'});
 const matH=(map,o={})=>lit(new T.MeshStandardMaterial({map,alphaTest:.42,side:T.DoubleSide,roughness:.62,vertexColors:true,...o}),{sss:1.5,vb:viento,id:'ho'});
 const mHoja=matH(tHoja),mPalma=matH(tPalma);
 const mCacto=lit(new T.MeshStandardMaterial({roughness:.7,vertexColors:true}),{id:'ca'}),
  mRoca=mRocaG=lit(new T.MeshStandardMaterial({roughness:.9,vertexColors:true}),{id:'ro',uni:{rA:{value:TX.roca[0]},rN:{value:TX.roca[1]}},fp:'uniform sampler2D rA,rN;',
   map:'vec3 gb=abs(normalize(cross(dFdx(vWP),dFdy(vWP))));gb/=gb.x+gb.y+gb.z;vec3 gq=vWP/3.1;diffuseColor.rgb=(texture2D(rA,gq.zy)*gb.x+texture2D(rA,gq.xz)*gb.y+texture2D(rA,gq.xy)*gb.z).rgb;float gw=smoothstep(.55,.05,vWP.y);diffuseColor.rgb*=1.-.55*gw;',
   rough:'float roughnessFactor=mix(.88,.2,gw);',
   nor:'float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;{vec3 d=vec3(0.,texture2D(rN,gq.zy).yx*2.-1.)*gb.x+vec3(texture2D(rN,gq.xy).xy*2.-1.,0.).xyz*gb.z;vec2 e=texture2D(rN,gq.xz).xy*2.-1.;d+=vec3(e.x,0.,e.y)*gb.y;normal=normalize(normal+(viewMatrix*vec4(d,0.)).xyz*1.1);}'});
 const carta=(c,s,nd,cen,cr,so=1)=>{const g=new T.PlaneGeometry(s,s*so);g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rnd()*6.3,rnd()*6.3,rnd()*6.3)));g.translate(c.x,c.y,c.z);
  const p=g.attributes.position,n=g.attributes.normal,k=new Float32Array(12);for(let i=0;i<4;i++){const v=V3(p.getX(i)-cen.x,(p.getY(i)-cen.y)*1.1,p.getZ(i)-cen.z),L=v.length();v.normalize();n.setXYZ(i,v.x,v.y,v.z);const o=clamp(.32+.62*(L/cr)**1.5+.16*v.y,.25,1.05);k[i*3]=k[i*3+1]=k[i*3+2]=o}g.setAttribute('color',new T.BufferAttribute(k,3));return g};
 function arbol(alto,ancho,nR,cartas,tam){const tr=[],ho=[],le=[],puntas=[];const cen=V3(0,alto*.72,0);
  const base=V3(0,-.5,0),cr=V3(.18*rnd(),alto*.36,.15);tr.push(tubo(base,cr,.055*alto*.62,.036*alto*.62,8));
  for(let i=0;i<nR;i++){const a=i/nR*6.283+rnd()*.7,r=ancho*(.45+.45*rnd()),m=V3(Math.cos(a)*r*.5,alto*(.52+.1*rnd()),Math.sin(a)*r*.5),f=V3(Math.cos(a)*r,alto*(.66+.26*rnd()),Math.sin(a)*r);
   tr.push(tubo(cr,m,.03*alto*.6,.018*alto*.6,6),tubo(m,f,.018*alto*.6,.006*alto,5));puntas.push(f,m.clone().lerp(f,.55));
   for(let k=0;k<2;k++){const q=f.clone().add(V3((rnd()-.5)*ancho*.7,(rnd()-.2)*alto*.18,(rnd()-.5)*ancho*.7));tr.push(tubo(m.clone().lerp(f,.6),q,.01*alto*.6,.003*alto,4));puntas.push(q)}}
  puntas.push(V3(0,alto*.88,0),V3(ancho*.2,alto*.8,0),V3(-ancho*.2,alto*.82,ancho*.1));
  for(let i=0;i<cartas;i++){const p=puntas[i%puntas.length],q=p.clone().add(V3(rnd()-.5,(rnd()-.5)*.7,rnd()-.5).multiplyScalar(tam*1.5));ho.push(carta(q,tam*(.8+rnd()*.5),0,cen,ancho*.95))}
  for(let i=0;i<cartas*.2;i++){const p=puntas[(i*3)%puntas.length];le.push(carta(p.clone().add(V3(rnd()-.5,(rnd()-.5)*.6,rnd()-.5).multiplyScalar(tam)),tam*2.3,0,cen,ancho*.95))}
  return{tr:unir(tr),ho:unir(ho),le:unir(le),trL:tubo(base,V3(0,alto*.62,0),.045*alto,.028*alto,5)}}
 function palma(){const tr=[],ho=[],le=[],top=V3(.9,8.2,0);let a=V3(0,-.4,0);for(let i=1;i<=6;i++){const t=i/6,b=V3(.9*t*t,8.2*t,0);tr.push(tubo(a,b,.24-.09*(t-.16),.24-.09*t,8,i%2?'#d8c8b0':'#b7a58c'));a=b}
  const fr=(n,seg,dst)=>{for(let k=0;k<n;k++){const an=k/n*6.283+rnd()*.3,ini=.75-1.25*((k*.618)%1),L=3.1+rnd()*.5,g=new T.PlaneGeometry(L,1.25,seg,1),p=g.attributes.position,no=g.attributes.normal;g.translate(L/2,0,0);
    for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getY(i),t=x/L,y=Math.sin(ini)*x-1.7*t*t-Math.abs(z)*.35;p.setXYZ(i,x*Math.cos(ini*.6),y,z);no.setXYZ(i,.3*t,.9,.2*z)}
    g.rotateY(an);g.translate(top.x,top.y,top.z);dst.push(tinta(g,'#fff'))}};fr(17,4,ho);fr(9,1,le);return{tr:unir(tr),ho:unir(ho),le:unir(le),trL:tubo(V3(0,-.4,0),top,.24,.15,5)}}
 function cardon(){const g=[],gl=[];const br=(x,z,h,r,b=0)=>{/* lejano: mismo contorno, sin costillas */{const q=new T.LatheGeometry([[1,0],[1.01,.9],[.7,.975],[.02,1]].map(([a,t])=>new T.Vector2(r*a,b+h*t)),7);q.translate(x,0,z);gl.push(tinta(q,'#40573a'))}const pr=[];for(let i=0;i<=9;i++){const t=i/9;pr.push(new T.Vector2(r*(i==9?.02:i==8?.72:1),b+h*(i>=8?.9+.1*(i-7.2)/1.8:t*1.01)))}const q=new T.LatheGeometry(pr,18),p=q.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),k=1+.13*Math.cos(a*9);p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k)}q.computeVertexNormals();q.translate(x,0,z);const c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i)-z,p.getX(i)-x),k=.62+.38*Math.cos(a*9);c.set([.2*k+.08,.3*k+.1,.15*k+.05],i*3)}q.setAttribute('color',new T.BufferAttribute(c,3));g.push(q)};
  br(0,0,6,.27,-.3);for(let i=0;i<6;i++){const a=i*1.05+rnd()*.3,d=.62+rnd()*.25,h=2.4+rnd()*2.4,y=.7+rnd()*.9;br(Math.cos(a)*d,Math.sin(a)*d,h,.2,y);gl.push(tubo(V3(0,y-.25,0),V3(Math.cos(a)*d,y+.12,Math.sin(a)*d),.17,.19,5,'#3c5230'));g.push(tubo(V3(0,y-.25,0),V3(Math.cos(a)*d,y+.12,Math.sin(a)*d),.17,.19,8,'#3c5230'))}return{tr:unir(g),trL:unir(gl)}}
 function roca(s,d){const g=new T.IcosahedronGeometry(1,d),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.78+.34*per(x*1.3+s*9,y*1.3+z*1.7)+.16*per(x*3+s,z*3+y*2.4);p.setXYZ(i,x*k,y*k*.72,z*k*.88)}
  // normales suaves
  const m=new Map(),key=i=>p.getX(i).toFixed(3)+p.getY(i).toFixed(3)+p.getZ(i).toFixed(3);g.computeVertexNormals();const n=g.attributes.normal;for(let i=0;i<p.count;i++){const k=key(i),v=m.get(k)||V3(0,0,0);v.x+=n.getX(i);v.y+=n.getY(i);v.z+=n.getZ(i);m.set(k,v)}for(let i=0;i<p.count;i++){const v=m.get(key(i)).clone().normalize();n.setXYZ(i,v.x,v.y,v.z)}return tinta(g,'#fff')}
 function pino(){const tr=[tubo(V3(0,-.5,0),V3(0,10.6,0),.24,.04,8)],ho=[],le=[];const fal=(y,r,n,dst,w)=>{for(let i=0;i<n;i++){const a=i/n*6.283+rnd()*.5,l=r*(.85+rnd()*.3),g=new T.PlaneGeometry(l,l*w,2,1),p=g.attributes.position,no=g.attributes.normal,c=new Float32Array(p.count*3);g.translate(l/2,0,0);for(let k=0;k<p.count;k++){const x=p.getX(k),z=p.getY(k),t=x/l;p.setXYZ(k,x,-.36*x-.22*t*t*l-Math.abs(z)*.18,z);no.setXYZ(k,.55,.75,z*.3);const o=.45+.6*t;c.set([o,o,o],k*3)}g.setAttribute('color',new T.BufferAttribute(c,3));g.rotateY(a);g.translate(0,y,0);dst.push(g)}};for(let i=0;i<13;i++)fal(1.5+i*.72,2.75*(1-i/13.6)+.22,9,ho,.62);for(let i=0;i<6;i++)fal(1.7+i*1.5,2.9*(1-i/6.6)+.25,5,le,.95);return{tr:unir(tr),ho:unir(ho),le:unir(le),trL:tubo(V3(0,-.5,0),V3(0,8,0),.2,.08,5)}}
 const pin=pino(),mPino=matH(tPalma,{alphaTest:.35});
 const agv=n=>{const g=[];for(let i=0;i<n;i++){const a=i*2.4,e=.35+.95*(i/n),l=.95+.2*rnd(),s=new T.ConeGeometry(.085,l,4,1);s.scale(1.25,1,.42);s.translate(0,l/2,0);s.rotateX(1.57-e);s.rotateY(a);const p=s.attributes.position,c=new Float32Array(p.count*3);for(let k=0;k<p.count;k++){const t=clamp(p.getY(k));c.set([.1+.09*t,.22+.13*t,.24+.16*t],k*3)}s.setAttribute('color',new T.BufferAttribute(c,3));g.push(s)}return unir(g)};
 const hue=arbol(9.5,5.2,8,TACTIL?170:250,1.7),mez=arbol(5.6,3.2,6,TACTIL?100:150,1.15),pal=palma(),car=cardon();
 const arb=[],arbL=[];{const c=V3(0,.35,0);for(let i=0;i<26;i++){const a=rnd()*6.28,r=rnd()*.75;arb.push(carta(V3(Math.cos(a)*r,.2+rnd()*.75,Math.sin(a)*r),.95,0,c,1.05))}for(let i=0;i<6;i++)arbL.push(carta(V3((rnd()-.5)*.8,.5,(rnd()-.5)*.8),1.7,0,c,1.05))}
 const inst=(g,m,n,som)=>{const q=new T.InstancedMesh(g,m,n);q.frustumCulled=false;q.count=0;q.castShadow=!!som;q.receiveShadow=true;scene.add(q);return q};
 const def=(k,cerca,lejos,partes,n1,n2)=>{tipos[k]={cerca,lejos,l:new Map(),a:partes[0].map(([g,m])=>inst(g,m,n1,1)),b:partes[1].map(([g,m])=>inst(g,m,n2,0)),n1,n2}};
 const LJ=Q.arboles;
 def(0,85,LJ,[[[hue.tr,mTronco],[hue.ho,mHoja]],[[hue.trL,mTronco],[hue.le,mHoja]]],260,1500);
 def(1,75,LJ*.8,[[[mez.tr,mTronco],[mez.ho,mHoja]],[[mez.trL,mTronco],[mez.le,mHoja]]],320,1500);
 def(2,85,LJ,[[[pal.tr,mTronco],[pal.ho,mPalma]],[[pal.trL,mTronco],[pal.le,mPalma]]],120,400);
 def(3,90,LJ,[[[car.tr,mCacto]],[[car.trL,mCacto]]],90,260);
 def(4,55,150,[[[unir(arb),mHoja]],[[unir(arbL),mHoja]]],420,1300);
 def(5,70,240,[[[roca(1,3),mRoca]],[[roca(1,1),mRoca]]],220,900);
 def(6,85,LJ,[[[pin.tr,mTronco],[pin.ho,mPino]],[[pin.trL,mTronco],[pin.le,mPino]]],240,1500);
 def(7,48,170,[[[agv(13),mCacto]],[[agv(7),mCacto]]],420,1500);
 // sembrado
 const m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler();
 const mete=(k,x,z,s,c,hund=0)=>{const y=hAt(x,z)-hund;q.setFromEuler(e.set(k==5?rnd()*.6:(rnd()-.5)*.08,rnd()*6.283,k==5?rnd()*.6:(rnd()-.5)*.08));m.compose(V3(x,y,z),q,V3(s,s*(.88+rnd()*.25),s));const t=tipos[k],ce=celdaO(x*.5,z*.5);let l=t.l.get(ce);if(!l)t.l.set(ce,l=[]);l.push({x,z,m:m.clone(),c})};
 const verde=()=>new T.Color().setHSL(.2+rnd()*.075,.42+rnd()*.2,.2+rnd()*.1),rosa=()=>new T.Color().setHSL(.91+rnd()*.03,.36,.5+rnd()*.1),seco=()=>new T.Color().setHSL(.12+rnd()*.04,.42,.27+rnd()*.1);
 for(let z=-1490;z<1490;z+=8.4)for(let x=-1490;x<1490;x+=8.4){const X=x+rnd()*7,Z=z+rnd()*7,k=idx(Math.round(X/CEL+N/2),Math.round(Z/CEL+N/2)),h=H[k],rd=RDT[k],ny=nAt(X,Z,_v).y,pu=Math.hypot(X-PUEBLO.x,Z-PUEBLO.z),du=dunaM(X,Z),r=rnd();
  const bos=.5+.95*fbm(X/85+30,Z/85,3)+.3*sstep(26,9,rd)+.2*sstep(8,2,h);
  if(ZL[k])continue;const fuera_=Math.max(Math.abs(X),Math.abs(Z))>600;
  if(h<.9||pu<84){if(h>-.35&&h<.9&&r<.3&&rd>5.5){const s=.2+rnd()*.7;mete(5,X,Z,s,new T.Color(1,1,1),s*.3);if(s>.42)poner({x:X,z:Z,r:s*.8,b:0})}continue}
  if(fuera_&&h>.35){const W=(t,s,c,r)=>{mete(t,X,Z,s,c||new T.Color(1,1,1));if(r)poner({x:X,z:Z,r,b:1})},s1=.75+rnd()*.5;
   if(wSal(X,Z)>.3)continue;if(wAga(X,Z)>.4)continue;
   if(dz_(ZV,X,Z)<410){if(r<.05&&rd>7){const s=.5+rnd()*1.8;mete(5,X,Z,s,new T.Color(1,1,1),s*.35);poner({x:X,z:Z,r:s*.85,b:0})}continue}
   if(wCan(X,Z)>.35){if(ny>.8&&rd>6.5){if(r<.05)W(3,.8+rnd()*.6,0,.6);else if(r<.16)W(4,.5+rnd()*.6,seco());else if(r>.975){const s=.6+rnd()*1.8;mete(5,X,Z,s,new T.Color(1,1,1),s*.35);poner({x:X,z:Z,r:s*.85,b:0})}}continue}
   if(wNev(X,Z)>.25){if(ny>.7&&rd>6.6&&r<.62&&h<205){W(6,.7+rnd()*.75,new T.Color().setHSL(.33+rnd()*.06,.3+rnd()*.12,h>78?.3+rnd()*.12:.17+rnd()*.07),.35);oscurecer(X,Z,3.4,.65)}continue}
   const cs=costa(X,Z);if(cs>1090){if(h>1.6&&rd>6.5&&r<.13)W(2,.8+rnd()*.45,verde(),.27);else if(h>1.6&&r<.2&&rd>5)W(4,.6+rnd()*.6,seco());continue}
   if(wCie(X,Z)>.4){if(rd>6&&h>.6&&r<.22)W(r<.09?2:1,.7+rnd()*.5,verde(),.27);else if(r<.6&&rd>5)W(4,.7+rnd()*.9,verde());continue}}
  if(ny<.74){if(r<.1&&rd>7){const s=.7+rnd()*2.2;mete(5,X,Z,s,new T.Color(1,1,1),s*.35);poner({x:X,z:Z,r:s*.85,b:0})}continue}
  if(du>.25){if(r<.02&&rd>8){mete(3,X,Z,.8+rnd()*.5,new T.Color(1,1,1));poner({x:X,z:Z,r:.5,b:1})}else if(r<.05&&rd>5)mete(4,X,Z,.6+rnd()*.5,seco());continue}
  if(rd>6.4&&r<bos*.56){const s=rnd();let t=h>62?1:s<.4?0:s<.86?1:h<11?2:3,sc=.75+rnd()*.5;if(t==0&&rd<8.5)t=1;mete(t,X,Z,sc,t==3?new T.Color(1,1,1):t<2&&rnd()<.035?rosa():t==1&&rnd()<.35?seco().lerp(verde(),.5):verde());poner({x:X,z:Z,r:(t==0?.42:t==3?.75:.27)*sc,b:1});if(t==0||t==1)oscurecer(X,Z,t?3.3*sc:5.6*sc,.62)}
  else if(rd>4.7&&r<bos*.56+.22){mete(4,X,Z,.6+rnd()*.8,rnd()<.4?seco():verde())}
  else if(rd>6&&r>.985){const s=.4+rnd()*1.3;mete(5,X,Z,s,new T.Color(1,1,1),s*.35);poner({x:X,z:Z,r:s*.85,b:0});oscurecer(X,Z,s*1.7,.6)}}
 /* oasis: palmas y carrizo alrededor del agua */{const o=lug('oasis');for(let i=0;i<46;i++){const a=i*2.4,r=21+rnd()*13,X=o.x+Math.cos(a)*r,Z=o.z+Math.sin(a)*r;if(hAt(X,Z)<.35)continue;if(i<24){mete(2,X,Z,.7+rnd()*.5,verde());poner({x:X,z:Z,r:.27,b:1})}else mete(4,X,Z,.6+rnd()*.7,verde())}}
 for(let a=ZA.x-330;a<ZA.x+330;a+=3.4)for(let b=ZA.z-330;b<ZA.z+330;b+=5){const X=a+rnd()*.5,Z=b-a*.35%5+rnd()*.4,k=idx(Math.round(X/CEL+N/2),Math.round(Z/CEL+N/2));if(ZL[k]||RDT[k]<7||wAga(X,Z)<.6||costa(X,Z)>1080||per(X/60,Z/60)>.42||nAt(X,Z,_v).y<.88)continue;mete(7,X,Z,.75+rnd()*.45,new T.Color(1,1,1))}
 // pasto: matas alrededor de la cámara, colocadas en el sombreador
 const nP=Q.pasto,b=[],R=TACTIL?26:36;for(let i=0;i<7;i++){const a=rnd()*6.28,d=rnd()*.16,h=.16+rnd()*.3,w=.014+rnd()*.012,cx=Math.cos(a)*d,cz=Math.sin(a)*d,la=rnd()*6.28,lx=Math.cos(la)*h*.4,lz=Math.sin(la)*h*.4,px=-Math.sin(la)*w,pz=Math.cos(la)*w;b.push(cx-px,0,cz-pz,cx+px,0,cz+pz,cx+lx*.4+px*.7,h*.6,cz+lz*.4+pz*.7, cx-px,0,cz-pz,cx+lx*.4+px*.7,h*.6,cz+lz*.4+pz*.7,cx+lx,h,cz+lz)}
 const pg=new T.InstancedBufferGeometry();pg.setAttribute('position',new T.BufferAttribute(new Float32Array(b),3));pg.setAttribute('normal',new T.BufferAttribute(new Float32Array(b.length).map((_,i)=>i%3==1?1:0),3));
 const of=new Float32Array(nP*4);for(let i=0;i<nP;i++){of[i*4]=rnd()*R*2;of[i*4+1]=rnd()*R*2;of[i*4+2]=rnd();of[i*4+3]=rnd()*6.28}pg.setAttribute('aO',new T.InstancedBufferAttribute(of,4));pg.instanceCount=nP;
 const pr=R.toFixed(1);
 pasto=new T.Mesh(pg,lit(new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.7}),{sss:1.2,id:'pa',vp:'attribute vec4 aO;uniform sampler2D uMac;varying vec4 vG;',fp:'varying vec4 vG;',
  vb:`vec2 cc=cameraPosition.xz;vec2 gp=mod(aO.xy-cc,2.*${pr})-${pr}+cc;vec4 gm=texture2D(uMac,(gp/2.+768.5)/1537.);float gd=length(gp-cc);
   float ge=smoothstep(aO.z*.75,aO.z*.75+.2,gm.a)*smoothstep(${pr},${pr}*.6,gd)*(.7+.9*aO.z);float gs=sin(aO.w),gc=cos(aO.w);
   vec3 transformed=vec3(position.x*gc-position.z*gs,position.y,position.x*gs+position.z*gc)*ge*1.35;
   transformed.xz+=position.y*position.y*1.6*ge*uVi*vec2(sin(uT*1.7+gp.x*.35),sin(uT*1.3+gp.y*.4));
   vec2 pc=gp-uCar2.xy;float pd=length(pc);transformed.y*=mix(.2,1.,smoothstep(.7,1.5,pd));
   transformed+=vec3(gp.x,hAt(gp).r-.02,gp.y);vG=vec4(position.y*2.4,aO.z,gm.b,0.);`,
  map:'diffuseColor.rgb=mix(mix(vec3(.34,.26,.1),vec3(.14,.18,.05),step(.45,fract(vG.y*7.3))),vec3(.42,.33,.14),vG.x*.45)*(.35+.75*vG.x)*vG.z;',
  nor:'float faceDirection=1.;vec3 normal=normalize((viewMatrix*vec4(normalize(vec3(sin(vG.y*40.)*.35,1.,cos(vG.y*40.)*.35)),0.)).xyz);vec3 nonPerturbedNormal=normal;'}));
 pasto.material.onBeforeCompile=(f=>s=>{f(s);s.uniforms.uCar2=U.uCar;s.vertexShader='uniform vec4 uCar2;'+s.vertexShader})(pasto.material.onBeforeCompile);
 pasto.frustumCulled=false;pasto.receiveShadow=true;scene.add(pasto)}
const BLANCO=new T.Color(1,1,1),ultV=V3(1e9,0,0);let ultD=V3(0,0,1);
function lodVida(p,d,ya){
 if(!ya&&ultV.distanceTo(p)<9&&ultD.dot(d)>.94)return;ultV.copy(p);ultD.copy(d);
 for(const t of tipos){let a=0,b=0;const R=t.lejos,c0=t.cerca*t.cerca,R2=R*R;
  for(let z=p.z-R;z<=p.z+R+32;z+=32)for(let x=p.x-R;x<=p.x+R+32;x+=32){const l=t.l.get(celdaO(x*.5,z*.5));if(!l)continue;
   for(const o of l){const dx=o.x-p.x,dz=o.z-p.z,q=dx*dx+dz*dz;if(q>R2)continue;
    if(q<c0){if(a<t.n1){for(const m of t.a){m.setMatrixAt(a,o.m);m.setColorAt(a,m.material.alphaTest?o.c:BLANCO)}a++}}
    else{if(dx*d.x+dz*d.z<-20)continue;if(b<t.n2){for(const m of t.b){m.setMatrixAt(b,o.m);m.setColorAt(b,m.material.alphaTest?o.c:BLANCO)}b++}}}}
  for(const m of t.a){m.count=a;m.visible=a>0;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
  for(const m of t.b){m.count=b;m.visible=b>0;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}}}

/* ───────── Pueblo, rótulos y señales ───────── */
let banderas;
const LETR=[];function letrero(txt,sub,w,h,fondo,tinta2,marco){const m_=new T.MeshStandardMaterial({roughness:.55,map:texLienzo(1024,Math.round(1024*h/w),(g,W,Hh)=>{g.fillStyle=fondo;g.fillRect(0,0,W,Hh);g.strokeStyle=marco||tinta2;g.lineWidth=16;g.strokeRect(20,20,W-40,Hh-40);g.fillStyle=tinta2;g.textAlign='center';g.textBaseline='middle';
  let s=Hh*(sub?.44:.56);const f=marco?'"Barlow Condensed",Arial':'"Barlow Condensed",Arial';g.font=`700 ${s}px ${f}`;const mw=W*.88,tw=g.measureText(txt).width;if(tw>mw){s*=mw/tw;g.font=`700 ${s}px ${f}`}g.fillText(txt,W/2,Hh*(sub?.4:.54));if(sub){g.font=`600 ${Hh*.2}px "Barlow Condensed",Arial`;g.fillText(sub,W/2,Hh*.77,W*.86)}})});m_.emissiveMap=m_.map;m_.emissive.set('#fff');m_.emissiveIntensity=0;LETR.push(m_);return m_}
function plano(mat,w,h,x,y,z,ry){const m=new T.Mesh(new T.PlaneGeometry(w,h),nitido(mat));m.position.set(x,y,z);m.rotation.y=ry;m.receiveShadow=true;scene.add(m);return m}
function hacerPueblo(){
 const tMuro=texLienzo(512,512,(g,w,h)=>{g.fillStyle='#e9e4da';g.fillRect(0,0,w,h);for(let i=0;i<900;i++){g.fillStyle=`rgba(${rnd()<.5?'90,70,50':'255,250,240'},${rnd()*.09})`;const r=4+rnd()*46;g.beginPath();g.ellipse(rnd()*w,rnd()*h,r,r*(.4+rnd()),rnd()*3,0,7);g.fill()}for(let i=0;i<30;i++){g.strokeStyle=`rgba(80,60,45,${.02+rnd()*.05})`;g.lineWidth=2+rnd()*9;const x=rnd()*w;g.beginPath();g.moveTo(x,0);g.lineTo(x+rnd()*6-3,h*rnd()*.8);g.stroke()}});tMuro.wrapS=tMuro.wrapT=T.RepeatWrapping;
 const tTeja=texLienzo(256,256,(g,w,h)=>{for(let j=0;j<8;j++)for(let i=0;i<8;i++){const x=i*32,y=j*32,q=g.createLinearGradient(x,0,x+32,0),b=150+rnd()*45|0;q.addColorStop(0,'#3b160c');q.addColorStop(.45,`rgb(${b+35},${b*.52|0},${b*.33|0})`);q.addColorStop(1,'#4a1c10');g.fillStyle=q;g.fillRect(x,y,32,32);g.fillStyle='rgba(20,6,2,.55)';g.fillRect(x,y+27,32,5)}});tTeja.wrapS=tTeja.wrapT=T.RepeatWrapping;
 const mMuro=lit(new T.MeshStandardMaterial({map:tMuro,bumpMap:tMuro,bumpScale:.35,roughness:.9,vertexColors:true}),{id:'mu'}),mTeja=lit(new T.MeshStandardMaterial({map:tTeja,bumpMap:tTeja,bumpScale:7,roughness:.8,side:T.DoubleSide}),{id:'te'}),mLuz=nitido(new T.MeshStandardMaterial({color:'#2a1608',emissive:'#ff9b3a',emissiveIntensity:2.6}));
 const muros=[],tejas=[],luces=[],cols=['#e8a33a','#d2553f','#3f8f8a','#e2c79a','#c9517a','#4f77a8','#8fae5a','#f0e2c4','#b8672e'];
 const nombres=['Abarrotes Lupita','Tortillería La Güera','Vulcanizadora','Pan de horno','Birria los jueves','Refacciones','Mariscos El Vado','Aguas frescas'];let ni=0;const casas=[];
 const uvM=(g,k)=>{const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;for(let i=0;i<p.count;i++){const X=Math.abs(n.getX(i)),Y=Math.abs(n.getY(i));u.setXY(i,(X>.7?p.getZ(i):p.getX(i))*k,(Y>.7?p.getZ(i):p.getY(i))*k)}return g};
 function casa(x,z,ry,w,d,h,c,teja,nom){const y=hAt(x,z)-.35,L=[],R=[],B=[];h+=.35;const F=d/2;
  L.push(caja(w,h,d,0,h/2,0,c),caja(w+.06,.95,d+.06,0,.47,0,new T.Color(c).multiplyScalar(.45)));
  const marco='#efe3c8',mad=['#4a2c1a','#25544f','#6b2420'][rnd()*3|0],pu=(rnd()-.5)*w*.3;
  L.push(caja(1.35,2.5,.14,pu,1.6,F,marco),caja(1.06,2.25,.2,pu,1.48,F,mad));for(const k of[-.26,.26])L.push(caja(.38,.85,.24,pu+k,1.95,F,new T.Color(mad).multiplyScalar(.7)),caja(.38,.7,.24,pu+k,.95,F,new T.Color(mad).multiplyScalar(.7)));
  for(const s of[-1,1]){const vx=pu+s*Math.min(w*.33,2.4);if(Math.abs(vx)>w/2-.75)continue;L.push(caja(1.35,1.5,.14,vx,2,F,marco),caja(1.5,.12,.34,vx,1.22,F,marco));B.push(caja(1.08,1.24,.18,vx,2,F));for(let i=-3;i<=3;i++)L.push(caja(.035,1.24,.035,vx+i*.16,2,F+.14,'#1d1714'))}
  {const q=rnd(),G=Math.PI;if(q<.4&&h>3.4){// portal con columnas
    for(let i=0;i<=3;i++){const x=lerp(-w/2+.25,w/2-.25,i/3);L.push(caja(.3,.35,.3,x,.5,F+1.55,marco),(()=>{const g=new T.CylinderGeometry(.11,.13,2.3,12);g.translate(x,1.8,F+1.55);return tinta(g,marco)})())}L.push(caja(w,.2,.24,0,3.03,F+1.55,mad),caja(w+.1,.32,1.9,0,.2,F+.95,'#a87a58'));const g=new T.PlaneGeometry(w+.5,2.15);g.rotateX(-Math.PI/2+.24);const u=g.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,u.getX(i)*(w+.5)/2.4,u.getY(i)*.9);g.translate(0,3.32,F+.92);R.push(tinta(g,'#fff'))}
   else if(q<.62&&h>3.7){// balconcito
    L.push(caja(2.3,.12,.8,-pu,3.0,F+.38,marco),caja(1.05,1.0,.12,-pu,3.52,F,mad));for(let i=0;i<=8;i++)L.push(caja(.03,.6,.03,-pu-1.1+i*.275,3.35,F+.75,'#1d1714'));L.push(caja(2.25,.05,.05,-pu,3.66,F+.75,'#1d1714'))}
   for(const s of[-1,1]){L.push((()=>{const g=new T.CylinderGeometry(.24,.17,.42,10);g.translate(pu+s*.98,.56,F+.42);return tinta(g,'#b1532f')})());for(let i=0;i<5;i++){const g=new T.IcosahedronGeometry(.17,0);g.translate(pu+s*.98+Math.sin(i*2.4)*.16,.88+(i%3)*.12,F+.42+Math.cos(i*2.4)*.16);L.push(tinta(g,i%2?'#4f7a35':'#6d9a3f'))}}
   if(rnd()<.55){const s=rnd()<.5?-1:1;for(let i=0;i<34;i++){const t=i/34,g=new T.IcosahedronGeometry(.2+.13*rnd(),0);g.translate(s*(w/2-.15-rnd()*1.2*t),.6+t*(h-.5)+rnd()*.3,F+.12+rnd()*.22);L.push(tinta(g,rnd()<.62?['#d4237a','#e8448f','#b81c66'][i%3]:'#4f7a35'))}}
   L.push(caja(.12,.3,.16,pu+.95,2.75,F+.14,'#1d1714'));B.push(caja(.09,.18,.12,pu+.95,2.72,F+.2))}
  if(teja){const a=.36,l=(d/2+.6)/Math.cos(a);for(const s of[-1,1]){const g=new T.PlaneGeometry(w+.8,l);g.rotateX(-Math.PI/2);const u=g.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,u.getX(i)*(w+.8)/2.4,u.getY(i)*l/2.4);if(s<0)g.rotateY(Math.PI);g.translate(0,0,s*l/2);const q=new T.Matrix4().makeRotationX(s*a);g.applyMatrix4(q);g.translate(0,h+Math.tan(a)*d/2,0);R.push(tinta(g,'#fff'))}
   const t=new T.Shape([new T.Vector2(-d/2,0),new T.Vector2(d/2,0),new T.Vector2(0,Math.tan(a)*d/2-.05)]);for(const s of[-1,1]){const g=new T.ShapeGeometry(t);g.rotateY(s*Math.PI/2);g.translate(s*w/2,h,0);L.push(tinta(g,c))}}
  else{L.push(caja(w+.25,.3,.3,0,h+.1,F,marco),caja(w+.25,.3,.3,0,h+.1,-F,marco),caja(.3,.3,d,w/2,h+.1,0,marco),caja(.3,.3,d,-w/2,h+.1,0,marco));if(rnd()<.6){const t=new T.CylinderGeometry(.55,.6,1.2,14);t.translate(w*.25,h+.6,-d*.2);L.push(tinta(t,'#2b2a2c'))}}
  const M=new T.Matrix4().makeRotationY(ry).setPosition(x,y,z);L.forEach(g=>{uvM(g,.28);g.applyMatrix4(M);muros.push(g)});R.forEach(g=>{g.applyMatrix4(M);tejas.push(g)});B.forEach(g=>{g.applyMatrix4(M);luces.push(g)});
  if(nom){const p=V3(0,h-.62,F+.09).applyMatrix4(M),k=ni%4;plano(letrero(nom,'',4.2,.95,['#fff1d6','#e8336d','#ffc234','#1f8a7a'][k],['#a3182f','#fff1d6','#2a1420','#fff1d6'][k]),Math.min(4.2,w*.8),.95,p.x,p.y,p.z,ry)}
  casas.push({x,z,r:Math.hypot(w,d)/2});poner({x,z,hw:w/2+.05,hd:d/2+.05,c:Math.cos(ry),s:Math.sin(ry),caja:1},14);oscurecer(x,z,Math.max(w,d)*.85,.55)}
 // iglesia
 {const x=36,z=226,ry=-Math.PI/2+.12,y=hAt(x,z)-.4,L=[],B=[],w='#f4e6c6',k='#c9803e';L.push(caja(9,8.4,17,0,4.2,-7,w),caja(10,10.2,1.6,0,5.1,2,w),caja(10.5,.45,2.1,0,8.2,2,k),caja(10.5,.5,2.1,0,10.3,2,k));
  for(const s of[-1,1]){L.push(caja(3,13.5,3,s*4.6,6.75,1.8,w),caja(3.4,.4,3.4,s*4.6,10.3,1.8,k),caja(3.4,.4,3.4,s*4.6,13.6,1.8,k));for(const [a,b,c,d] of[[0,1.54,1,.1],[0,-1.54,1,.1],[1.54,0,.1,1],[-1.54,0,.1,1]])L.push(caja(c,1.9,d,s*4.6+a,12,1.8+b,'#2a1a16'));const cu=new T.SphereGeometry(1.5,16,8,0,6.3,0,1.6);cu.scale(1,1.15,1);cu.translate(s*4.6,13.7,1.8);L.push(tinta(cu,'#d9a02f'),caja(.12,1.4,.12,s*4.6,16,1.8,'#3a2a20'),caja(.7,.12,.12,s*4.6,16.2,1.8,'#3a2a20'))}
  L.push(caja(2.9,4.6,.3,0,2.7,2.8,k),caja(2.2,4,.4,0,2.4,2.8,'#4a2614'));B.push(caja(1.5,1.5,.3,0,7,2.75));for(let i=-2;i<=1;i++)for(const s of[-1,1])B.push(caja(.12,2.4,1.1,s*4.5,5,-6+i*4));
  const cu=new T.SphereGeometry(3.4,24,10,0,6.3,0,1.6);cu.translate(0,8.4,-10);L.push(tinta(cu,'#d9a02f'));
  const M=new T.Matrix4().makeRotationY(ry).setPosition(x,y,z);L.forEach(g=>{uvM(g,.2);g.applyMatrix4(M);muros.push(g)});B.forEach(g=>{g.applyMatrix4(M);luces.push(g)});const q=V3(0,0,-6).applyMatrix4(M);poner({x:q.x,z:q.z,hw:5.6,hd:9.6,c:Math.cos(ry),s:Math.sin(ry),caja:1},16);casas.push({x:q.x,z:q.z,r:13});oscurecer(q.x,q.z,13,.6)}
 // casas a los lados de las calles
 for(const cm of caminos)for(let i=4;i<cm.pts.length-4;i+=3)for(const s of[1,-1]){const p=cm.pts[i],q=cm.pts[i+2],D=Math.hypot(p.x-PUEBLO.x,p.z-PUEBLO.z);if(D>74||D<13||!/Real|Lodo/.test(cm.n))continue;const tx=q.x-p.x,tz=q.z-p.z,l=Math.hypot(tx,tz),nx=-tz/l*s,nz=tx/l*s,w=6.5+rnd()*4,d=6+rnd()*2,o=6.3+d/2,x=p.x+nx*o,z=p.z+nz*o;
  if(casas.some(c=>Math.hypot(c.x-x,c.z-z)<c.r+Math.hypot(w,d)/2-1.2))continue;let ok=1;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if(bil(RDT,x+a*w/2,z+b*w/2)<5)ok=0;if(!ok)continue;
  const nom=rnd()<.6&&ni<nombres.length?nombres[ni++]:'';casa(x,z,Math.atan2(-nx,-nz),w,d,3.4+rnd()*1.3,cols[rnd()*cols.length|0],rnd()<.55,nom)}
 for(const [gs,m,s] of[[muros,mMuro,1],[tejas,mTeja,1],[luces,mLuz,0]]){const q=new T.Mesh(unir(gs),m);q.castShadow=!!s;q.receiveShadow=true;scene.add(q)}
 // papel picado sobre la calle
 {const gs=[],cu=[],pc=['#e8336d','#ffc234','#1fa08c','#7a3fb0','#f0652f','#fff1d6'];for(const cm of caminos)for(let i=10;i<cm.pts.length-6;i+=9){const p=cm.pts[i],q=cm.pts[i+2],D=Math.hypot(p.x-PUEBLO.x,p.z-PUEBLO.z);if(D>62||D<8)continue;const tx=q.x-p.x,tz=q.z-p.z,l=Math.hypot(tx,tz),nx=-tz/l,nz=tx/l,y=hAt(p.x,p.z)+5.1;let a=null;
   for(let k=-12;k<=12;k++){const t=k/12,v=V3(p.x+nx*t*6.4,y-.85*(1-t*t),p.z+nz*t*6.4);if(a)cu.push(tubo(a,v,.012,.012,3,'#2a1a16'));a=v;if(k<12&&k>-12){const g=new T.PlaneGeometry(.46,.56);g.translate(0,-.29,0);g.rotateY(Math.atan2(nx,nz)-Math.PI/2);g.translate(v.x,v.y,v.z);gs.push(tinta(g,pc[(k+i+24)%6]))}}}
  const t=texHoja(64,80,(g)=>{g.fillStyle='#fff';g.fillRect(0,0,64,68);for(let i=0;i<8;i++){g.beginPath();g.arc(4+i*8,68,4,0,7);g.fill()}g.globalCompositeOperation='destination-out';for(const[x,y,r]of[[32,30,9],[14,16,5],[50,16,5],[14,46,5],[50,46,5],[32,54,4],[32,10,4]]){g.beginPath();g.arc(x,y,r,0,7);g.fill()}});
  banderas=new T.Mesh(unir(gs),lit(new T.MeshStandardMaterial({map:t,alphaTest:.5,side:T.DoubleSide,vertexColors:true,roughness:.8}),{sss:1.3,id:'pp',vb:'vec3 transformed=position;transformed.x+=.1*(1.-uv.y)*sin(uT*2.6+position.x*1.7+position.z);transformed.z+=.1*(1.-uv.y)*sin(uT*2.1+position.z*1.9);'}));banderas.receiveShadow=true;scene.add(banderas);const c=new T.Mesh(unir(cu),mCuerda);scene.add(c)}
 // señales en cruces
 const senal=(ci,f,lado,a,b)=>{const pt=caminos[ci].pts,i=Math.round(f*(pt.length-1)),p=pt[i],q=pt[Math.min(i+3,pt.length-1)],o=pt[Math.max(i-3,0)],tx=q.x-o.x,tz=q.z-o.z,l=Math.hypot(tx,tz),x=p.x-tz/l*6.3*lado,z=p.z+tx/l*6.3*lado,y=hAt(x,z),ry=Math.atan2(-tx,-tz);
  const post=new T.Mesh(unir([caja(.1,3.1,.1,-.95,1.5,-.06,'#8a8478'),caja(.1,3.1,.1,.95,1.5,-.06,'#8a8478'),caja(2.7,1.15,.05,0,2.45,-.03,'#77736a')]),mPoste);post.position.set(x,y,z);post.rotation.y=ry;post.castShadow=true;scene.add(post);const v=V3(0,2.45,.01).applyAxisAngle(V3(0,1,0),ry);plano(letrero(a,b,2.6,1.05,'#0d5c3f','#fff','#fff'),2.6,1.05,x+v.x,y+v.y,z+v.z,ry);poner({x,z,r:.5,b:1})};
 senal(1,.12,1,'Brecha del Lodo','Vado a 60 m');senal(0,.045,1,'La Laguna','Derecho 400 m');senal(0,.17,1,'Vado Hondo','No cruce con corriente');senal(0,.4,1,'La Sierra','Curvas y piedra suelta');senal(2,.03,1,'Mirador','Subida pesada, meta 4x4');senal(3,.03,1,'Dunas','Baje aire a las llantas');senal(0,.955,-1,'Dunas','Derecho 500 m');senal(1,.9,1,'Sierra Alta','Ganado suelto');const cn=n=>caminos.findIndex(c=>c.n==n);senal(cn('La Laguna'),.55,1,'La Laguna','Prohibido pescar con dinamita');for(const[n,t]of[['La Mina','Propiedad privada'],['La Pista','No despegar'],['El Yonke','Compramos chatarra'],['El Tazón','Bajo su riesgo'],['Piedras Pintadas','No rayar'],['El Rancho','Cierre la puerta'],['El Panteón','Velocidad máxima, difunto'],['El Taller','Se fía mañana'],['La Cochera','Trocas en venta'],['El Baile','Hoy toca la Brechera']])senal(cn(n),.18,1,n,t)}
const mCuerda=new T.MeshStandardMaterial({vertexColors:true}),mPoste=nitido(new T.MeshStandardMaterial({vertexColors:true,roughness:.6,metalness:.4}));
