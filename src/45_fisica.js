/* ───────── Física: cuerpo rígido con cuatro suspensiones y llantas con deslizamiento ───────── */
const suelo={};let bajoA=guarda.get('aire',0);/* llantas con poco aire: agarran en arena, estorban en pavimento */
function superficie(x,z,h){// agarre, resistencia al rodar, tipo
 const rd=bil(RDT,x,z),du=dunaM(x,z),pu=Math.hypot(x-PUEBLO.x,z-PUEBLO.z);
 if(pu<74&&rd<6){suelo.mu=1.05-.2*cl.moj;suelo.rr=.014;suelo.t='piedra';return suelo}
 if(rd<4.3&&ASF[idx(Math.round(x/CEL+N/2),Math.round(z/CEL+N/2))]){suelo.mu=1.14-.2*cl.moj;suelo.rr=.011;suelo.t='asfalto';return suelo}
 if(h>.05&&Math.max(Math.abs(x),Math.abs(z))>600){if(wNev(x,z)*sstep(58,86,h)>.45){suelo.mu=.56;suelo.rr=.05;suelo.t='nieve';return suelo}if(wSal(x,z)>.5){suelo.mu=1.02-.25*cl.moj;suelo.rr=.015;suelo.t='sal';return suelo}if(dz_(ZV,x,z)<380){suelo.mu=rd<5?.94:.74;suelo.rr=.03;suelo.t='ceniza';return suelo}if(costa(x,z)>1100&&rd>4){suelo.mu=.7;suelo.rr=.06;suelo.t='arena';return suelo}if(wCie(x,z)>.5&&rd>4&&h<1){suelo.mu=.52;suelo.rr=.11;suelo.t='lodo';return suelo}}
 if(h<.05){suelo.mu=.72;suelo.rr=.05;suelo.t='agua';return suelo}
 const lodo=Math.max(manchaLodo(x,z)*(1-du)*sstep(95,115,pu)*sstep(48,30,h)*(rd<7.5?1:.35),sstep(1.2,.1,h)*.8);
 if(lodo>.35){suelo.mu=lerp(.9,.5,lodo);suelo.rr=.03+.09*lodo;suelo.t='lodo';return suelo}
 if(du>.4){suelo.mu=.68;suelo.rr=.07;suelo.t='arena';return suelo}
 const mj=cl.moj;suelo.mu=(rd<5?.98:.86)-.27*mj;suelo.rr=(rd<5?.022:.05)+.03*mj;suelo.t=mj>.42?'lodo':'tierra';return suelo}
class Auto{constructor(m){this.g=m;this.p=V3(0,0,0);this.v=V3(0,0,0);this.w=V3(0,0,0);this.q=new T.Quaternion();this.x4=false;this.dir=0;this.gas=0;this.fr=0;this.mano=0;this.mar=1;this.rpm=800;this.agua=0;this.lodo=0;this.aire=0;this.cambio=0;
  const d=m.userData.d,F=d.wb/2+d.z0,B=-d.wb/2+d.z0;this.d=d;this.r=[0,1,2,3].map(i=>({a:V3((i%2?-1:1)*d.tw/2,.12,i<2?F:B),om:0,gi:0,c:.12,cp:.12,toca:0,pat:0,t:'tierra',P:V3(0,0,0),lat:0}));
  const[hw,e,r]=m.userData.caja,al=m.userData.al;this.esq=[];for(const x of[-hw,hw])for(const z of[r,e]){this.esq.push(V3(x,-.2+Math.max(0,d.lift*.8),z));this.esq.push(V3(x*.85,al,clamp(z,-1.2,.4)))}this.e=e;this.b=r;this.I=V3(d.m*1.55,d.m*1.8,d.m*.62)}
 paso(dt){const d=this.d,m=d.m,q=this.q,up=V3(0,1,0).applyQuaternion(q),fw=V3(0,0,1).applyQuaternion(q),iz=V3(1,0,0).applyQuaternion(q),Fz=V3(0,-9.81*m,0),To=V3(0,0,0);const vl=this.v.dot(fw);
  const mot=[0,1,2,3].filter(i=>this.x4||i>1),omM=mot.reduce((s,i)=>s+this.r[i].om,0)/mot.length;
  const REL=[-3.5,0,3.6,2.15,1.42,1.02,.8],rel=REL[this.mar+1]*4.4;this.rpm=lerp(this.rpm,clamp(Math.abs(omM*rel)*9.55,850,6200),clamp(dt*14));
  const rv=Math.abs(vl/d.R*rel)*9.55;this.cambio-=dt;if(AJ.trans=='auto'&&this.mar>0&&this.cambio<0){if(this.rpm>4700&&rv>3300&&this.mar<5){this.mar++;this.cambio=.5}else if(rv<1900&&this.mar>1){this.mar--;this.cambio=.5}}
  const cur=clamp(.62+.6*Math.sin(clamp(this.rpm/5600)*2.7),.3,1.15)*(this.rpm>5900?0:1),par=this.gas*(this.pot??1)*390*d.tor*(m/1500)*cur*rel*.85*(this.x4?1.18:1)*(this.cambio>.25?.35:1)*(this.ahogo>0?.15:1)*(AJ.estilo=='real'?1:1/(1+Math.max(0,mot.reduce((s,i)=>s+this.r[i].pat,0)/mot.length-1.3)*.55));
  // las llantas apuntan solo hasta donde muerden; pasarse nada más frena
  const der=Math.abs(vl)>3?Math.atan2(this.v.dot(iz)+this.w.dot(up)*d.wb*.5,Math.abs(vl)):0,dE=Math.abs(vl)>3?clamp(this.dir,der-.17,der+.17):this.dir;
  const c0=V3(0,0,0),t1=V3(0,0,0),n=V3(0,0,0),vc=V3(0,0,0),R=V3(0,0,0),f=V3(0,0,0),s=V3(0,0,0),fz=V3(0,0,0);let tocan=0,prof=0;
  for(let i=0;i<4;i++){const r=this.r[i];c0.copy(r.a).applyQuaternion(q).add(this.p);const g=hAt(c0.x,c0.z);nAt(c0.x,c0.z,n);const den=Math.max(.35,up.dot(n)),dist=(c0.y-g)*n.y/den,L=.5+d.R;const Lg=d.largo||1;
   let c=clamp(L-dist,0,.42*Lg);const vs=(c-r.cp)/dt;r.cp=c;r.c=c;r.toca=0;const steer=i<2?dE:0;
   const k=m*9.81/4/.125;let par1=(mot.includes(i)?par/mot.length:0);
   // diferencial con algo de autoblocante
   if(mot.includes(i))par1+=clamp((omM-r.om)*(this.x4?230:60),-1100,1100);
   let fren=this.fr*2600*(m/1500)*(i<2?1.15:.8)+(this.mano&&i>1?3600:0);
   if(c>0){r.toca=1;tocan++;const carga=clamp(k*c+(c>.34*Lg?(c-.34*Lg)*k*7:0)+clamp(vs,-3,3)*m*(vs>0?1.9:2.6)*Lg,0,m*32);
    R.copy(c0).addScaledVector(up,-dist).sub(this.p);r.P.copy(R).add(this.p);vc.copy(this.w).cross(R).add(this.v);
    f.copy(fw).multiplyScalar(Math.cos(steer)).addScaledVector(iz,Math.sin(steer));f.addScaledVector(n,-f.dot(n)).normalize();s.crossVectors(n,f);
    const su=superficie(r.P.x,r.P.z,g);if(d.goma==1){if(su.t=='lodo'){su.mu+=.24;su.rr*=.6}else if(su.t=='piedra'||su.t=='asfalto')su.mu-=.06}else if(d.goma==2){su.mu+=su.t=='piedra'||su.t=='asfalto'?.14:su.t=='lodo'?-.14:.0}if(bajoA){if(su.t=='arena'){su.mu+=.2;su.rr*=.5}else if(su.t=='lodo'||su.t=='nieve')su.mu+=.08;else if(su.t=='asfalto'||su.t=='piedra'||su.t=='sal'){su.mu-=.14;su.rr*=2.6}}r.t=su.t;r.mu=su.mu*d.mu;const vL=vc.dot(f),vS=vc.dot(s);if(g<0)prof=Math.max(prof,-g);
    let fx=(r.om*d.R-vL)*m*4,fy=-vS*m*8.5;const mx=su.mu*d.mu*carga*1.2,mg=Math.hypot(fx,fy);r.pat=Math.abs(r.om*d.R-vL);r.lat=Math.abs(vS);
    if(mg>mx){const e=mx*(1-.14*clamp((mg/mx-1)*.05));fx*=e/mg;fy*=e/mg}
    r.om+=(par1-fx*d.R)/(5.5*m/1500)*dt;const df=fren/(5.5*m/1500)*dt;r.om=Math.abs(r.om)<df?0:r.om-Math.sign(r.om)*df;
    const rod=-Math.sign(vL)*Math.min(Math.abs(vL)*2,1)*su.rr*carga;
    fz.copy(n).multiplyScalar(carga);Fz.add(fz);To.add(t1.copy(R).cross(fz));
    fz.copy(f).multiplyScalar(fx+rod).addScaledVector(s,fy);Fz.add(fz);R.addScaledVector(up,.32);To.add(t1.copy(R).cross(fz));// punto alto: evita volcaduras tontas
   }else{r.om+=par1/(5.5*m/1500)*dt;const df=(fren+20)/(5.5*m/1500)*dt;r.om=Math.abs(r.om)<df?0:r.om-Math.sign(r.om)*df;r.pat=0;r.t='';r.lat=0}
   r.om=clamp(r.om,-110,110);r.gi+=r.om*dt}
  // carrocería contra el suelo
  for(const e of this.esq){c0.copy(e).applyQuaternion(q);R.copy(c0);c0.add(this.p);const g=hAt(c0.x,c0.z),pe=g-c0.y;if(pe>0){nAt(c0.x,c0.z,n);vc.copy(this.w).cross(R).add(this.v);const vn=vc.dot(n),N0=clamp(pe*m*130-vn*m*5,0,m*70);vc.addScaledVector(n,-vn);const l=vc.length();fz.copy(n).multiplyScalar(N0);if(l>.01)fz.addScaledVector(vc,-Math.min(.45*N0,l*m*3)/l);Fz.add(fz);To.add(t1.copy(R).cross(fz))}}
  if(this.peso){/* la carga pesada hunde la parte de atrás */fz.set(0,-9.81*m*this.peso,0);Fz.add(fz);R.set(0,0,this.d.tail*.45).applyQuaternion(q);To.add(t1.copy(R).cross(fz))}
  // agua y aire
  this.agua=prof;const v=this.v.length();if(prof>.05)Fz.addScaledVector(this.v,-m*(.25+.11*v)*Math.min(prof,1.4));Fz.addScaledVector(this.v,-(.75*v+4)*(m/1500));
  // la carrocería sigue al volante: gira lo que pide la dirección hasta donde dé el agarre
  if(tocan>1){const wy=this.w.dot(up),mu=(this.r[0].mu+this.r[1].mu)/2||.9,cap=mu*AJ.agarre/Math.max(2,Math.abs(vl)),me=clamp(vl*Math.tan(this.dir)/d.wb,-cap,cap),k=(this.mano?2:AJ.asist)*tocan/4;this.w.addScaledVector(up,(me-wy)*Math.min(1,k*dt));
   // y no pierde vuelo por arrastrar las llantas de adelante
   if(!this.mano&&Math.abs(vl)>1){const lat=this.v.dot(iz),q=Math.min(1,AJ.asist*.5*mu*dt);this.v.addScaledVector(iz,-lat*q);this.v.addScaledVector(fw,Math.sign(vl)*Math.abs(lat)*q*.35)}}
  this.aire=tocan?0:this.aire+dt;
  /* tirón del winch en la nariz */
  if(this.jala){const j=this.jala;R.set(0,.02,d.nose-.05).applyQuaternion(q);f.set(j.x,j.y,j.z).sub(this.p).sub(R);const D=f.length()||1;f.divideScalar(D);const e=D-j.L;if(e>0){vc.copy(this.w).cross(R).add(this.v);fz.copy(f).multiplyScalar(Math.max(0,Math.min(e*m*5.5,m*12.5)-vc.dot(f)*m*3));Fz.add(fz);R.multiplyScalar(.45);To.add(t1.copy(R).cross(fz))}}
  this.v.addScaledVector(Fz,dt/m);t1.copy(To).applyQuaternion(R0.copy(q).invert());t1.set(t1.x/this.I.x,t1.y/this.I.y,t1.z/this.I.z).applyQuaternion(q);this.w.addScaledVector(t1,dt);
  this.w.multiplyScalar(1-dt*(tocan?.9:.5));if(!tocan)this.w.addScaledVector(t1.crossVectors(up,V3(0,1,0)),dt*1.6);
  // quieta: no se resbala sola
  if(v<.5&&!this.gas&&tocan>2&&!this.jala){this.v.multiplyScalar(1-dt*12);this.w.multiplyScalar(1-dt*6)}
  this.p.addScaledVector(this.v,dt);const wl=this.w.length();if(wl>1e-5){R0.setFromAxisAngle(t1.copy(this.w).divideScalar(wl),wl*dt);this.q.premultiply(R0).normalize()}}
 choca(){// árboles, piedras y casas
  const fw=V3(0,0,1).applyQuaternion(this.q);const rC=Math.min(.92,this.g.userData.hw*.95);let golpe=0;for(const o of[this.e-rC,(this.e+this.b)/2,this.b+rC]){const x=this.p.x+fw.x*o,z=this.p.z+fw.z*o,l=obst.get(celdaO(x,z)),vec=l?[l]:[];for(const[a,b]of[[4,0],[-4,0],[0,4],[0,-4]]){const k=obst.get(celdaO(x+a,z+b));if(k&&!vec.includes(k))vec.push(k)}
   vec.push(traf.filter(t=>t.o2&&Math.abs(t.o.x-x)<9&&Math.abs(t.o.z-z)<9).flatMap(t=>[t.o,t.o2]));for(const li of vec)for(const c of li){let nx,nz,pe;const R=rC;if(c.caja){const dx=x-c.x,dz=z-c.z,lx=dx*c.c-dz*c.s,lz=dx*c.s+dz*c.c,qx=clamp(lx,-c.hw,c.hw),qz=clamp(lz,-c.hd,c.hd);let ex=lx-qx,ez=lz-qz,D=Math.hypot(ex,ez);if(D>R)continue;if(D<1e-3){ex=c.hw-Math.abs(lx)<c.hd-Math.abs(lz)?Math.sign(lx):0;ez=ex?0:Math.sign(lz);D=1;pe=R+Math.min(c.hw-Math.abs(lx),c.hd-Math.abs(lz))}else pe=R-D;ex/=D;ez/=D;nx=ex*c.c+ez*c.s;nz=-ex*c.s+ez*c.c}
    else{const dx=x-c.x,dz=z-c.z,D=Math.hypot(dx,dz)||.01;if(D>R+c.r)continue;if(c.off)continue;if(!c.b&&this.p.y-.26-this.d.R*.4>hAt(c.x,c.z)+c.r*.7)continue;pe=R+c.r-D;nx=dx/D;nz=dz/D}
    this.p.x+=nx*pe;this.p.z+=nz*pe;const vn=this.v.x*nx+this.v.z*nz;if(vn<0){golpe=Math.max(golpe,-vn);this.v.x-=nx*vn*1.25;this.v.z-=nz*vn*1.25;this.w.y+=clamp((fw.z*nx-fw.x*nz)*o*-vn*.16,-1.2,1.2)*1}}}
  return golpe}
 dibuja(){const g=this.g;g.position.copy(this.p);g.quaternion.copy(this.q);this.r.forEach((r,i)=>{const w=g.userData.ru[i];w.h.position.y=lerp(w.h.position.y,r.a.y-.5+r.c,.6);w.h.rotation.y=i<2?this.dir:0;w.sp.rotation.x=r.gi});g.userData.pint.userData.uL.value=this.lodo}
 pon(x,z,ang){this.q.setFromAxisAngle(V3(0,1,0),ang);const n=nAt(x,z,V3(0,0,0));R0.setFromUnitVectors(V3(0,1,0),n);this.q.premultiply(R0);this.p.set(x,hAt(x,z)+this.d.R+.42,z);this.v.set(0,0,0);this.w.set(0,0,0);this.mar=1;this.r.forEach(r=>{r.om=0;r.cp=.1})}}
const R0=new T.Quaternion();
