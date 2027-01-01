"""西部雙股斷面、測量資料與里程轉換。全程單位為公尺。"""
import numpy as np,json,sys,math
from pathlib import Path
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter1d as smooth,median_filter
from scipy.linalg import solveh_banded
from spine import *
class Axis:
    def __init__(self,code):
        f=load_spine(code)
        self.k=code
        self.s,self.n,self.p,self.q,self.basis=[f[i]for i in ['s','n','left','right','basis']]
        self.meta=json.loads((WORK/f'{code}-meta.json').read_text())
        self.min=self.s[0];self.max=self.s[-1]
        self.ts=self.meta['tunnels'];self.bs=self.meta['bridges']
        self.St=self.meta['station']
        self.norm=normal(self.p);self.dt=np.c_[self.norm[:,1],-self.norm[:,0]]
        self.width=np.sum((self.q-self.p)*self.norm,axis=1)
        self.tree=cKDTree(self.p)
    def xy(self,s,lateral=0):
        i=np.clip(np.searchsorted(self.s,s)-1,0,len(self.s)-2)
        u=((s-self.s[i])/(self.s[i+1]-self.s[i]))[...,None]
        return self.p[i]+(self.p[i+1]-self.p[i])*u + (self.norm[i]+(self.norm[i+1]-self.norm[i])*u)*np.asarray(lateral)[...,None]
    def sn(self,s):
        return np.interp(s,self.s,self.n)+np.maximum(0,np.asarray(s)-self.max)+np.minimum(0,np.asarray(s)-self.min)
    def gap(self,s):return np.interp(s,self.s,self.width)
    def station(self,s):return min(self.St,key=lambda n:abs(self.St[n]-s))
    def so(self,xy):
        xy=np.asarray(xy)
        i=self.tree.query(xy)[1];v=xy-self.p[i]
        return self.s[i]+(v*self.dt[i]).sum(-1),(v*self.norm[i]).sum(-1)
    def read(self):
        m=np.load(WORK/(self.k+'-elevation.npz'))
        self.step,self.track,self.floor,self.zero=m['s'],m['track'],m['ground'],m['zero']
        self.stations=json.loads((WORK/(self.k+'-stations.json')).read_text())
        return self
    def h(self,s):return np.interp(s,self.step,self.track-self.zero)
    def ground(self,s):return np.interp(s,self.step,self.floor-self.zero)

def platforms(a):
    # 原始 OSM 輪廓投影至實際沿軌里程。兩側月台分開量，不把 TDX 門口當月台中心。
    data=json.loads((WORK/'rail.json').read_text())
    measured={};by={}
    for i,t,pts in data['ways']:
        if t.get('railway')!='platform' or not pts:continue
        v=np.array(pts)[:,1:];pt=v.mean(0)
        if a.tree.query(pt)[0]>50:continue
        s,o=a.so(v);m=float(np.median(o))
        n=a.station((s.min()+s.max())/2)
        if abs((s.min()+s.max())/2-a.St[n])>250 or np.ptp(s)<80:continue
        if t.get('name')=='非供用月台':continue
        measured.setdefault(n,[]).append((i,float(s.min()),float(s.max()),float(m),float(np.ptp(o))))
    # 長度破口只按本版站停編組的客車需求補齊，明列為推定，不當成實測。
    sizes={'pp500':244,'pp':244,'express':253,'puyuma':169,'taroko':167,'local':164,'emu500':163,
          'emu700':164,'semi':204,'dr3100':206,'chukuang':186}
    actual={}
    for r in json.loads((SRC/'H/ref/tt.json').read_text()):
        for item in r[6].split(','):
            n,arr,dep,*_=item.split()
            if arr!=dep or n in r[4].split('→'):actual[n]=max(actual.get(n,0),sizes.get(r[3],0))
    source=[]
    for n,x in a.St.items():
        opt=measured.get(n,[])
        keep={'內壢':[525149323],'三義':[275433849,275433850],'后里':[522890636,522890635],
              '竹南':[705413428]if a.k=='M'else[198600400],'新竹':[230154949,323929015],
              '臺中':[859125005,859125004],
              '北新竹':[229997896],'新埔':[401195750],'通霄':[583088485],'沙鹿':[338122991],
              '成功':[337350433 if a.k=='L' else 337350434],'八堵':[525611049],'彰化':[522823771,522823772]}
        selected=[r for r in opt if r[0]in keep[n]] if n in keep else opt
        assert selected,(n,x,opt)
        island=n in ISLAND
        if island:two=[min(selected,key=lambda v:abs(v[3]-a.gap(x)/2))]*2
        else:two=[min(selected,key=lambda e:e[3]),max(selected,key=lambda e:e[3])]
        models=[];fra=[0,0]
        for z,(_,l,r,m,w) in enumerate(two):
            if z:
                l,r=float(a.sn(l)),float(a.sn(r))
            # 鳳鳴臨時站工程資料載明 220 m。平鎮現場 OSM 量得不足十車，參照規劃長度。
            length={'鳳鳴':220,'平鎮':220}.get(n,round(r-l,1))
            target=length
            if n=='彰化':
                # 同站同線沿用南段月台端點，接點兩側一致。
                old=old_axes()['st'][0]['SN'[z]];l,r=[a.meta['join'][z]+v for v in old]
                # 舊順行股只有 214 m，短於十二輛客車。新圖磚按 OSM 的停靠面長度
                # 對齊同一站的舊中心，不移動原南段時刻或 3D 接點。
                target=max(r-l,length)
                l,r=(l+r-target)*.5,(l+r+target)*.5
            else:
                target=max(length,actual.get(n,0)+4)
                center=(l+r)/2
                l,r=center-target/2,center+target/2
            models.append([round(l,2),round(r,2)])
            fra[z]=round(target,2)
        dims=list(np.clip([r[4]for r in two],3.2,8.0))
        if n in ('鳳鳴','平鎮'):dims=[3,3]
        c=round(float(np.mean(models[0])),2)
        sides=['I','I'] if island else ['L','L']
        data={'n':n,'en':(NORTH.get(n)or COAST[n])[0],'S':models[0],'N':models[1],'s':c,
            'width':[round(float(v),1)for v in dims],'side':sides,'pass':PASS.get(n,''),'type':
            'arch'if n in ARCH else 'hall'if n in OVER else 'foot'if n in FOOT else 'open'}
        # 這些面在正線和待避股之外。圖資可辨認的第三月台另畫，不取代正在使用的第二月台。
        more={'新竹':(230154950,'L'),'北新竹':(229997898,'L'),'臺中':(859127858,'R'),
              '彰化':(522823774,'L'),'追分':(337350410,'L')}
        if a.k=='L':
            more={'追分':(337350411,'R'),'成功':(337350434,'R')}
        elif a.k=='M':
            more['成功']=(337350433,'R')
        if n in more:
            ident,direction=more[n]
            extra=next((v for v in opt if v[0]==ident),None)
            if extra:
                v,l1,r1,lat,w=extra
                if n=='彰化':
                    # 舊南段的中心和 OSM 各股未重合。保留南段中心，僅採照片可見的第三座月台。
                    l1,r1=c-(r1-l1)/2,c+(r1-l1)/2
                data['extraPF']=[int(ident),round(float(l1),2),round(float(r1),2),direction,
                                  round(float(np.clip(w,3.4,7.8)),1)]
        by[n]=data
        source.append([a.k,n,*[o[0] for o in two],*[round(o[2]-o[1],1) for o in two],*fra,actual.get(n,0),'/'.join(sides),data['pass']])
    (WORK/(a.k+'-stations.json')).write_text(json.dumps(by,ensure_ascii=False))
    return source,by

def constrained_elevation(initial,weights,limit):
    # 平滑高程：二階差分抑制尖峰，交替收斂將坡度限制投影至候選範圍。
    n=len(initial);A=np.zeros((3,n))
    strength=4000;rho=800.
    A[0,:]=weights;A[0,:-2]+=strength;A[0,1:-1]+=strength*4;A[0,2:]+=strength
    A[1,:-2]-=2*strength;A[1,1:-1]-=2*strength;A[2,:-2]+=strength
    A[0,:-1]+=rho;A[0,1:]+=rho;A[1,:-1]-=rho
    d=np.clip(np.diff(initial),-limit,limit);u=np.zeros(n-1)
    for it in range(850):
        b=initial*weights;y=rho*(d-u);b[:-1]-=y;b[1:]+=y
        h=solveh_banded(A,b,lower=True,check_finite=False)
        dh=np.diff(h);d0=d;d=np.clip(dh+u,-limit,limit);u+=dh-d
        if it%50==0 and max(np.max(abs(dh-d)),np.max(abs(d-d0)))<.0003:break
    return h

def heights(a,dem,by):
    s=np.arange(math.floor(a.min/10)*10,math.ceil(a.max/10)*10+10,10.)
    # 不拿樹高或山頂代替軌面。以 20m DTM 鄰近地面作約束，橋、洞口另外插值。
    xy=a.xy(s)
    g=np.median([dem.at(a.xy(s,a.gap(s)*.5+k))for k in [-12,-5,0,5,12]],axis=0)
    valid=np.isfinite(g)&(g>-4)
    g=np.interp(s,s[valid],g[valid]);g=median_filter(g,9)
    floor=smooth(g,4);h=smooth(g,9)+.8
    weights=np.ones(len(g))
    for l,r in a.bs:
        if r-l<12:continue
        if r-l>2000 or ((l>802000 and l<804500) or (l>840000 and l<844000 and a.k=='M')):
            # 臺中高架、泰安、豐富、後龍等，舊模板高架示意 8m，圖資分段兩端接坡另平滑。
            h+=blend(s,l,r,620)*8.0
        else:
            v=blend(s,l,r,80)
            deck=np.interp(s,[l-40,r+40],np.interp([l-40,r+40],s,h))
            h=h*(1-v)+deck*v
            weights[(s>=l)&(s<=r)]=.16
    for (l,r),name in zip(a.ts,TUBE[a.k],strict=True):
        m=(s>=l-95)&(s<=r+95)
        if name.startswith('基隆'):
            # 基隆新站為半地下，相對周邊地面下沉量沿用既有模板。
            h-=fade((r+300-s)/340)*6.2
            continue
        edge=[l-95,r+95]
        h[m]=np.interp(s[m],edge,np.interp(edge,s,h))
        weights[m]=.06
    limits=np.full(len(s)-1,.20)
    for station,st in by.items():
        l,r=st['S'];m=(s>=l-10)&(s<=r+10)
        h[m]=np.median(h[m]);weights[m]=2
        limits[m[:-1]]=.035
    if a.k=='K':limits[:]=np.minimum(limits,.18)
    track=constrained_elevation(h,weights,limits)
    if a.k=='K':
        # 第三代新竹仔嶺隧道往基隆下坡 1‰（國家文化記憶庫 502322）。
        # 洞口之間固定坡度，把接坡的高差放回兩側地面段，切勿使用早期隧道縱坡。
        left,right=a.ts[1]
        i,j=np.searchsorted(s,[left-10,right+10])
        target=(s-s[i])*.001+track[i]
        delta=target[j]-track[j]
        track[i:j+1]=target[i:j+1]
        track[j+1:]+=delta*fade((a.max-s[j+1:])/1950)
    # 既有線形使用局部零高，銜接兩端的高程基準平順過渡，物理坡度用未偏移高程。
    if a.k=='K':
        zero=np.full(len(s),track[-1])
        zero+=(track-zero)*fade((s-a.max+150)/150)
    else:
        join=a.meta['join'][0]
        zero=np.interp(s,[a.min,790000,join],[track[0],10,track[-1]])
        zero+=(track-zero)*np.maximum(fade((a.min+175-s)/175),fade((s-join+300)/300))
    for name,st in by.items():
        st['h']=round(float(np.interp(st['s'],s,track-zero)),2)
    np.savez(WORK/(a.k+'-elevation.npz'),s=s,track=track,ground=floor,zero=zero)
    (WORK/(a.k+'-stations.json')).write_text(json.dumps(by,ensure_ascii=False))
    print(a.k,'坡度推定範圍',np.round([np.min(np.diff(track))*100,np.max(np.diff(track))*100],2),'‰，高程',track.min(),track.max())
    print('elevations',[(k,round(st['h']))for k,st in by.items()if a.k!='C'or st['s']>790000])
if __name__=='__main__':
    import csv
    rows=[];dem=DEM()
    for k in 'KMC':
        a=Axis(k);f,q=platforms(a)
        rows.extend(r for r in f if k!='C'or r[1]not in COMMON)
        heights(a,dem,q)
    with (WORK/'stations.csv').open('w')as f:
        w=csv.writer(f);w.writerow('資料組 站名 逆行月台圖資ID 順行月台圖資ID 圖面長S 圖面長N 模型長S 模型長N 現有停靠編組參考長 側別推定 鄰近副線'.split());w.writerows(rows)
