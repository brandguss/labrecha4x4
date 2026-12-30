/* ───────── La Pasadita: tiendita de carretera, cadena inventada para el juego ─────────
   x, z, giro: el frente siempre mira al camino. Las dos primeras están una frente a la otra, como debe ser. */
const TIENDAS=[[94,361,-1],[66,379,2.14],[-244,199,2.13],[511,-114,-2.47],[866,516,1.5],[94,1001,2.01],[-985,873,-2.3],[357,-433,.31],[50,-360,-2.73],[-885,-59,.26]].map(([x,z,ry])=>({x,z,ry,fx:x+Math.sin(ry)*5,fz:z+Math.cos(ry)*5}));
function aplanaTiendas(){for(const t of TIENDAS){const X=t.x+Math.sin(t.ry)*2,Z=t.z+Math.cos(t.ry)*2;let s=0,n=0;porCelda(X,Z,14,(k,x,z)=>{if(Math.hypot(x,z)<14){s+=H[k];n++}});const h=s/n;porCelda(X,Z,28,(k,x,z)=>{const d=Math.hypot(x,z);H[k]=lerp(h,H[k],sstep(14,28,d));if(d<15)ZL[k]=2})}}
function hacerTiendas(){
 /* fondo con anaqueles y refrigeradores: productos inventados, sin marcas */
 const cs=['#c8452e','#e0a23a','#2f7d6d','#3a5f94','#efe6d2','#8a3f63','#6c8f3c','#d97b3a'],tF=texLienzo(1024,256,(g,w,h)=>{g.fillStyle='#e8e4d8';g.fillRect(0,0,w,h);const r=(a,b)=>a+rnd()*(b-a);
  for(let c=0;c<5;c++){const x=14+c*112;g.fillStyle='#1d2427';g.fillRect(x,22,104,226);g.fillStyle='#cfe4e6';g.fillRect(x+5,27,94,216);for(let f=0;f<5;f++){g.fillStyle='#8d9da0';g.fillRect(x+5,66+f*43,94,3);for(let i=0;i<9;i++){g.fillStyle=cs[(c*3+f*2+(i>>1))%8];const bh=r(23,31);g.fillRect(x+8+i*10,66+f*43-bh,7,bh);g.fillStyle='#ffffff99';g.fillRect(x+9+i*10,66+f*43-bh*.6,5,5)}}g.fillStyle='#ffffff30';g.fillRect(x+12,30,14,210);g.fillStyle='#3c4649';g.fillRect(x+97,110,4,60)}
  for(let f=0;f<5;f++){g.fillStyle='#9b8f7a';g.fillRect(590,66+f*43,420,4);for(let x=594;x<1000;){const a=r(12,24),b=r(18,33);g.fillStyle=cs[rnd()*8|0];g.fillRect(x,66+f*43-b,a,b);g.fillStyle='#fff8';g.fillRect(x+2,66+f*43-b*.7,a-4,b*.25);x+=a+1.5}g.fillStyle='#e0a23a';for(let x=600;x<1000;x+=46)g.fillRect(x,71+f*43,20,8)}});
 const mF=new T.MeshStandardMaterial({map:tF,roughness:.7,emissive:'#fff',emissiveMap:tF,emissiveIntensity:.42}),mV=new T.MeshStandardMaterial({color:'#a8c4c4',roughness:.06,metalness:.1,transparent:true,opacity:.2,depthWrite:false}),mL=letrero('La Pasadita','',8.6,1.05,'#17544f','#ffe9c4','#e98a4b'),m24=letrero('24 h','(casi siempre)',2.1,1.5,'#17544f','#ffe9c4','#e98a4b'),mP=letrero('Café de olla $35','Tenemos 4 cajas. Abrimos una.',2.5,1.5,'#efe6d2','#17544f','#e98a4b');
 TIENDAS.forEach((t,i)=>{const l=new Lote(t.x,t.z,t.ry),W=12,z0=-6.6,z1=1,zm=(z0+z1)/2,D=z1-z0,h=3.3,K='#e6dfcd';
  l.a('concreto',B3(W+1.2,1.3,D+2.6,0,-.53,zm+.7));l.piso(0,zm+.7,W+1.2,D+2.6,.12);/* estacionamiento pegado al terreno */const pega=(w,d,x,z,y)=>{const g=new T.PlaneGeometry(w,d,Math.ceil(w/.75),Math.ceil(d/.75));g.rotateX(-Math.PI/2);g.translate(x,0,z);const p=g.attributes.position;for(let q=0;q<p.count;q++){const v=l.w(p.getX(q),p.getZ(q));p.setY(q,hAt(v.x,v.z)-l.y+y)}g.computeVertexNormals();return g};l.a('concreto',pega(15,8.6,0,6.4,.07));
  l.a(K,B3(W,h,.22,0,h/2+.1,z0),B3(.22,h,D,-W/2,h/2+.1,zm),B3(.22,h,D,W/2,h/2+.1,zm));l.a('#b9b2a2',B3(W,.18,D,0,h+.1,zm));l.a('#c9c4b6',B3(W-.3,.03,D-.3,0,.135,zm));
  l.a('#17544f',B3(W+.5,1.15,.5,0,h+.35,z1+.12),B3(.4,1.15,D,-W/2-.05,h+.35,zm),B3(.4,1.15,D,W/2+.05,h+.35,zm),B3(W+.5,1.15,.4,0,h+.35,z0));l.a('#e98a4b',B3(W+.56,.12,.56,0,h-.18,z1+.12));
  /* frente: marcos, vidrio y puerta abierta */
  for(const x of[-5.9,-3.45,-1.05,1.05,3.45,5.9])l.a('#2a3033',B3(.1,2.95,.12,x,1.6,z1));for(const s of[-1,1]){l.a('#2a3033',B3(4.85,.1,.12,s*3.48,.2,z1),B3(4.85,.1,.12,s*3.48,3.02,z1));l.solido(s*3.48,z1,4.9,.2);const v=l.w(s*3.48,z1),q=new T.Mesh(new T.PlaneGeometry(4.8,2.8),mV);q.position.set(v.x,l.y+1.6,v.z);q.rotation.y=t.ry;q.renderOrder=3;scene.add(q)}
  l.solido(0,z0,W,.3);l.solido(-W/2,zm,.3,D);l.solido(W/2,zm,.3,D);
  /* adentro: góndolas, mostrador con cuatro cajas y una sola prendida */
  for(const x of[-3.6,-1.2]){l.a('#8d8779',B3(.7,1.35,3.4,x,.8,-3));for(let f=0;f<3;f++)for(let k=0;k<20;k++)for(const s of[-1,1])l.a(cs[((k/3|0)*3+f*5+i+s)%8],B3(.16,.2+(k%4)*.025,.12,x+s*.3,.36+f*.42,-4.6+k*.168));l.solido(x,-3,1,3.5)}
  l.a('#17544f',B3(.75,1,4.6,3.4,.62,-2.6));l.a('#d8cfba',B3(.9,.06,4.8,3.4,1.15,-2.6));l.solido(3.4,-2.6,.9,4.8);for(let k=0;k<4;k++){const z=-4.3+k*1.15;l.a('#22282b',rbox(.34,.3,.34,3.45,1.36,z,.03),B3(.05,.34,.4,3.3,1.72,z));if(k==1)l.luz('#bff5d8',B3(.01,.28,.34,3.27,1.72,z));else l.a('#a3182f',B3(.02,.12,.3,3.02,1.25,z))}
  l.a('#5a4632',B3(.8,1,1.6,-5.3,.62,-.4));l.a('#2a3033',cil(.17,.42,-5.3,1.36,-.7),cil(.17,.42,-5.3,1.36,-.2));l.solido(-5.3,-.4,.9,1.7);
  for(const x of[-3.4,0,3.4])l.luz('#fff3da',B3(1.9,.04,.2,x,h-.02,-3.2));l.luz('#fff3da',B3(W-.6,.05,.12,0,h-.27,z1+.3));
  /* banqueta: hielera, garrafones, bote y topes */
  l.a('#dfe6e6',rbox(1.7,1.05,.8,-4.3,.68,1.75,.05));l.a('#3a5f94',B3(1.4,.3,.02,-4.3,.75,2.16));l.solido(-4.3,1.75,1.8,.9);for(let k=0;k<5;k++)l.a('#6fa3bd',cil(.14,.42,4.1+k*.33,.35,1.65,'y',12));l.solido(4.8,1.65,1.8,.5);l.a('#2a3033',cil(.24,.8,2.3,.55,1.65,'y',12));l.poste(2.3,1.65,.26);
  for(const x of[-4.6,-1.6,1.6,4.6])l.a('#d8a63a',B3(1.7,.3,.2,x,.06,3));for(const x of[-6.2,-3.1,0,3.1,6.2])l.a('#d9d5c8',pega(.1,4.4,x,5.3,.085));
  l.rot(mL,8.6,1.05,0,h+.36,z1+.39);l.rot(mF,W-.3,3,0,1.65,z0+.13);l.rot(mP,1.9,1.14,-4.7,2.2,z1+.08);
  /* poste con anuncio */
  l.a('acero',tubo(V3(7.6,-.6,8.6),V3(7.6,6.3,8.6),.11,.11,10));l.a('#17544f',B3(.2,1.6,2.2,7.6,6,8.6));l.poste(7.6,8.6,.18);for(const s of[-1,1])l.rot(m24,2.1,1.5,7.6+s*.12,6,8.6,s*Math.PI/2);
  l.fin();gente(l,4.6,-3.1,1,.01,0);if(i%2)parada(l,[7,4,1][i%3],i%3,-6.1,5.4,Math.PI)})}
/* lo que se vende; los efectos son chicos para que no rompan la economía */
const lonche=guarda.get('lonche',{torta:0,dia:0});let tCafe=0,enTienda=-1;
const CAJA=['Hay cuatro cajas. Adivina cuántas están abiertas.','«Permítame tantito, ahorita le cobro».','«No hay sistema, joven. Ah no, ya volvió».','«¿Encontró todo lo que buscaba?».','El de la caja anda acomodando refrescos.','«¿No trae cambio?».'];
function abreTienda(){if(ac){const t=ac.currentTime;tono(t,880,.35,.06,'sine');tono(t+.22,659,.5,.06,'sine')}pintaTienda(CAJA[Math.random()*CAJA.length|0])}
function pintaTienda(txt){const d=dan(),paga=(p,f)=>()=>{if(pesos<p){pintaTienda('Te falta feria. Aquí no fían.');return}gana(-p);tin();pintaTienda(f())};
 ventana({t:'La Pasadita',s:txt,x:'Salir',b:[
  {n:'Café de olla, $35',s:tCafe>0?'Ya traes uno, tranquilo':'Bien despierto: la troca jala 8% más por 3 minutos',no:tCafe>0,queda:1,f:paga(35,()=>{tCafe=180;return'Está hirviendo. Cuidado con los topes.'})},
  {n:'Burrito de deshebrada, $60',s:lonche.torta?'Ya llevas uno para el camino':'Con hambre no se trabaja: tu siguiente entrega paga 10% más',no:!!lonche.torta,queda:1,f:paga(60,()=>{lonche.torta=1;guarda.set('lonche',lonche);return'Calentado en el micro, como debe ser.'})},
  {n:'Garrafa de gasolina, $280',s:gaso>.97?'Traes el tanque lleno':`Un cuarto de tanque. Traes ${Math.round(gaso*100)}%`,no:gaso>.97,queda:1,f:paga(280,()=>{gaso=Math.min(1,gaso+.25);return'La gasolina, al tanque. El embudo se regresa.'})},
  {n:'Cinta gris, $190',s:d<.02?'Tu troca no trae nada roto':'Lo arregla todo: quita hasta 10 puntos de daño',no:d<.02,queda:1,f:paga(190,()=>{const n=Math.max(0,d-.1);dano[troca]=n;guarda.set('dano',dano);return'Quedó mejor que de agencia. Casi.'})},
  {n:'Redondear por $5',s:'Una buena obra al día: 2 de reputación',no:lonche.dia==new Date().toDateString(),queda:1,f:paga(5,()=>{lonche.dia=new Date().toDateString();guarda.set('lonche',lonche);subeRep(2);return'«Muchas gracias, que tenga buen camino».'})}]})}
function pasoTienda(q,p){enTienda=q&&!carrera?TIENDAS.findIndex(t=>Math.hypot(t.fx-p.x,t.fz-p.z)<(aPie?9:11)):-1;$('bTienda').hidden=enTienda<0}
