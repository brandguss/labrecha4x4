import numpy as np,glob,json,io,base64,gzip
from PIL import Image
# n: archivo, largo m, zr, zf, R(rear,front), xi, xo, faros[(x,y)], calaveras[(x,y)], tex, color de pintura, tolerancia
D=[('alacran','dune_buggy_rollcage',3.5,-.684,.703,.25,.33,.65,[(.17,-.02)],[(.42,.09)],1024,(255,125,40)),
('cuadrada','military_open_4x4_jeep',3.95,-.513,.614,.234,.262,.49,[(.23,.057)],[(.36,.02)],1024,(62,105,35)),
('grillo','military_utility_atv',2.15,-.665,.532,.285,.345,.58,[(.29,.145)],[(.3,.06)],1024,(62,78,62)),
('vibora','rock_crawler_tube_buggy',4.2,-.646,.64,.31,.45,.7,[(.16,.03)],[(.36,.08)],1024,(240,205,55)),
('coyote','tactical_camo_4x4_suv',4.75,-.57,.57,.215,.32,.505,[(.29,-.13)],[(.38,-.1)],1024,(62,100,45)),
('jefa','armored_tactical_suv_black',5.3,-.557,.627,.2,.29,.5,[(.31,-.2)],[(.4,-.13)],1024,(62,64,66)),
('burra','expedition_4x4_heavy_truck',6.0,-.55,.475,.225,.225,.45,[(.28,-.115)],[(.36,-.2)],1024,(212,188,145)),
('morena','brown-suv',4.8,-.576,.589,.193,.27,.45,[(.3,-.0)],[(.38,.03)],256,(170,110,75)),
('chayota','granja',5.1,-.526,.6,.171,.255,.4,[(.29,-.06)],[(.36,-.04)],1024,(84,122,160)),
('raizer','utv',3.2,-.679,.655,.267,.395,.557,[(.24,.1)],[(.36,.1)],1024,(235,32,42))]
sal={};prev=[]
for nm,f,Lg,zr,zf,R0,xi,xo,FA,CA,TX,col in D:
    a=np.fromfile(f+'.v','f4').reshape(-1,8).astype('f8');I=np.fromfile(f+'.i','u4').reshape(-1,3).astype(int);P=a[:,:3]
    lo=P[:,1].min();mz=(P[:,2].min()+P[:,2].max())/2
    ax=np.abs(P[:,0]);W=[]
    for z0 in(zr,zf):
        z=z0;R=R0;y=lo+R
        for _ in range(12 if nm in('alacran','cuadrada','grillo','vibora') else 0): # ajuste de círculo con la orilla exterior de la llanta
            m=(ax>xi+.35*(xo-xi))&(ax<xo)&(np.hypot(P[:,2]-z,P[:,1]-y)<R*1.12)&(P[:,1]<y+.1*R)
            q=P[m][:,1:3];an=np.arctan2(q[:,0]-y,q[:,1]-z);r=np.hypot(q[:,0]-y,q[:,1]-z);b=((an+np.pi)/(2*np.pi)*48).astype(int);e=[]
            for k in np.unique(b):
                s=np.where(b==k)[0];e.append(q[s[np.argmax(r[s])]])
            e=np.array(e);A=np.c_[2*e[:,1],2*e[:,0],np.ones(len(e))];s=np.linalg.lstsq(A,(e**2).sum(1),rcond=None)[0];z1,y1=s[0],s[1];R1=np.sqrt(s[2]+z1*z1+y1*y1)
            if abs(R1-R0)>.05 or abs(z1-z0)>.06:break
            z,y,R=z1,y1,R1
        m=(ax>xi)&(ax<xo+.02)&(np.hypot(P[:,2]-z,P[:,1]-y)<R*.97);W.append((z,y,R,np.quantile(ax[m],.02),ax[m].max()))
    # quita las llantas: triángulos con los tres vértices dentro del cilindro
    quita=np.zeros(len(I),bool)
    for z,y,R,x0,x1 in W:
        d=(ax>x0-.004)&(ax<x1+.02)&(np.hypot(P[:,2]-z,P[:,1]-y)<R*1.035);quita|=d[I].sum(1)>=2
    I2=I[~quita];us=np.unique(I2);mp=np.zeros(len(P),int);mp[us]=np.arange(len(us));I2=mp[I2];v=a[us]
    s=Lg/(P[:,2].max()-P[:,2].min());zc=(W[0][0]+W[1][0])/2;yc=(W[0][1]+W[1][1])/2;R=(W[0][2]+W[1][2])/2;xw=np.mean([(w[3]+w[4])/2 for w in W]);Wd=np.mean([w[4]-w[3] for w in W])
    q=v[:,:3].copy();q[:,1]-=yc;q[:,2]-=zc;q*=s;q[:,1]-=.26
    cy=(P[:,1].min()+P[:,1].max())/2;cx=0
    def sup(x,y,dirz):
        o=[];Y=y+cy
        for sg in(1,-1):
            m=np.hypot(v[:,0]-sg*x,v[:,1]-Y)<.06;zz=v[m][:,2]
            o.append([sg*x*s,(Y-yc)*s-.26,((zz.max() if dirz>0 else zz.min())-zc)*s])
        z=np.mean([t[2] for t in o]);return[[round(t[0],3),round(t[1],3),round(float(z),3)] for t in o]
    inf={'R':round(R*s,3),'W':round(Wd*s,3),'tw':round(2*xw*s,3),'wb':round((W[1][0]-W[0][0])*s,3),'nose':round(q[:,2].max(),3),'tail':round(q[:,2].min(),3),'hw':round(min(np.abs(q[:,0]).max(),(xw+Wd/2)*s+.05),3),'al':round(q[:,1].max(),3),'bajo':round(float(np.quantile(q[:,1],.02)),3),'L':[p for x in FA for p in sup(*x,1)],'C':[p for x in CA for p in sup(*x,-1)]}
    # texturas
    im=Image.open(glob.glob(f+'.c.*')[0]).convert('RGB').resize((TX,TX),Image.LANCZOS);c=np.asarray(im).astype('f4')/255
    rm=np.asarray(Image.open(glob.glob(f+'.r.*')[0]).convert('RGB').resize((TX//2,TX//2),Image.LANCZOS)).copy()
    pc=np.array(col)/255.;lum=lambda x:x@np.array([.3,.59,.11]);l=lum(c)+1e-4;ch=c/l[...,None];pch=pc/lum(pc);dc=np.linalg.norm(ch-pch,axis=-1)
    if nm=='jefa':mk=np.clip((l-.1)/.07,0,1)*np.clip((.35-dc)/.12,0,1)
    elif nm in('coyote','cuadrada','grillo'):mk=np.clip((c[...,1]-np.maximum(c[...,0],c[...,2])-.012)/.03,0,1)if nm!='grillo' else np.clip((c[...,1]-c[...,0]-.012)/.03,0,1)*np.clip((l-.19)/.05,0,1)
    else:mk=np.clip((.55-dc)/.18,0,1)*np.clip((l-.16)/.1,0,1)
    if nm=='burra':mk*=np.clip((c[...,0]-c[...,2]-.08)/.06,0,1)
    inf['lm']=round(float((lum(c**2.2)*mk).sum()/mk.sum()),4)
    rm[...,0]=np.asarray(Image.fromarray((mk*255).astype('u1')).resize((TX//2,TX//2),Image.LANCZOS))
    def wp(i,ql):
        b=io.BytesIO();i.save(b,'WEBP',quality=ql,method=6);return b.getvalue()
    nr=Image.open(glob.glob(f+'.n.*')[0]).convert('RGB').resize((min(TX,768),)*2,Image.LANCZOS)
    tex=[wp(im,80),wp(nr,72),wp(Image.fromarray(rm),82)]
    mn,mx=q.min(0),q.max(0);qi=np.round((q-mn)/(mx-mn)*65535).astype('<u2');ni=np.round(v[:,3:6]/np.maximum(np.linalg.norm(v[:,3:6],axis=1,keepdims=True),1e-6)*127).astype('i1');uv=np.round((v[:,6:8]%1.00001)*65535).astype('<u2')
    # orden de vértices por uso: comprime mejor
    geo=gzip.compress(np.diff(np.c_[np.zeros((3,1),int),qi.T.astype(int)],axis=1).astype('<i4').astype('<u2').tobytes()+ni.T.tobytes()+np.diff(np.c_[np.zeros((2,1),int),uv.T.astype(int)],axis=1).astype('<i4').astype('<u2').tobytes()+I2.astype('<u2').tobytes(),9)
    inf.update(nv=len(us),ni=int(I2.size),mn=[round(x,4) for x in mn.tolist()],mx=[round(x,4) for x in mx.tolist()],g=base64.b64encode(geo).decode(),t=[base64.b64encode(x).decode() for x in tex]);sal[nm]=inf
    nm=='chayota' and print(nm,{k:w for k,w in inf.items() if k not in('g','t')},[len(geo)//1024]+[len(x)//1024 for x in tex],'quitados',quita.sum(),[tuple(round(x,3) for x in w) for w in W])
    prev.append(np.concatenate([np.asarray(im.resize((256,256))),np.repeat(np.asarray(Image.fromarray((mk*255).astype('u1')).resize((256,256)))[...,None],3,2)],0))

# ── cuerpos de BridgeSketch 3D (hechos a partir de modelos CC0 de Mint): frente en +x, llantas marcadas por vértice
import os
MA=json.load(open('cuerpos/vehicles.json'));BI=open('cuerpos/vehicles.bin','rb').read()
def srgb(h):return ((np.array([int(h[i:i+2],16) for i in(1,3,5)])/255.)**2.2)
for nm,f,esc,pint in [('tunda','pickup',1,'#e9e9e6'),('tacuacha','pickup2',.95,'#8f9aa0'),('rafa','suv',1,'#b9c3c9'),('foranea','suv2',1,'#23402f'),('esprinta','van',1.02,'#eceef0'),('elfo','truck',.92,'#f0efe9')]:
    m=MA[f];n=m['vertices'];o=m['offset'];p=np.frombuffer(BI,'<i2',n*3,o).reshape(n,3)/4000.;o+=-(-n*6//4)*4
    nw=np.frombuffer(BI,'i1',n*4,o).reshape(n,4);o+=n*4;uv=np.frombuffer(BI,'<u2',n*2,o).reshape(n,2)/65535.;o+=n*4;I=np.frombuffer(BI,'<u2',m['indices'],o).reshape(-1,3).astype(int)
    w=nw[:,3];ru=w>0;zf,zr=m['wheels'][0][0],m['wheels'][1][0];R=m['wheels'][0][2];ej=m['wheels'][0][1];lat=np.abs(p[ru][:,2]);x0,x1=np.quantile(lat,.03),lat.max();xc=(zf+zr)/2
    I2=I[~ru[I].any(1)];us=np.unique(I2);mp=np.zeros(n,int);mp[us]=np.arange(len(us));I2=mp[I2]
    P=np.c_[-p[:,2],p[:,1]-ej,p[:,0]-xc]*esc;P[:,1]-=.26;N=np.c_[-nw[:,2],nw[:,1],nw[:,0]].astype('f8');q=P[us]
    A=lambda t:Image.open(f'cuerpos/{f}_{t}.webp')
    c=np.asarray(A('color').convert('RGBA')).astype('f4')/255;mk=np.clip((c[...,3]*2-1-.15)/.7,0,1);mk=mk*mk*(3-2*mk);lin=c[...,:3]**2.2;g=np.minimum(1.35,lin.mean(-1)/.604)[...,None]
    lin=lin*(1-mk[...,None])+srgb(pint)*g*mk[...,None];im=Image.fromarray((np.clip(lin,0,1)**(1/2.2)*255).astype('u1'));lu=(lin@np.array([.3,.59,.11]))
    rm=np.asarray(A('orm').convert('RGB')).copy();rm[...,0]=np.asarray(Image.fromarray((mk*255).astype('u1')).resize(rm.shape[1::-1],Image.LANCZOS))
    # faros y calaveras: donde la textura de brillo prende
    gl=np.asarray(A('glow').convert('RGB')).astype(int).sum(-1);G=gl[np.clip(((1-uv[:,1])*gl.shape[0]).astype(int),0,gl.shape[0]-1),np.clip((uv[:,0]*gl.shape[1]).astype(int),0,gl.shape[1]-1)];luz=(G>150)&~ru
    def foco(d):
        k=luz&(np.sign(P[:,2])==d)&(np.abs(P[:,2])>1.4)&(P[:,0]>.3);xy=np.median(P[k],0) if k.sum()>2 else np.array([m['size'][2]*.36*esc,.35,0]);r=(np.hypot(P[:,0]-xy[0],P[:,1]-xy[1])<.1)&~ru;z=(P[r][:,2]*d).max()*d if r.sum() else (q[:,2].max() if d>0 else q[:,2].min())
        print('  luz',d,int(k.sum()),xy.round(2),round(float(z),2));return[[round(float(s*xy[0]),3),round(float(xy[1]),3),round(float(z),3)] for s in(1,-1)]
    inf={'R':round(R*esc,3),'W':round((x1-x0)*esc,3),'tw':round((x0+x1)*esc,3),'wb':round((zf-zr)*esc,3),'nose':round(q[:,2].max(),3),'tail':round(q[:,2].min(),3),'hw':round(float(min(np.quantile(np.abs(q[:,0]),.97),x1*esc+.05)),3),'al':round(q[:,1].max(),3),'bajo':round(float(np.quantile(q[:,1],.02)),3),'L':foco(1),'C':foco(-1),'lm':round(float((lu*mk).sum()/mk.sum()),4)}
    if nm=='elfo':inf['L']=[[.74,.16,3.24],[-.74,.16,3.24]];inf['C']=[[.86,-.02,-3.66],[-.86,-.02,-3.66]]
    print(nm,inf)
    def wp(i,ql):
        b=io.BytesIO();i.save(b,'WEBP',quality=ql,method=6);return b.getvalue()
    tex=[wp(im,82),wp(A('normal').convert('RGB'),76),wp(Image.fromarray(rm),84)]
    # la textura de origen se lee de abajo hacia arriba
    u=np.c_[uv[us][:,0],1-uv[us][:,1]];mn,mx=q.min(0),q.max(0);qi=np.round((q-mn)/(mx-mn)*65535).astype('<u2');N=N[us];ni=np.round(N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-6)*127).astype('i1');uq=np.round(np.clip(u,0,1)*65535).astype('<u2')
    geo=gzip.compress(np.diff(np.c_[np.zeros((3,1),int),qi.T.astype(int)],axis=1).astype('<i4').astype('<u2').tobytes()+ni.T.tobytes()+np.diff(np.c_[np.zeros((2,1),int),uq.T.astype(int)],axis=1).astype('<i4').astype('<u2').tobytes()+I2.astype('<u2').tobytes(),9)
    inf.update(nv=len(us),ni=int(I2.size),mn=[round(x,4) for x in mn.tolist()],mx=[round(x,4) for x in mx.tolist()],g=base64.b64encode(geo).decode(),t=[base64.b64encode(x).decode() for x in tex]);sal[nm]=inf
    print('  KB',len(geo)//1024,[len(x)//1024 for x in tex],len(I2),'triángulos')
js='/* Vehículos: modelos de Mint (mint.gg), CC0 1.0. Se separaron las llantas y se comprimieron. Seis cuerpos pasaron antes por BridgeSketch 3D (MIT, Anthony Chéruel). */\nconst AUTOS_='+json.dumps(sal,separators=(',',':'))+';\n'
open('../src/39_autos.js','w').write(js);print(len(js)//1024,'KB');Image.fromarray(np.concatenate(prev,1)).save('vista.png')
