"""Lights the board from the upper left: raised spaces, pressed foil, leather grain and the two creases of a board folded in four. Writes board.webp"""
import numpy as np,os,pathlib
from PIL import Image
from scipy.ndimage import distance_transform_edt as edt,gaussian_filter as blur
T=os.environ.get('TMP','/tmp');L=lambda m:np.asarray(Image.open(f'{T}/relief-{m}.png').convert('L'),float)/255
tile,foil,icon=L('tiles'),L('foil'),L('icons');N=tile.shape[0];k=N/568;rng=np.random.default_rng(7)
y,x=(np.mgrid[0:N,0:N]+.5)/k-284;r=np.hypot(x,y)
d=edt(tile>.5)/k;up=1-(1-np.clip(d/3.2,0,1))**2
h=up*2.6+np.clip(d/16,0,1)*.7                                  # spaces: a rounded bevel and a slight pillow
h+=np.clip((r-257)/3,0,1)*1.6                                    # the playing disc is sunk into the leather
grain=blur(rng.standard_normal((N,N)),1.1)*1.0+blur(rng.standard_normal((N,N)),2.6)*2.4
base=1-np.clip(up*1.2,0,1);h+=grain*(.13*base+.012)
h+=blur(foil,1.0)*.95*base+blur(icon,1.3)*1.0                   # foil and pictures stand proud
c=np.minimum(abs(x),abs(y))                                      # creases, both ways
h-=np.exp(-(c/1.15)**2)*2.6;h+=np.exp(-((c-3.4)/1.8)**2)*.45
h=blur(h,.75);gy,gx=np.gradient(h*k*.62);n=np.dstack([-gx,-gy,np.ones_like(h)]);n/=np.linalg.norm(n,axis=2,keepdims=True)
l=np.array([-.42,-.62,.66]);l/=np.linalg.norm(l);H=l+np.array([0,0,1]);H/=np.linalg.norm(H)
dif=n@l/l[2]-1;spec=np.clip(n@H,0,1)**38-(H[2]**38)
occ=np.clip(blur(np.roll(tile,(5,4),(0,1)),4)-tile,0,1)*base*.6+np.exp(-(c/.55)**2)*.55   # soft shadow beside raised parts, dark line in the crease
pool=np.clip(1-np.hypot(x+90,y+130)/430,0,1)*.05-np.clip((np.hypot(x,y)-190)/210,0,1)*.26  # lamplight, falling off to the corners
s=np.where(dif>0,dif*.62,dif*.95)+np.clip(spec,0,1)*.55+pool-occ
a=np.clip(abs(s),0,.86);warm=np.array([255,246,222]);rgb=np.where((s>0)[...,None],warm,np.array([14,3,4]))
Image.fromarray(np.dstack([rgb,a*255]).astype('uint8'),'RGBA').resize((1200,1200),Image.LANCZOS).save(pathlib.Path(__file__).parent.parent/'board.webp',quality=40,alpha_quality=34,method=6);print('board.webp',(pathlib.Path(__file__).parent.parent/'board.webp').stat().st_size)
