import{NodeIO}from'@gltf-transform/core';import{ALL_EXTENSIONS}from'@gltf-transform/extensions';import{MeshoptDecoder}from'meshoptimizer';import fs from'fs';
await MeshoptDecoder.ready;const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder});
for(const f of fs.readdirSync('originales').filter(f=>f.endsWith('.glb'))){const d=await io.read('originales/'+f),n=f.replace(/^\d+_|^ck_|\.glb$/g,''),node=d.getRoot().listNodes().find(n=>n.getMesh()),m=node.getWorldMatrix(),p=node.getMesh().listPrimitives()[0];
 const P=p.getAttribute('POSITION'),N=p.getAttribute('NORMAL'),U=p.getAttribute('TEXCOORD_0'),I=p.getIndices(),c=P.getCount(),a=new Float32Array(c*8),t=[];
 for(let i=0;i<c;i++){P.getElement(i,t);const[x,y,z]=t;for(let k=0;k<3;k++)a[i*8+k]=m[k]*x+m[4+k]*y+m[8+k]*z+m[12+k];if(N){N.getElement(i,t);a.set(t.slice(0,3),i*8+3)}U.getElement(i,t);a.set(t.slice(0,2),i*8+6)}
 fs.writeFileSync(n+'.v',Buffer.from(a.buffer));fs.writeFileSync(n+'.i',Buffer.from(new Uint32Array(I.getArray()).buffer));const M=p.getMaterial();
 for(const[k,x]of[['c',M.getBaseColorTexture()],['n',M.getNormalTexture()],['r',M.getMetallicRoughnessTexture()]])if(x)fs.writeFileSync(n+'.'+k+'.'+x.getMimeType().split('/')[1],Buffer.from(x.getImage()));
 console.log(n,c,I.getCount()/3,!!N,M.getMetallicFactor(),M.getRoughnessFactor(),[M.getBaseColorTexture(),M.getNormalTexture(),M.getMetallicRoughnessTexture()].map(x=>x&&x.getSize()+''))}
