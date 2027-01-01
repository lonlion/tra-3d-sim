"""西部沿線環境。建物用 OSM 輪廓的最小外框，無樓層欄的高度僅為畫面推定。"""
from bake import *
from horizon import Horizon
from shapely.geometry import Polygon
import itertools

STEP=12
BANDS=np.array([-1080,-730,-475,-305,-210,-150,-110,-82,-60,-44,-32,-23,-16,-10,-6,-3,0,3,6,10,16,23,32,44,60,82,110,150,210,305,475,730,1080])
CODES={'water':1,'riverbank':1,'bay':1,'reservoir':1,'wetland':1,'basin':1,
       'farmland':2,'orchard':2,'farmyard':2,'allotments':2,'meadow':2,'plant_nursery':2,
       'wood':3,'forest':3,'scrub':3,'park':3,'tree_row':3,
       'industrial':4,'commercial':4,'retail':4,'residential':5,'construction':6,
       'beach':7,'sand':7,'bare_rock':7,'shingle':7}
RANGES={'highway':250,'building':405,'zone':1050,'waterway':480,'railway':120}
def find_class(t):
    for key in ('building','highway'):
        if key in t:return key,0
    for key in ('natural','landuse','leisure','waterway'):
        if t.get(key)in CODES:return 'zone',CODES[t[key]]
    if t.get('waterway') in ('river','canal','stream','drain'):return 'waterway',0
    return None,None

class Context:
    def __init__(self):
        self.records=[];geos=[]
        self.dem=DEM()
        with (WORK/'context.ndjson').open()as f:
            for line in f:
                i,t,p=json.loads(line)
                kind,code=find_class(t)
                if not kind:continue
                if kind=='highway' and (t.get('tunnel')or t['highway']in ('abandoned','construction','steps','footway','cycleway','pedestrian','bridleway','platform')):continue
                if kind in ('zone','building'):
                    if len(p)<4 or p[0]!=p[-1]:continue
                    g=Polygon(p)
                    if g.area<(70 if kind=='zone'else 21):continue
                    if kind=='zone' and not g.is_valid:g=g.buffer(0)
                else:g=LineString(p)
                if g.is_empty:continue
                self.records.append((kind,i,t,code));geos.append(g)
        self.tree=STRtree(geos)
        rail=json.loads((WORK/'rail.json').read_text())
        self.rails=[];geos=[];self.transit=[]
        for i,t,p in rail['ways']:
            if len(p)>1 and not t.get('service') and not t.get('tunnel') and t.get('name') in ('台灣高速鐵路','臺灣高速鐵路','臺中捷運綠線'):
                self.transit.append((t['railway']=='rail',LineString([x[1:]for x in p])))
            if t.get('railway')!='rail' or t.get('gauge')not in('1067',None) or t.get('tunnel') or len(p)<2:continue
            g=LineString([x[1:]for x in p])
            if g.length<12:continue
            self.rails.append((i,t));geos.append(g)
        self.rtree=STRtree(geos)
    def scan(self,path):
        found=defaultdict(list)
        for j in sorted(self.tree.query(path.buffer(1050,quad_segs=2))):
            k,i,t,e=self.records[j];g=self.tree.geometries[j]
            if shp.dwithin(g,path,RANGES[k]):found[k].append((g,i,t,e))
        return found

class Landscape:
    def __init__(self,ctx,a):
        self.ctx=ctx
        self.a=a
        self.cross=json.loads((WORK/(a.k+'-crossings.json')).read_text())
        self.names=list(a.stations)
        self.parts=list(a.stations.values())
        self.bridges=a.bs
        self.raw=old_axes()
        self.horizon=Horizon(a,ctx.dem)
        self.cover=[]
        self.out=[]
        self.min=math.floor(a.min/TL)*TL if a.k!='C' else FORK
        self.max=math.ceil(a.max/TL)*TL
    def raw_height(self,p,s):
        a=self.a;zero=np.interp(s,a.step,a.zero)
        h=self.ctx.dem.at(p)
        return np.where(h>-50,h-zero,np.interp(s,a.step,a.floor-a.zero))
    def ground(self,p,s,o):
        # 道床為零高基準。橋面與地面分層，洞口正面由 3D 洞門封合。
        a=self.a;mid=a.gap(s)*.5
        d=np.abs(o-mid)-mid
        h=self.raw_height(p,s)
        track=a.h(s)
        floor=track-.73+np.zeros_like(h)
        for l,r in self.nearBr:
            length=r-l;mix=blend(s,l,r,min(45,length/2))
            floor+=mix*(np.minimum(track-(2.4 if length<85 else 5.4),np.maximum(track-34,h-.5))-floor)
        for n,st in self.nearSt.items():
            l,r=st['S']
            if self.deck(st['s']):continue
            d-=blend(s,l-25,r+25,130)*18
        f=fade((d-5)/32)
        # 隧道內山體在軌頂之上，中央帶於洞頂另封，不讓地形橫切行車淨空。
        for l,r in self.nearTun:
            m=blend(s,l,r,24)
            f*=1-m*(1-fade((d-(18 if a.k=='K'and l<667000 else 4))/18))
        return floor+(h-floor)*f
    def deck(self,s):return any(l<=s<=r for l,r in self.nearBr)
    def region(self,xy):
        shape=xy.shape[:-1]
        pts=xy.reshape(-1,2)
        kind=np.zeros(len(pts),dtype='u1')
        if not self.zones:return kind.reshape(shape)
        # 小範圍水域和現況工區覆蓋大片土地使用分區。
        for g,_,__,c in self.zones:
            x0,z0,x1,z1=g.bounds
            m=np.where((pts[:,0]>=x0)&(pts[:,0]<=x1)&(pts[:,1]>=z0)&(pts[:,1]<=z1))[0]
            if len(m):kind[m[shp.contains_xy(g,*pts[m].T)]]=c
        return kind.reshape(shape)
    def terrain(self):
        a=self.a;t=self.tile
        s=np.arange(self.left,self.right+STEP-1e-3,STEP);s[-1]=self.right
        u=s[:,None];off=a.gap(u)*.5+BANDS
        xy=a.xy(u,off)
        h=self.ground(xy,u,off)
        # 密彎兩側外圈避免反折山體侵入軌道。修正回頭接近軌道的網格。
        ps,os=a.so(xy.reshape(-1,2));ps=ps.reshape(h.shape);os=os.reshape(h.shape)
        tunnel=np.zeros_like(ps,dtype=bool)
        for l,r in self.nearTun:tunnel|=(ps>l+50)&(ps<r-50)
        mask=(abs(os-a.gap(ps)*.5)<45)&(abs(ps-u)>65)&~tunnel
        h[mask]=np.minimum(a.h(ps[mask])-.8,h[mask])
        color=self.region(xy)
        center=np.abs(off-a.gap(u)*.5)<a.gap(u)*.5+3
        color[center&~np.logical_or.reduce([(u>=l)&(u<=r)for l,r in self.nearBr]or [np.zeros_like(u,dtype=bool)])]=0
        wet=color==1
        # 河道有自己的窪地。橋下仍須留出梁底距離。
        h[wet]=np.minimum(h[wet],(a.h(u)-1.45+np.zeros_like(h))[wet])
        shore=self.horizon.bound(s)
        sea=(off>shore[:,None])
        if sea.any():
            color[sea]=8
            h[sea]=(-np.interp(s,a.step,a.zero)[:,None]+np.zeros_like(h))[sea]
        t['land']=[STEP,BANDS.tolist(),pack(h*10),base64.b64encode(color.tobytes()).decode()]
        t['farLand']=pack(self.horizon.mesh(self.origin,self.left,self.right))
    def objects(self):
        a=self.a;t=self.tile;o=self.origin
        # 每棟建物僅由其中心所在圖磚負責。遠景量體使用高度、層數及建築種類。
        records=self.contents['building']
        if not records:return
        centers=shp.get_coordinates(shp.centroid([g for g,*_ in records]))
        s,y=a.so(centers)
        dist=np.maximum(-y,y-a.gap(s))
        valid=(self.left<=s)&(s<self.right)&(dist>8)&(dist<395)
        area=shp.area([g for g,*_ in records])
        valid&=(dist<120)|(area>130)|((dist<225)&(area>55))
        idx=np.flatnonzero(valid)
        if not len(idx):return
        rect=shp.oriented_envelope([records[j][0]for j in idx])
        kept=[(j,g) for j,g in zip(idx,rect)if g.geom_type=='Polygon'and g.area>17]
        if not kept:return
        idx=np.array([x[0]for x in kept]);corner=np.array([g.exterior.coords[:4] for _,g in kept])
        ps,os=a.so(corner.reshape(-1,2));ps=ps.reshape(-1,4);os=os.reshape(-1,4)
        gap=a.gap(ps);ds=np.maximum(-os,os-gap)
        valid=(ds.min(1)>5.8)&((os.min(1)>0)|(os.max(1)<0))
        valid&=np.max(np.linalg.norm(np.diff(corner,axis=1),axis=2),axis=1)<170
        for n,st in self.nearSt.items():
            valid&=~((np.min(abs(ps-st['s']),axis=1)<295)&(ds.min(1)<(27 if n in ('臺中','竹南','彰化','新竹','苗栗','鶯歌')else 17)))
        h=self.ground(corner,ps,os)
        y=h.min(axis=1)-.8
        b=[]
        for v in np.flatnonzero(valid):
            j=idx[v];g,i,m,_=records[j];d=dist[j]
            if m.get('railway')in ('station','platform') and d<50:continue
            industrial=m['building']in ('warehouse','industrial','factory','barn','farm_auxiliary')or area[j]>720 and not m.get('building:levels') and d<160
            levels=re.search(r'\d+',m.get('building:levels',''))
            height=re.match(r'[\d.]+',m.get('height',''))
            ht=float(height[0]) if height and height[0].count('.')<=1 and height[0]!='.' else (int(levels[0])*3.25 if levels else
                    (7+i%5 if industrial else (2+i%4)*3.2))
            ht=np.clip(ht,3.4,150)+min(9,float(h[v].max()-y[v]))
            b.append([*np.round((corner[v]-o).ravel(),1).tolist(),round(float(ht),1),int(i%6),int(industrial),round(d),round(float(y[v]),2)])
        b.sort(key=lambda r:r[11])
        t['H']=b[:700]
    def roads(self):
        a=self.a;t=self.tile;o=self.origin
        roads=[];buffered=[]
        # 跨線橋必須在軌頂之上保留電車線空間。平交道另按道口交點接上引道。
        for kind in ['highway','waterway']:
            for g,i,tags,c in self.contents[kind]:
                water=kind=='waterway';typ=tags.get('highway')
                if water and tags['waterway']=='drain':continue
                w=road_width(tags) if not water else {'river':28,'canal':7,'stream':4}.get(tags['waterway'],4)
                elevated=tags.get('bridge') not in (None,'no') and tags.get('layer','1')!='-1'
                if water:elevated=False
                if typ=='service'and g.length<12:continue
                if not water and not elevated and self.path.distance(g)>135 and typ in ('service','unclassified','track','residential'):continue
                line=g.simplify(1.05)
                if g.length>125:line=line.segmentize(30)
                p=np.array(line.coords)
                if len(p)<2:continue
                s,v=a.so(p);d=np.maximum(-v,v-a.gap(s))
                if s.max()<self.left-20 or s.min()>self.right+20:continue
                h=self.ground(p,s,v)
                under=np.zeros(len(p),bool)
                for l,r in self.nearBr:under|=(s>l+7)&(s<r-7)
                if water:h-=.3
                elif elevated:
                    h+=np.maximum(4.5,a.h(s)-h+8.5)
                else:h+=.08
                # 長線交點再分段，按中點分配，不重畫相鄰圖磚。
                center=(p[1:]+p[:-1])*.5;u,b=a.so(center)
                near=np.maximum(-b,b-a.gap(u))
                ok=(u>=self.left)&(u<self.right)&(near<(370 if water or elevated else 200))
                if not water and not elevated:
                    gap=w/2+3
                    safe=(d[:-1]>gap)&(d[1:]>gap)&(near>gap)&(v[1:]*v[:-1]>0)
                    ok&=safe|(under[:-1]&under[1:])
                    for q in self.nearX:
                        ok&=(abs(u-q['s'])>q['w']+6)|(near>18)
                    for st in self.nearSt.values():
                        if self.deck(st['s']):continue
                        ok&=(abs(u-st['s'])>235)|(near>17+w/2)
                if water:
                    gap=w/2+4
                    ok&=((d[:-1]>gap)&(d[1:]>gap)&(near>gap)&(v[1:]*v[:-1]>0))|(under[:-1]&under[1:])
                if not elevated:
                    for l,r in self.nearTun:
                        ok&=(u<l-20)|(u>r+20)|(near>27+w)
                    if a.k=='K':
                        ok&=(u>666680)|(near>32+w)
                if elevated:
                    # 跨軌道路的 OSM 橋端常分成數個 way。跨線前後 50 m 保持線下淨高。
                    h=np.maximum(h,a.h(s)+8.5)
                    for k in np.flatnonzero(v[:-1]*v[1:]<=0):
                        pt=(s[k]*v[k+1]-s[k+1]*v[k])/(v[k+1]-v[k] or 1)
                        if self.left<=pt<self.right:
                            factor=min(2.2,math.dist(p[k],p[k+1])/max(.1,abs(v[k+1]-v[k])))
                            self.cover.append([round(pt-w*factor/2,1),round(pt+w*factor/2,1)])
                cuts=np.flatnonzero(np.diff(np.r_[False,ok,False]))
                for l,r in zip(cuts[::2],cuts[1::2]):
                    q=p[l:r+1];y=h[l:r+1]
                    if np.ptp(q,0).max()<2:continue
                    if not water and np.max(abs(np.diff(y))/np.maximum(.6,np.linalg.norm(np.diff(q,axis=0),axis=1)))>.32:continue
                    roads.append([int(2 if water else elevated),w,np.round(q-o,1).ravel().tolist(),np.round(y,2).tolist()])
                    buffered.append(LineString(q).buffer(w/2+1.7))
        t['roads']=roads;self.roadAreas=buffered
    def elevated_rail(self):
        # 高鐵及捷運使用自身軌心，不共用臺鐵曲線，也不納入臺鐵股道和號誌。
        a=self.a;t=self.tile;t['metro']=[]
        if a.k!='M':return
        for fast,g in self.ctx.transit:
            if self.path.distance(g)>425:continue
            p=np.array(g.simplify(.16).segmentize(15).coords)
            u,d=a.so(p)
            s,o=a.so((p[1:]+p[:-1])*.5)
            within=(s>=self.left)&(s<self.right)&(abs(o)<(470 if fast else 230))
            if not fast:within&=(s>853000)&(s<868000)
            ids=np.flatnonzero(np.diff(np.r_[False,within,False]))
            for l,r in zip(ids[::2],ids[1::2]):
                q=p[l:r+1];v=u[l:r+1]
                if len(q)<2:continue
                # 跨線處以軌頂淨高控制。承梁高度、下部橋墩間距皆為推定。
                h=a.h(v)+np.where(v>867400,16.8,11.5) if fast else a.h(v)+np.where(v<855000,12.3,9.5)
                if fast and 867300<np.mean(v)<868150:h[:]=a.h(867620)+16.8
                t['metro'].append([int(fast),np.round(q-self.origin,2).ravel().tolist(),np.round(h,2).tolist()])
    def hsinchu(self,aux):
        # 1137 次 2:16:56～2:18:08。內灣線與正線並行，不能在離軌 3.45 m
        # 或車站裁切邊界直接截斷。中間沿 OSM，站內橫距配合遊戲月台推定。
        a=self.a
        ids={141030694,327757937,1558813187,1558810416,327757935}
        ways={}
        for j,(i,_) in enumerate(self.ctx.rails):
            if i in ids:
                p=np.array(self.ctx.rtree.geometries[j].segmentize(6).coords)
                s,y=a.so(p)
                ways[i]=np.c_[s,y]
        _,(_,_,end,_),w,_=a.stations['北新竹']['aux'][0]
        _,(_,_,_,stop),width,_=a.stations['新竹']['aux'][0]
        def rail(path,left,right):
            u,v=np.vstack([ways[i] for i in path]).T
            order=np.argsort(u)
            l,r=max(self.left,left),min(self.right,right)
            if r<=l:return
            s=np.linspace(l,r,math.ceil((r-l)/4)+1)
            y=np.interp(s,u[order],v[order])
            if path[0]==327757937:
                y=-w+(np.minimum(y,-3.85)+w)*fade((s-end)/80)
            elif path[0]==141030694:
                y=-15.9+(y+15.9)*fade((s-771700)/110)
            else:
                # 兩座島式月台間的內灣線，兩端分別接到共用岔心。
                y-=blend(s,772695,773001,123)*(y+15.42)
                y+=fade((s-773001)/(right-773001))*(-width-y)
            aux.append([np.round(a.xy(s,y)-self.origin,2).ravel().tolist(),np.round(a.h(s),2).tolist()])
        join=ways[141030694][:,0].max()
        rail([327757937],end,join)
        rail([141030694],ways[141030694][:,0].min(),join)
        rail([1558813187,1558810416,327757935],join,min(stop,ways[327757935][:,0].max()))
        return ids
    def extra(self):
        a=self.a;t=self.tile
        aux=[]
        drawn=self.hsinchu(aux) if a.k=='M' and self.k in (321,322) else set()
        parallel={('L',337350414):('追分',1,False),('L',337350401):('追分',1,True),
                  ('L',103544834):('成功',1,False),('L',337350415):('成功',1,True),
                  ('M',103544880):('成功',1,True),('C',773909570):('追分',-1,True)}
        # 站場附近保留實際的側股、出入庫線與分歧。主線、可行車待避股另由同一張行車表繪製。
        for j in sorted(self.ctx.rtree.query(self.path.buffer(105,quad_segs=2))):
            g=self.ctx.rtree.geometries[j]
            i,tags=self.ctx.rails[j]
            if i in drawn:continue
            p=np.array(g.simplify(.15).segmentize(9).coords)
            s,y=a.so(p);d=np.maximum(-y,y-a.gap(s))
            # 新豐北端，369651830 在節點 3304205495 併入 323643704。
            # 遊戲的側線比原圖提早分岔，把支線尾段接到同一股的平滑曲線上。
            if a.k=='M' and self.k==317 and i==369651830:
                _,(l,b,_,_),width,_=a.stations['新豐']['aux'][0]
                ramp=-width*fade((s-l)/(b-l))
                join=np.flatnonzero(ramp>y)[0]-1
                assert join>=0, "新豐側線節點需重新核對"
                s=s[join:]
                y=y[join:]
                y[0]=ramp[join]
                stop=next(iter(np.flatnonzero(abs(y)>90)),len(s))
                pts=a.xy(s[:stop],y[:stop])
                aux.append([np.round(pts-self.origin,2).ravel().tolist(),np.round(a.h(s[:stop]),2).tolist()])
                continue
            # 鶯歌站外中興一號支線。一般去重會消掉靠近正線的岔端和整條渡線。
            # 用圖資節點投影銜接已平滑的站場側線；只畫鋼軌，不新增行車進路。
            if a.k=='M' and self.k==298 and i in (300628440,1061049401):
                if i==300628440:
                    _,(_,_,c,r),width,_=a.stations['鶯歌']['aux'][0]
                    start=-width*float(fade((r-s[0])/(r-c)))
                    mix=fade((s-s[0])/(716048-s[0]))
                    y=start+(np.minimum(y,-3.8)-start)*mix
                else:
                    y[-1]=0
                # 遠端回折後也可能投影回本磚。只取從岔端到首次越界的連續點。
                stop=next(iter(np.flatnonzero((s>self.right+4.5)|(abs(y)>90))),len(s))
                pts=p[:stop].copy()
                adjust=s[:stop]<716120
                pts[adjust]=a.xy(s[:stop][adjust],y[:stop][adjust])
                aux.append([np.round(pts-self.origin,2).ravel().tolist(),np.round(a.h(s[:stop]),2).tolist()])
                continue
            # 兩個接軌站的另一線不能被站區去重截掉。保持兩股夾一島，
            # 站外接回 OSM。橫距配合遊戲已平滑的軌心，非現場量測。
            if (a.k,i) in parallel:
                name,sign,outer=parallel[a.k,i]
                _,l,r,_,w=a.stations[name]['extraPF']
                axis=a.gap(s) if sign>0 else 0
                target=axis+sign*(6.3+w+1.8 if outer else 4.5)
                mix=blend(s,l-18,r+18,95)
                y=y+(target-y)*mix
                if a.k=='L' and name=='成功':
                    y=np.where((s>914350)&(s<914570),np.maximum(y,axis+3.95),y)
                p[mix>0]=a.xy(s[mix>0],y[mix>0])
                d=np.maximum(-y,y-a.gap(s))
            mask=(d>3.45)&(d<90)&(s>=self.left-4.5)&(s<self.right+4.5)
            if not mask.any():continue
            for n,st in self.nearSt.items():
                if (a.k,i) in parallel and parallel[a.k,i][0]==n:continue
                margin=6 if st['side'][0]=='I'else max(st['width'])+3.8
                if st.get('extraPF') or n=='竹南':
                    mask&=(abs(s-st['s'])>310)|(d>26)
                mask&=(abs(s-st['s'])>244)|(d>margin+1.7)
                for side,(l,b,c,r),w,face in st['aux']:
                    off=-y if side=='L'else y-a.gap(s)
                    mask&=(s<l-8)|(s>r+8)|(off<0)|(off>w+3.1)
            for l,r in self.nearTun:mask&=(s<l-12)|(s>r+12)
            for l,r in self.nearBr:
                if not tags.get('bridge') and r-l>100:mask&=(s<l)|(s>r)
            for l,r in zip(*(np.flatnonzero(np.diff(np.r_[False,mask,False]))[i::2]for i in (0,1))):
                if r-l<2 or math.dist(p[l],p[r-1])<22:continue
                v=p[l:r];u=s[l:r]
                aux.append([np.round(v-self.origin,2).ravel().tolist(),np.round(a.h(u),2).tolist()])
        t['extra']=aux
    def vegetation(self):
        a=self.a;t=self.tile
        rng=np.random.default_rng(3000+self.k)
        # 同一網格重建時沿用相同種子。鄰近道口、站台或橋面不生成草木。
        pts=[]
        for d1,d2,count in [(3.6,8.5,1850),(8,32,1400),(32,120,1500),(120,325,800)]:
            sign=rng.choice([-1,1],count)
            s=rng.uniform(self.left,self.right,count)
            d=rng.uniform(d1,d2,count)
            o=d*sign+(sign>0)*a.gap(s)
            pts.extend(zip(s,o,d))
        s,y,d=np.asarray(pts).T;p=a.xy(s,y)
        c=self.region(p)
        prob=np.choose(c,[.55,0,.07,.97,.18,.14,.03,.03])
        mask=(rng.random(len(p))<prob)&(y<self.horizon.bound(s)-10)
        for l,r in self.nearTun:mask&=(s<l-6)|(s>r+6)|(d>27)
        for l,r in self.nearBr:mask&=(s<l-9)|(s>r+9)|(d>20)
        for q in self.nearX:
            w=q['w']/2
            mask&=(abs(s-q['s'])>w+11+.35*d)|(d>100)
        for n,st in self.nearSt.items():
            mask&=(abs(s-st['s'])>245)|(d>(42 if n in ('苗栗','竹南','彰化','新竹') else 23))
            for side,(l,b,e,r),w,face in st['aux']:mask&=(s<l-10)|(s>r+10)|(d>w+8)
        if self.roadAreas:
            tree=STRtree(self.roadAreas)
            mask[tree.query(shp.points(p),predicate='within')[0]]=False
        if t['H']:
            tree=STRtree([Polygon(np.array(q[:8]).reshape(4,2)+self.origin)for q in t['H']])
            mask[tree.query(shp.points(p),predicate='dwithin',distance=1.3)[0]]=False
        u,v=s[mask],y[mask]
        d=d[mask];xy=p[mask];c=c[mask]
        size=rng.uniform(.66,1.29,len(xy))
        kind=np.where(d<6,5,np.where(d<9,4,rng.integers(0,3,len(xy))))
        size=np.where((c==3)&(kind<4),size*1.35,size)
        h=self.ground(xy,u,v)-np.where(kind>3,.23,1.8)
        # 近道路邊緣優先，遠景只保留高樹。
        out=np.c_[(xy-self.origin)*10,h*10,kind,size*100]
        t['trees']=pack(out)
    def build(self,k):
        a=self.a;self.k=k
        lo=self.left=max(k*TL,a.min-(72 if a.k=='K' else 0));hi=self.right=min((k+1)*TL,a.max)
        s=(hi+lo)/2;o=self.origin=np.rint(a.xy(s))
        n=lambda b:round(float(a.sn(b)),2)if b not in (JOIN_K,JOIN_W)else self.raw['nb'][round(b/TL)]
        self.tile=t=dict(o=o.astype(int).tolist(),s=[k*TL,round(hi,4)],lo=round(float(lo),4),
            n=[n(lo),n(hi)],an=round(math.atan2(*a.xy(s,1)[::-1]-a.xy(s)[::-1]),4),
            west=a.k if k>=329 or k<280 else 'W')
        self.nearSt={name:st for name,st in a.stations.items()if lo-820<st['s']<hi+820}
        self.nearBr=[q for q in a.bs if q[0]<hi+300 and q[1]>lo-300]
        self.nearTun=[q for q in a.ts if q[0]<hi+300 and q[1]>lo-300]
        self.nearX=[q for q in self.cross if lo-100<q['s']<hi+100]
        t['XG']=[dict(s=g['s'],sn=g['sn'],t=g['t'],d=g['d'],w=g['w'],n='',p=np.round(a.xy(g['s'])-o,2).tolist())for g in self.nearX if lo<=g['s']<hi]
        self.path=LineString(a.xy(np.linspace(lo,hi,96)))
        self.contents=self.ctx.scan(self.path)
        self.zones=sorted(self.contents['zone'],key=lambda u:-u[0].area)
        t['H']=[]
        self.terrain()
        self.objects()
        self.roads()
        self.extra()
        self.elevated_rail()
        self.vegetation()
        prefix={'K':'k','W':'w','M':'m','C':'c','L':'j'}[t['west']]
        path=OUT/f'{prefix}{k}.json'
        write(path,t)
        return [path.stem,len(t['H']),len(t['roads']),len(t['extra']),len(t['XG']),path.stat().st_size//1024]
    def run(self,tiles):
        for k in range(int(self.min/TL),int(self.max/TL)):
            if tiles and k not in tiles:continue
            row=self.build(k)
            self.out.append(row);print(*row,flush=True)
        if not tiles:
            write(WORK/(self.a.k+'-cover.json'),self.cover)
            write(WORK/(self.a.k+'-tiles.json'),self.out)

if __name__=='__main__':
    import time
    start=time.monotonic()
    c=Context();print('環境',len(c.records),'鐵路',len(c.rails),flush=True)
    for k in (sys.argv[1] if len(sys.argv)>1 else KEYS):
        a=Axis(k).read();L=Landscape(c,a);L.run(set(map(int,sys.argv[2:])))
        print(k,len(L.out),round(time.monotonic()-start,2),'s',flush=True)
