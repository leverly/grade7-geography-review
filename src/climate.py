"""Aggregate WorldClim 2.1 climatological measurements to half-degree land cells."""
import zipfile
from PIL import Image
import numpy as np
def months(file):
    z=zipfile.ZipFile('tmp/'+file+'.zip')
    for n in sorted(z.namelist()):
        if not n.endswith('.tif'): continue
        a=np.asarray(Image.open(z.open(n)),float)
        a[a < -150]=np.nan
        a=a.reshape(360,3,720,3)
        yield np.nansum(a,axis=(1,3))/np.maximum(1,np.isfinite(a).sum(axis=(1,3))) + np.where(np.isfinite(a).any(axis=(1,3)),0,np.nan)
t=np.stack(list(months('temp')))
r=np.stack(list(months('rain')))
v=np.stack([t.mean(axis=0),t[0],t[6],r.sum(axis=0)])
v[:3]*=10
np.rint(np.nan_to_num(v,nan=-32000)).astype('<i2').tofile('assets/land.bin')
