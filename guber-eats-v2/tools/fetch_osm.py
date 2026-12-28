import json, sys, time, urllib.request, urllib.parse, os
from concurrent.futures import ThreadPoolExecutor
out=sys.argv[1]; S,W,N,E=39.944,-83.026,40.036,-82.9785; BANDS=4
A='[leisure~"^(park|garden|pitch)$"]'
Q={'roads2':'way[highway];way[railway=rail];','bld2':'way[building];','misc2':'way[natural=water];relation[natural=water];way[leisure~"^(park|garden|pitch)$"];relation[leisure=park];way[landuse~"^(grass|recreation_ground|cemetery)$"];relation[landuse~"^(grass|recreation_ground|cemetery)$"];way[amenity=parking];relation[amenity=parking];way["building:part"];relation[building];','salvage':'node[natural=tree];node[amenity~"^(restaurant|fast_food|cafe|bar|pub)$"];way[amenity~"^(restaurant|fast_food|cafe|bar|pub)$"];'}
HOSTS=['https://overpass-api.de/api/interpreter','https://overpass.private.coffee/api/interpreter','https://overpass.kumi.systems/api/interpreter']
def job(a):
    name,b,slot=a; f=f'{out}/bands/{name}.{b}.json'
    if os.path.exists(f): return
    h=(N-S)/BANDS; box=f'{S+b*h:.5f},{W},{S+(b+1)*h:.5f},{E}'
    q=f'[out:json][timeout:160][bbox:{box}];({Q[name]});out body geom;'
    for k in range(30):
        host=HOSTS[(k+slot)%3]
        try:
            r=urllib.request.Request(host,data=urllib.parse.urlencode({'data':q}).encode(),headers={'User-Agent':'map-bake/1.0'})
            d=json.loads(urllib.request.urlopen(r,timeout=170).read())
            if 'remark' in d: raise RuntimeError(d['remark'])
            json.dump(d['elements'],open(f+'.t','w')); os.rename(f+'.t',f)
            print(name,b,len(d['elements']),host[8:30],flush=True); return
        except Exception as e: print('retry',name,b,k,host[8:30],repr(e)[:90],flush=True); time.sleep(min(30,4+3*k))
    raise SystemExit(f'gave up {name} {b}')
jobs=[(n,b,(i*4+b)%3) for i,n in enumerate(Q) for b in range(BANDS)]
with ThreadPoolExecutor(2) as p: list(p.map(job,jobs))
for n in Q:
    seen={}
    for b in range(BANDS):
        for e in json.load(open(f'{out}/bands/{n}.{b}.json')): seen[(e['type'],e['id'])]=e
    json.dump({'elements':list(seen.values())},open(f'{out}/{n}.json','w')); print(n,len(seen))
print('done')
