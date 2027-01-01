# Hornea las fotos CC0 (Poly Haven y ambientCG) a src/38_fotos.js
# uso: python3 texturas/hornea.py CARPETA_CON_ORIGINALES
import sys,io,base64,numpy as np
from PIL import Image
S=sys.argv[1]+'/';OUT=__file__.rsplit('/',2)[0]+'/src/38_fotos.js'
def b(im,q,**k):
    f=io.BytesIO();im.save(f,'WEBP',quality=q,method=6,**k);return f.getvalue()
def ab(n,s):return Image.open(S+n).convert('RGB').resize((s,s),Image.LANCZOS)
CAPAS=[('rocky_trail_02','ph'),('rock_face_03','ph'),('cobblestone_floor_08','ph'),('Grass004','ac'),('asphalt_04','ph'),('withered_grass','ph'),('dirt_floor','ph'),('concrete_floor_02','ph')]
out={};med=[]
for i,(n,t) in enumerate(CAPAS):
    c,no,h=(n+'_diff.jpg',n+'_nor_gl.jpg',n+'_disp.jpg') if t=='ph' else (n+'_Color.jpg',n+'_NormalGL.jpg',n+'_Displacement.jpg')
    d=ab(c,1024);a=np.asarray(ab(no,512)).copy();H=np.asarray(ab(h,512))[...,0].astype(float)
    lo,hi=np.percentile(H,1),np.percentile(H,99);a[...,2]=np.clip((H-lo)/max(hi-lo,1)*255,0,255)
    # quita manchas grandes para que no se note la repetición
    f=np.asarray(d).astype(float);m=np.asarray(d.resize((6,6),Image.BOX).resize((1024,1024),Image.BICUBIC)).astype(float);k=.0 if i in(1,2) else .8;f=np.clip(f-(m-m.mean((0,1)))*k,0,255)
    med.append([round(float(x),3) for x in ((f.mean((0,1))/255)**2.2)])
    out['c%d'%i]=b(Image.fromarray(f.astype('u1')),60);out['n%d'%i]=b(Image.fromarray(a),72);print(n,len(out['c%d'%i])//1024,len(out['n%d'%i])//1024,med[-1])
# yeso pintado: solo el desgaste, el color lo pone cada casa
g=np.asarray(ab('pp01.jpg',768).convert('L')).astype(float);g=np.clip(g/g.mean()*205,0,255);out['yeso']=b(Image.fromarray(g.astype('u1')).convert('RGB'),62);out['yesoN']=b(ab('pp01_n.jpg',512),65)
out['teja']=b(ab('rt006.jpg',768),66);out['tejaN']=b(ab('rt006_n.jpg',512),72)
# cielo: mitad de arriba, comprimido a 8 bits con curva x/(1+x)
def hdr(p):
    d=open(p,'rb').read();i=d.index(b'\n\n')+2;j=d.index(b'\n',i);h,w=int(d[i:j].split()[1]),int(d[i:j].split()[3]);p=j+1;A=np.zeros((h,w,4),'u1');D=np.frombuffer(d,'u1')
    for y in range(h):
        p+=4
        for c in range(4):
            x=0
            while x<w:
                n=int(D[p]);p+=1
                if n>128:n-=128;A[y,x:x+n,c]=D[p];p+=1
                else:A[y,x:x+n,c]=D[p:p+n];p+=n
                x+=n
    return A[...,:3]*np.ldexp(1.,A[...,3].astype(int)-136)[...,None]
C=hdr(S+'cielo.hdr');h,w,_=C.shape;L=C@[.2126,.7152,.0722]
# quita el disco del sol: lo dibuja el juego en su lugar exacto
y,x=np.unravel_index(np.argmax(L),L.shape);el,az=90-(y+.5)/h*180,(x+.5)/w*360;print('sol el',el,'az',az,'max',L.max(),'mediana',np.median(L[:h//2]))
for p in(50,90,99,99.9):print(p,np.percentile(L[:h//2],p))
esc=.5/np.median(L[:h//2]);C=np.minimum(C[:h//2+8]*esc,12.);e=(C/(1+C))**(1/2.2)
im=Image.fromarray((e*255+np.random.default_rng(1).random(e.shape)).clip(0,255).astype('u1'));out['cielo']=b(im,86);im.save('/tmp/mat/cielo.png');print('cielo',im.size,len(out['cielo'])//1024)
def hoj(n,s=512):
    a=np.asarray(Image.open(S+n).convert('RGBA').resize((s,s),Image.LANCZOS)).copy();m=a[...,3]>200;a[a[...,3]<12]=(*a[m][:,:3].mean(0),0);return b(Image.fromarray(a),74,exact=True,alpha_quality=70)
for k in('fresno','roble','pino'):out['h_'+k]=hoj('h_'+k+'.png')
out['corteza']=b(ab('corteza.jpg',512),62);out['cortezaN']=b(ab('corteza_n.jpg',512),60)
import json;ARB=json.load(open(S+'arb.bin.json'))
s='/* Fotos CC0 de Poly Haven y ambientCG, generado por texturas/hornea.py */\nconst FOTO_={med:'+str(med)+',solAz:%.3f,solEl:%.3f,cieloH:%.5f'%(az,el,(h//2+8)/h)+',arb:'+json.dumps(ARB,separators=(',',':'))+',arbG:['+json.dumps(base64.b64encode(open(S+'arb.bin','rb').read()).decode())+']'+',\n'+',\n'.join(f'{k}:"{base64.b64encode(v).decode()}"' for k,v in out.items())+'};\n'
open(OUT,'w').write(s);print(len(s)//1024,'KB')
