"""Shade raw modern NOAA ETOPO elevation samples in the approved game projection."""
import argparse
import base64
import io

import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates
from scipy.io import netcdf_file

from build_warring_stage2 import DIR, terrain


def generate(path):
    lon0,lat0,_=terrain(path)
    with netcdf_file(path,'r',mmap=False) as f:
        z=np.maximum(0,f.variables['z'][:].astype(float))
    # A 0.05 degree source grid, sampled in lon/lat, not a survey
    # of period shorelines. Water and political masks are independent vectors.
    sy,sx=np.indices(z.shape)
    lon,lat=lon0+sx/20, lat0+sy/20
    spread=np.sqrt(np.maximum(0,gaussian_filter(z*z,3)-gaussian_filter(z,3)**2))
    plains= (z<240)&(spread<66)
    basins=(((lon-105.2)/2.8)**2+((lat-30.6)/1.95)**2 < 1)&(z<770)
    basins |= (((lon-107.13)/1.02)**2+((lat-33.12)/.35)**2 < 1)&(z<900)
    plateau=(lat>34.9)&(z>=750)&(spread<195)
    mountains=(z>=1100)|(spread>=190)
    categories=np.select([plains,basins,plateau,mountains],[0,1,2,3],default=4)
    palette=np.array([[172,193,143],[179,192,135],[207,182,133],[170,148,117],[181,178,126]])
    colors=palette[categories].astype(float)
    for i in range(3):
        colors[:,:,i]=gaussian_filter(colors[:,:,i],.85)
    heights=np.array([0,150,400,750,1100,1700,2500,3800,5200])
    ramp=np.array([[169,201,164],[183,199,141],[213,206,151],[216,191,139],[212,182,132],
                   [190,151,109],[167,137,115],[197,183,163],[242,236,220]])
    y,x=np.mgrid[0:900:.625,0:1120:.625]
    coords=[((2239-y)/52-lat0)*20,((x+5269)/52-lon0)*20]
    def resample(grid):
        return map_coordinates(grid,coords,order=3,mode='nearest')
    h=np.maximum(0,resample(z))
    # Northwest illumination at two relief scales. Limit exaggeration on
    # both flanks, keeping labels legible at phone scale.
    shade=np.zeros_like(h)
    for grid,gain in [(h,40),(resample(gaussian_filter(z,1.5)),29)]:
        dy,dx=np.gradient(grid)
        shade+=gain*np.tanh((dx*1.19+dy)/83)
    rgb=np.stack([.43*resample(colors[:,:,i])+.57*np.interp(h,heights,ramp[:,i])+shade for i in range(3)],axis=2)
    buf=io.BytesIO()
    Image.fromarray(np.uint8(np.clip(rgb,0,255))).save(buf,format='WEBP',quality=87,method=6)
    raw=base64.b64encode(buf.getvalue()).decode('ascii')
    # Class lookup is kept separate from the image; selection does not need
    # canvas reads or color guessing. One digit per source sample.
    grid=[''.join(map(str,row)) for row in categories]
    return ("'use strict';\n// Generated from ETOPO 2022 by tools/build_warring_relief.py\n"
            "const Warring361Relief = {\n  uri:'data:image/webp;base64,"+raw+"',\n  rows:[\n    '"+
            "',\n    '".join(grid)+"'\n  ]\n};\nif (typeof module !== 'undefined') module.exports = Warring361Relief;\n")


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('netcdf')
    args=parser.parse_args()
    (DIR/'relief.js').write_text(generate(args.netcdf))
