import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
import hashlib
import shutil
from pathlib import Path
import re,os,json,glob,base64,subprocess,sys
os.chdir((R3D+'/L/app'));src=open('make.py').read()
# ---- 1. 世界 bundle：沿用 make.py 的拼裝，換掉 game.js ----
src=src.replace("core=open('core.js').read();game=open('game.js').read()","core=open('core.js').read();game=GAME()\ncore=PATCHCORE(core)")
src=src[:src.index("open('app.js','w').write(out)")]
def ALT_NL():
    return 350975.49392068473  # alt.json 是第 14 批線長時算的；線往北延長後由 altInit 平移
LCD_=sorted(glob.glob(R3D+'/H/lcd/*.mp4'))# EMU800 車內液晶輪播的短片
def mp4s(f):# 影片長度（秒），讀 mvhd
    b=open(f,'rb').read();i=b.index(b'mvhd')+4;v=b[i];n=lambda o,l:int.from_bytes(b[i+o:i+o+l],'big');return round(n(24,8)/n(20,4) if v else n(16,4)/n(12,4),3)
def GAME():return 'window.R3LCD='+json.dumps([mp4s(f) for f in LCD_])+';window.R3HSR='+open((R3D+'/H/ref/hsr25.json')).read()+';\nwindow.R3BR='+open((R3D+'/H/ref/r3br.json')).read()+';\nwindow.R3MRT='+open((R3D+'/H/ref/mrt.json')).read()+';\nwindow.R3PTS='+open((R3D+'/H/ref/pts.json')).read()+';\nwindow.R3ALT='+open((R3D+'/H/ref/alt.json')).read()+';window.R3ALT_NL='+repr(ALT_NL())+';window.R3SIDE='+open((R3D+'/H/ref/side.json')).read()+';window.R3D8='+open((R3D+'/H/ref/dot8.json')).read()+';window.R3D9='+open((R3D+'/H/ref/dot9.json')).read()+';window.R3D30='+open((R3D+'/H/ref/dot30.json')).read()+';window.R3LIM0='+open((R3D+'/H/ref/lim0.json')).read()+';window.R3UG='+open((R3D+'/H/ref/ug25.json')).read()+';window.R3BTL='+open((R3D+'/H/ref/betel.json')).read()+';window.R3BAG='+open((R3D+'/H/ref/baggage.json'),encoding='utf8').read()+';\n'+'\n'.join(open((R3D+'/H/')+f).read() for f in('wipers.js','trains.js','trains2.js','trains3.js','freight.js','freight2.js','freight3.js','freight4.js','freight5.js','freight6.js','freight7.js','freight8.js','freight9.js','e1k.js','e900.js','e800.js','un8.js','e800n.js','e900n.js','un9.js','e3000n.js','layout5.js','e500n.js','tk.js','r100.js','tail.js','signs.js','world.js','real.js','stationroof.js','sideclear.js','sig.js','b3.js','b4.js','b5.js','b6.js','red4.js','b7.js','light.js','b8.js','b9.js','b10.js','mtn.js','b11.js','b12.js','b14.js','b15.js','b16.js','c17.js','c18.js','observed.js','scene217.js','linkmat.js','linkcross.js','linkroads.js','linkterrain.js','linktunnel.js','linkportal.js','linkqing.js','linkhalls.js','linkstock.js','linkindustry.js','linkbridges.js','linkriver.js','linkline.js','linkxincheng.js','linkplatform.js','fixtures217.js','yard217.js','c19.js','c20.js','c21.js','br.js','westTrack.js','westTile.js','c22.js','b17.js','b18.js','b19.js','sw18.js','ts.js','work.js','n7.js','kh.js','ug4.js','pid.js','red.js','pond.js','nz.js','betel.js','rain.js','ray_mesh.js','ray_rain.js','ray_cinema.js','raytrace.js','in8m.js','sgn8.js','wc8.js','disp8.js','int8.js','in9.js','in30.js','sgn7.js','in7.js','disp5.js','in5.js','led8.js','e700n.js','north.js','n217.js','sta217n.js','stop217n.js'))+(open(R3D+'/H/dbg.js').read() if os.environ.get('DBG') and os.path.exists(R3D+'/H/dbg.js') else '')+'\n'+open((R3D+'/H/cab3.js')).read().replace('//@@CABS',open((R3D+'/H/cabs3.js')).read()+'\n'+open(R3D+'/H/cab7.js').read()+'\n'+open(R3D+'/H/cabModel5.js').read()).replace('//@@WINDSHIELD',open(R3D+'/H/windshield.js').read())
def r(t,x,y,c=1):
    assert t.count(x)>=1,('找不到',x[:90]);return t.replace(x,y) if c==0 else t.replace(x,y,c)
def cut(t,a,b):
    i=t.index(a);j=t.index(b,i);return t[:i]+t[j:]
def PATCHCORE(c):
    # 地形檔：網頁用 fetch，zip 解開直接點（file://）時瀏覽器不准 fetch，改用 <script> 載
    c=r(c,"const jget=u=>fetch(u).then(r=>{if(!r.ok)throw new Error(u+' '+r.status);return r.json()});",
        open(R3D+'/H/loading.js').read())
    c=r(c,"for(const k of L)if(!TILES.has(k))","for(const k of L)if(!TILES.has(k)&&!(tileFailures.get(k)?.retryAt>performance.now()))")
    c=r(c,"note('這一段載不到，重試中')","tileFailed(k,e)")
    c=r(c,"const n2s=n=>{const b=LI.nb;","const n2s=n=>{const F=LI.nf;if(F&&n>=F.n[0]){const m=F.n.length,i=Math.max(0,Math.min(m-2,bs(F.n,n)));return Math.min(F.s0+F.st*(i+(n-F.n[i])/(F.n[i+1]-F.n[i])),LI.L[0])}const b=LI.nb;")
    c=r(c,"const s2n=s=>{const b=LI.nb,","const s2n=s=>{const F=LI.nf;if(F&&s>=F.s0){const i=Math.max(0,Math.min(F.n.length-2,Math.floor((s-F.s0)/F.st)));return F.n[i]+(F.n[i+1]-F.n[i])*((s-F.s0)/F.st-i)}const b=LI.nb,")
    c=r(c,'function at(k,t){const q=gat(k,t);','function at(k,t){const a_=altAt(k,t);if(a_)return a_;const q=swp(gat(k,t),k,t);')
    c=cut(c,'// 電車線\nfunction*catenary','function tower(');c=cut(c,'function signals(t)','function parkTrains(')
    c=cut(c,'const VSZ=[8.5','function hillQuad(');c=cut(c,'// 高架橋、引道、隧道\nfunction*sections','const BIG=');c=cut(c,'function*station(t)','function tower(') if '// 電車線' not in c else cut(c,'function*station(t)','// 電車線')
    c=r(c,"yield*station(t);","yield*station(t);yield*corridor(t,S1,N1);yield*mrt(t);yield*vwall9(t);yield*vwall10(t);yield*mtTile(t);yield*mtStruct(t);yield*betel9(t);yield*tsmc(t);yield*ssDepot(t);yield*ponds9(t);yield*nz9(t);yield*trackside(t);yield*stairsOSM(t);")
    c=r(c,"[.35,4],[1.12,1.11,1.07]","[.35,4],[.6,.59,.55]");c=r(c,"[.1,4],[1.2,1.2,1.16]","[.1,4],[.7,.69,.65]")
    c=r(c,"polyTop('water',w,WY,10)","polyTop(t.s[0]>=237600&&t.s[0]<251400?'pond':'water',w,WY,10)")
    c=r(c,"polyTop('ballast',b,-.2,2.6,W1,true)","polyTop('ballast',b,-.2,2.6,brOn&&t.s[0]<580800?[.7,.63,.6]:t.s[0]>=283000?[1.07,.95,.84]:W1,true)");c=r(c,"?.8:.3,2.6,[.92,.92,.92]","?.8:.3,2.6,brOn&&t.s[0]<580800?[.64,.58,.55]:t.s[0]>=283000?[.98,.87,.77]:[.92,.92,.92]")
    c=r(c,"yield*catenary(t,S1,N1);","yield*catenary(t,S1,N1);yield*signBoards(t);CTX.tr=t.R.filter(q=>!q.g).map(q=>q.p);")
    c=r(c,"track(r.p,r.h,r.g,i%9+3);","track(r.q||r.p,r.q?r.qh:r.h,r.g,i%9+3);");c=r(c,"if(i%4==0)yield}","if(i%4==0)yield}yield*swDraw(t);",1)
    c=r(c,"if(t.car.length){","linkRoads.traffic(t);if(t.car.length){")
    c=r(c,"parkTrains(t);yield*flush()","parkTrains(t);yield*finish217(t);yield*north217(t);t.roofGrid=null;linkRoads.clear(t);yield*flush()")
    c=r(c,"yield*catenary(t,S1,N1);","cat16(t);catFix(t);masts217(t);yield*catenary(t,S1,N1);yield*streetLamps(t);yield*platLamps(t);")
    i=c.index("const S1=slice(");j=c.index(";",c.index("N1=slice(",i));c=c[:j+1]+"tnFix(t);ugFix25(t);hsFix(t);cut18(t);ssFix(t);tsFix(t);btFix(t);pdFix(t);t.S1=S1;t.N1=N1;sideClear.prepare(t);linkRoads.streetLevels(t);turnoutTrack217(t);swPrep(t);sane(t);sideClear.rim(t);t.H=t.H.filter(h=>!cutB(t,h));if(t.T&&t.T.length&&typeof t.T[0][0]=='number'){const D_=trackDist(t);t.T=t.T.filter(q=>D_(q[0],q[1])>3.6)}t.B=t.B.filter(b=>!cutB(t,b.p[0]));"+c[j+1:]
    c=r(c,"xs:[],sig:[]","xs:[],xsg:[],sig:[]")
    # 3D 圖磚的所有權在 H/resources.js，保留核心原有的平交道移除與場景移除。
    c=cut(c,"t.g.traverse(o=>{","for(const x of t.xs)")
    c=r(c,"for(const x of t.xs)","releaseTile(t);for(const x of t.xs)")
    c=r(c,"const r=job.it.next()","""let r;
    try{r=buildStep(job)}catch(error){
      const failed=job.t;job=null;drop(failed.k,failed);
      tileFailed(failed.k,Error('建模失敗'));return false;
    }""")
    c=r(c,"const t=job.t;t.state='on'","const t=job.t;tileFailures.delete(t.k);t.state='on'")
    c=r(c,"function drop(k,t){",open(R3D+'/H/resources.js').read()+"\nfunction drop(k,t){")
    c=r(c,"veg(p[0],GY,p[2],k=='betel'?3:4,k=='betel'?.8+rnd()*.3:1.15+rnd()*.4,0,k!='betel')","k=='betel'&&t.s[0]>=196800?btl9(p[0],GY,p[2],7.4+rnd()*3.4):veg(p[0],GY,p[2],k=='betel'?3:4,k=='betel'?.8+rnd()*.3:1.15+rnd()*.4,0,k!='betel')")
    # PKC 停放列車用正式塗裝
    c=r(c,"function parkTrains(t){PK={};","function parkTrains(t){PK={};t_PK=t;n7Park(t);if(![0,81600,180000,256800].includes(t.s[0]))return;")
    c=r(c,"if(r.g){if(l>210&&h<5&&rnd()<.5)","if(r.g){if(0)")
    c=r(c,"park(hop?'hop':'emu',r.p,30+i*Lc)","hop?park('hop',r.p,30+i*Lc):parkE(r.p,30+i*Lc,i,Math.min(8,Math.ceil((l-50)/Lc-1)))")
    c=r(c,"if(s>175200&&s<181200)o.push('ref');return o","return o");c=r(c,"&&(!(s>175200&&s<181200)||TILES.get('ref')?.state=='on')","")
    c=r(c,'const hop=rnd()<.45,','const hop=t.s[0]==256800||rnd()<.45&&!(t.s[1]>RL0),')
    c=r(c,"for(const f of t.fence){for(let i=0;i<f.length-1;i++){","for(const f of t.fence){for(let i=0;i<f.length-1;i++){if(fenceSkip(t,f[i]))continue;")
    c=r(c,"for(let i=0;i<t.B.length;i++){const b=t.B[i];","for(let i=0;i<t.B.length;i++){const b=t.B[i];if(blkSkip(t,b.p[0]))continue;")
    c=r(c,"[1,6],[.95,.95,.93]);if(h[0]>3)ribbon('conc',p,h,-2.9,-1.7,1.7,[.6,6],[.5,.5,.5]","[1,6],[.6,.59,.56]);if(h[0]>3)ribbon('conc',p,h,-2.9,-1.7,1.7,[.6,6],[.4,.395,.38]")
    i=c.index("if(acc>34&&h[1]>3.4&&ri%2==0){acc=0;const n=N[i+1];");j=c.index("}}}",i);c=c[:i]+"if(acc>34&&h[1]>3.4&&ri%2==0){acc=0;const n=N[i+1],TD=trackDist(t),Y=Math.atan2(-n[1],n[0]),x=p[1][0],z=p[1][1],K=[.6,.59,.56];if(TD(x,z)>3.6||h[1]>16)box('conc',x,GY-.3,z,2.6,h[1]-1.6,2.2,Y,K,5);else{let ok=0;for(const o of[5.5,7,8.5,10]){const A=[x+n[0]*o,z+n[1]*o],B=[x-n[0]*o,z-n[1]*o];if(TD(...A)>3&&TD(...B)>3){for(const q of[A,B])box('conc',q[0],GY-.3,q[1],1.9,h[1]-1.7,1.9,Y,K,5);box('conc',x,h[1]-3.1,z,o*2+2,1.3,2.1,Y,K,5);ok=1;break}}if(!ok)acc=24}"+c[j:]
    c=r(c,"[.4,6],[.98,.98,.95]","[.4,6],[.66,.65,.62]");c=r(c,"[.2,6],[.9,.9,.88]","[.2,6],[.6,.59,.57]");c=r(c,"[.4,6],[.8,.8,.78]","[.4,6],[.52,.51,.49]");c=r(c,"[.6,6],[.9,.9,.88]","[.6,6],[.6,.59,.57]")
    c=r(c,"[1,6],[.95,.95,.92],n=>","[1,6],[.6,.59,.56],n=>");c=r(c,"[ph/6,6],W1,n=>[n[0]*s","[ph/6,6],[.68,.67,.64],n=>[n[0]*s");c=r(c,"[ph/6,6],W1,n=>[-n[0]*s","[ph/6,6],[.6,.59,.57],n=>[-n[0]*s");c=r(c,"s*(w-.22),s*w,[.05,6])","s*(w-.22),s*w,[.05,6],[.74,.73,.7])");c=r(c,"[w/3,6],[.55,.55,.54]","[w/3,6],[.42,.41,.4]")
    # 蘇澳支線：240、241 兩塊換成 s240、s241
    c=r(c,"jget('t/'+(typeof k=='number'?String(k).padStart(2,'0'):k)+'.json')","jget('t/'+(typeof k=='number'?brF(k):k)+'.json',t)");c=r(c,"const o=L.filter(j=>j>=0&&j<LI.NT)","const o=L.filter(j=>j>=(LI.first??(brOn?240:0))&&j<LI.NT)");c=r(c,"every(j=>j<0||","every(j=>j<(LI.first??(brOn?240:0))||")
    c=r(c,"yield*station(t);yield*corridor","yield*stationRoof.build(t);yield*corridor")
    c=r(c,".then(d=>{t.d=d;if(k=='ref')",".then(d=>{if(TILES.get(k)!==t)return;if(!Array.isArray(d?.o))throw Error('格式錯誤');t.d=d;if(k=='ref')");c=r(c,".catch(e=>{TILES.delete(k);",".catch(e=>{if(TILES.get(k)!==t)return;TILES.delete(k);")
    return r(c,'const S1=slice(', 'if(t.west){yield*buildWestTile(t);return}const S1=slice(')
g={'__name__':'x','__file__':R3D+'/L/app/make.py','GAME':GAME,'PATCHCORE':PATCHCORE};exec(src,g);out=g['out']
out=r(out,"new THREE.InstancedMesh(g,new THREE.MeshLambertMaterial(),ps.length)",
          "new THREE.InstancedMesh(g,passengerMaterial,ps.length)")
out=r(out,"const $=i=>document.getElementById(i),","const $=i=>document.getElementById(i),");out=r(out,"cv=$('gl')","cv=document.getElementById('gl')")
i=out.index('function crossing(q0,t){const g={n:q0.n');j=out.index('let belT=0;',i);out=out[:i]+out[j:]
# 圖磚的頂點上傳後就會釋放，在 flush 合併材質後取出近景光追用的面。
out=r(out,'//@@RAY_QUERY',open(R3D+'/H/ray_query.glsl').read())
out=r(out,'//@@RAY_GLSL',open(R3D+'/H/raytrace.glsl').read())
out=r(out,'//@@CINEMA_MATERIALS',open(R3D+'/H/cinema_materials.glsl').read())
out=r(out,'const s=new THREE.Mesh(g,M[m]);s.receiveShadow=true;',
      'rayMesh.capture(CTX,m,er,P,I,C,Y);const s=new THREE.Mesh(g,M[m]);s.userData.raySurface=rayLight.types[m];s.receiveShadow=true;')
if _o.environ.get('DBG'):out=r(out,'const failed=job.t;','console.warn(error.stack||error);const failed=job.t;')
out=r(out,'function people(t){const ps=[];', 'function people(t){const ps=t.waiting||[];')
out=r(out,'const y0=GY,y1=GY+h,v=.82','const y0=G?.west?e[12]:GY,y1=y0+h,v=.82')
out=r(out,'//@@CAB_HANDLES',Path(R3D,'H/cab_handles.js').read_text())
# 北迴線洞內材質使用原本空白的頂點透明度欄位保存洞口採光，其餘圖磚維持 255。
out=r(out,'C[j+3]=255','C[j+3]=b.sky?b.sky[i]:255')
out=r(out,"ballast:anti(L({map:T.ballast}),0)","ballast:bvar(L({map:T.ballast}))")
out=r(out,"function mixG(m){","function bvar(m){m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`vec3 b0=texture2D(map,vMapUv).rgb;float b1=dot(texture2D(map,vMapUv*.043,3.5).rgb,vec3(.33)),b2=dot(texture2D(map,vMapUv*.011+.3,3.5).rgb,vec3(.33));float bv=clamp((b1-.42)*3.2+(b2-.42)*3.,-.5,.5);vec3 bc=mix(vec3(dot(b0,vec3(.33))),b0,.7);diffuseColor.rgb*=bc*mix(vec3(.93,.95,.98),vec3(1.12,1.0,.84),bv+.5)*(1.+bv*.22);`)};return m}\nfunction mixG(m){")
# 天空：晴天用實拍、其他時段用原版的天色
i=out.index("uniform sampler2D t;uniform vec3 h;uniform float r;varying vec3 d;")
out=r(out,"uniform sampler2D t;uniform vec3 h;uniform float r;varying vec3 d;","uniform sampler2D t;uniform vec3 h;uniform float r;uniform vec3 top;uniform float w;uniform float dim;uniform float bl;varying vec3 d;")
out=r(out,"c*=1.12;","c*=1.12;{float sb=smoothstep(.06,.34,(c.b-c.r)/max(c.b,.02)),lum=dot(c,vec3(.33));vec3 bg=mix(vec3(.165,.47,.89),vec3(.028,.185,.62),smoothstep(.0,.55,e))*(.92+.22*lum);vec3 nc=mix(mix(bg,c,smoothstep(.03,.17,e)*.55+.45),bg,sb);c=mix(c,nc,bl);}c=mix(mix(h,top,smoothstep(.0,.75,e))*(.93+.14*dot(c,vec3(.33))),c,w);")
out=r(out,"uniforms:{t:{value:T.sky},h:{value:HAZE},","uniforms:SKYU={top:{value:new THREE.Color(0x3f7fcf)},w:{value:1},dim:{value:1},bl:{value:0},t:{value:T.sky},h:{value:HAZE},")
out=r(out,"let seed=11;","let seed=11,SKYU=null;")
# 夜間亮窗
out=r(out,"s.uniforms.arr={value:at_};","s.uniforms.arr={value:at_};s.uniforms.uN=uN;");out=r(out,"'uniform highp sampler2DArray arr;varying float vLy;\\n'","'uniform highp sampler2DArray arr;varying float vLy;uniform float uN;float litW=0.;\\n'")
out=r(out,"vec2(.31,.05),2.)).g));'","vec2(.31,.05),2.)).g));if(uN>0.&&l0>3.5&&l0<15.5&&l0!=6.){float lm=dot(texture(arr,vec3(vMapUv,l0)).rgb,vec3(.33));vec2 cl=floor(vMapUv*vec2(3.,3.));float hs=fract(sin(dot(cl,vec2(12.98,78.23))+l0)*43758.5);litW=uN*smoothstep(.22,.08,lm)*step(.52,hs);}').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\\ntotalEmissiveRadiance+=vec3(1.,.72,.36)*litW*.85;'")
# 平交道音效交給原版
i=out.index(" if(near<260&&ac&&!mute");j=out.index("\n",i);out=out[:i]+out[j:]
out=r(out,"redTick(k,S,o);","redTick(k,S,o);khTick(o);tsTick();for(const q_ of SIG.S)if(q_.dwl&&q_.lamp)q_.dwl.material.color.copy(q_.lamp.material.color);")
if os.environ.get('DBG'):
    out=r(out,'W3._=()=>({NOSE,','W3._=()=>({rayStats:rayLight.stats,train,TR_,L8T,dot8,tC,WLM,yardTemplates,quality:()=>Q,setLv:i=>{const q=QLD[i][0];qi=i;vs=0;if(q!=Q)setQ(q)},qual:()=>[Q,QLD[qi][1],+fps.toFixed(1),cap],otherAt:(k,t)=>{const m=altM;altM=1;try{return at(k,t)}finally{altM=m}},NOSE,')
if os.environ.get('DBG'):out=r(out,'const yard217=window.R3DATA.yard;', 'const yard217=window.R3DATA.yard;window.__yard={blade217,route217,updateDepartures217,swAt,sdOff};')
if os.environ.get('DBG'):out=r(out,'a.onUpload(function(){this.array=null})','window.__keep||a.onUpload(function(){this.array=null})')  # 遮雨掃描要讀頂點，除錯版可以不丟
if os.environ.get('DBG'):out=r(out,'lampSet(o);glowT(o);','window.__cam&&window.__cam(cam,scene,THREE,{gat,OO,carOf,trainOf,TR_});lampSet(o);glowT(o);')
if os.environ.get('DBG'):out=r(out,"rainPre(o,S,k,T);","rainPre(o,S,k,T);window.__cam&&window.__cam(cam,scene,THREE,{TR_,trainOf,n7Car,n7Train,carOf,putCar,gat,OO,offS,at});")
out=r(out,"ribbon('track',p,hs,-.172+idx*.0004,-1.5,1.5,[1,4.8])","ribbon('track',p,hs,-.172+idx*.0004,-1.5,1.5,[1,4.8],brOn&&CTX.k<242?[.74,.69,.67]:W1)")
# 版式軌道沒有石碴。軌條仍連續畫，僅切開逆行軌枕貼面。
out=r(out,"if(!hs||1)ribbon('track',","if(idx!==1||!observedTrackBed(CTX.d))ribbon('track',")
out=open(R3D+'/H/compat.js').read()+'\n'+out
os.chdir((R3D+'/app'));open('hyb.js','w').write(out)
subprocess.run(['node','bundle.cjs'],check=True)
W=open('hyb.min.js').read().replace('</script','<\\/script')
# ---- 2. 車站與平交道對照 ----
l=json.load(open((R3D+'/H/site/t/line.json')))
import math
def L_(a):
    x=z=0;s=0
    for i in range(0,len(a),2):
        dx,dz=a[i]/50,a[i+1]/50
        if i:s+=math.hypot(dx,dz)
    return s
xr=[]
first217={}
for f in sorted(glob.glob((R3D+'/H/site/t/[0-9]*.json'))):
    tile=json.load(open(f))
    for q in tile['XG']:xr.append([q['s'],q['sn']])
    # 分塊時有少數第一支電桿在前一塊的線段上，留其絕對位置供兩塊共同判斷。
    start=tile['s'][0]
    if 500608<start<l['L'][0] and tile['cat']:
        x,z,*rest=tile['cat'][0]
        first217[start]=[round(tile['o'][0]+x,3),round(tile['o'][1]+z,3),*rest]
xr.sort();X2=[]
for q in xr:
    if not X2 or q[0]-X2[-1][0]>12:X2.append(q)
# 雙線共洞的另一股入口用 nf 同斷面換算，分洞另用 tn 本身的 N 端點。
names217=json.load(open(R3D+'/M/b217.json'))['structureNames']
def n217(s):
    f=l['nf']
    u=(s-f['s0'])/f['st']
    i=int(u)
    return round(f['n'][i]+(u-i)*(f['n'][i+1]-f['n'][i]),2)
shared217=[[n217(a),n217(b),names217['mt'].get(n,n)] for a,b,k,n,kind,*_ in l['mt']
           if 523000<a<580134 and kind in (18,22) and k=='bore']
# 頭城以北：217 次影片的號誌併進同一份觀測資料
OB217=json.load(open(R3D+'/H/ref/route217.json'));N217=json.load(open(R3D+'/H/ref/north217.json'))
for _k in('blocks','signals','greenTop'):OB217[_k]=OB217[_k]+N217[_k]
OB217['companions']=OB217['companions']+[r[:4] for r in N217['companions']];OB217['tag2']=[[r[0],r[4]] for r in N217['companions'] if len(r)>4];OB217['low']=N217['low'];OB217['raise']=N217['raise_']
D=dict(nf=l['nf'],nb=l['nb'],yard=json.load(open(R3D+'/M/yard217.json')),stop25=json.load(open(R3D+'/M/stopN217.json')),first217=first217,tn=l['tn'],names217=names217,shared217=shared217,observed=OB217,n217={k:N217[k] for k in('boards','plates','fixtures','edges','verges','lims')},mt=l['mt'],br=l['br'],st=[dict(n=s['n'],S=s['S'],N=s['N']) for s in l['st']],SL=L_(l['S'])+(l['dc']['S'][-1] if 'dc' in l else 0),NL=L_(l['N'])+(l['dc']['N'][-1] if 'dc' in l else 0),xr=X2)
# 各路線檔獨立定版。換版後只需重抓有改過的檔案，避免新時刻表配到舊線形。
tiles = Path(R3D)/'H/site/t'
D['tileVersions'] = {p.stem: hashlib.sha256(p.read_bytes()).hexdigest()[:16]
                     for p in sorted(tiles.glob('*.json'))}
D['westCover']=json.loads(Path(R3D,'H/ref/west_cover.json').read_text())
D['west']=json.loads(Path(R3D,'H/ref/west.json').read_text())
D['trackSize'] = [len(l['S']), len(l['N'])]
# ---- 3. 原版模擬器 ----
h=open((R3D+'/tra_sim.html'),encoding='utf8').read()
# 3D 的 ATP、超速累計、儀表和說明使用同一容許值。倒車和冒進另有保護。
h=r(h,'kmh>lim+6','atpOverspeed(kmh,lim)')
h=r(h,'G.over=kmh>lim+1;','G.over=atpOverspeed(kmh,lim);')
h=r(h,'超過速限會警告，超速 6 km/h 以上 ATP 會強制制動。','全車型一般速限容許 +3 km/h，超過 +3 時 ATP 告警及常用制動，達 +5 時緊急制動。')
if os.environ.get('DBG'):h=h.replace('<head>','<head><link rel="icon" href="data:,">',1)
# 時刻表：12/29 改點後（臺鐵開放資料 2027/1/6 平日、1/9 週六、1/10 週日；M/tt17.py 轉的）
_TT=json.load(open((R3D+'/H/ref/tt.json'),encoding='utf8'));_PT=json.load(open((R3D+'/H/ref/pt.json'),encoding='utf8'))
def _sec(x):x=x.replace(':','').ljust(6,'0');return int(x[:2])*3600+int(x[2:4])*60+int(x[4:6])
for _r in _TT:
    _q=dict(_PT.get(_r[0],()))
    if not _q:continue
    _X=[x.split(' ') for x in _r[6].split(',')]
    _legs=[p.split(':') for p in _r[5].split(';')]
    _ends={e for p in _legs for e in p[1:] if not(e=='八堵' and any(q[0].split('~')[0] in('northlink','taitung','suao') for q in _legs))}
    _X=[x for i,x in enumerate(_X) if not(x[0] in _q and x[0] not in _ends and x[1]==x[2] and 0<i<len(_X)-1)]
    if '南樹林' in _q and not any(x[0]=='南樹林' for x in _X):
        _t=_q['南樹林'];_u=_t%86400;_s='%02d%02d%02d'%(_u//3600,_u//60%60,_u%60);_t0=_sec(_X[0][1]);_f=lambda v:v+86400 if v<_t0 else v
        _idx=next((i for i,x in enumerate(_X) if _f(_sec(x[1]))>_t),None)
        if _idx is not None:_X.insert(_idx,['南樹林',_s,_s])
    _r[6]=','.join(' '.join(x) for x in _X)
_PTJS='''const R3PT='''+json.dumps(_PT,ensure_ascii=False,separators=(',',':'))+''';
const ptC=new Map();function ptx(r){const q=R3PT[r[0]];if(!q)return r[6];const c=ptC.get(r[0]);if(c&&c[0]===r[6])return c[1];const X=r[6].split(','),t0=hm(X[0].split(' ')[1]),f=t=>t<t0?t+86400:t,A=X.map(x=>[x,f(hm(x.split(' ')[1]))]),H=new Set(X.map(x=>x.split(' ')[0])),p2=v=>String(v).padStart(2,'0');
  for(const[n,t]of q){if(H.has(n))continue;const u=t%86400,s=p2(u/3600|0)+p2((u/60|0)%60)+p2(u%60);A.push([n+' '+s+' '+s,t]);}
  const o=A.sort((a,b)=>a[1]-b[1]).map(a=>a[0]).join(',');ptC.set(r[0],[r[6],o]);return o;}
const ptOn=(no,n)=>!!(R3PT[no]&&R3PT[no].some(q=>q[0]===n));
function ptPass(no,M,r,d,a){const q=R3PT[no]||[],K=M.map(m=>{const e=q.find(e=>e[0]===m.n);if(!e)return null;const t=e[1]+Math.round(((d+a)/2-e[1])/86400)*86400;return t>=d&&t<=a?t:null;}),N=[[0,d],...M.map((m,j)=>[r.cross[j],K[j]]).filter(k=>k[1]!=null),[r.t,a]];
  return M.map((m,j)=>{if(K[j]!=null)return{st:m,t:K[j],tt:1};let i=0;while(i<N.length-2&&N[i+1][0]<r.cross[j])i++;const u=N[i],w=N[i+1];return{st:m,t:u[1]+Math.round((r.cross[j]-u[0])/((w[0]-u[0])||1)*(w[1]-u[1])/5)*5};});}
function ptEv(){const k=G.sched.length;if(G.ptE&&G.ptE.k===k)return G.ptE;const L=[...G.sched,...G.passes.filter(p=>p.tt).map(p=>({st:p.st,arr:p.t,dep:p.t}))].sort((a,b)=>a.st.pos-b.st.pos);L.k=k;return G.ptE=L;}'''
_i=h.index('const TT=[[');_j=h.index('\n',_i);h=h[:_i]+'const TT='+json.dumps(_TT,ensure_ascii=False,separators=(',',':'))+';\n'+_PTJS+h[_j:]
h=h.replace('全車次時刻表（臺鐵 ODS 115/11 平日・週六・週日＋115/7/1 車輛運用表）','全車次時刻表（臺鐵開放資料 2026/12/29 改點後，平日・週六・週日＋115/7/1 車輛運用表）')
# 只替換顯示，沿線設施仍由原路線及兩股的實際弧長決定。
D['mileage']=json.loads(Path(R3D,'H/ref/mileage.json').read_text())
W=Path(R3D,'H/mileage.js').read_text()+'\n'+W
h=r(h,'function realKm(pos){const k=(pos-OFF)/1000;', 'function realKm(pos){const k=(pos-OFF)/1000,q=TRAKm.locate(CUR.sta,k);if(q)return q.km;')
h=r(h,"位置<b>K'+Math.floor(realKm(G.pos))+'+'+String(Math.floor(realKm(G.pos)%1*1000)).padStart(3,'0')", "營業里程<b>'+TRAKm.label(CUR.sta,(G.pos-OFF)/1000)")
for z in ('','.st'):
    h=r(h,f'(b{z}.km-a{z}.km).toFixed(1)',f'TRAKm.distance(CUR.sta,a{z}.i,b{z}.i).toFixed(1)')
# 拐股限速：玩家（熟台鐵的人）回報是 45，不是 40
for _k in('LIM','LIMT','LIMO','LIMF'):
    _a=_k+'[i]=Math.min('+_k+'[i],40)';assert h.count(_a)==1,_a;h=h.replace(_a,_k+'[i]=Math.min('+_k+'[i],45)')
# 南迴 K61.24（R520）、K62.86（R480）是地圖節點雜訊，只有 30 公尺長；影片 EMU3000 在多良前後都開 104～107，沒有 90 的限速
for _a in(',[61.24,0.03,520,-1]',',[62.86,0.03,480,1]'):assert h.count(_a)==1,_a;h=h.replace(_a,'')
# 多良前後閉塞號誌：位置照 2025-06-25 兩部影片（逆行 311512、313075；順行 313955、310935，中間那座影片沒有）
_a="singleAt(zz))continue;SIGP.push(zz);";assert h.count(_a)==1
h=r(h,"const L=LINES[id];CUR=L;L.id=id;","r3Br(id);const L=LINES[id];CUR=L;L.id=id;")
h=h.replace(_a,"singleAt(zz))continue;const Z9=/^southlink/.test(CUR.id)?(/~r$/.test(CUR.id)?{36300:36460,37800:0,39300:39548}:{60300:60891,61800:62488})[zz]??zz:zz;if(!Z9||/^(taitung|suao)/.test(CUR.id))continue;SIGP.push(Z9);")
_a="add(zz,{t:'sig',x:-2.5,k:'blk',p:zz,";assert h.count(_a)==1
h=h.replace(_a,"add(Z9,{t:'sig',x:-2.5,k:'blk',p:Z9,so:Z9==60891?5:Z9==39548?-5:null,")
# 臺東線：閉塞號誌只放影片看到的（逆行：山里隧道內左綠燈；順行：從背面看到的 4 座）
h=r(h,"SIGP.push(s.pos+45,s.pos-650);add(s.pos+45,{t:'sig',x:-2.3,k:'dep',st:k,p:s.pos+45,","const dP=r3Sg15(s,'dep')??s.pos+45,hP=r3Sg15(s,'home')??s.pos-650;const nS=!(isTt(CUR.base)||isTt(CUR.id))||!/^(瑞和|林榮新光|豐田|平和|外澳|大溪|石城|牡丹|暖暖|百福|五堵|汐科|浮洲)$/.test(s.n);if(nS)SIGP.push(dP,hP);if(nS)add(dP,{t:'sig',x:-2.3,k:'dep',st:k,p:dP,")
h=r(h,"add(s.pos-650,{t:'sig',x:-2.5,k:'home',st:k,p:s.pos-650});","if(nS)add(hP,{t:'sig',x:-2.5,k:'home',st:k,p:hP});")
_a="  SIGP.sort((a,b)=>a-b);";assert h.count(_a)==1
h=h.replace(_a,"  r3Blk15(add);\n"+_a)
h=r(h,'<canvas id="cv"></canvas>','<canvas id="gl"></canvas><canvas id="cv"></canvas>\n<div id="w3l" style="display:none;position:fixed;left:50%;top:34%;transform:translateX(-50%);z-index:8;background:rgba(10,16,24,.9);border-radius:10px;padding:12px 16px;color:#eef2f6;font-size:14px;width:230px"><b id="w3status" role="status">鋪軌中</b><button id="w3back" class="btn" hidden>返回選單</button><div style="height:5px;background:#2a3644;border-radius:3px;margin-top:8px;overflow:hidden"><div id="w3b" style="height:100%;width:0;background:#f5b400"></div></div></div>')
h=r(h,'<button class="btn" id="bTT">時刻</button>','<button class="btn" id="bTT">時刻</button>')
h=r(h,'<div class="row" id="helpRow"','<div class="row" id="viewRow"><button class="btn" id="bView" style="display:none;font-size:12px">視角</button></div>\n  <div class="row" id="helpRow"')
# 舊原型的隨機前車只用於自由駕駛。班表模式已由 RT 和聯鎖安排其他車。
h=r(h,'G.cfg&&G.cfg.blk>0','G.cfg&&!G.cfg.svc&&G.cfg.blk>0')
h=r(h,'<div id="blkRow">','<div id="dayRow"><label>行車日（決定當天有哪些車）</label><select id="selDay"><option value="">今天</option><option value="w">平日（週三）</option><option value="s">週六</option><option value="u">週日</option></select></div>\n    <div id="e8Row"><label>EMU800 編組（車外、車內）</label><select id="selE8"><option value="">隨機（801～892 真的有的車號）</option><option value="a">只抽藍頭 801～874（長短途座椅）</option><option value="b">只抽黃頭 881～892（長條椅）</option></select></div>\n    \n    <div id="blkRow">')
h=r(h,'<small>環島 7 線＋支線 5 線・雙向</small>','<small>縱貫線南段 3D 版</small>')

h=r(h,'"保安":"LL"','"保安":"II"')
def stx_():
    import re as _r
    T=json.load(open((R3D+'/H/ref/tt.json')));o={}
    hm=lambda x:(lambda y:int(y[:2])*3600+int(y[2:4])*60+int(y[4:6]))(x.ljust(6,'0'))
    for r in T:
        if _r.match('local|semi|emu|dr1000|lanpi|freight',r[3]) or 'south' not in r[5]:continue
        for x in r[6].split(','):
            p=x.split(' ')
            if hm(p[2])-hm(p[1])>=15 or x.startswith('高雄 '):
                q=o.setdefault(p[0],{});q['x']=1
                if r[3].startswith('pp'):q['pp']=1
                if r[3]=='express':q['e']=1
    return json.dumps(o,ensure_ascii=False,separators=(',',':'))

m=open((R3D+'/H/glue.js')).read().replace('//@@BANQIAO',Path(R3D,'H/banqiao.js').read_text()).replace('//@@WEST_MAP',Path(R3D,'H/westMap.js').read_text());assert 'SGN' in m
# 大富到志學的第 19 批實測坡度點。其餘區段維持原來的坡度表，不重複新增銜接點。
rp=re.search(r'const RP15=(\[.*?\]);',m)
grade=json.loads(rp.group(1))
grade.extend(q for q in json.load(open(R3D+'/M/rp19.json')) if 450750<q[0]<489000)
grade.sort()
assert all(0<b[0]-a[0]<500 for a,b in zip(grade,grade[1:]))
m=m[:rp.start(1)]+json.dumps(grade,separators=(',',':'))+m[rp.end(1):]
h=r(h,"for(const id of LINE_ORDER)makeRev(id);",m.split('//@@2')[0]+"\nfor(const id of LINE_ORDER)makeRev(id);\n"+m.split('//@@2')[1])
h=r(h,"  build();\n}\nconst F_LAY","  build();r3Line(id);\n}\nconst F_LAY") if "  build();\n}\nconst F_LAY" in h else r(h,"  build();\n}","  build();r3Line(id);\n}")
h=r(h,"pos:sched[0].st.pos-stopOffOf(T),","pos:sched[0].st.pos-soOf(T,sched[0].st),");h=r(h,"G.sched[0].st.pos-G.so-G.pos","G.sched[0].st.pos-soAt(G.sched[0].st)-G.pos")
h=r(h,"s.st.pos-G.so","s.st.pos-soAt(s.st)",0);assert 'G.so-' not in h and 'G.so)' not in h,'G.so 殘留'
h=r(h,"ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);\n  let tod=","const D3=on3D();if(D3)ctx.clearRect(0,0,W,H);else{ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);}\n  let tod=")
h=r(h,"  if(Math.abs(ROLL)>1e-4){const sc=","  if(D3)draw3D(vw,vh,tod,cloudK);\n  else if(Math.abs(ROLL)>1e-4){const sc=")
h=r(h,"  drawCab(vw,vh,portrait);\n  if(G&&!wf)drawWipers(vw,vh);","  if(!D3||!EXT)drawCab(vw,vh,portrait);\n  if(G&&!wf&&!(D3&&EXT))drawWipers(vw,vh);")
h=r(h,"if(wf)drawWipers(vw,vh);","if(wf&&!(D3&&EXT))drawWipers(vw,vh);")
n=h.count(".includes(G.T.cab.style)");assert n>=2,n;h=h.replace(".includes(G.T.cab.style)",".includes(EXT&&R3.on?'':G.T.cab.style)")
h=r(h,"  if(G&&!G.paused&&!G.resultShown){\n    const m=G.mult","  const HOLD=hold3D(dt);\n  if(G&&!G.paused&&!G.resultShown&&!HOLD){\n    const m=G.mult")
h=r(h,"    case 'KeyV':TTon=!TTon;break;","    case 'KeyV':TTon=!TTon;break;\n    case 'KeyI':viewCycle();break;\n    case 'KeyP':prsToggle();break;")
h=r(h,"const lever=$('lever');","const lever=$('lever');r3UI();prsUIInit();tcxInit();")
# 駕駛室：EMU700、DR3100／DR1000 專屬；E500 牽引的莒光號、貨物列車用 E500 駕駛室
h=r(h,"  if(st==='e3000'){drawE3000Cab(vw,vh,portrait);return;}","  if(st==='e3000'){drawE3000Cab(vw,vh,portrait);return;}\n  if(st==='emu700'){drawEmu700Cab(vw,vh,portrait);return;}\n  if(st==='dr'){drawDrCab(vw,vh,portrait);return;}")
h=r(h,"function drawATP(x,y,w,h,kmh,portrait){",open((R3D+'/H/cabs.js')).read()+"function drawATP(x,y,w,h,kmh,portrait){")
# 3D 駕駛室
i=h.index("  {const {x,y,w,h}=P.tcms,nc=");j=h.index("  // TCMS 下方 8 顆照光鈕",i);TC=h[i:j]
i=h.index("  {const q=P.radio,{x,y,w,h}=q;");j=h.index("\n  ctx.restore();\n  // TCMS",i);RD=h[i:j]
h=r(h,"function drawATP(x,y,w,h,kmh,portrait){",open((R3D+'/H/shake.js')).read()+'\n'+open((R3D+'/H/cabglue.js')).read()+open((R3D+'/H/cab8.js')).read()+open((R3D+'/H/cab9.js')).read()+open(R3D+'/H/cab5.js').read()+'\n'+open((R3D+'/H/tcx.js')).read()+open((R3D+'/H/tc8.js')).read()+open((R3D+'/H/tc9.js')).read()+open((R3D+'/H/tc7.js')).read()+open((R3D+'/H/hmi9.js')).read()+open((R3D+'/H/tc30.js')).read()+"function scrTcms(P,T,st,kmh){\n"+TC+"}\nfunction scrRadio(P,T){\n"+RD+"}\nfunction drawATP(x,y,w,h,kmh,portrait){")
h=r(h,"const cv=document.getElementById('cv'),ctx=cv.getContext('2d');","const cv=document.getElementById('cv');let ctx=cv.getContext('2d');")
h=r(h,"  if(D3)draw3D(vw,vh,tod,cloudK);","""  C3.on=false;
  if(D3){
    const glass=draw3D(vw,vh,tod,cloudK);
    if(PHOTO.current){ctx.restore();return}
    cab3(vw,vh,portrait,tod,cloudK,glass);
  }""")
_a=h.index("function wxStep(")
_b=h.index("function wipThunk()",_a)
h=h[:_a]+Path(R3D,'H/drops.js').read_text()+h[_b:]
h=r(h,"G.wipMode=(G.wipMode+1)%4;audioInit();","nextWiperMode();audioInit();")
h=r(h,"  if(G)drawRain(vw,vh);","  if(G&&!D3)drawRain(vw,vh);")
h=r(h,"if(wf&&!(D3&&EXT))drawWipers(vw,vh);","if(wf&&!C3.on&&!(D3&&EXT))drawWipers(vw,vh);")
h=r(h,"  if(!D3||!EXT)drawCab(vw,vh,portrait);\n  if(G&&!wf&&!(D3&&EXT))drawWipers(vw,vh);","  if(!C3.on&&(!D3||!EXT))drawCab(vw,vh,portrait);\n  if(G&&!wf&&!C3.on&&!(D3&&EXT))drawWipers(vw,vh);")
h=r(h,"['emu800','emu900','emu500','e1000','e3000','t2000','e500'].includes(","['emu800','emu900','emu500','e1000','e3000','t2000','e500','emu700','dr'].includes(",0)
h=r(h,"emu700:{id:'emu700',cab:{style:'emu',","emu700:{id:'emu700',cab:{style:'emu700',")
h=r(h,"chukuang:{id:'chukuang',cab:{style:'loco',","chukuang:{id:'chukuang',cab:{style:'e500',")
h=r(h,"cab:{style:'loco',c:L.c},","cab:{style:(L.n||'').includes('E500')?'e500':'loco',c:L.c},")
h=r(h,"(st==='dr'||st==='loco')?[[0.12,0.985,0.5,0.93]","(st==='dr'||st==='emu700')&&vw>vh*1.05?[[0.16,0.6,0.4,0.57],[0.45,0.6,0.69,0.57]]:(st==='dr'||st==='loco')?[[0.12,0.985,0.5,0.93]")
h=r(h,"maxN=cols*(portrait?3:3)","maxN=cols*Math.max(1,Math.min(3,Math.floor((h-kh-6-fs*6.9)/(th+4))))")
h=r(h,"if(rest.length>maxN){","if(rest.length>maxN&&maxN>=cols*3){")
# 司機視線高（軌面起算，公尺）：由實拍照片中司機臉部位置與前窗範圍量得
h=r(h,"camY=trackY(camZ)+3.1+","camY=trackY(camZ)+eyeH()+")
h=r(h,"function drawATP(x,y,w,h,kmh,portrait){","const EYE={local:2.68,semi:2.7,express:2.78,taroko:2.7,puyuma:2.8,pp:2.68,pp500:3.15,dr3100:2.53,dr1000:2.5,emu500:2.5,emu500s:2.5,emu600:2.5,emu600s:2.5,emu700:2.56,chukuang:3.15};function eyeH(){if(!G)return 2.68;const T=G.T,c=G.cfg||{};if(T.freight)return {r200:3.1,e500:3.15,ge:3.08}[c.floco]||3.0;if(T.ge)return 3.08;return EYE[T.comp||T.id]||2.7;}\nfunction drawATP(x,y,w,h,kmh,portrait){")
# 對向／追越列車照真實時刻表與運用
h=r(h,"  if(O){const before=O.z-prevPos;O.z-=O.v*h;","  if(rtStep(prevPos)){}\n  else if(O){const before=O.z-prevPos;O.z-=O.v*h;")
# 待避／追越／交會：車次與時間照時刻表，流程＝後車通過→轉轍器→鎖錠→號誌→關門→開車（H/meet.js）
i=h.index("  {const cur=G.atIdx>=0?G.sched.find(e=>e.st.i===G.atIdx):null;\n   if(cur&&cur.taihi&&G.doors&&G.ovtDone");j=h.index("  if(G.ovt){const O=G.ovt;O.z+=O.v*h;",i);j=h.index("\n",j)+1;h=h[:i]+"  itlStep(h);\n"+h[j:]
h=r(h,"function ttOvertake(self,st,t0,t1){","function ttOvertake0(self,st,t0,t1){")
i=h.index("else if(rdw>=300)ent.taihi={no:'對號列車'");j=h.index("}sc.push(ent);}",i);h=h[:i].rstrip()+h[j:]
h=r(h,"if(ov)ent.taihi={no:ov.no,t:ov.t+delay};","if(ov)ent.taihi=Object.assign({},ov,{t:ov.t+delay});")
i=h.index("if(!last&&T.freight&&rdw>=60&&((CUR.base");j=h.index("ent.meet={no:mt.no,t:mt.t+delay};}",i)+len("ent.meet={no:mt.no,t:mt.t+delay};}");h=h[:i]+h[j:]
i=h.index("{lastTaihi=list[k].km;const no=101+2*");j=h.index("dw+=150;}",i)+9;h=h[:i]+"{const ov=ttOvertake('',list[k],arr+dw+15,arr+dw+420,1);if(ov){lastTaihi=list[k].km;ent.taihi=ov;dw=ov.t-arr+75;}}"+h[j:]
h=r(h,"區間車待避：約每 20 km 選一個設有待避線的站，讓後續自強號通過（示意班表）","自由運轉的待避：有待避線的站，時刻表上真的有後車在這幾分鐘追過去才排")
h=r(h,"ctx.fillText('待避',c1+fs*0.86*r.n.length+3,yy);}","ctx.fillText('待避',c1+fs*0.86*r.n.length+3,yy);}else if(r.meet){ctx.font=fnt(fs*0.6,800);ctx.fillStyle='#1565c0';ctx.fillText('交會',c1+fs*0.86*r.n.length+3,yy);}")
h=r(h,"dep:e.dep,taihi:e.taihi,k})","dep:e.dep,taihi:e.taihi,meet:e.meet,k})")
h=r(h,"function aspAt(p){","function aspAt(p){if(G&&G.itl&&G.itl.ph<3&&Math.abs(p-G.itl.p)<90)return 'R';")
h=r(h,"  const C=cfg.carry;\n","  itlInit();\n  const C=cfg.carry;\n")
h=r(h,"Math.min(5,v*v*Math.abs(k)/0.9*5)","Math.min(G.T.id==='puyuma'?2:5,v*v*Math.abs(k)/0.9*5)")
h=r(h,"loadLine('south');","for(const [a,b] of [['emu500','emu800'],['emu600','emu800'],['emu700','emu800'],['emu800b','emu800'],['freight','pp500']])LIVERY[a]=Object.assign({},LIVERY[b],{n:a.toUpperCase(),cars:8});\nloadLine('south');")
# 屏東、臺東的天空藍一點（白天晴天）
h=r(h,"  HL.on=G?G.lights>0:true;HL.k=","  if(cloudK===0&&!tod.night&&tod.light>.95&&CUR&&/^(southlink|taitung|suao)/.test(CUR.id))tod=Object.assign({},tod,{top:toHex(mixHex(tod.top,'#1668cf',.65)),bot:toHex(mixHex(tod.bot,'#8fcdf8',.7))});\n  HL.on=G?G.lights>0:true;HL.k=")
# 鳴笛標、坡度標原本是用公式估的位置，影片沒看到就不放
h=r(h,"lastW=wz;add(wz,{t:'whis',x:-4.1});","lastW=wz;");h=r(h,"add(i*SEG,{t:'grad',x:-3.5,g});","")
# 試算行車時間與玩家定位共用同一車頭目標，不重寫固定時刻表。
for end in ['list[k]','L[k].st']:
    h=r(h,'refRun(T,p.st.pos,'+end+'.pos,mids.map(m=>m.pos))',
        'refRun(T,reference217(T,p.st),reference217(T,'+end+'),mids.map(m=>m.pos))')
# 發車方式依站等
h=r(h,"function lampOn(st){",open((R3D+'/H/dsp.js')).read()+"function lampOn(st){")
h=r(h,"if(G.clock<L.at)return false;if(blkOn()","if(L.rd&&!L.said)return false;if(G.clock<L.at)return false;if(blkOn()")
h=r(h,"  if(!L.ok&&lampOn(L.st))L.ok=true;","  dspGo(L);if(!L.ok&&lampOn(L.st))L.ok=true;")
h=r(h,"msg('未待開車燈起步','車門關閉後要等運轉員給開車燈　−30','#ff7043',4)","L.rd?msg('未待開車通告起步','要等車長無線電通告　−30','#ff7043',4):msg('未待開車燈起步','車門關閉後要等運轉員給開車燈　−30','#ff7043',4)")
h=r(h,"L.okMsg=true;msg('開車燈亮','可以發車','#9be7a1',2.5);","L.okMsg=true;if(!L.rd)msg('開車燈亮','可以發車','#9be7a1',2.5);")
h=r(h,"msg('開車燈未亮','前方閉塞區間有列車，運轉員暫不給燈，請等候','#ffb74d',5)","dspOf(G.atIdx)?msg('出發號誌險阻','前方閉塞區間有列車，車長暫不通告開車，請等候','#ffb74d',5):msg('開車燈未亮','前方閉塞區間有列車，運轉員暫不給燈，請等候','#ffb74d',5)")
h=r(h,"G.lamp={st:G.atIdx,p:st.pos+45,at:G.clock+3,warned:false};","G.lamp={st:G.atIdx,p:st.pos+45,at:G.clock+3,warned:false,rd:dspOf(G.atIdx),t0:G.clock};")
h=r(h,"if(!G.bellDone&&G.clock>=G.dwellEnd-cdur-6.8){G.bellDone=true;G.sndQ.push('bell');}","crStep();{const q=dspOf(G.atIdx);if(!G.bellDone&&G.clock>=G.dwellEnd-cdur-(q?2.6:6.8)){G.bellDone=true;G.sndQ.push(q?'whis9':'bell');}}")
h=r(h,"if(k==='bell')bellSnd(6);else","if(k==='whis9')whis9();else if(k==='bell')bellSnd(6);else")
h=r(h,"lamp(G.doors&&G.bellDone&&!G.closeDone,'發車鈴','#ffd54f')","lamp(G.doors&&G.bellDone&&!G.closeDone,dspOf(G.atIdx)?'車長哨音':'發車鈴','#ffd54f')")
h=r(h,"msg('準備發車','車門關閉、開車燈亮綠燈後，把控制桿推到 P','#ffd54f',7);","msg('準備發車',dspOf(sched[0].st.i)?'聽到車長「請開車」再推 P':'綠燈亮後把控制桿推到 P','#ffd54f',7);")
h=r(h,"  const z=base(n,sp.z0,sp.x,-0.3,pa,true);if(z<2)return;const s=pa.s;if(s*3<2)return;\n  const gx=pa.x,gy=pa.y,lit=lampOn(sp.st);","  if(dspOf(sp.st))return;const z=base(n,sp.z0,sp.x,-0.3,pa,true);if(z<2)return;const s=pa.s;if(s*3<2)return;\n  const gx=pa.x,gy=pa.y,lit=lampOn(sp.st);")
# 出入庫
h=r(h,"  G.grade=avgGrade(G.pos,T.len);","  G.grade=G.dep&&(G.shunt||depOn())?0:avgGrade(G.pos,T.len);")
_n=h.index('G.neut=');_e=h.index(';',_n);h=h[:_n]+'G.neut=(G.dep&&(G.shunt||depOn()))?false:('+h[_n+7:_e]+')'+h[_e:]
h=r(h,"  G.rainBase={clear:0,cloudy:0,rain:0.45,heavy:1}[G.wx];","  depInit(cfg,sched,tod,C);\n  G.rainBase={clear:0,cloudy:0,rain:0.45,heavy:1}[G.wx];")
h=r(h,"let lim=G.shunt?(","let lim=G.dep&&(G.shunt?G.dep.o:depOn())?depLim():G.shunt?(")
h=r(h,"if(!G.shunt){const sl=sigUpdate(h,kmh);","if(!G.shunt&&!depOn()){const sl=Math.min(sigUpdate(h,kmh),banqiaoApproach(),coastApproach());")
h=r(h,"const B=G&&G.boot;if(!B||!G.shunt){el","const B=G&&G.boot;if(!B||!G.shunt||B.hide){el")
h=r(h,"    if(G.v===0&&!G.doors){\n      if(Math.abs(dist)<=12)arrive(-dist);","    if(s.st.dep)depStep(s,dist);\n    if(G.v===0&&!G.doors&&!s.st.dep){\n      if(Math.abs(dist)<=12)arrive(-dist);")
h=r(h,"&&!atStop&&!G.shunt){G.tmpT","&&!atStop&&!G.shunt&&!depOn()){G.tmpT")
h=r(h,"const n=G.sched[G.k];if(n)msg('下一站","const n=G.sched[G.k];if(n&&n.st.dep)depMsg();else if(n)msg('下一站")
h=r(h,"if(near<1e9&&(Math.abs(G.v)","if(near<1e9&&!G.shunt&&!depOn()&&(Math.abs(G.v)")
h=r(h,"if(s){lines.push(['下一站',","if(s&&s.st.dep)lines.push(['入庫',s.st.n],['距離',dist>=1000?(dist/1000).toFixed(2)+' km':dist.toFixed(1)+' m']);else if(s){lines.push(['下一站',")
h=r(h,"const rows=G.results.map(x=>","const rows=G.results.map(x=>x.dp?'<tr style=\"color:'+(x.hit?'#ff8a80':'#ffd54f')+'\"><td>'+x.n+'</td><td>'+(x.hit?'撞上止衝擋':(x.err>=0?'+':'')+x.err.toFixed(2)+' m')+'</td><td>—</td><td>'+x.tot+'</td></tr>':")
h=r(h,"' → '+G.sched[stops].st.n+(G.cfg.segs","' → '+G.sched[stops-(G.sched[stops].st.dep?1:0)].st.n+(G.cfg.segs")
h=r(h,"depot:$('chkDepot').checked,","depot:$('chkDepot').checked,dep:$('selDep').value,")
h=r(h,'<div id="blkRow">','<div id="depRow"><label>出庫／入庫（潮州車輛基地、新左營機九）</label><select id="selDep"><option value="a">照車輛運用表</option><option value="1">起訖站是潮州、新左營就一律跑</option><option value="0">不跑，只到車站</option></select><div id="depInf" style="font-size:12px;color:#f5b400;margin-top:3px"></div></div>\n    <div id="blkRow">')
h=r(h,"  for(const b of LIMBAK){","  khInit(cfg,sched);\n  for(const b of LIMBAK){")
h=r(h,"G.dOpen=G.clock;G.bellDone=false;G.closeDone=false;G.sndQ.push('open');\n  const last","{const w=khW(s.st.i);G.dOpen=G.clock+w;G.khO=w>0;if(!w)G.sndQ.push('open');}G.bellDone=false;G.closeDone=false;\n  const last")
h=r(h,"Math.max(s.dep,G.clock+12);","Math.max(s.dep,G.clock+(kh2(s.st.i)?56:12));")
h=r(h,"for(const k of G.sndQ){","for(const k of G.sndQ){e3Sound(k);")
h=r(h,"const cdur=closeRecDur();\n","const cdur=closeRecDur()+khL();if(G.khO&&G.clock>=G.dOpen){G.khO=false;G.sndQ.push('open');}\n")
h=r(h,"((G.closeDone&&G.clock>=G.dwellEnd-3.2)||(G.dOpen!=null&&G.clock-G.dOpen<2.8))","doorOp()<1")
h=r(h,"&&G.doors?(closing?'#ffb300':'#e53935')","&&G.doors&&!khS2()?(closing?'#ffb300':'#e53935')")
h=r(h,"const allClosed=!G.doors&&!closing;","const allClosed=(!G.doors||khS2())&&!closing;")
h=r(h,"(G.doors?'目前開啟：'","(G.doors&&!khS2()?'目前開啟：'")
h=r(h,"G.clock<G.dwellEnd-closeRecDur()-13","G.clock<G.dwellEnd-closeRecDur()-khL()-13")
# 資訊框、時刻表可關（記住選擇）；點面板也能收
h=r(h,'<button class="btn" id="bTT">時刻</button><button class="btn" id="bTC">TCMS</button>','<button class="btn" id="bTT">時刻</button><button class="btn" id="bInf">資訊</button><button class="btn" id="bTC">TCMS</button>')
h=r(h,"TTon=true,","TTon=(()=>{try{return localStorage.getItem('hud_tt')!=='0';}catch(e){return true;}})(),INFOon=(()=>{try{return localStorage.getItem('hud_info')!=='0';}catch(e){return true;}})(),")
h=r(h,"$('bTT').addEventListener('click',()=>{TTon=!TTon;});","hudBtns();$('bTT').addEventListener('click',()=>{TTon=!TTon;hudBtns(1);});$('bInf').addEventListener('click',()=>{INFOon=!INFOon;hudBtns(1);});cv.addEventListener('click',e=>{if(!G)return;const b=cv.getBoundingClientRect(),x=(e.clientX-b.left)*W/b.width,y=(e.clientY-b.top)*H/b.height,t=G.hudT,f=G.hudI;if(TTon&&t&&x>t[0]&&x<t[0]+t[2]&&y>t[1]&&y<t[1]+t[3]){TTon=false;hudBtns(1);}else if(INFOon&&f&&x>f[0]&&x<f[0]+f[2]&&y>f[1]&&y<f[1]+f[3]){INFOon=false;hudBtns(1);}});")
h=r(h,"case 'KeyV':TTon=!TTon;break;","case 'KeyV':TTon=!TTon;hudBtns(1);break;\n    case 'KeyB':INFOon=!INFOon;hudBtns(1);break;") if "case 'KeyB'" not in h else r(h,"case 'KeyV':TTon=!TTon;break;","case 'KeyV':TTon=!TTon;hudBtns(1);break;")
h=r(h,"const th=drawTimetable(tx,ty,ttw,tfs);","const th=drawTimetable(tx,ty,ttw,tfs);G.hudT=[tx,ty,ttw,th];")
h=r(h,"  ctx.textBaseline='middle';\n  lines.forEach((l,k)=>","  G.hudI=portrait?null:[infoX,infoY,infoW,boxH];ctx.textBaseline='middle';\n  lines.forEach((l,k)=>")
i=h.index("  // info\n  const lines=[['時刻'");j=h.index("  // stop gauge",i);h=h[:i]+"  if(INFOon||portrait){\n"+h[i:j]+"  }else{G.hudBot=infoY;G.hudI=null;}\n"+h[j:]
h=r(h,'<kbd>M</kbd> TCMS','<kbd>I</kbd> 切換視角（3D 路段）、<kbd>M</kbd> TCMS')
h=re.sub(r'各線站序與站間距離依台鐵官方里程表.*?並非實際路線資料。',r'站序與列車時刻取自臺鐵資料。遊戲以兩股各自的弧長行車，西部海線、南迴及花東單線區間以聯鎖安排交會。<br>軌道、月台、道路、建物、海岸及平交道 © OpenStreetMap contributors（ODbL）。地形採 Terrain Tiles 及內政部 20 公尺數值地形模型，材質採 Poly Haven、ambientCG（CC0）。坡度、曲線限速、部分股道用途、號誌位置、電分相與站房外觀含推定，僅供遊戲模擬。<br>時刻：臺鐵開放資料（2026/12/25 下載，2026/12/29 改點後；平日 2027/1/6、週六 1/9、週日 1/10，不含國定假日與加班車），依政府資料開放授權條款第 1 版使用。標「推算」的是沒有停靠的車站或貨車，不是臺鐵公布的時刻。',h)
# 獨立 3D 版：只有彰化～臺東，沒有 2D 畫面
i=h.index("  else if(Math.abs(ROLL)>1e-4){const sc=1+Math.abs(ROLL)*1.8;ctx.save()");j=h.index("  else drawWorld(vw,vh,tod);\n",i)+len("  else drawWorld(vw,vh,tod);\n");h=h[:i]+"  else no3D(vw,vh);\n"+h[j:]
h=r(h,"selLine.innerHTML=LINE_ORDER.map(","selLine.innerHTML=LINE_ORDER.filter(k=>LN3.has(k)).map(")
h=r(h,"for(const p of r[5].split(';')){const q=p.split(':');seg[q[0]]=[q[1],q[2]];}","for(const p of r[5].split(';')){const q=p.split(':');if(LN3.has(q[0]))seg[q[0]]=[q[1],q[2]];}if(!Object.keys(seg).length)return null;")
h=r(h,"if(t)SVC[i]=Object.assign(t,{label:SVC[i].label,train:SVC[i].train,cat:SVC[i].cat});","if(!t){SVC.splice(i--,1);continue;}SVC[i]=t;")
h=r(h,"精選班次：沿用原本的車種與說明，時刻／路線段改用完整官方時刻表","精選班次的車種、時刻和區段與搜尋共用一筆資料")
h=r(h,"'橋頭':'aPSNP',","'橋頭':'aPSNP','楠梓':'PSxNPbxxx',")  # 股2 沒有月台（逆行待避用）、股3＝順行正線、股4＝順行待避；維基＋衛星圖
h=r(h,"for(const q of G.sidings)for(const [a,b] of [[q.p-470,q.p-300],[q.p+30,q.p+200]])","for(const q of G.sidings.concat(r3XS()))for(const [a,b] of r3Zone(q))")
h=r(h,"G.jointAcc+=Math.abs(nv)*h;if(G.jointAcc>=25){G.jointAcc-=25;G.clackQ=true;}","r3Rail(nv*h);")
h=r(h,"if(G.clackQ){G.clackQ=false;","swSnd();if(G.clackQ){G.clackQ=false;")
h=r(h,"if(!Z9||/^(taitung|suao)/.test(CUR.id))continue;SIGP.push(Z9);","if(!Z9||/^(taitung|suao)/.test(CUR.id))continue;if(CUR.id==='south'){const zk=r3Map('S',STOPS).t2p(SGKH.blk);if(Math.abs(Z9-zk)<900)Z9=zk;}SIGP.push(Z9);") if "const Z9=SG0" not in h else r(r(h,"const Z9=SG0","let Z9=SG0"),"if(!Z9||/^(taitung|suao)/.test(CUR.id))continue;SIGP.push(Z9);","if(!Z9||/^(taitung|suao)/.test(CUR.id))continue;if(CUR.id==='south'){const zk=r3Map('S',STOPS).t2p(SGKH.blk);if(Math.abs(Z9-zk)<900)Z9=zk;}SIGP.push(Z9);")
h=r(h,"pantos:[0.03,0.97],minLv:2,noRegen:true,fk:0.8,","pantos:[0.052,0.948],minLv:2,noRegen:true,fk:0.8,")
h=r(h,'lay:(LAYS[base]&&LAYS[base][s[0]])?layParse(LAYS[base][s[0]],!!L.rev):null','lay:r3Lay(L,base,s[0])')
h=r(h,"function ttGet(no){","ttClip();\nfunction ttGet(no){")
h=r(h,"dl.innerHTML=TT.map(","dl.innerHTML=TT.filter(seg3).map(")
h=re.sub(r"搜尋車次（全臺鐵時刻表 \d+ 班・含支線）","搜尋車次（環島幹線、山線、海線、成追線與蘇澳支線）",h,1)
h=r(h,"例：111、408、1006、2551","例：111、304、3006、3178")
h=r(h,"TRA ・ 環島路網","TRA ・ 環島路網 3D")
h=r(h,"<small>縱貫線南段 3D 版</small>","<small>3D 版</small>")
h=r(h,"$('btnStart').addEventListener('click',()=>{","$('btnStart').addEventListener('click',()=>{if(!(window.W3&&W3.ok))return;")
# 提示整合成一條、車外視角只留小儀表（H/hud.js）
h=r(h,"function drawMeters(x0,cy,r,gap){","function drawMeters(x0,cy,r,gap){if(C3.on&&!(EXT&&R3.on)&&W>H)return;")
i=h.index("  // stop gauge\n");j=h.index("  // messages\n",i);h=h[:i]+h[j:]
i=h.index("  for(const m of G.msgs){const a=clamp(m.t/0.4,0,1)");j=h.index("ctx.globalAlpha=1;}\n}",i)+len("ctx.globalAlpha=1;}\n");h=h[:i]+"  if(mw>60)hudBar(mx,my,mw,portrait,s,dist);\n"+h[j:]
h=r(h,"function drawHUD(portrait,vw,vh){",open((R3D+'/H/hud.js')).read()+"function drawHUD(portrait,vw,vh){")
h=r(h,"else if(s){lines.push(['下一站',s.st.n+'　'+(s.st.side==='I'?'右側月台':'左側月台')]);lines.push(G.shunt?['出庫','始發 '+fmtT(s.dep)+' 發車']:['預定到站',fmtT(s.arr)]);lines.push(['距離',dist>=1000?(dist/1000).toFixed(2)+' km':dist.toFixed(1)+' m']);}","")
h=r(h,"if(s&&s.st.dep)lines.push(['入庫',s.st.n],['距離',dist>=1000?(dist/1000).toFixed(2)+' km':dist.toFixed(1)+' m']);","")
h=r(h,"  if(!E9){\n  drawATP(","  const XV=!portrait&&EXT&&R3.on;if(XV)hudMini(14,H-44,kmh);\n  if(!E9&&!XV){\n  drawATP(")
h=r(h,"includes(EXT&&R3.on?'':G.T.cab.style);","includes(EXT&&R3.on?'':G.T.cab.style)||!portrait&&C3.on&&!(EXT&&R3.on);")
h=r(h,"  if(E9){let nx=null;","  if(E9||XV){let nx=null;")
h=r(h,"infoW=clamp(W*0.27,190,260)","infoW=clamp(W*0.245,172,240)")
h=r(h,"r=Math.max(18,Math.min(R*0.55,(avail-24)/6));drawMeters(gx0,cy+R*0.3,r,10);","r=Math.max(18,Math.min(R*0.55,(avail-24)/6));if(!XV)drawMeters(gx0,cy+R*0.3,r,10);")
h=re.sub(r'<title>.*?</title>','<title>龍來X六月份鐵道模擬器</title><meta name="claude:search" content="瀏覽器裡的台鐵 3D 駕駛模擬：基隆經山線或海線至彰化，接西部、南迴、花東和宜蘭線，順行、逆行都能開。照時刻表選車次，用控制桿加速、制動、對準停車位置，會遇到交會與待避。Taiwan railway train driving simulator, 3D cab view, browser game.">',h,1)
t={os.path.basename(f).split('.')[0]:'data:image/%s;base64,'%('webp' if f.endswith('webp') else 'jpeg')+base64.b64encode(open(f,'rb').read()).decode() for f in sorted(glob.glob((R3D+'/tex/*'))) if os.path.basename(f) not in('e8red.webp','e8blue.webp','e8floor.webp','e8org.webp')}  # 這四張 EMU800 內裝第二輪起不用
i=h.index("<script>\n(()=>{\n'use strict';")
NT={os.path.basename(f)[:-5]:'data:image/webp;base64,'+base64.b64encode(open(f,'rb').read()).decode() for f in sorted(glob.glob((R3D+'/nose/*.webp')))}
# 材質圖拆成幾個檔（一個檔塞太多圖，公開分享時審不過），每檔最多 9 張
AL=[('TEX',k,v) for k,v in t.items() if k!='track_v1' or 'track_v1' in W]+[('NTX',k,v) for k,v in NT.items()]
os.makedirs((R3D+'/H/site/t'),exist_ok=True);TS=''
for q in range(0,len(AL),9):
    n='tex%d.js'%(q//9);TS+='<script src="t/%s"></script>'%n
    open((R3D+'/H/site/t/')+n,'w').write('window.TEX=window.TEX||{};window.NTX=window.NTX||{};\n'+''.join('%s[%s]=%s;\n'%(a,json.dumps(k),json.dumps(v)) for a,k,v in AL[q:q+9]))
h=h[:i]+TS+'<script>window.R3DATA='+json.dumps(D,ensure_ascii=False,separators=(',',':'))+';</script>\n<script>try{'+W+'}catch(e){console.warn("3D",e);window.W3={ok:false,fail:String(e)}}</script>\n'+h[i:]
# 中性區：網路查的全線位置（中文維基「中性區」、PTT mstar 2013；2026-12-25 使用者整理），從台北起算的里程用車站位置換算成遊戲里程。
# 影片看得到的牌子另外寫在 H/nz.js；影片對得上的（鼓山–三塊厝、潮州、枋寮、內獅、香蘭、康樂、東線四處）以影片位置為準。
_NZ={"百福站南":[[16.3,'汐科站南'],[25.0,'松山–臺北'],[40.2,'樹林站北'],[55.3,'桃園站東南'],[62.2,'內壢站北'],[82.7,'富岡站東'],[102.0,'新竹站北'],[126.7,'竹南站南'],[138.6,'豐富站南'],[158.5,'三義站北'],[178.6,'豐原站北'],[197.1,'臺中站南']],
"談文站南":[[1.4,'竹南站南'],[17.1,'後龍站南'],[37.3,'通霄站南'],[60.9,'臺中港站南'],[77.8,'大肚站北']],
"彰化站南":[[1.37,'彰化站南'],[25.0,'田中站北'],[46.7,'石榴站南'],[64.9,'大林站北'],[83.7,'嘉義站南'],[102.7,'新營站北'],[122.7,'善化站北'],[147.43,'臺南–保安'],[168.1,'岡山站南'],[186.87,'鼓山–三塊厝'],[201.4,'九曲堂站西南'],[221.6,'竹田站南'],[228.15,'潮州站西南'],[246.98,'枋寮站北']],
"內獅站南":[[7.87,'內獅站北'],[32.43,'菩安號誌站內'],[49.94,'大武站北'],[69.68,'香蘭號誌站內'],[91.21,'康樂站南']],
"鹿野站南":[[13.55,'鹿野站南'],[30.4,'關山站北'],[49.85,'東竹站南'],[69.85,'玉里站北'],[90.75,'瑞穗站北'],[111.15,'光復站北'],[133.5,'壽豐站南']],
"花蓮站北":[[.35,'花蓮站北'],[19.05,'崇德站南'],[37.65,'和平站南'],[55.85,'武塔站南'],[75.55,'蘇澳新站南'],[90.75,'羅東站北'],[106.65,'礁溪站南'],[126.95,'大溪–大里'],[145.25,'雙溪站南'],[165.95,'四腳亭站西']]}
# 臺南：網路里程 326.8 換算會落在站南 3 公里（146974），但第 8 批影片在十三甲平交道北側看到成對菱形牌與一排設備箱，PTT 也寫「保安站北、十三甲平交道旁」→ 用影片位置
def _nz(m):
    k=re.search(r"\[[\d.]+,'([^']+)'\]",m.group(0)).group(1);return 'neutral:'+json.dumps(_NZ[k],ensure_ascii=False).replace('"',"'") if k in _NZ else m.group(0)
h,_c=re.subn(r"neutral:\[\[.*?\]\]",_nz,h);assert _c==7,_c
h=r(h,"空調 '+(G.pf<1&&!T.air?'暫停':'運轉')+'","空調 運轉");h=r(h,'該動力單元無電，空調亦暫停。','該動力單元無電。')
h=r(h,"a:OFF+n[0]*1000,b:OFF+n[0]*1000+50,name","a:OFF+n[0]*1000-2.581,b:OFF+n[0]*1000+2.581,name");h=r(h,"map(n=>[f(n[0])-0.05,n[1]])","map(n=>[f(n[0]),n[1]])")  # 絕緣器長 5.162 m（Blair's 鐵道攝影 2015）；L.neutral 存中心
h=r(h,"add(n.a-500,{t:'neut',x:-4.1,k:'pre'});add(n.a-10,","add(n.a-219,{t:'neut',x:-4.1,k:'pre'});add(n.a-19,").replace("add(n.b+5,{t:'neut'","add(n.b+19,{t:'neut'")
h=r(h,"中性區間（分相無電區）：看到橘色「預」牌後，在紅色「切」牌前回到 N，綠色「復」牌之後才可加速；集電弓在無電區時該動力單元無牽引力。","中性區：「預」（橘紅框）到「切」（紅框）約 200 m，「切」到「復」（綠框）約 43 m。在「切」之前回 OFF 惰行，過「復」後再加速。真正沒電的是兩面牌中間那一小段絕緣器（約 5 m），位置照衛星圖上的併桿和軌道內亮點量；牌子照影片，兩者不一定剛好對齊。看不到的（鼓山地下、枋寮、菩安、大武、善化）仍是推估。")
h=r(h,"  // 任一集電弓位於中性區間：","  if(R3.on&&G.v>1&&T.pantos.length)for(const n of NEUTRAL){const d=n.a-19-G.pos;if(d<330&&d>0&&G.nzM!==n){G.nzM=n;msg('前方中性區（'+n.name+'）','約 '+Math.round(d/10)*10+' m，請先回 OFF 惰行','#ffb74d',4);}}\n  // 任一集電弓位於中性區間：")
# ---- 時刻以運行圖／官方時刻表為準（使用者 2026-12-25） ----
# 客車到、開時刻一律用表定，不再因為遊戲跑不到而往後延；貨車沒有公開時刻，維持推算
h=r(h,"if(arr-p.dep<need){arr=Math.ceil((p.dep+need)/30)*30;delay=arr-L[k].arr;}","if(T.freight&&arr-p.dep<need){arr=Math.ceil((p.dep+need)/30)*30;delay=arr-L[k].arr;}")
h=r(h,"if(!last&&dep-L[k].dep-delay>30)delay=","if(T.freight&&!last&&dep-L[k].dep-delay>30)delay=")
h=r(h,"  sc.adj=delay;return sc;}","  if(!T.freight&&isTt(CUR.id)){const r=TT.find(x=>x[0]===sv.no);for(const e of sc)if(r?.est?.includes(e.st.n)||r?.[7]&&e.st.n==='南樹林')e.est=1;}\n  sc.adj=delay;return sc;}")
# 通過時刻官方沒有公開：標「約」，照車次開的時候不拿來扣分
h=r(h,"ctx.fillText(hm(r.pass),x+w-5,yy);}","ctx.fillText((G.cfg.svc?'約 ':'')+hm(r.pass),x+w-5,yy);}")
h=r(h,"R.push({n:e.st.n,pos:e.st.pos,arr:e.arr,dep:e.dep,","R.push({n:e.st.n,est:e.est,pos:e.st.pos,arr:e.arr,dep:e.dep,")
h=r(h,"else{ctx.fillText(hm(r.arr),c3-4,yy);","else{ctx.fillText((r.est?'約':'')+hm(r.arr),c3-4,yy);")
# 左上和右上共用原時刻表的半分表示法。
_half="t=>{if(t==null)return '';const f=fmtT(t);return f.slice(0,5)+(+f.slice(6)>=30?'½':'');}"
h=r(h,"const hm="+_half+";","const hm=ttHalfMinute;")
h=r(h,"function ttRows(","const ttHalfMinute="+_half+";\nfunction ttRows(")
h=r(h,"lines.push(['下一通過',p.st.n+'　'+fmtT(p.t)]);","lines.push(['下一通過',p.st.n+(G.cfg.svc?'　約 '+ttHalfMinute(p.t):'　'+fmtT(p.t))]);")
h=r(h,"const td=G.clock-p.t,ad=Math.abs(td),pts=","if(G.cfg.svc){msg('通過 '+p.st.n,'','#9be7a1',2);continue;}\n    const td=G.clock-p.t,ad=Math.abs(td),pts=")
# 號誌實際位置固定（使用者 2026-12-25：修速度不能動到號誌）
h=r(h,"SIGP=[];const NORTH_=/^north/.test(base),BLKN={};","SIGP=[];const NORTH_=/^north/.test(base),BLKN={},SG0=r3Sg0(CUR.id);")
h=r(h,"r3Sg15(s,'dep')??s.pos+45,hP=r3Sg15(s,'home')??s.pos-650;","r3Sg15(s,'dep')??(SG0?SG0.o2n(SG0.pos(k)+45):s.pos+45),hP=r3Sg15(s,'home')??(SG0?SG0.o2n(SG0.pos(k)-650):s.pos-650);")
h=r(h,"for(let zz=OFF+800;zz<ROUTE_LEN-500;zz+=NORTH_?750:1500){if(nearSt(zz,zz,NORTH_?450:700)||singleAt(zz))continue;const Z9=","for(let zz=OFF+800;zz<(SG0?SG0.end:ROUTE_LEN)-500;zz+=NORTH_?750:1500){if(SG0?SG0.near(zz,700)||singleAt(SG0.o2n(zz)):nearSt(zz,zz,NORTH_?450:700)||singleAt(zz))continue;const Z9=SG0?SG0.o2n(zz):")
# 談文外的站間閉塞機改為合流前的掩護機。SIGP 和模型都用移動後的位置。
h=r(h,'const Z9=SG0?', 'let Z9=SG0?')
h=r(h,'if(!Z9||/^(taitung|suao)/', "if(CUR.id==='sea')Z9=CUR.coastMedium.find(q=>q.name==='談文外'&&Math.abs(q.pos-Z9)<150)?.pos??Z9;if(!Z9||/^(taitung|suao)/")
# ---- 5898／5899：兩輛 R100（背對背重聯）＋4 輛藍皮客車（使用者 2026-12-25 指定） ----
for _n,_c in(('5898','對號'),('5899','對號'),('5898B','迴送'),('5899A','迴送')):
    i=h.index('["%s","%s"'%(_n,_c));j=h.index('"chukuang"',i);assert j-i<120;h=h[:j]+'"lanpi"'+h[j+10:]
h=r(h,'      <option value="chukuangge">','      <option value="lanpi">普通車 藍皮客車｜R100 柴電 2 輛重聯＋客車 4 輛</option>\n      <option value="chukuangge">')
h=r(h,"TRAINS.freight=Object.assign(","TRAINS.lanpi={id:'chukuang',comp:'lanpi',de:true,loco:true,air:true,noRegen:true,cab:{style:'loco',c:'#3a3530'},door:{mech:'pneu',chime:'buzz'},name:'普通車 R100×2＋藍皮客車4輛',vv:'none',fk:0.75,max:100,design:100,cars:6,len:114,mass:300,locoMass:156,carMass:36,nCars:4,TE:298,P:1920,brk:0.8,eb:0.95,pantos:[],minLv:1,DE:{n:'R100',maker:'GM-EMD G22',hp:1650,idle:315,rmax:900,cyl:12,turbo:false,stroke:2,c:'#3a3530'},\n  spec:'R100 柴電機車 2 輛背對背重聯（A1A-A1A，每輛約 78 t）＋藍皮客車 4 輛・26L 空氣軔機・最高 100 km/h（機車牽引力、重量照公開規格；輪周出力與載客後的客車重量為推估）'};\nTRAINS.freight=Object.assign(")
h=r(h,"const LIVERY={","COMP.lanpi=['R100','R100','35SPK','35SPK','35SPK','35SPK'];\nconst LIVERY={\n  lanpi:{n:'藍皮',cars:4,body:'#2f6078',bands:[[1.9,2.05,'#e9e7de']],win:'#26303a',loco:{body:'#1d2a4d',band:'#e8e6df',mask:'#15181c'},diesel:1},")
h=r(h,"chukuang:'chukuang',puyuma","chukuang:'chukuang',lanpi:'lanpi',puyuma");h=r(h,"chukuang:9,puyuma","chukuang:9,lanpi:6,puyuma")
h=r(h,"/^(local|semi|emu|dr1000|freight)/","/^(local|semi|emu|dr1000|lanpi|freight)/",0)
h=r(h,"const l=/^pp/.test(id)?LOCO:0,lo=l||","if(id==='lanpi')return r3Lan(k,a,c1,m,len);const l=/^pp/.test(id)?LOCO:0,lo=l||")
h=r(h,"!!(G.T.ge||(G.T.freight","!!(G.T.ge||G.T.comp==='lanpi'||(G.T.freight")
# ---- 加速性能照使用者提供的「從停止加速到指定速度的秒數」表（ref/perf.json，曲線由 H/perffit.py 反推） ----
_pf=json.load(open(R3D+'/H/ref/perf.json',encoding='utf8'))['車種'];_pj={}
for _c in _pf.values():
    for _k in _c['遊戲']:
        _t='0→'+'／'.join(str(v) for v,q in zip((60,80,100,109,130),_c['秒']) if q)+' km/h 約 '+'／'.join(str(q) for q in _c['秒'] if q)+' 秒'
        if _k=='express':
            # 第 13 號 PR 的馬達曲線。顯示實測時間，原表保留在 perf.json。
            _t='馬達曲線模擬 0→60／80／100／109／130 km/h 約 19.3／27.2／39.8／47.9／76 秒'
        _pj['r200' if _k=='貨物 R200' else _k]={**({'tf':_c['tf']} if 'tf' in _c else {'acc':_c['acc']}),'t':_t}
# 重量、緊急減速度：只套官方文件查得到的（ref/perf.json 的「規格」，每項有來源）
for _k,_m0,_m1,_t0,_t1 in(('emu500',340,324,None,None),('local',316,320,'・316 t・','・320 t・'),('taroko',302,328,'約 302 t','328 t'),('puyuma',317,345,'約 317 t','345 t')):
    _i=h.index("  %s:{id:'%s'"%(_k,_k));_j=h.index('\n  ',h.index('spec:',_i));_b=r(h[_i:_j],'mass:%d,'%_m0,'mass:%d,'%_m1)
    if _t0:_b=r(_b,_t0,_t1)
    h=h[:_i]+_b+h[_j:]
# EMU3000：運安會 229 次表 1.5-1 緊急 1.4 m/s²；TCMS 運轉畫面（臺鐵報告 C11300348 圖 124）常用軔機 B1～B7
h=r(h,"mass:545,power:4.56,a0:0.7,v1:42,k:0.8,v2:999,brk:1.0,eb:1.2,","mass:545,power:4.56,a0:0.7,v1:42,k:0.8,v2:999,brk:1.0,eb:1.36,")
# 沿用 #13 的 1.36 和 1.9 秒推定值，未定案。423 次的兩個事件時間不能直接視為空走時間，見 vehicles.md。
h=r(h,"G.bq.push([G.clock+0.3,tB]);","G.bq.push([G.clock+(eb&&T.id==='express'?1.9:0.3),tB]);")
h=r(h,"0–130 平均 1.08 km/h/s・常用 3.6／緊急 4.32 km/h/s","0–130 平均 1.08 km/h/s・常用 3.6／緊急 5.04 km/h/s")
h=r(h,"・康明斯 N14-R 約 350 HP×3・","・康明斯 NTA855-R1 350 HP×3・")
# 說明文字裡舊的加速數字拿掉，換成表上的秒數（機車牽引的重量跟表上不同，不寫秒數）
_old=['・加速 2.52／1.44／0.72 km/h/s（0–50／50–110／110–130）','・加速 2.52／1.44／0.72 km/h/s','・起動約 3.0 km/h/s（依出力推估）','・加速 0–50 0.7 m/s²／0–100 平均 0.4 m/s²','・0–30 2.52、0–130 平均 1.08 km/h/s','・最大 2.2、0–50 平均 1.88、0–130 平均 0.72 km/h/s','・0–50 平均 1.84、0–130 平均 1.19 km/h/s','・0→100 約 70 秒','・起動 0.5 km/h/s・16‰ 牡丹坡均衡速度約 55～60 km/h、雨天易空轉']
h=r(h,'・加減速比照 EMU500','')
h=r(h,"function aNet(T,vk){if(T.acc)","const R3PERF="+json.dumps(_pj,ensure_ascii=False,separators=(',',':'))+",R3POLD="+json.dumps(_old,ensure_ascii=False)+""";
for(const k in R3PERF)for(const n of[k,k+'s']){const T=TRAINS[n],p=R3PERF[k];if(!T)continue;if(p.tf)T.tf=p.tf;else T.acc=p.acc;for(const o of R3POLD)T.spec=T.spec.replace(o,'');if(p.acc)T.spec+='・'+p.t;}
const tabAt=(A,x)=>{const n=A.length;if(x>=A[n-1][0])return A[n-1][1];let i=0;while(x>A[i+1][0])i++;return A[i][1]+(A[i+1][1]-A[i][1])*(x-A[i][0])/(A[i+1][0]-A[i][0])};
// 機車牽引：平地用照表反推的牽引力（kN）；上坡時補到原本公式的牽引力上限為止，重貨列才爬得動。gr＝坡度阻力 m/s²
function aNet(T,vk,gr){if(T.tf){const m=T.mass*1060,Ft=tabAt(T.tf,vk)*1000,F0=Math.min(T.TE*1000,T.P*1000/Math.max(vk/3.6,.5));return Math.min(Math.max(Ft,F0),Ft+Math.max(0,gr||0)*m)/m-resist(vk);}if(T.acc)""")
h=r(h,"const aMax=(aNet(T,vk)+resist(vk))","const aMax=(aNet(T,vk,gr)+resist(vk))")
h=r(h,"aT=(aNet(T,vk)+resist(vk))*G.load*","aT=(aNet(T,vk,G.grade*9.8/1.06)+resist(vk))*G.load*")
h=r(h,"else aT=(aNet(T,vk)+resist(vk))*G.tr*pf*","else aT=(aNet(T,vk,G.grade*9.8/1.06)+resist(vk))*G.tr*pf*")
h=r(h,"let F=G.tr>0.02?Math.min(","let F=G.tr>0.02?T.acc?(aNet(T,vk)+resist(vk))*M*(G.gear==='conv'?load*clamp((100-vk)/18,.15,1):G.tr*clamp((vk-30)/25,.12,1)):Math.min(")
h=r(h,"nCars:K.cars,TE:L.TE,P:L.P,","nCars:K.cars,floco:lk,fkind:kk,TE:L.TE,P:L.P,tf:L.tf,")
h=r(h,"locoMass:L.m,carMass:K.cm,nCars:K.cars,\n      brk:0.55","locoMass:L.m,carMass:K.cm,nCars:K.cars,floco:lk,fkind:kk,\n      brk:0.55")
# 貨物列車編組、速限與 R200 規格（依 docs/查證資料 運安會 7501 報告、7503 摘掛表與臺鐵 C11301225／C11300530）
h=r(h,
    "r200:{n:'R200',maker:'Stadler（Cummins QSK60 V16）',hp:2700,P:1650,TE:330,m:96,max:120,idle:700,rmax:1900,",
    "r200:{n:'R200',maker:'Stadler（Cummins QSK60 V16）',hp:2700,P:1680,TE:330,m:96,max:110,idle:700,rmax:1800,")
h=r(h,
    "const FKIND={mil:{n:'軍列',d:'平車載運軍用車輛',cars:10,cm:44,cl:14.5,max:60},frt:{n:'貨物列車',d:'篷車／水泥車／石料車',cars:14,cm:52,cl:13,max:70},cont:{n:'貨櫃列車',d:'貨櫃平車',cars:12,cm:46,cl:15.5,max:80},ess:{n:'儲能櫃專列',d:'貨櫃平車載運儲能貨櫃',cars:8,cm:52,cl:15.5,max:60},grain:{n:'穀斗列車',d:'穀斗車（小麥）',cars:10,cm:58,cl:12,max:60}};",
    "const FKIND={frt:{n:'混合貨物列車',d:'混編貨車＋守車',cars:18,cm:47,cl:11.6,max:60},cement:{n:'水泥列車',d:'P35CH 水泥斗車（無守車）',cars:22,cm:50,cl:10.9,max:60},lime:{n:'石灰石列車（黑蛇）',d:'幸福 P35BH 石斗車（無守車）',cars:17,cm:48,cl:10.5,max:60},limew:{n:'石灰石列車（白蛇）',d:'台泥 P35BH／P35AH（無守車）',cars:17,cm:48,cl:10.5,max:60},cont:{n:'貨櫃列車',d:'35F／50F 貨櫃平車＋守車',cars:17,cm:50,cl:14.3,max:75},ballast:{n:'石碴列車',d:'35B 石碴車／30BH＋守車',cars:13,cm:49,cl:10.5,max:60},mil:{n:'軍運列車',d:'國防部平車＋守車',cars:11,cm:42,cl:13.8,max:60},ess:{n:'儲能櫃專列',d:'35F 平車載運儲能貨櫃',cars:8,cm:52,cl:14.4,max:60},grain:{n:'穀斗列車（已停駛）',d:'臺中港線小麥列車（2025/6 停駛）',cars:10,cm:54,cl:13.8,max:60}};")
h=r(h,
    '<select id="selFKind"><option value="mil">軍列（平車＋軍用車輛）</option><option value="frt">貨物列車（篷車／水泥車）</option><option value="cont">貨櫃列車</option><option value="ess">儲能櫃專列（臺中港線現行）</option><option value="grain">穀斗列車（臺中港線・已停駛的小麥列車）</option></select>',
    '<select id="selFKind"><option value="frt">混合貨物列車（7501 式混編＋守車・18 輛・60 km/h）</option><option value="cement">水泥列車（P35CH 水泥斗車 22 輛・無守車・60 km/h）</option><option value="lime">石灰石列車・黑蛇（幸福 P35BH 17 輛・無守車・60 km/h）</option><option value="limew">石灰石列車・白蛇（台泥 P35BH／P35AH 17 輛・無守車・60 km/h）</option><option value="cont">貨櫃列車（35F／50F 平車 16＋守車 1・75 km/h）</option><option value="ballast">石碴列車（35B 石碴車／30BH 12＋守車 1・60 km/h）</option><option value="mil">軍運列車（國防部平車 10＋守車 1・60 km/h）</option><option value="ess">儲能櫃專列（臺中港線現行・35F 平車 8 輛・60 km/h）</option><option value="grain">穀斗列車（臺中港線・2025/6 已停駛・10 輛）</option></select>')
h=r(h,"function makeFreight(lk,kk){","FLOCO.r200.tf=R3PERF.r200.tf;\nfunction makeFreight(lk,kk){")
h=r(h,"if(T.ge)return 'ge';return {local:","if(T.ge)return 'ge';if(id==='lanpi')return 'r100';return {local:")
h=r(h,"if(T.ge)return 3.08;return EYE","if(T.ge)return 3.08;if(T.comp==='lanpi')return 3.0;return EYE")
h=r(h,'  let wasTun=false;','  westLimits();\n  let wasTun=false;')
sys.path.insert(0,(R3D+"/H"))
h=r(h,'#lever{height:min(300px,calc(100vh - 230px))!important}','#lever{height:min(300px,calc(100vh - 246px))!important}\n#lever div{min-height:0;overflow:hidden}\n@media (orientation:landscape) and (max-height:480px){#ctrl .btn{height:34px}#lever{height:calc(100vh - 212px)!important}}')
import power;h=power.patch(h,r)
h=r(h,'<input type="checkbox" id="chkGear">','<input type="checkbox" id="chkGear" checked>')
h=r(h,"    if(G.shiftQ){G.shiftQ=false;","    if(G.T.diesel&&G.cfg.manGear){const k_=Math.abs(G.v)*3.6,w=G.gear==='conv'?(k_>=66&&G.notch>0?1:0):(k_<50&&G.notch>=0?2:0);if(w&&G.gHint!==w){G.gHint=w;msg(w===1?'可切換直聯':'請切回液聯',w===1?'主控制器收回中立後按「液聯／直聯」鈕（X）':'直聯位不能低速起步，收回中立後按「液聯／直聯」鈕（X）','#ffd54f',3.5);}else if(!w&&(k_<45||k_>75))G.gHint=0;}\n    if(G.shiftQ){G.shiftQ=false;")
h=r(h,"const on=G&&G.T.diesel&&G.cfg.manGear;r.style.display=on?'':'none';","const on=!!(G&&G.T.diesel&&G.cfg.manGear);r.style.display='none';{const g=$('bGear'),w=$('viewRow');if(g.parentNode!==w)w.appendChild(g);g.style.display=on?'':'none';}")
h=r(h,"b.textContent=(G.gearReq?'換檔待收光…':'換檔')+'（'+(G.gear==='dir'?'直聯':'液聯')+'）';","b.textContent=G.gearReq?'待收光':G.gear==='dir'?'直聯':'液聯';")
h=r(h,"主控制器收回 N（引擎回怠速）才能換檔","油門收回中立（引擎回怠速）才能換檔")
# 手動、觸控與緊急開關共用音色。捨棄模板的固定雙音合成器，保留事件入口。
a=h.index('function horn(){')
b=h.index('// 平交道常見障礙',a)
assert 'function hornE(){' in h[a:b]
h=h[:a]+h[b:]
horns=Path(R3D,'H/hornTone.js').read_text()
bank=json.loads(Path(R3D,'H/ref/horn_bank.json').read_text())
horns=r(horns,'/*@HORN_BANK@*/{}',json.dumps(bank,separators=(',',':')))
h=r(h,'//@@HORNS',horns+Path(R3D,'H/horn.js').read_text())
h=r(h,"startGame({train:(selSvc.value", "startGame({horn:chooseHorn(),train:(selSvc.value")
h=r(h,"case 'KeyH':horn();xevHorn();break;","case 'KeyH':if(!e.repeat){horn();xevHorn();}break;")
h=r(h,"case 'KeyJ':if(ehOK())hornE();else horn();xevHorn();break;","case 'KeyJ':if(!e.repeat){if(ehOK())hornE();else horn();xevHorn();}break;")
h=r(h,"$('bHornE').addEventListener('click',()=>{if(ehOK())", "$('bHornE').addEventListener('click',()=>{if(!G||G.paused||G.resultShown)return;if(ehOK())")
h=r(h,"soundOn=e.target.checked;", "soundOn=e.target.checked;if(!soundOn)resetCabSounds();")
h=r(h,'if(G.boot)bootStep(h);','if(G.boot)bootStep(h);if(G.stop30)G.pwr=false;')
# ---- 號誌站（號）、廢站（廢）＋主選單重排（使用者 2026-12-26） ----
h=r(h,"R.sort((a,b)=>a.pos-b.pos);return R;}\nfunction drawTimetable","R.sort((a,b)=>a.pos-b.pos);return meetRows(spRows(R));}\nfunction drawTimetable")
h=r(h,"ctx.fillText(r.n,c1,yy);","if(r.sg)ctx.fillStyle=/廢/.test(r.n)?'#a06a5a':'#2f6f8f';ctx.fillText(r.n,c1,yy);")
# 有車次時，普通通過站也從畫面時刻表讀推算時間，避免沿用交會前的舊值。
h=r(h,"{const p=G.passes[G.pi];if(p&&","""{const p=G.passes[G.pi],q=spNext(1)[0],meet=estimatedMeet();
    if(meet)lines.push(['推定交會',meet]);
    else if(q&&(q.sg||G.cfg.svc&&q.pos===p?.st.pos&&q.pass!=null))
      lines.push(['下一通過',q.n+(q.pass!=null?(q.tt?'　'+fmtT(q.pass):'　約 '+ttHalfMinute(q.pass)):'')]);
    else if(p&&""")
h=r(h,"  h+='<div class=\"cars\">';","  if(TCtab==='main'){const q=spNext(4);if(q.length)h+='<div class=\"kv\" style=\"margin:6px 0\">前方站場<b style=\"white-space:normal\">'+q.map(r=>r.n+' '+((r.pos-G.pos)/1000).toFixed(1)+' km').join('　')+'</b></div>';}\n  h+='<div class=\"cars\">';")
# ---- 時刻表、資訊改半透明玻璃底（使用者 2026-12-26 14:38），字加深色描邊維持看得清楚 ----
h=r(h,"function drawTimetable(","const htx=(t,x,y)=>{ctx.lineJoin='round';ctx.lineWidth=2.4;ctx.strokeStyle='rgba(4,8,14,.62)';ctx.strokeText(t,x,y);ctx.fillText(t,x,y);};\nfunction drawTimetable(")
_i=h.index("function drawTimetable(");_j=h.index("function drawGauge(",_i);_t=h[_i:_j]
for _a,_b in (("ctx.fillText(","htx("),("ctx.fillStyle='rgba(245,243,232,0.94)'","ctx.fillStyle='rgba(8,16,28,.34)'"),("ctx.strokeStyle='#1f4e8c';ctx.lineWidth=1.5","ctx.strokeStyle='rgba(150,195,240,.4)';ctx.lineWidth=1"),("ctx.fillStyle='#1f4e8c';ctx.fillRect(x,y,w,lh*1.15);","ctx.fillStyle='rgba(31,78,140,.55)';rrect(x,y,w,lh*1.15,6);ctx.fill();"),
  ("rgba(245,180,0,0.55)","rgba(245,170,0,.42)"),("rgba(0,0,0,0.06)","rgba(0,0,0,.14)"),("'#6b7480':'#111'","'#ccd6e0':'#fff'"),("'#a06a5a':'#2f6f8f'","'#f0b9a8':'#9fd8f2'"),("'#d84315'","'#ffb08a'"),("'#1565c0'","'#a5d3ff'"),("'#8a929c'","'#ccd6e0'")):
    assert _t.count(_a)>=1,_a;_t=_t.replace(_a,_b)
_t=_t.replace("ctx.fillStyle='#333'","ctx.fillStyle='#fff'").replace("ctx.fillStyle='#111'","ctx.fillStyle='#fff'");h=h[:_i]+_t+h[_j:]
h=r(h,"ctx.fillStyle='rgba(8,11,16,0.72)';rrect(infoX,infoY,infoW,boxH,10);ctx.fill();","ctx.fillStyle='rgba(8,14,24,.34)';rrect(infoX,infoY,infoW,boxH,10);ctx.fill();ctx.strokeStyle='rgba(190,215,240,.22)';ctx.lineWidth=1;ctx.stroke();")
h=r(h,"ctx.fillStyle='#8c9aab';ctx.font=fnt(fs*0.82,600);ctx.fillText(l[0],infoX+10,y);","ctx.fillStyle=portrait?'#8c9aab':'#c6d2df';ctx.font=fnt(fs*0.82,600);(portrait?(...a)=>ctx.fillText(...a):htx)(l[0],infoX+10,y);")
h=r(h,"t=t.slice(0,-1);ctx.fillText(t,infoX+10+fs*4.4,y);","t=t.slice(0,-1);(portrait?(...a)=>ctx.fillText(...a):htx)(t,infoX+10+fs*4.4,y);")
import menu;h=menu.remenu(h)
h=r(h,'</style>',open(R3D+'/H/controls.css').read()+'</style>')
# 平交道位置：3D 路線直接用實際位置（2D 為了避開月台、橋會挪到最多 150 公尺外，梅花燈告警的障礙車輛就不在平交道上）
h=r(h,"XINGS=[];for(let i=0;i<NS;i++)if(FL[i]&F_XING)XINGS.push(i*SEG+6);","XINGS=[];for(let i=0;i<NS;i++)if(FL[i]&F_XING)XINGS.push(i*SEG+6);if(CUR&&LN3.has(CUR.id)&&CUR.xr)XINGS=CUR.xr.map(k=>OFF+k*1000).filter(z=>z>60&&z<ROUTE_LEN-60).sort((a,b)=>a-b);")
# R100 駕駛室的 ATP 在右上，時刻表改放左邊牆面，免得蓋住螢幕
h=r(h,"const tx=portrait?Math.round(vw*0.04)+6:vw-118-ttw;const ty=Math.round(vh*0.04)+(portrait?4:8);","const r1_=!portrait&&C3.on&&!EXT&&cabKey()==='r100';const tx=portrait?Math.round(vw*0.04)+6:r1_?30:vw-118-ttw;const ty=r1_?Math.round(Math.min(vh*.51,vh-tfs*11.8)):Math.round(vh*0.04)+(portrait?4:8);")
# 梅花燈告警音：無線電告警的連續短嗶聲，車停下來（或撞上）才停。跟防護無線電發報是同一套系統、同一個聲音（使用者 2026-12-30），共用 H/cab8.js 的 prsBeep
h=r(h,"sfx('atp');G.sndQ.push('xwarn');","G.xwT=0;")
h=r(h,"     const obs=G.xev.some(e=>e.st==='alarm'||e.st==='stopped');","     if(G.xev.some(e=>e.st==='alarm'))prsBeep();\n     const obs=G.xev.some(e=>e.st==='alarm'||e.st==='stopped');")
# 隧道風切／回音、會車馬達聲（H/snd.js）
# 3D 的前窗和車外雨聲由 sndPost 統一控制，移除底版常駐的 2600 Hz 噪音。
h=cut(h,'    {const rs=A.createBufferSource();rs.buffer=buf;', '  }catch(e){AU.ctx=null;}')
h=cut(h,'  if(AU.rg)AU.rg.gain.setTargetAtTime(', '  if(!G||G.paused||!soundOn||G.resultShown){if(AU.ge)')
rain_audio=Path(R3D,'H/snd.js').read_text()
for name in ('rain-drops','rain-surface'):
    mp3=Path(R3D,'H/ref',name+'.mp3').read_bytes()
    rain_audio=r(rain_audio,'@@'+name+'@@',base64.b64encode(mp3).decode('ascii'))
h=r(h,'function audioUpdate(){','const COV='+open((R3D+'/H/cov.json')).read()+';\n'+rain_audio+'function audioUpdate(){');h=r(h,'  render();audioUpdate();','  render();audioUpdate();sndPost();')
# 雨夜／陰天夜：雲的灰色要跟著天色變暗（原本不管幾點都混白天的灰，夜裡天空才會發亮）
h=r(h,"  if(cloudK>0){tod=Object.assign","  if(cloudK>0){const nk=clamp((tod.light-0.2)/0.7,0,1),cT=toHex(mixHex('#06080d','#5f6872',nk)),cB=toHex(mixHex('#0d1118','#9aa2aa',nk));tod=Object.assign")
h=r(h,"mixHex(tod.top,'#5f6872',cloudK)","mixHex(tod.top,cT,cloudK)");h=r(h,"mixHex(tod.bot,'#9aa2aa',cloudK*0.85)","mixHex(tod.bot,cB,cloudK*0.85)")
# 3D 雨刷在前窗模型上，依玻璃座標刮水，回到選單及再開車時不保留前一班的水膜。
h=r(h,"G.rain=G.rainBase;DROPS.length=0;", "G.rain=G.rainBase;DROPS.length=0;GF.a.fill(0);GF.b.fill(0);GF.on=GF.t=GF.c=0;")
h=r(h,"ctx.lineWidth=Math.max(2,vw*0.0035);ctx.beginPath();ctx.moveTo(w.px+(ex-w.px)*0.2,w.py+(ey-w.py)*0.2);ctx.lineTo(ex,ey);ctx.stroke();}","const dq=G.wipP-(w_.q==null?G.wipP:w_.q);if(G.rainBase>0&&Math.abs(dq)>.002){const s=Math.sign(dq)*-1,nx=-Math.sin(a)*s,ny=Math.cos(a)*s;for(const[o_,l_,c_]of[[2.4,3,.22],[5,2,.11]]){ctx.strokeStyle='rgba(226,236,246,'+c_*(NIGHT?.22:1)+')';ctx.lineWidth=l_*vh/390;ctx.beginPath();ctx.moveTo(w.px+(ex-w.px)*0.2+nx*o_,w.py+(ey-w.py)*0.2+ny*o_);ctx.lineTo(ex+nx*o_,ey+ny*o_);ctx.stroke();}}ctx.strokeStyle='rgba(18,18,18,0.95)';ctx.lineWidth=Math.max(2.5,vh*0.009);ctx.beginPath();ctx.moveTo(w.px+(ex-w.px)*0.2,w.py+(ey-w.py)*0.2);ctx.lineTo(ex,ey);ctx.stroke();}w_.q=G.wipP;")
h=r(h,"function drawWipers(vw,vh){","const w_={};function drawWipers(vw,vh){")
h=r(h,"if(live&&(FL[segOfZ(G.pos)]&F_TUN))tg*=1.5;","")
for a_,z_ in(('function clack(v){','}'),('function xBell(vol,dop){','}}')):
    i_=h.index(a_);j_=h.index('\nfunction ' if 'xBell' in a_ else '\n}',i_);q_=h[i_:j_];assert 'g.connect(AU.master)' in q_;h=h[:i_]+q_.replace('g.connect(AU.master)','g.connect(AU.xb||AU.master)')+h[j_:]
if os.environ.get('DBG'):h=r(h,'function sndPost(){','window.__AU=()=>AU;window.__sg=()=>({S:sgSec(),L:RT.L,rtAt,use:sgUse,sch:sgSched,init:sgInit});window.__rl=()=>[RLG,rlLoad(),rlSave,rlTick,rlPack,rlUnpack];window.__aud=()=>{audioUpdate();sndPost()};window.__audInit=()=>audioInit();window.__TNS=TNS;window.__wx=d=>wxStep(d,844,390);window.__cov=()=>covAt();window.__COV=()=>COV;window.__drops=()=>DROPS.filter(d=>d.r>.8).length;window.__gf=()=>GF.a.reduce((a,b)=>a+b,0)/GF.a.length;window.__tunF=p=>tunF(p);window.__TUN=()=>tunMerge();function sndPost(){')
# 單線聯鎖（H/sg.js）
h=r(h,'const sideK=n=>',Path(R3D,'H/coastMeet.js').read_text()+open((R3D+'/H/sg.js')).read()+'const sideK=n=>')
h=r(h,"function sigUpdate(h,kmh){if(!blkOn()){G.sigLim=null;return 999;}","function sigUpdate(h,kmh){if(!blkOn()){G.sigLim=null;return G.sg?G.sg.lim??999:999;}")
h=r(h,"function aspAt(p){","function aspAt(p){if(G&&G.sg&&G.sg.wait&&Math.abs(p-G.sg.wait.s.hp)<90)return 'R';")
h=r(h,"  if(s.kind==='dep'){if(depOn()","  if(G.sg&&G.sg.wait&&(s.kind==='dep'&&G.sg.wait.s.lo&&s.gs===G.sg.wait.s.lo.i))return 'R';\n  if(s.kind==='dep'){if(depOn()")
h=r(h,"  const td=G.clock-s.arr,ad=Math.abs(td);\n  const ts=","  const td=G.clock-s.arr,ad=td>0?Math.max(0,td-(G.lateOK||0)):-td;\n  const ts=")
# 平交道障礙：扣分改輕、講清楚撞到的是什麼；處理障礙的時間不算晚點
h=r(h,"ad=td>0?Math.max(0,td-(G.lateOK||0)):-td;","ad=td>0?Math.max(0,td-(G.lateOK||0)):-td;G.lateOK=Math.min(G.lateOK||0,Math.max(0,td));")
if os.environ.get('DBG'):h=r(h,'function khTw(no,k){','function khTw(no,k){if(window.__khF!=null)return window.__khF;')
if os.environ.get('DBG'):h=r(h,'function todOf(t){','window.__bs=(...a)=>buildSchedSvc(...a);window.__svc=()=>SVC;window.__TT=()=>TT;window.__TR=()=>TRAINS;window.__ll=id=>loadLine(id);window.XI=()=>XINGS;window.__R3=()=>R3;\nfunction todOf(t){')
# 暫停畫面也能選畫質；設定頁那份在 menu.py
from menu import QUAL
h=r(h,'<div style="height:8px"></div>\n    <div style="display:flex;flex-direction:column;gap:8px">\n      <button class="btn pri" id="bResume">',QUAL+'\n    <div style="height:8px"></div>\n    <div style="display:flex;flex-direction:column;gap:8px">\n      <button class="btn pri" id="bResume">')
# 上面那層字和儀表：3D 開著時跟順不順關係不大，手機 30～50 格就一路降到 0.85 倍會糊。3D 時只在 1.5～2 倍之間
h=r(h,"let DPRMAX=1.75;","let DPRMAX=2;")
h=r(h,"    if(avg>0.026){if(DPRMAX>1.25)","    if(R3.on&&window.W3&&W3.ok&&!R3.wait){const q=W3.qm(),m=q==='low'?1.5:q!=='auto'?2:avg>.05?1.5:avg<.036?2:DPRMAX<1.5?1.5:DPRMAX;if(m!==DPRMAX){DPRMAX=m;resize();}}\n    else if(avg>0.026){if(DPRMAX>1.25)")
# 到站、開門側廣播改讀 glue.js 的感應子表（annSens）；聲音一律用使用者提供的錄音
_a=h.index("  {const s2=G.sched[G.k];if(s2&&!G.shunt&&!G.doors&&G.annDoorDone!==G.k");_b=h.index("  // 區間臨時停車：",_a);h=h[:_a]+"  annSens();tcxTick();\n"+h[_b:]
h=r(h,"function annArrive(){const s=G&&G.sched[G.k];if(!s)return;announce(s.st.n+'，快到了。',true,'We are now arriving at '+s.st.en+'.');}","function annArrive(door){const s=G&&G.sched[G.k];if(!s)return;announce(s.st.n+'，快到了。',true,'We are now arriving at '+s.st.en+'.',door?annDoor:null);}")
h=r(h,"const m=G.mult*(G.doors&&G.clock<G.dwellEnd-14?6:1);","const m=G.mult*dwX();")
h=r(h,"const cdur=closeRecDur()+khL();","const cdur=closeRecDur()+khL();annWel(cdur);")
h=r(h,"{t0:sched[0].dep-40}","{t0:sched[0].dep-welLead(T,cfg.svc,sched)}")
# 轉乘站（800、900）：車子開動 5 秒後念轉乘那句（annSens 裡計時），不再另外念「下一站」；念完、字也跑完才換回下一站的畫面
h=r(h,"function annNext(){const s=G&&G.sched[G.k];if(!s)return;","function annNext(){const s=G&&G.sched[G.k];if(!s||annXf(s))return;")
h=r(h,"  if(G.pendingAdv){G.k++;G.pendingAdv=false;}\n  G.atIdx=-1;","  if(G.pendingAdv){G.k++;G.pendingAdv=false;}\n  if(xfOf(G.sched[G.k])){G.annNextAt=1e12;G.xfW=1;}else G.xfW=0;\n  G.atIdx=-1;")
h=r(h,"function announce(text,music,en){","function announce(text,music,en,then){")
h=r(h,"if(en)speak(en,'en-US');}catch(e){}},wait);","if(en)speak(en,'en-US');if(then)then();}catch(e){}},wait);")
if os.environ.get('DBG'):h=r(h,"function cabKey(){if(!G)return '';","function cabKey(){if(!G)return '';if(window.__ck)return window.__ck;");h=r(h,'function r3Self(){','function r3Self(){if(window.__sk)return{key:window.__sk,loco:window.__sk.split("|")[1]};');h=r(h,'function viewCycle(){','window.__ev=c=>eval(c);window.__e8=()=>e8Mine();window.__tcx=()=>TCX;window.__g=()=>G;window.__khU=()=>khU();window.__off=()=>OFF;window.__nt=()=>NEUTRAL;window.__lim=()=>z=>LIM[segOfZ(z)];window.__sg=()=>SIGP;window.__so=s=>soAt(s);window.__ext=v=>{EXT=v};window.__fn={profile,NB:t=>NB(t),NP,scToggle,stepLever,scAdj,handlePower:()=>handlePower(),handleBrake:()=>handleBrake(),notchLabel,ttGet,svcStops,sgSched,sgOrd,runsOn,depLim,crossingCanRestart,realKm,avgGrade,flag:z=>FL[segOfZ(z)],departure217,sgSec,loops3,loopDraw,sideK:n=>sideK(n),switchStep217,lampOn,depart,lampUpdate,dspOf,aspAt,r3Asp,r3Zone,itlStep,sgStep,r3Head,r3Rail:(...a)=>r3Rail(...a),r3Shake:()=>r3Shake(),LINES:()=>LINES,rtBuild,rtAt,RTL:()=>RT,rtStep,setNotch,update,limitAt,r3X,la:()=>limArr(G.T),STOPS:()=>STOPS,CURV:()=>CURV,seg:z=>segOfZ(z),OV:(...a)=>ttOvertake(...a),M:()=>R3.map,soAt};\nfunction viewCycle(){')
import stability;h=stability.patch(h,r)
# 3D 全車型共用 ATP 面盤和超速級距。各車保留本身的軔機模型。
i=h.index('function drawATP(x,y,w,h,kmh,portrait){')
j=h.index('function drawSpeedo(',i)
h=h[:i]+Path(R3D,'H/atpAudio.js').read_text()+Path(R3D,'H/atp.js').read_text()+'\n'+h[j:]
h=r(h,'G.atp=true;G.notch=-9;', 'G.atp=true;G.atpEmergency=true;G.notch=-9;')
i=h.index('  if(!G.atp&&atpOverspeed(kmh,lim)){')
j=h.index('  G.over=atpOverspeed(kmh,lim);',i)
h=h[:i]+'  superviseATP(kmh,lim);\n'+h[j:]
# 原型的重複超速方波由車載警示取代。只換聲源，原有連續扣分及煞車條件照舊。
h=r(h,"G.beepAcc+=h;if(G.beepAcc>0.5){G.beepAcc=0;sfx('beep');}","")
h=r(h,"else if(k==='atp'){tone(980,", "else if(k==='atp')atpAudio.signal();\n  else if(k==='rollback'){tone(980,")
h=r(h,"'坡道起步：先加力再鬆軔　−10','#ff6b6b',3.5);sfx('atp');",
      "'坡道起步：先加力再鬆軔　−10','#ff6b6b',3.5);sfx('rollback');")
h=r(h,"if(G.resultShown)return;G.resultShown=true;","if(G.resultShown)return;resetCabSounds();G.resultShown=true;")
h=r(h,'if(G.atp){tT=0;tB=1;eb=true;}','if(G.atp){tT=0;tB=1;eb=eb||!!G.atpEmergency;}')
import driving;h=driving.patch(h,r)
# Photo Mode 只在 3D 版裝入，以原本的遊戲時鐘暫停並共用 WebGL 畫布。
h=r(h,'</style>',Path(R3D,'H/photo.css').read_text()+'</style>')
h=r(h,'<div id="pause"',Path(R3D,'H/photo.html').read_text()+'<div id="pause"')
h=r(h,'<button class="btn" id="bRestart">','<button class="btn" id="bPhoto" title="F8" aria-keyshortcuts="F8">拍照模式　Photo Mode</button>\n      <button class="btn" id="bRestart">')
h=r(h,"const lever=$('lever');",Path(R3D,'H/photo.js').read_text()+"const lever=$('lever');")
h=r(h,"function render(){\n  const portrait=H>W*1.05;", "function render(){\n  const portrait=!PHOTO.current&&H>W*1.05;")
h=r(h,'const HOLD=hold3D(dt);','PHOTO.tick(dt);const HOLD=hold3D(dt);')
h=r(h,'function clearDrivePanels(){','function clearDrivePanels(){resetCabSounds();PHOTO.close(false);')
# ---- EMU700 集電弓與編組對齊 e700n.js ----
h=r(h,"brk:0.8,eb:1.0,pantos:[0.31,0.69],minLv:0,","brk:0.8,eb:1.0,pantos:[0.146,0.854],minLv:0,")
h=r(h,"emu700:['EMC','ET','EP','EM','EM','EP','ET','EMC']","emu700:['EMC','EP','ET','EM','EM','ET','EP','EMC']")
# ---- EMU500 優化＋機電改編組與顯示 ----
h=r(h,'區間車 EMU500｜西門子 GTO・加速王','區間車 EMU500｜客室優化・機電更新')
h=r(h,'區間車 EMU500 4 輛｜支線單組運用','區間車 EMU500 4 輛｜優化單組')
h=r(h,'區間車 EMU500（西門子 GTO）','區間車 EMU500（優化）')
h=r(h,"COMP.emu500s=COMP.emu500.slice(0,4);","COMP.emu500s=['EMC','EP','ET','EM'];COMP.emu500=COMP.emu500s.concat(COMP.emu500s);")
h=r(h,"const pantoIdx=T.pantos.map(","const pantoIdx=ctrl5.is(T)?(n===4?[1]:[1,5]):T.pantos.map(")
h=r(h,"<span>TCMS 列車監視　'+T.name","<span>'+(ctrl5.is(T)?'模擬車況':'TCMS 列車監視')+'　'+T.name")
# ---- 115/12/29 通過時刻與客迴選單掛鉤 ----
h=r(h,"mids.forEach((m,j)=>sc.passes.push({st:m,t:p.dep+Math.round(r.cross[j]/r.t*S/5)*5}));","sc.passes.push(...ptPass(sv.no,mids,r,p.dep,arr));")
h=r(h,"R.push({n:p.st.n,pos:p.st.pos,pass:p.t})","R.push({n:p.st.n,pos:p.st.pos,pass:p.t,tt:p.tt})")
h=r(h,"(G.cfg.svc?'約 ':'')+hm(r.pass)","(G.cfg.svc&&!r.tt?'約 ':'')+hm(r.pass)")
h=r(h,"(G.cfg.svc?'　約 '+ttHalfMinute(p.t):'　'+fmtT(p.t))","(G.cfg.svc&&!p.tt?'　約 '+ttHalfMinute(p.t):'　'+fmtT(p.t))")
h=r(h,'''for(const c of ['對號','區間快','區間','貨物']){const L=av.filter(x=>x.cat===c);if(!L.length)continue;h+='<optgroup label="'+(c==='對號'?'對號列車':c==='區間快'?'區間快車':c==='貨物'?'貨物列車':'區間車')+'">';''','''for(const c of ['對號','區間快','區間','迴送','貨物']){const L=av.filter(x=>x.cat===c);if(!L.length)continue;h+='<optgroup label="'+(c==='對號'?'對號列車':c==='區間快'?'區間快車':c==='迴送'?'客迴列車':c==='貨物'?'貨物列車':'區間車')+'">';''')
os.makedirs((R3D+'/H/site'),exist_ok=True);open((R3D+'/H/site/index.html'),'w',encoding='utf8').write(h)
if '-t' in sys.argv or not os.path.exists((R3D+'/H/site/t')):subprocess.run(('rm -rf '+R3D+'/H/site/t;cp -r '+R3D+'/L/t '+R3D+'/H/site/t'),shell=True)
# 新路線縮圖只使用本遊戲的 WebGL 截圖。影片與查核用的照片不進成品。
with open(tiles/'ui.js','wb') as ui:
    ui.write(Path(R3D,'H/ref/ui.js').read_bytes())
    for line in ('north','sea','cheng'):
        data=Path(R3D,'H/ref/west_'+line+'.webp').read_bytes()
        ui.write(b'\nUIP.l_'+line.encode()+b'="data:image/webp;base64,'+base64.b64encode(data)+b'";')
for f in tiles.glob('*.json'):
    g=f.with_suffix('.js')
    body=b'W3T("'+f.stem.encode()+b'",'+f.read_bytes().strip()+b');'
    if not g.exists() or g.read_bytes()!=body:
        temp=g.with_suffix('.js.part')
        temp.write_bytes(body)
        temp.replace(g)
open(R3D+'/H/site/t/ad.js','w').write('R3ADV("%s");'%base64.b64encode(open(R3D+'/H/ad/ads.jpg','rb').read()).decode())# 車內廣告、貼紙
for _i,_f in enumerate(LCD_):open(R3D+'/H/site/t/lcd%d.js'%(_i+1),'w').write('R3LCDV(%d,"%s");'%(_i,base64.b64encode(open(_f,'rb').read()).decode()))
print(round(len(h)/1e6,2),'MB',len(X2),'平交道',D['SL'],D['NL'])
