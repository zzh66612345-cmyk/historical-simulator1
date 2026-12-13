"""Rebuild the national mesh from the immutable .8 atlas and ETOPO subset.
Run with the same NOAA netCDF as build_warring_districts.py. Coordinates use
the approved prototype frame. No rasterized or modern administrative borders.
"""
import argparse
from collections import defaultdict, Counter
import json
import subprocess

import numpy as np
from scipy.ndimage import map_coordinates, gaussian_filter1d
from shapely import coverage_is_valid
from shapely.geometry import Point, Polygon, LineString
from shapely.geometry.polygon import orient
from shapely.ops import polylabel, unary_union

from build_warring_districts import terrain, partition
from import_warring_361 import project, ROOT

DIR = ROOT
# Transects in the prototype frame. Adjust the western approach to Hanzhong,
# shorten Qin's southern spurs at the Qinling divide and bring the Han/Chu
# meeting zone north of the Nanyang plain. Not surveyed frontiers.
MOVES = {
    (141.64,458.44):(152,474), (197.54,516.49):(210,483),
    (286.3,482.35):(288,482), (388.274821,520.783046):(388,490),
    (396.27,543.44):(397,491), (401.29,550.79):(414,495),
    (424.46,559.94):(414,556), (474.16,510.24):(476,474),
    (472.79,504.06):(474,461), (501.39,502.98):(506,470),
    (608.33,542.37):(603,516),
    # Northern/southern bounds are the extent of this reconstruction.
    (450.16,185.25):(465,220), (399,200.6):(404,231),
    (349.86,216.98):(351,251), (180.6,273.4):(205,308),
    (515,165.8):(520,197), (607,138.2):(604,167),
    (653.59,131.21):(652,149), (714.51,122.07):(717,139),
    (813.97,107.15):(814,122), (815,107):(815,122),
    (451,835):(453,805), (607,835):(617,812), (763,835):(738,797),
    (428.94,832.24):(423,782), (309.54,817.32):(314,807),
    (243,809):(263,757), (175.399825,797.72965):(174,753),
    (150.51,793.58):(148,752), (87,783):(97,732),
    (852.1,812.73):(859,777), (971,783):(949,764),
}
GUIDES = {
    # Relief corridors, not control points for specific counties.
    ((152,474),(210,483)):[(168,477),(189,471)],
    ((210,483),(288,482)):[(229,470),(245,473),(266,480)],
    ((288,482),(388,490)):[(311,474),(336,477),(359,475),(382,484)],
    ((414,495),(476,474)):[(428,496),(451,483)],
    ((506,470),(603,516)):[(527,481),(553,495),(577,501)],
    ((351,251),(205,308)):[(317,266),(287,276),(253,294),(227,294)],
    ((465,220),(509.67,322.6)):[(461,249),(472,281),(485,303)],
    ((814,122),(717,139)):[(788,119),(761,124),(736,139)],
    ((815,122),(971,133)):[(845,119),(876,126),(906,123),(945,132)],
    ((453,805),(617,812)):[(489,796),(532,805),(569,793),(599,803)],
    ((617,812),(738,797)):[(639,804),(670,815),(707,811)],
    ((859,777),(949,764)):[(884,765),(922,753)],
    ((71.4,627),(156,536)):[(103,592),(113,577),(131,556)],
    ((73.44359,647.435901),(97,732)):[(78,679),(94,705)],
}
# Independent opening polities inferred from earlier/later attestations. The
# core points are retrospective TGAZ places hvd_45190 and hvd_45292 only.
SMALL = {'zou':(116.99194,35.30132), 'teng':(117.06455,35.06631)}


def legacy():
    return json.loads(subprocess.check_output(['node','-p',
        "JSON.stringify(require('./atlas.js'))"], cwd=DIR, text=True))


def sides(ring):
    return zip(ring, ring[1:])


def key(a,b):
    return tuple(sorted((tuple(a),tuple(b))))


def relief(a,b,elevation):
    """Use local valley/ridge contrasts, with a taper to fixed junctions."""
    delta = np.subtract(b,a)
    length = np.linalg.norm(delta)
    if length < 13:
        return [a]
    normal = np.array([-delta[1],delta[0]])/length
    t = np.linspace(0,1,int(length/3.4)+2)
    base = a + t[:,None]*delta
    width = min(5.8, length*.10)*np.sin(np.pi*t)**.85
    k = np.linspace(-1,1,13)
    sample = base[:,None,:]+(width[:,None]*k)[:,:,None]*normal
    lon0,lat0,z = elevation
    x,y = sample[:,:,0],sample[:,:,1]
    values = map_coordinates(z,[((2239-y)/52-lat0)*20,((x+5269)/52-lon0)*20],order=1,mode='nearest')
    residual = values-values.mean(axis=1,keepdims=True)
    # Prefer high ground in mountainous corridors, river troughs in plains.
    score = np.where(values.mean(axis=1,keepdims=True)>320, residual,-residual)
    offset = k[(score/(score.std(axis=1,keepdims=True)+.22)-k*k*.8).argmax(axis=1)]
    route = base+(width*gaussian_filter1d(offset,.85))[:,None]*normal
    return list(LineString(route).simplify(.24).coords)[:-1]


def reshape(old,elevation):
    rings = {}
    for code,g in old['geometry'].items():
        points = []
        for x,y in g['rings'][0][:-1]:
            here = (x,y)
            if code in ("r038","ba-dianjiang") and 175<x<194 and y>755 and here!=(175.399825,797.72965):
                continue
            if here==(396.27,543.44):
                if code=="r026":
                    points.append((388,490))
                continue
            if code in ('qin-du','qin-lantian') and 389<x<410 and 479<y<525:
                continue
            # Retire two false links. Chu's Han valley separates Qin from Ba.
            if code=='qin-lantian' and here==(424.46,559.94) or code=='r039' and here==(401.29,550.79):
                continue
            if code=='r041' and here in ((139,471),(141.64,458.44),(197.54,516.49)):
                continue
            if code=='r041' and here==(71.4,627):
                points.extend([here,(156,536)])
                continue
            if code=='r026' and here==(197.54,516.49):
                points.extend([(156,536),(139,511),(152,474)])
            points.append(MOVES.get(here,here))
            if code=='r026' and here==(401.29,550.79):
                points.append((414,556))
            if code=='r032' and here==(424.46,559.94):
                points.append((414,495))
        rings[code] = points+[points[0]]
    fixed = {key(*[tuple(map(float,xy.split(','))) for xy in s['key'].split('|')])
        for f in old['gameplayFrontiers'].values() for s in f['segments']}
    incidence = Counter(key(a,b) for ring in rings.values() for a,b in sides(ring))
    paths = {}
    for e,n in incidence.items():
        a,b = e
        if e in fixed or (701,469.15) in e or n==1 and min(a[0],b[0])>810 and min(a[1],b[1])>=132 and max(a[1],b[1])<774:
            paths[e]=[a,b]
            continue
        guides = [a,*GUIDES.get(e,GUIDES.get((b,a),[])[::-1]),b]
        paths[e]=[p for u,v in sides(guides) for p in relief(u,v,elevation)]+[b]
    out={}
    for code,ring in rings.items():
        path=[p for a,b in sides(ring) for p in (paths[key(a,b)] if a<b else paths[key(a,b)][::-1])[:-1]]
        out[code]=Polygon(np.round(path,6))
    return out


def verify(polys, owners):
    from shapely.validation import explain_validity
    for k,p in polys.items():
        if not p.is_valid or p.interiors or p.area < 10:
            raise ValueError((k,explain_validity(p),p.area))
    if not coverage_is_valid(list(polys.values())):
        from shapely import coverage_invalid_edges
        raise ValueError([(k,str(e)[:135]) for k,e in zip(polys,coverage_invalid_edges(list(polys.values()))) if e.length])
    land=unary_union(list(polys.values()))
    if land.geom_type!='Polygon' or land.interiors:
        raise ValueError(('gap',land.geom_type, [p.bounds for p in land.interiors]))
    countries={k:unary_union([p for i,p in polys.items() if owners[i]==k]) for k in set(owners.values())}
    assert all(p.is_valid for p in countries.values())
    assert abs(sum(c.area for c in countries.values())-land.area)<1e-5
    assert unary_union(list(countries.values())).equals(land)
    for other in ['shu','ba']:
        assert countries['qin'].disjoint(countries[other])
    return countries


def cut(polys, groups, elevation):
    """Node both sides using the edge key from before any of this batch's cuts."""
    nodes=defaultdict(set)
    out=polys.copy()
    for code,anchors in groups.items():
        area=polys[code]
        try:
            parts=partition(area,list(anchors.values()),elevation)
        except Exception as ex:
            raise ValueError((code,[(k,p) for k,p in anchors.items() if not area.contains(Point(p))])) from ex
        original=list(area.exterior.coords)
        for name,p in zip(anchors,parts):
            out[name]=p
            for xy in p.exterior.coords:
                if xy in original:
                    continue
                for u,v in sides(original):
                    if LineString([u,v]).distance(Point(xy)) < 1e-8:
                        nodes[key(u,v)].add(xy)
    incident=defaultdict(set)
    for (a,b),crossings in nodes.items():
        for v in (a,b,*crossings):
            incident[v].update(crossings)
    for code,p in out.items():
        ring=[]
        for a,b in sides(list(orient(p,sign=1).exterior.coords)):
            ring.append(a)
            # Adjacent parents may both split the same side at distinct
            # positions. Insert every in-between cut on each sub-segment.
            for v in sorted(incident.get(a,()),reverse=a>b):
                if min(a,b)<v<max(a,b) and LineString((a,b)).distance(Point(v))<1e-8:
                    ring.append(v)
        out[code]=Polygon(np.round(ring,6))
    return out


def political(old,elevation):
    polys=reshape(old,elevation)
    owners={i:c['sovereign'] for i,c in old['opening']['cells'].items()}
    verify(polys,owners)
    # Restrict the Zou and Teng reconstruction to the southern Si corridor.
    # Include western Lu as a temporary seed to avoid a false reach to Wei.
    items={'r035':old['siteLocations']['qufu']['point'],'west':(784,400),
           **{k:project(v) for k,v in SMALL.items()}}
    polys=cut(polys,{'r035':items},elevation)
    polys['r035']=unary_union([polys['r035'],polys.pop('west')])
    owners.update({k:k for k in SMALL})
    return polys,owners,verify(polys,owners)


# IDs in the second column are permanent. Prefixed references come from the
# existing historical gazetteer. Numeric pairs are relief seeds only, in SVG
# coordinates. No new ancient office or seat is inferred from these points.
CUTS = {
 'r001':[('r001','冀一带','qin-ji'),('qin-long','陇山西麓',(264,436))],
 'r004':[('r004','雍','@yong'),('qin-wei','渭水平原',(362,461))],
 'r005':[('r005','上郡南部',(421,335)),('wei-north','上郡北缘',(413,260))],
 'r008':[('r008','安邑','@anyi'),('wei-fen','汾水下游',(514,373)),
         ('wei-bend','河曲南缘',(500,447))],
 'r011':[('r011','晋阳','zhao-jinyang'),('zhao-luliang','吕梁山地',(495,261))],
 'r014':[('r014','长子','zhao-zhangzi'),('zhao-fen','汾河谷地',(545,345))],
 'r015':[('r015','蓟','yan-ji'),('yan-low','蓟南平原',(800,211))],
 'r016':[('r016','燕山南麓',(853,161)),('yan-luan','滦河谷地',(922,163))],
 'r018':[('r018','临淄','@linzi'),('qi-north','齐北滨海',(877,272))],
 'r019':[('r019','即墨','qi-jimo'),('qi-east','半岛东部',(1052,308))],
 'r021':[('r021','沂水上游',(906,391)),('qi-coast','东南滨海',(944,433))],
 'r024':[('r024','伊水上游',(548,474)),('han-ru','汝水上游',(595,484))],
 'r025':[('r025','郢','@ying'),('chu-hanplain','江汉平原',(629,670))],
 'r026':[('r026','汉中盆地',(300,519)),('chu-hanwest','汉源山地',(220,528)),
         ('chu-handong','汉水峡谷',(375,528))],
 'r028':[('r028','淮水中游',(744,536)),('chu-cai-east','故蔡一带','chu-cai'),
         ('chu-dabie','大别山地',(756,606)),('chu-chaohu','巢湖一带',(842,593))],
 'r029':[('r029','洞庭一带',(529,729)),('chu-xiang','湘水河谷',(584,777))],
 'r030':[('r030','沅水中游',(408,722)),('chu-wuling','武陵山地',(358,690))],
 'r031':[('r031','江南丘陵',(690,743)),('chu-gan','赣水下游',(776,742)),
         ('chu-jiang','长江中游',(719,666))],
 'r032':[('r032','南阳盆地',(578,542)),('chu-yongland','故庸一带','chu-yong'),
         ('chu-han','汉水中游',(559,593))],
 'r036':[('r036','帝丘','wey-diqiu'),('wey-bank','河济之间',(738,367))],
 'r041':[('r041','蜀北山地',(137,592)),('shu-valley','涪水上游',(177,595))],
 'r042':[('r042','会稽','yue-kuaiji'),('yue-qian','钱塘上游',(904,718))],
 'r043':[('r043','淮水下游',(937,509)),('yue-yang','江淮之间',(947,565)),
         ('yue-ridge','江南山地',(879,638))],
 'r044':[('r044','泾水上游',(293,375)),('yiqu-high','陇东高地',(326,316))],
 'zou':[('zou','邹地',project(SMALL['zou'])),('zou-si','泗水东岸',(805,403))],
 'teng':[('teng','滕地',project(SMALL['teng'])),('teng-hills','滕东丘陵',(828,415))],
}


def administrative(old,polys,owners,elevation):
    groups,info={},{}
    for parent,rows in CUTS.items():
        group=groups[parent]={}
        for code,name,ref in rows:
            item=info[code]={'from':parent,'name':name}
            if isinstance(ref,str):
                if ref.startswith('@'):
                    point=old['siteLocations'][ref[1:]]['point']
                else:
                    point=old['administrationById'][ref]['placement']['point']
                    item['center']=ref
            else:
                point=ref
            group[code]=item['seed']=point
            if not polys[parent].contains(Point(point)):
                print('outside',parent,code,point)
    return cut(polys,groups,elevation),info



def label(poly):
    core=max(getattr(poly,'geoms',[poly]),key=lambda p:p.area)
    point=polylabel(core,tolerance=.18)
    return [round(point.x,3),round(point.y,3)]


def generate(path):
    old=legacy()
    elevation=terrain(path)
    polys,owners,countries=political(old,elevation)
    original={k:'r035' if k in SMALL else k for k in polys}
    polys,info=administrative(old,polys,owners,elevation)
    for k,row in info.items():
        original[k]=original[row['from']]
        owners[k]=owners[row['from']]
    final=verify(polys,owners)
    for k in countries:
        assert final[k].symmetric_difference(countries[k]).area < .005,k
    cells={}
    for k,p in polys.items():
        cells[k]={**info.get(k,{}),'from':original[k], 'owner':owners[k],
                  'ring':list(orient(p,sign=1).exterior.coords),'point':label(p)}
    data={'countries':{k:label(countries[k]) for k in sorted(countries)},
          'small':SMALL,'cells':cells}
    print('Countries / polygons / cells:',len(countries),sum(len(getattr(p,'geoms',[p])) for p in countries.values()),len(cells))
    # Atlas 8 retains the original geometry and all older migrations.
    return ("'use strict';\n// Generated by tools/build_warring_stage2.py. See docs/warring-stage2-map.md.\n"
            "const Warring361Mesh = "+json.dumps(data,separators=(',',':'),ensure_ascii=False)
            +";\nif (typeof module !== 'undefined') module.exports = Warring361Mesh;\n")


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('netcdf')
    parser.add_argument('--check',action='store_true')
    args=parser.parse_args()
    text=generate(args.netcdf)
    output=DIR/'mesh.js'
    if args.check:
        assert output.read_text()==text
    else:
        output.write_text(text)
