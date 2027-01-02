// 圖磚的建立會分好幾幀執行。只在 generator 執行期間把牌面交給圖磚管理，
// 讓兩幀之間建立的車頭、車號和駕駛室仍能共用自己的材質。
let paintingTile=null;
const sharedPanels=Object.create(null);
function panelCache(){
  return paintingTile?(paintingTile.panels??=Object.create(null)):sharedPanels;
}
// 圖磚完成或中斷後，G、TDG 和 t_PK 都不應繼續保留原始圖資。
function clearBuildData(t){
  if(CTX!==t)return;
  CTX=null;G=null;BK.clear();TDG=null;t_PK=null;PK={};TGQ=null;tanks.length=0;
}
// 區段材質依圖磚計數。開始建模就取得，避免相鄰圖磚在分幀建立時被釋放。
// 北迴、道口建物及道路標線各自計數，離開北迴後不必為一座道口留著整組地形。
const regionUsers={north:0,street:0,cross:0};
function useRegion(key){
  const t=paintingTile;
  if(!t)return;
  const uses=t.regions??=new Set;
  if(uses.has(key))return;
  uses.add(key);
  regionUsers[key]++;
}
function releaseRegion(t){
  if(!t.regions)return;
  let last=false;
  for(const k of t.regions)if(--regionUsers[k]===0)last=true;
  t.regions.clear();
  if(!last)return;
  if(!regionUsers.cross)linkCross.releaseArm();
  const keep=new Set,dispose=new Set;
  for(const [name,m] of Object.entries(M)){
    const active=!name.startsWith('nl')||
      (name==='nlChevron'||name==='nlCrossPaint'||name==='nlAsphalt'?regionUsers.cross:
        name==='nlCast'||name==='nlDeck'||name==='nlCrossDeck'?regionUsers.street||regionUsers.north:regionUsers.north);
    if(active){
      if(m?.map)keep.add(m.map);
      continue;
    }
    if(m.map)dispose.add(m.map);
    m.dispose();
    delete M[name];
  }
  // 森林和採光洞共用全線山坡，洞內鋼軌和道碴也會借用原來的貼圖。
  for(const map of dispose)if(!keep.has(map))map.dispose();
}
function buildStep(job){
  paintingTile=job.t;
  try{
    if(job.t.k>=208&&job.t.k<=241&&!brOn)useRegion('north');
    const result=job.it.next();
    if(result.done){rayMesh.compact(job.t);clearBuildData(job.t)}
    return result;
  }
  finally{paintingTile=null}
}

// 乘客僅 instanceColor 不同，各月台都用同一個材質。
const passengerMaterial=new THREE.MeshLambertMaterial();
// 只有停車場首先要求的樣板才是臨時資源。若有運行列車借用同一樣板，
// carOf 會把它轉為一般車輛快取，卸載停放車時就不會誤刪。
const yardTemplates=new Map;
function parkedCar(...args){
  const key=carTemplateKey(...args),cached=tC[key];
  const car=carOf(...args);
  if(paintingTile&&tC[key]){
    if(!cached)yardTemplates.set(key,0);
    const used=paintingTile.yard??=new Set;
    if(yardTemplates.has(key)&&!used.has(key)){
      used.add(key);
      yardTemplates.set(key,yardTemplates.get(key)+1);
    }
  }
  car.traverse(o=>{if(o.geometry)o.geometry.keep=1});
  return car;
}
function releaseYard(t){
  if(!t.yard)return;
  const geometry=new Set,materials=new Set,maps=new Set;
  function visit(car,add){
    car.traverse(o=>{
      if(!o.isMesh)return;
      geometry[add](o.geometry);
      for(const m of Array.isArray(o.material)?o.material:[o.material]){
        if(m===UMAT)continue;
        materials[add](m);
        if(m.map)maps[add](m.map);
        if(m.emissiveMap)maps[add](m.emissiveMap);
      }
    });
  }
  for(const key of t.yard){
    const uses=yardTemplates.get(key);
    if(!uses)continue;
    if(uses>1){yardTemplates.set(key,uses-1);continue}
    yardTemplates.delete(key);
    visit(tC[key],'add');
    delete tC[key];
  }
  t.yard.clear();
  if(!geometry.size)return;
  // 車頭可跨樣板共用，必須先排除其餘樣板仍參照的物件。
  for(const car of Object.values(tC))visit(car,'delete');
  for(const nose of Object.values(NOSE)){
    if(nose.cache&&geometry.has(nose.cache[0])&&maps.has(nose.cache[1]))delete nose.cache;
  }
  for(const g of geometry)g.dispose();
  for(const m of materials){
    const i=WLM.indexOf(m);
    if(i>=0)WLM.splice(i,1);
    m.dispose();
  }
  for(const map of maps)map.dispose();
}

function releaseTile(t){
  t.rayIndex=null;
  t.controller?.abort();
  for(const s of t.sig)clearSignalMeshes(s);
  const panels=new Set(Object.values(t.panels||{}));
  for(const [,board] of t.displays||[]){
    if(--board.uses)continue;
    const map=board.d?KHN:PIDM;
    map.delete(board.n+(board.d?board.q:board.k+(board.face||'')));
    panels.add(board.mat);
  }
  t.g.traverse(o=>{
    if(o===KHD){KHD=null;o.material.dispose()}
    // Sprite 共用同一份幾何和光暈貼圖，只有個別燈的材質可釋放。
    if(o.isSprite){
      if(o.material!==TSS)o.material.dispose();
      return;
    }
    if(o.userData.tx)panels.add(o.material);
    if(o.geometry&&!o.geometry.keep)o.geometry.dispose();
    if(o.isInstancedMesh)o.dispose();
  });
  for(const m of panels){
    m.map?.dispose();
    if(m.emissiveMap!==m.map)m.emissiveMap?.dispose();
    m.dispose();
  }
  // 從場景移除群組不會切斷子物件的 parent。
  t.g.clear();
  releaseYard(t);
  if(t.has7){t.has7=0;X7.free(t)}
  if(t.has5){t.has5=false;X5.free(t)}
  if(t.has9){t.has9=0;free900(t)}
  if(t.has3){t.has3=0;free3000(t)}
  releaseRegion(t);
  clearBuildData(t);
}

// 車體是由車型樣板 clone 出來，共用外殼、底盤、輪軸。頭尾燈及車次顯示器
// 是裝上去的附屬物。換車時只回收這一列新增的材質和幾何。
// EMU900 的車體不走 tC，規矩跟上面的停車場樣板一樣：只在停車場出現過的，最後一塊圖磚走了就整組放掉；
// 有行駛中的列車用過（X9.keep），就留給後面的列車共用。
function free900(gone){
  if(X9.keep)return;
  for(const o of TILES.values())if(o!==gone&&o.has9)return;
  X9.free?.();
}
// EMU3000 同一套規矩（e3000n.js 的 X3.free）
function free3000(gone){
  if(X3.keep)return;
  for(const o of TILES.values())if(o!==gone&&o.has3)return;
  X3.free?.();
}
function releaseTrain(r){
  if(r.k7)X7.release(r);
  r.wipers?.geo.dispose();
  for(const car of r.cars){
    if(IN5&&IN5.parent===car){car.remove(IN5);IN5=null}
    if(IN8&&IN8.parent===car){car.remove(IN8);IN8=null}
    if(X3.active?.parent===car)X3.leave();
    if(IN9&&IN9.parent===car){car.remove(IN9);IN9=null}
    // 貨車每輛獨立的車號／貨櫃貼字幾何（decal／ldecal）隨車釋放；車體與材質仍由 FRT 共用快取。
    if(car.userData.freight)for(const m of car.children)if(m.name==='decal'||m.name==='ldecal')m.geometry.dispose();
    scene.remove(car);
  }
  // glowT 首次繪圖才加上光斑和第二層光暈。保留共用的 POOL 與 GLOW。
  if(r.pool)r.pool.geometry.dispose();
  // EMU800 每列車自己的車號圖
  if(r.lt8)r.lt8.dispose();
  if(r.label5)r.label5.map.dispose();
  // l9init 在頭尾燈清單建立後才掛上顯示器。EMU900 每列新建兩個材質，
  // 不能只回收貼圖。車號、門貼與 LED 的網格仍由同型車共用。
  for(const m of r.m9||[]){m.map.dispose();m.map=null;m.dispose()}
  // EMU3000 的材質按列車位置重用，只回收當班的貼圖（l30init）。
  for(const m of r.m30||[]){m.map.dispose();m.map=null}
  for(const h of r.hl2||[])h.material.dispose();
  const used=new Set;// 同一列車各節共用的材質只釋放一次
  for(const part of r.lights){
    if(!part.isSprite&&!part.geometry.keep)part.geometry.dispose();
    if(!part.material.keep)used.add(part.material);
  }
  for(const m of used)m.dispose();
}
function clearTrains(){
  for(const r of TR_.values())releaseTrain(r);
  TR_.clear();
  for(const t of L8T.values())t.dispose();
  L8T.clear();
}
