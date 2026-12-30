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
('morena','brown-suv',4.8,-.576,.589,.193,.27,.45,[(.3,-.0)],[(.38,.03)],256,(170,110,75))]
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
    0 and print(nm,{k:w for k,w in inf.items() if k not in('g','t')},[len(geo)//1024]+[len(x)//1024 for x in tex],'quitados',quita.sum(),[tuple(round(x,3) for x in w) for w in W])
    prev.append(np.concatenate([np.asarray(im.resize((256,256))),np.repeat(np.asarray(Image.fromarray((mk*255).astype('u1')).resize((256,256)))[...,None],3,2)],0))
js='/* Vehículos: modelos de Mint (mint.gg), CC0 1.0. Se separaron las llantas y se comprimieron. */\nconst AUTOS_='+json.dumps(sal,separators=(',',':'))+';\n'
open('../src/39_autos.js','w').write(js);print(len(js)//1024,'KB');Image.fromarray(np.concatenate(prev,1)).save('vista.png')
