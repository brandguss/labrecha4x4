// Genera los árboles con ez-tree (MIT) y los deja livianos. uso: node arboles/hornea.mjs SALIDA.bin
globalThis.document={createElementNS:()=>({addEventListener(){},removeEventListener(){},set src(v){}}),createElement:()=>({getContext:()=>null})};
import fs from 'fs';import zlib from 'zlib';
const {Tree}=await import('@dgreenheck/ez-tree');
const D={ // nombre: altura final, opciones, hojas: n = copias, lejos = [cuántas, tamaño]
 fresno:{alto:10.5,o:{seed:36330,type:'deciduous',branch:{levels:2,angle:{1:46,2:56},children:{0:9,1:6},force:{direction:{x:0,y:1,z:0},strength:.012},gnarliness:{0:.06,1:.16,2:.18},length:{0:27,1:19,2:10},radius:{0:1.35,1:.62,2:.5},sections:{0:7,1:5,2:3},segments:{0:8,1:5,2:3},start:{1:.5,2:.25},taper:{0:.62,1:.72,2:.8},twist:{0:.1,1:-.05,2:0}},leaves:{type:'ash',billboard:'single',angle:48,count:12,start:.12,size:6.4,sizeVariance:.4}},lejos:[.2,1.95]},
 roble:{alto:9,o:{seed:5120,type:'deciduous',branch:{levels:2,angle:{1:55,2:55},children:{0:8,1:6},force:{direction:{x:0,y:1,z:0},strength:.008},gnarliness:{0:.1,1:.2,2:.2},length:{0:22,1:20,2:11},radius:{0:1.5,1:.66,2:.5},sections:{0:6,1:6,2:3},segments:{0:8,1:5,2:3},start:{1:.5,2:.22},taper:{0:.55,1:.72,2:.8},twist:{0:-.08,1:.06,2:0}},leaves:{type:'oak',billboard:'single',angle:50,count:12,start:.1,size:6,sizeVariance:.4}},lejos:[.2,1.95]},
 mezquite:{alto:5.8,o:{seed:911,type:'deciduous',branch:{levels:2,angle:{1:50,2:52},children:{0:6,1:5},force:{direction:{x:0,y:1,z:0},strength:.01},gnarliness:{0:.22,1:.28,2:.22},length:{0:13,1:14.5,2:8},radius:{0:.95,1:.5,2:.4},sections:{0:5,1:5,2:3},segments:{0:7,1:5,2:3},start:{1:.45,2:.25},taper:{0:.5,1:.72,2:.8},twist:{0:.14,1:-.08,2:0}},leaves:{type:'ash',billboard:'single',angle:46,count:10,start:.1,size:5.2,sizeVariance:.4}},lejos:[.25,1.8]},
 mata:{alto:1.7,o:{seed:77,type:'deciduous',branch:{levels:1,angle:{1:48},children:{0:9},force:{direction:{x:0,y:1,z:0},strength:.01},gnarliness:{0:.1,1:.2},length:{0:1.5,1:7},radius:{0:.3,1:.16},sections:{0:1,1:3},segments:{0:3,1:3},start:{1:0},taper:{0:.5,1:.8},twist:{0:0,1:0}},leaves:{type:'ash',billboard:'single',angle:40,count:5,start:.1,size:5.2,sizeVariance:.4}},lejos:[.25,1.8]},
 pino:{alto:13,o:{seed:4410,type:'evergreen',branch:{levels:1,angle:{1:98},children:{0:64},force:{direction:{x:0,y:1,z:0},strength:-.004},gnarliness:{0:.02,1:.07},length:{0:46,1:14.5},radius:{0:1.05,1:.3},sections:{0:7,1:3},segments:{0:8,1:3},start:{1:.13},taper:{0:.72,1:.8},twist:{0:0,1:0}},leaves:{type:'pine',billboard:'single',angle:26,count:8,start:.06,size:5.6,sizeVariance:.35}},lejos:[.25,1.8]}};
const mez=(a,b)=>{for(const k in b)if(b[k]&&typeof b[k]=='object'&&!Array.isArray(b[k])){a[k]??={};mez(a[k],b[k])}else a[k]=b[k]};
let meta={},bufs=[],off=0;const mete=b=>{const u=Buffer.from(b.buffer,b.byteOffset,b.byteLength),o=off;bufs.push(u);off+=u.length;if(off%4){const r=4-off%4;bufs.push(Buffer.alloc(r));off+=r}return o};
const az=(s=>()=>(s=(s*1664525+1013904223)>>>0)/4294967296)(9);
for(const[n,d]of Object.entries(D)){const t=new Tree();t.loadPreset(d.o.type=='evergreen'?'Pine Medium':'Ash Medium');mez(t.options,d.o);t.generate();
 const B=t.branchesMesh.geometry,L=t.leavesMesh.geometry,bp=B.attributes.position.array,lp=L.attributes.position.array;let top=0;for(let i=1;i<lp.length;i+=3)top=Math.max(top,lp[i]);const e=d.alto/top;
 let c=[0,0,0],m=lp.length/3;for(let i=0;i<m;i++)for(let k=0;k<3;k++)c[k]+=lp[i*3+k]*e/m;let R=0;for(let i=0;i<m;i++)R=Math.max(R,Math.hypot(lp[i*3]*e-c[0],lp[i*3+1]*e-c[1],lp[i*3+2]*e-c[2]));
 const Q=32767/24,q=a=>Int16Array.from(a,v=>Math.round(Math.max(-24,Math.min(24,v))*Q));
 const tr={p:mete(q(bp.map?Array.from(bp,(v,i)=>i%3==1&&v<.01?-.5:v*e):0)),n:mete(Int8Array.from(B.attributes.normal.array,v=>v*127)),u:mete(Int16Array.from(B.attributes.uv.array,(v,i)=>Math.round(v*(i%2?3:1)*1024))),i:mete(Uint16Array.from(B.index.array)),nv:bp.length/3,ni:B.index.count};
 // hojas: normales esféricas y sombra interior, para que la copa se vea llena
 const arma=(quads,esc)=>{const P=[],N=[],U=[],C=[],I=[];for(const h of quads){const o=P.length/3;let x=[0,0,0];for(let k=0;k<4;k++)for(let a=0;a<3;a++)x[a]+=lp[(h*4+k)*3+a]*e/4;
   for(let k=0;k<4;k++){const v=[0,1,2].map(a=>x[a]+(lp[(h*4+k)*3+a]*e-x[a])*esc);P.push(...v);const r=[v[0]-c[0],(v[1]-c[1])*1.15+R*.12,v[2]-c[2]],l=Math.hypot(...r)||1;N.push(...r.map(a=>a/l*127));
     const ej=n=='pino'?Math.hypot(v[0],v[2])/(R*.42*(1.15-v[1]/d.alto)+.3):l/R;C.push(Math.round(255*Math.max(.3,Math.min(1,.28+.66*Math.pow(Math.min(ej,1.1),1.4)+.14*r[1]/l))));U.push(L.attributes.uv.array[(h*4+k)*2]*255,L.attributes.uv.array[(h*4+k)*2+1]*255)}
   const b=L.index.array;const h6=h*6;for(let k=0;k<6;k++)I.push(b[h6+k]-h*4+o)}
  return{p:mete(q(P)),n:mete(Int8Array.from(N)),u:mete(Uint8Array.from(U)),c:mete(Uint8Array.from(C)),i:mete(Uint16Array.from(I)),nv:P.length/3,ni:I.length}};
 const nq=m/4,all=[...Array(nq).keys()],po=all.filter(()=>az()<d.lejos[0]);
 meta[n]={alto:d.alto,r0:+(t.options.branch.radius[0]*e).toFixed(3),tr,ho:arma(all,1),le:arma(po,d.lejos[1])};
 console.log(n,'tronco tris',tr.ni/3,'hojas',nq,'lejos',po.length,'R',R.toFixed(2),'centro',c.map(v=>+v.toFixed(2)))}
const z=zlib.gzipSync(Buffer.concat(bufs),{level:9});fs.writeFileSync(process.argv[2],z);fs.writeFileSync(process.argv[2]+'.json',JSON.stringify(meta));console.log('KB',z.length>>10)
