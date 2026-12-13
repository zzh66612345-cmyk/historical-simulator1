'use strict';

const WarringMapView = (() => {
  const atlas = Warring361Second;
  const physical = Warring361Landscape;
  const model = WarringStatesMap;
  const screen = document.getElementById('warring-screen');
  const svg = document.getElementById('warring-surface');
  const world = document.getElementById('warring-world');
  const legend = document.getElementById('warring-legend');
  const detail = document.getElementById('warring-detail');
  const register = document.getElementById('warring-register-dialog');
  const nationalButton = document.getElementById('warring-national');
  const frontierButton = document.getElementById('warring-frontiers');
  const riverToggle = document.getElementById('warring-rivers');
  const terrainToggle = document.getElementById('warring-terrain');
  const paleogeographyButton = document.getElementById('warring-paleogeography');
  const status = document.getElementById('warring-status');
  const saveButton = document.getElementById('warring-save');
  const native = typeof window.NativeGame?.supportsNativeMapTouch === 'function';
  const contacts = new Map();
  const [mapX, mapY, mapWidth, mapHeight] = atlas.viewBox;
  const visibleHeight = mapHeight - 122;
  svg.setAttribute('viewBox', [mapX, mapY + 52, mapWidth, visibleHeight].join(' '));

  let state;
  let selected;
  let camera = {scale: 1, x: 0, y: 0};
  let gesture;
  let frame = 0;
  let storageBlocked = false;

  function element(tag, attributes, text) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
    if (text) node.textContent = text;
    return node;
  }

  function append(parent, tag, text, className) {
    const child = document.createElement(tag);
    child.textContent = text;
    if (className) child.className = className;
    parent.append(child);
    return child;
  }

  const cellPaths = Object.fromEntries(Object.entries(atlas.geometry).map(([id, {rings}]) =>
    [id, TangWorld23.path(rings, point => point)]));
  const labelGroup = element('g', {class: 'warring-labels'});
  const selectionPath = element('path', {class: 'warring-selection', 'fill-rule': 'evenodd'});
  const selectionPoint = element('circle', {class: 'warring-selection', r: 6, visibility: 'hidden'});
  const nationalLines = element('g', {class: 'warring-national-lines', 'aria-hidden': 'true'});
  const nationalLabels = element('g', {class: 'warring-national-labels', 'aria-hidden': 'true'});
  const administrationLayer = element('g', {class: 'warring-administration-layer', 'aria-label': '建制与治所参考点'});
  for (const {id, name, placement} of atlas.administration) {
    if (!placement) continue;
    const [x, y] = placement.point;
    administrationLayer.append(element('path', {d: `M${x},${y - 4}l4,4 -4,4 -4,-4Z`,
      'data-jurisdiction': id, 'aria-label': name + '治地参考'}));
  }
  const frontierLayer = element('g', {class: 'warring-frontier-layer', 'aria-label': '前361年接界候选范围与前350年对照'});
  const frontierPaths = {};
  for (const feature of Object.values(atlas.frontierSketches)) {
    const line = TangWorld23.path([feature.line], point => point, false);
    if (feature.corridor) {
      frontierLayer.append(element('path', {class: 'warring-frontier-corridor',
        d: TangWorld23.path([feature.corridor], point => point)}));
    }
    const trace = element('path', {class: feature.corridor ? 'warring-frontier-trace' : 'warring-frontier-comparison', d: line});
    const target = element('path', {class: 'warring-frontier-hit', d: line,
      'data-frontier': feature.id, 'aria-label': feature.title});
    frontierLayer.append(trace, target);
    const gameplay = atlas.gameplayFrontiers[feature.id];
    frontierPaths[feature.id] = gameplay ? TangWorld23.path([gameplay.route], point => point, false) : line;
  }
  const terrainClip = element('clipPath', {id: 'warring-terrain-clip'});
  terrainClip.append(element('path', {d: Object.values(cellPaths).join(''), 'clip-rule': 'evenodd'}));
  svg.querySelector('defs').append(terrainClip);
  const terrain = element('g', {class: 'warring-terrain', 'clip-path': 'url(#warring-terrain-clip)',
    'aria-label': '现代地势参考 · 500至3500米等高线'});
  for (const {level, lines} of Warring361Terrain) {
    terrain.append(element('path', {'data-elevation': level, d: TangWorld23.path(lines, point => point, false)}));
  }
  const rivers = element('g', {class: 'warring-rivers', 'aria-label': '现代河谷参考 · 古河道待复原'});
  for (const {name, lines} of Warring361Rivers) {
    const longest = lines.reduce((a, b) => a.length > b.length ? a : b);
    const [x, y] = longest[Math.floor(longest.length / 2)];
    rivers.append(element('path', {d: TangWorld23.path(lines, point => point, false)}),
      element('text', {x, y: y - 3}, name));
  }
  // Derive the coast from the exterior half-edges, never from a second
  // polygon digitization. Land outside the scenario stays neutral.
  const landOnly = model.create(atlas);
  for (const cell of Object.values(landOnly.cells)) cell.sovereign = 'land';
  const [perimeter] = model.countryRings(atlas,landOnly).land;
  const north = perimeter.findIndex(([x,y]) => x === 971 && y === 133);
  const south = perimeter.findIndex(([x,y]) => x === 1027.88 && y === 766.92);
  if (north < 0 || south < north) throw new Error('海岸端点缺失');
  const shore = perimeter.slice(north,south+1);
  const sea = element('g', {'pointer-events':'none'});
  sea.append(element('path', {d:TangWorld23.path([[...shore,[1140,990],[2800,990],[2800,-350],[1110,-350]]],p=>p),
    fill:atlas.water}),
    element('text',{x:947,y:232,class:'sea-name'},'渤海'),
    element('text',{x:1057,y:422,class:'sea-name'},'黄海'),
    element('path',{d:TangWorld23.path([shore],p=>p,false),stroke:'#619aaa',fill:'none','stroke-width':3.2}));
  const ground = element('image',{class:'warring-ground',x:0,y:0,width:mapWidth,height:mapHeight,
    href:physical.relief,'pointer-events':'none','clip-path':'url(#warring-terrain-clip)'});
  const landscape = element('g',{class:'warring-geography','clip-path':'url(#warring-terrain-clip)'});
  const annotations = element('g',{class:'warring-feature-labels'});
  // Interpolate through every water control (including river junctions).
  // Neighbor-chord tangents keep bends bounded on short reaches.
  function course(points) {
    const tangent = (i,span) => {
      const a = points[Math.max(i-1,0)], b = points[Math.min(i+1,points.length-1)];
      const length = Math.hypot(b[0]-a[0],b[1]-a[1]) || 1;
      return [0,1].map(n=> (b[n]-a[n])*span/length*.27);
    };
    let d = 'M' + points[0];
    for (let i=1;i<points.length;i++) {
      const a=points[i-1],b=points[i], span=Math.hypot(b[0]-a[0],b[1]-a[1]);
      const u=tangent(i-1,span), v=tangent(i,span);
      d += 'C' + a.map((x,n)=>(x+u[n]).toFixed(2))+' '+b.map((x,n)=>(x-v[n]).toFixed(2))+' '+b;
    }
    return d;
  }
  const pathFor = feature => feature.kind === 'river' ? course(feature.points) :
    TangWorld23.path([feature.points],p=>p,feature.kind==='wetland');
  // Hand-set typographic anchors in narrow provinces and near capitals.
  // Each is rechecked against the current (possibly ceded) territory.
  const labelHints = {zhongshan:[686,220], wey:[731,373], lu:[825,366], chu:[659,684]};
  const excluded = [];
  function placeText(boxes,x,y,half,height) {
    if (boxes.some(([l,t,r,b])=>x+half>l && x-half<r && y+height>t && y-height<b)) return false;
    boxes.push([x-half,y-height,x+half,y+height]);
    return true;
  }

  // Keep names legible in the Si valley and around the Zhou capital.
  function districtLabel(id,name,point,duplicate,boxes) {
    const [x,y]=point;
    for (const [dx,dy] of [[0,0],[-9,0],[9,0],[0,-14],[0,14],[-18,0],[18,0],[-28,-10],[28,10],
                           [-27,12],[27,-12],[0,26],[0,-26],[-43,5],[43,-5]]) {
      const u=x+dx,v=y+dy;
      if (!placeText(boxes,u,v,4.7*name.length+1,5.9)) continue;
      const group = element('g',{class:duplicate?'warring-overlaps-city':''});
      if (dx || dy) group.append(element('path',{class:'warring-leader',d:'M'+point+'L'+u+','+v}));
      group.append(element('text',{x:u,y:v,'data-region':id,class:'warring-region-name'},name));
      labelGroup.append(group);
      return;
    }
  }

  function openingSymbols(points,physicalOnly) {
    const group=element('g',{class:'warring-summary-sites ' + (physicalOnly?'physical-only':'political-only'),'pointer-events':'none'});
    const boxes=points.slice();
    const capitals = new Set(Object.values(state.countries).map(c=>c.capital));
    const important = ['anyi','daliang','ying','shangqiu','chengdu','jiangzhou','kuaiji','wangcheng'];
    const sites=[...new Set([...capitals,...important])].filter(id=>state.sites[id]);
    for (const id of sites) {
      const [x,y]=sitePoint(id);
      boxes.push([x-4,y-4,x+4,y+4]);
    }
    for (const id of sites) {
      const [x,y]=sitePoint(id), name=state.sites[id].name.split('（')[0];
      const half=name.length*5.3;
      group.append(element('circle',{cx:x,cy:y,r:capitals.has(id)?3.3:2.7,
        class:capitals.has(id)?'seat':'town'}));
      for (const [u,v] of [[x,y-10],[x,y+11],[x+half+6,y],[x-half-6,y],[x+half+3,y-9],[x-half-3,y+9]]) {
        if (!placeText(boxes,u,v,half,5.8)) continue;
        group.append(element('text',{x:u,y:v},name));
        break;
      }
    }
    return group;
  }
  function drawLandscape() {
    const boxes = excluded;
    const prior = new Set(['river','ridge','wetland','landform']);
    for (const [i,item] of physical.features.entries()) {
      const {kind,name,points,at,priority} = item;
      const group = element('g', {'data-feature':i,'data-type':kind,'data-importance':priority,'aria-label':name});
      if (points.length > 1) {
        const d = pathFor(item);
        group.append(element('path',{d}));
        if (kind!=='wetland') group.append(element('path',{class:'warring-feature-hit',d}));
      } else if (kind === 'pass' || kind === 'crossing') {
        const [x,y]=at;
        group.append(element('path',{d:kind==='pass' ? 'M'+x+','+y+'m-4,3 4,-7 4,7Z' :
          'M'+x+','+y+'m-4,0 4,-4 4,4 -4,4Z'}));
      }
      landscape.append(group);
      if (!at) continue;
      const [x,y]=at, w=name.length*(kind==='landform'?6.5:5);
      const offsets=prior.has(kind)?[0,-10,12,-21,23]:[-10,15,-19,24];
      for (const delta of offsets) {
        const v=y+delta;
        if (boxes.some(([l,t,r,b])=>x+w>l && x-w<r && v+3>t && v-10<b)) continue;
        boxes.push([x-w,v-10,x+w,v+3]);
        annotations.append(element('text',{x,y:v,'data-feature':i,'data-type':kind,'data-importance':priority},name));
        break;
      }
    }
    landscape.append(annotations);
  }
  drawLandscape();

  const mapKey = screen.querySelector('.warring-map-key');
  function updateMapKey() {
    const notes = {
      political:['列国疆域','实线　政治分界','斜纹　军事占领','邹、滕存续为推定'],
      administrative:['地方分区','粗线　国家疆界','细线　游戏分区','辖境均为推定'],
      natural:['山川形势','绿低褐高　今地势','蓝线　先秦水系推定','虚线　交通走廊推定'],
      combined:['山河与列国','底色　政治归属','蓝线　推定古水系','细线　游戏分区']
    };
    [...mapKey.children].forEach((element,i)=>element.textContent=notes[screen.dataset.mode][i]);
  }
  const study = atlas.paleogeography;
  const paleo = element('g', {class: 'warring-paleogeography', 'aria-label': study.title});
  for (const basin of study.basins) {
    const path = element('path', {d: TangWorld23.path([basin.points], point => point), 'data-basin': basin.id});
    path.append(element('title', {}, basin.name));
    paleo.append(path);
  }
  for (const channel of study.channels) {
    const path = element('path', {d: TangWorld23.path([channel.points], point => point, false), 'data-channel': channel.id});
    path.append(element('title', {}, channel.name));
    paleo.append(path);
  }
  const remnant = element('path', {d: TangWorld23.path([study.remnant.points], point => point, false),
    'data-remnant': study.remnant.id});
  remnant.append(element('title', {}, study.remnant.name));
  paleo.append(remnant);
  for (const sample of study.boreholes) {
    const [x, y] = sample.point;
    const mark = element('circle', {cx: x, cy: y, r: .8, 'data-sediments': sample.sediments});
    mark.append(element('title', {}, sample.name));
    paleo.append(mark);
  }
  const studyFocus = [0, 1].map(axis => {
    const points = study.boreholes.map(sample => sample.point[axis]);
    return (Math.min(...points) + Math.max(...points)) / 2;
  });
  const countryName = id => state.countries[id]?.name ?? '未定';
  const edgePath = keys => keys.map(key => 'M' + key.replace('|', 'L')).join('');
  for (const [confidence, keys] of Object.entries(atlas.national.districtEdges)) {
    nationalLines.append(element('path', {d: edgePath(keys), 'data-confidence': confidence}));
  }
  for (const division of Object.values(atlas.national.divisions)) {
    const points = division.members.map(id => atlas.geometry[id].point);
    const [x, y] = [0, 1].map(axis => points.reduce((sum, point) => sum + point[axis], 0) / points.length);
    nationalLabels.append(element('text', {x, y}, division.name));
  }
  const sitePoint = id => state.sites[id]?.point;
  const locationKinds = {'index': '遗址参考点', 'bounds-midpoint': '遗址范围中点',
    'survey-point': '考古实测点', 'candidate': '候选郢址', 'retrospective': '后世县治比对',
    'gazetteer': '历史地名库参考点', 'vicinity': '城址附近推定点'};
  const locationConfidence = {'high': '较高', 'medium': '中等', 'low': '较低'};
  const openingStatus = {attested: '开局当年见于史料', continuity: '此前有记载，开局沿置待核',
    disputed: '开局归属有争议'};

  function resetView() {
    camera = {scale: 1, x: 0, y: 0};
    scheduleCamera();
  }

  function scheduleCamera() {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const {x, y, scale} = camera;
      world.setAttribute('transform', `translate(${x} ${y}) scale(${scale})`);
      screen.dataset.zoom = scale < 1.4 ? 'country' : scale < 2.25 ? 'region' : 'city';
    });
  }

  function cameraBetween(from, to, factor = 1) {
    const scale = Math.min(8, Math.max(0.85, camera.scale * factor));
    const ratio = scale / camera.scale;
    const limit = (value, size) => Math.max(size * (0.7 - scale), Math.min(size * 0.3, value));
    camera = {scale,
      x: limit(to.x - (from.x - camera.x) * ratio, mapWidth),
      y: limit(to.y - (from.y - camera.y) * ratio, visibleHeight)};
    scheduleCamera();
  }

  function select(target) {
    selected = target;
    const {cell, site, country, division, frontier, jurisdiction} = selected ?? {};
    const cellState = state.cells[cell];
    const row = state.sites[site];
    const territory = atlas.national.divisions[division];
    const polity = state.countries[country];
    const record = atlas.administrationById[jurisdiction];
    const location = atlas.siteLocations[site];
    const edges = record?.gameCell ? model.cellBoundary(atlas, key => key === record.gameCell)
      : territory?.edges ?? (polity
      ? model.cellBoundary(atlas, id => state.cells[id].sovereign === country)
      : cellState && !row ? model.regionBoundary(atlas, state, cellState.region) : []);
    selectionPath.setAttribute('d', frontierPaths[frontier] ?? edgePath(edges));
    const marker = row ? sitePoint(site) : record?.placement?.point;
    selectionPoint.setAttribute('visibility', marker ? 'visible' : 'hidden');
    if (marker) {
      const [x, y] = marker;
      selectionPoint.setAttribute('cx', x);
      selectionPoint.setAttribute('cy', y);
    }
    detail.scrollTop = 0;
    const content = detail.querySelector('.warring-detail-content');
    content.replaceChildren();
    const showFrontiers = frontier || target?.frontiers;
    detail.hidden = !cellState && !polity && !territory && !record && !showFrontiers && !target?.paleogeography;
    if (target?.feature !== undefined) {
      const feature = physical.features[target.feature];
      detail.hidden = false;
      append(content, 'h2', feature.name);
      append(content, 'p', '地理参考 · 定位可信度' + locationConfidence[feature.confidence], 'warring-muted');
      append(content, 'p', feature.note);
      if (feature.kind === 'river' || feature.kind === 'wetland') {
        append(content, 'p', '先秦地望推定，线形与范围仅作示意。今地势用于约束走向。');
      }
      showSources(content, feature.sources);
      selectionPath.setAttribute('d', pathFor(feature));
      if (feature.points.length === 1) {
        selectionPoint.setAttribute('cx',feature.at[0]);
        selectionPoint.setAttribute('cy',feature.at[1]);
        selectionPoint.setAttribute('visibility','visible');
      }
      return;
    }
    if (record) {
      showJurisdiction(content, record);
      return;
    }
    if (showFrontiers) {
      showFrontierDetail(content, atlas.frontierSketches[frontier]);
      return;
    }
    if (polity || territory) {
      showNationalDetail(content, country, polity, territory);
      return;
    }
    if (target?.paleogeography) {
      append(content, 'h2', study.title);
      append(content, 'p', study.period, 'warring-muted');
      append(content, 'p', study.note);
      for (const basin of study.basins) append(content, 'p', `${basin.name} · 论文估计约 ${basin.publishedAreaKm2} 平方公里`);
      const [oldChannel, modernChannel] = study.channels;
      const comparison = append(content, 'details', '');
      comparison.open = true;
      append(comparison, 'summary', '洛河河道对照');
      append(comparison, 'p', `${oldChannel.name} · ${oldChannel.note}`);
      const label = append(comparison, 'label', '', 'warring-modern-comparison');
      const compare = append(label, 'input', '');
      compare.type = 'checkbox';
      compare.checked = paleo.hasAttribute('data-show-modern');
      compare.addEventListener('change', () => paleo.toggleAttribute('data-show-modern', compare.checked));
      label.append(document.createTextNode(modernChannel.name));
      append(comparison, 'p', modernChannel.note, 'warring-muted');
      append(content, 'p', `${study.remnant.name} · ${study.remnant.note}`);
      const samples = append(content, 'details', '');
      append(samples, 'summary', '9 处全新世沉积钻孔');
      append(samples, 'p', '实点见湖沼相沉积，空心点在钻孔中未见该类沉积。', 'warring-muted');
      const list = append(samples, 'ul', '');
      for (const sample of study.boreholes) {
        append(list, 'li', `${sample.name} · ${sample.sediments ? '见湖沼相沉积' : '未见湖沼相沉积'}`);
      }
      append(content, 'small', `${atlas.sources[study.source].title} · 图 1、图 5(b)、表 1 · CC BY 3.0`, 'warring-muted');
      return;
    }
    if (!cellState) return;
    const region = state.regions[cellState.region];
    append(content, 'h2', row?.name ?? region.name);
    append(content, 'p', row ? `城邑 · ${cell}` : `${region.level} · ${cell}`, 'warring-muted');
    const values = {
      '政治归属': countryName((row ?? cellState).sovereign),
      '军事控制': countryName((row ?? cellState).controller),
      '行政管理': countryName(region.administrator),
      '所属势力都城': state.sites[state.countries[(row ?? cellState).sovereign]?.capital]?.name ?? '未定',
      '所属势力宗主': state.countries[state.countries[(row ?? cellState).sovereign]?.overlord]?.name ?? '暂无设定',
      '上级建制': state.regions[region.parent]?.name ?? '未定',
      '治所': state.sites[region.seat]?.name ?? '待考',
      '相邻区域': model.adjacentRegions(atlas, state, cellState.region).map(id => state.regions[id].name).join('、')
    };
    if (location) {
      values['经纬度参考'] = location.coordinate.join('，');
      values['定位依据'] = locationKinds[location.kind];
      values['地点对应可信度'] = locationConfidence[location.confidence];
    }
    if (!row) {
      values['参考点地貌'] = physical.classify(atlas.geometry[cell].anchor) + ' · 现代地势';
      values['区内参考点'] = atlas.geometry[cell].anchor.map(v => v.toFixed(3) + '°').join('，');
      values['分界可信度'] = '较低 · 地理推定';
    }
    const district = atlas.districts[cell];
    if (district && !row) {
      const center = atlas.administrationById[district.center];
      values['地望参考'] = center.name + ' · ' + center.level;
      values['经纬度参考'] = center.placement.coordinate.join('，');
      values['分界可信度'] = '较低 · 地势与城邑推定';
    }
    const list = append(content, 'dl', '');
    for (const [label, value] of Object.entries(values)) {
      append(list, 'dt', label);
      append(list, 'dd', value);
    }
    const evidence = row?.evidence ?? atlas.geometry[cell].evidence;
    append(content, 'p', evidence.note);
    append(content, 'p', evidence.sources.map(id => atlas.sources[id].title).join(' · '), 'warring-muted');
    if (!row) {
      if (district) {
        const center = atlas.administrationById[district.center];
        const inspect = append(content, 'button', '查看建制 · ' + center.name, 'warring-details-locate');
        inspect.type = 'button';
        inspect.addEventListener('click', () => locate(center.placement.point, {jurisdiction: center.id}, 4.5));
      }
      const reference = atlas.national.divisions[atlas.national.divisionByCell[cell]];
      const link = append(content, 'button', `查看史料 · ${reference.name}`);
      link.type = 'button';
      link.addEventListener('click', () => select({division: reference.id}));
      for (const [id, {members}] of Object.entries(atlas.gameplayFrontiers)) {
        if (!members.includes(cell)) continue;
        const patch = append(content, 'button', `查看复原段 · ${atlas.frontierSketches[id].title}`, 'warring-details-locate');
        patch.type = 'button';
        patch.addEventListener('click', () => toggleFrontiers(true, id));
      }
    }
    if (location) {
      append(content, 'p', location.tgazId ? `${location.note}（${location.tgazId}）` : location.note);
      if (!location.matchingCells.includes(cell)) {
        append(content, 'p', `遗址落在原型分区 ${location.matchingCells.join('、')}，城邑仍关联分区 ${cell}。`, 'warring-muted');
      }
      append(content, 'p', location.sources.map(id => atlas.sources[id].title).join(' · '), 'warring-muted');
    } else if (row) {
      append(content, 'p', '城邑标记沿用示意锚点，精确坐标待核。', 'warring-muted');
    }
    for (const research of atlas.frontierNotes) {
      if (!research.cells.includes(cell)) continue;
      const notes = append(content, 'details', '');
      append(notes, 'summary', research.title);
      const confidence = research.confidence === 'medium' ? '有依据的地理范围' : '范围待考';
      append(notes, 'small', `${confidence} · ${research.broadLocation}`, 'warring-muted');
      append(notes, 'p', research.note);
      append(notes, 'small', research.sources.map(id => atlas.sources[id].title).join(' · '), 'warring-muted');
      if (research.paleogeography) {
        const showStudy = append(notes, 'button', '定位阳华古湖', 'warring-details-locate');
        showStudy.type = 'button';
        showStudy.addEventListener('click', () => togglePaleogeography(true));
      }
    }
  }

  function showSources(content, references) {
    const list = append(content, 'ul', '');
    for (const id of references) {
      const {url, title} = atlas.sources[id] ?? physical.sources[id];
      const item = append(list, 'li', '');
      const link = append(item, 'a', title);
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    }
  }

  function districtButton(container, record) {
    const cell = record.gameCell;
    const link = append(container, 'button', '查看推定分区 · ' + record.name, 'warring-register-locate');
    link.type = 'button';
    link.addEventListener('click', () => {
      screen.classList.remove('warring-show-national');
      nationalButton.setAttribute('aria-pressed', 'false');
      locate(atlas.geometry[cell].point, {cell}, 3.5);
    });
  }

  function showJurisdiction(content, record) {
    const {country, level, attestation, placement, establishmentConfidence} = record;
    append(content, 'h2', record.name);
    append(content, 'p', `${atlas.opening.countries[country].name} · ${level} · ${openingStatus[record.openingStatus]}`, 'warring-muted');
    append(content, 'p', `${attestation} · 记载可信度${locationConfidence[establishmentConfidence]}`);
    append(content, 'p', record.location);
    if (placement) {
      append(content, 'p', `${locationKinds[placement.kind]} · 地望可信度${locationConfidence[placement.confidence]}`);
      append(content, 'p', `经纬度 ${placement.coordinate.join('，')}`);
      append(content, 'p', placement.tgazId ? `${placement.note}（${placement.tgazId}）` : placement.note);
      const mapped = placement.matchingCells.map(id => {
        const cell = state.cells[id];
        return `${state.regions[cell.region].name}（${countryName(cell.sovereign)}）`;
      });
      append(content, 'p', mapped.length ? `当前游戏地图位置 · ${mapped.join('、')}` : '参考点位于当前游戏地块范围之外。', 'warring-muted');
    } else {
      append(content, 'p', '具体治所待考。', 'warring-muted');
    }
    if (record.gameCell) {
      append(content, 'p', atlas.geometry[record.gameCell].evidence.note, 'warring-muted');
      districtButton(content, record);
    } else append(content, 'p', '实际辖境待考。', 'warring-muted');
    showSources(content, new Set([...record.sources, ...(placement?.sources ?? [])]));
  }

  function showFrontierDetail(content, feature) {
    if (feature) {
      append(content, 'h2', feature.title);
      if (feature.corridor) {
        append(content, 'p', `前${feature.openingYearBce}年 · 接界候选范围 · 可信度${locationConfidence[feature.confidence]}`, 'warring-muted');
        append(content, 'p', `以地图所示走向两侧各 ${feature.radiusKm} 公里为考证范围。宽度用于地图示意。`);
        const gameplay = atlas.gameplayFrontiers[feature.id];
        if (gameplay) append(content, 'p', `高亮段已用于开局游戏疆界 · ${gameplay.members.join('、')}`);
      } else {
        append(content, 'p', `前${feature.sourceYearBce}年形势对照`, 'warring-muted');
      }
      append(content, 'p', feature.note);
      showSources(content, feature.sources);
      const back = append(content, 'button', '返回接界范围');
      back.type = 'button';
      back.addEventListener('click', () => select({frontiers: true}));
      return;
    }
    append(content, 'h2', '接界范围');
    append(content, 'p', '浅金色带表示低可信的前361年候选范围，棕色虚线表示前350年对照。');
    const list = append(content, 'ul', '', 'warring-frontier-list');
    for (const sketch of Object.values(atlas.frontierSketches)) {
      const item = append(list, 'li', '');
      const button = append(item, 'button', sketch.title);
      button.type = 'button';
      button.addEventListener('click', () => {
        focusPoint(sketch.line[Math.floor(sketch.line.length / 2)], 2.4);
        select({frontier: sketch.id});
      });
    }
    const license = append(content, 'a', '玖巧仔前350年图矢量节选 · CC BY-SA 3.0');
    license.href = 'https://creativecommons.org/licenses/by-sa/3.0/';
    license.target = '_blank';
    license.rel = 'noopener noreferrer';
  }

  function showNationalDetail(content, country, polity, territory) {
    if (territory) {
      append(content, 'h2', territory.name);
      const origin = territory.members.some(id => atlas.districts[id]?.crossBorder) ? '推定' : '原型';
      append(content, 'p', `前361年地理参考区 · ${origin}开局归属 ${atlas.opening.countries[territory.country].name}`, 'warring-muted');
      append(content, 'p', `地域地望可信度 ${locationConfidence[territory.confidence]} · 绘制边线可信度 ${locationConfidence[territory.boundaryConfidence]}`);
      append(content, 'p', territory.note);
      const hasReconstruction = territory.members.some(id => atlas.districts[id]?.crossBorder)
        || Object.values(atlas.gameplayFrontiers)
        .some(({members}) => members.some(id => territory.members.includes(id)));
      append(content, 'p', hasReconstruction
        ? '部分游戏边线已按史源推定。县、邑及部族活动区的实际辖境待考。'
        : '边线沿用原型分区。县、邑及部族活动区的实际覆盖范围需另行考证。');
      const owners = new Set(territory.members.map(id => countryName(state.cells[id].sovereign)));
      append(content, 'p', `当前政治归属 ${[...owners].join('、')} · ${territory.members.length} 个分区`, 'warring-muted');
      for (const id of territory.members) {
        const district = atlas.districts[id];
        if (district) districtButton(content, atlas.administrationById[district.center]);
      }
      showSources(content, territory.sources);
      return;
    }
    const profile = atlas.national.countryProfiles[country];
    const owned = Object.values(state.cells).filter(cell => cell.sovereign === country);
    append(content, 'h2', polity.name);
    append(content, 'p', `当前 ${owned.length} 个辖区 · 都城 ${state.sites[polity.capital]?.name ?? '未定'}`, 'warring-muted');
    if (profile) {
      const count = atlas.administration.filter(row => row.country === country).length;
      if (count) {
        const link = append(content, 'button', `开局建制与治地 · ${count} 条`, 'warring-details-locate');
        link.type = 'button';
        link.addEventListener('click', () => openRegister(country));
      }
      append(content, 'p', `前361年核心地理范围 · ${profile.core}`);
      append(content, 'p', profile.note);
      showSources(content, profile.sources);
    }
    for (const division of Object.values(atlas.national.divisions)) {
      if (division.country !== country) continue;
      const link = append(content, 'button', division.name);
      link.type = 'button';
      link.addEventListener('click', () => select({division: division.id}));
    }
  }

  function draw() {
    const land = element('g', {class: 'warring-land'});
    const lines = element('g', {class: 'warring-lines', 'aria-hidden': 'true'});
    const armies = element('g', {class: 'warring-armies', 'pointer-events': 'none'});
    const occupationPattern = 'url(#warring-occupation)';
    const occupations = element('g', {class:'warring-control','pointer-events':'none'});
    const states = element('g', {class: 'warring-polities','pointer-events':'none'});
    const polygons = model.countryRings(atlas,state);
    for (const [id,rings] of Object.entries(polygons)) {
      states.append(element('path', {d:TangWorld23.path(rings, p => p), 'data-polity':id,
        fill:state.countries[id]?.color ?? '#d1c7b2', 'fill-rule':'evenodd'}));
    }
    const countryLabels = new Map();
    const regionLabels = new Set();
    const districtBoxes = [], countryBoxes = [];
    const regionsLayer = element('g', {class:'warring-region-shades', 'pointer-events':'none'});
    const shades = new Map();
    const adjacency = new Map(Object.keys(state.regions).map(id => [id,new Set()]));
    for (const [id,neighbors] of Object.entries(atlas.topology.neighbors)) {
      const set = adjacency.get(state.cells[id].region);
      for (const neighbor of neighbors) set.add(state.cells[neighbor].region);
    }
    for (const [region,nearby] of adjacency) {
      const taken = new Set([...nearby].map(id => shades.get(id)));
      shades.set(region,[0,.21,-.14,.36,-.25,.1,-.07].find(v => !taken.has(v)) ?? 0);
    }
    labelGroup.replaceChildren();
    legend.replaceChildren();
    for (const [id, {region, sovereign, controller}] of Object.entries(state.cells)) {
      const {name} = state.regions[region];
      const point = atlas.geometry[id].point;
      const d = cellPaths[id];
      land.append(element('path', {d, fill: state.countries[sovereign]?.color ?? '#d1c7b2',
        'fill-rule': 'evenodd', 'data-cell': id, 'aria-label': `${countryName(sovereign)} · ${name}`}));
      const shade = shades.get(region);
      if (shade) regionsLayer.append(element('path', {d,fill:shade>0?'#fff8da':'#36280c', opacity:Math.abs(shade)}));
      if (controller !== sovereign) occupations.append(element('path', {d, fill: occupationPattern,
        'fill-rule': 'evenodd', 'pointer-events': 'none'}));
      if (!countryLabels.has(sovereign)) countryLabels.set(sovereign, point);
      if (!regionLabels.has(region)) {
        regionLabels.add(region);
        const nameMatchesCity = Object.values(state.sites).some(
          site => state.cells[site.cell].region === region && site.name === name);
        districtLabel(region,name,point,nameMatchesCity,districtBoxes);
      }
    }
    for (const [kind, keys] of Object.entries(model.boundaries(atlas, state))) {
      lines.append(element('path', {d: edgePath(keys), 'data-boundary': kind}));
    }
    const unchanged = cell => state.cells[cell].sovereign === atlas.opening.cells[cell].sovereign;
    for (const [id, {segments}] of Object.entries(atlas.gameplayFrontiers)) {
      const active = segments.filter(segment => segment.members.every(unchanged));
      if (active.length) lines.append(element('path', {
        d: edgePath(active.map(part => part.key)), 'data-reconstructed-boundary': id}));
    }
    for (const [id, district] of Object.entries(atlas.districts)) {
      if (!district.crossBorder || !unchanged(id)) continue;
      const seam = [...atlas.topology.edges].filter(([, sides]) => sides.length === 2
        && sides.some(side => side.id === id) && sides.every(side =>
          atlas.districts[side.id]?.parent === district.parent && unchanged(side.id)));
      if (seam.length) lines.append(element('path', {
        d: edgePath(seam.map(([key]) => key)), 'data-estimated-border': id}));
    }
    for (const [id, country] of Object.entries(state.countries)) {
      const anchor = labelHints[id] ?? atlas.countryPoints[id];
      const point = anchor && polygons[id] && model.contains(anchor,polygons[id]) ? anchor : countryLabels.get(id);
      if (!country.active || !point) continue;
      const locations = [point];
      // The eastern and western Wei holdings are separate in this opening.
      if (id === 'wei' && state.cells.r009.sovereign === id && point !== atlas.geometry.r009.point &&
          !polygons[id].some(ring=>model.contains(point,[ring]) && model.contains(atlas.geometry.r009.point,[ring]))) {
        const east=[641,404];
        locations.push(model.contains(east,polygons[id])?east:atlas.geometry.r009.point);
      }
      for (const [x,y] of locations) {
        const half=country.name.length*12;
        countryBoxes.push([x-half,y-13,x+half,y+13]);
        labelGroup.append(element('text',{x,y,class:'warring-country-name','data-name':id},country.name));
      }
      const badge = append(legend, 'button', country.name);
      badge.type = 'button';
      badge.style.setProperty('--warring-swatch', country.color);
      badge.addEventListener('click', () => select({country: id}));
    }
    // Reserve the city symbols first. Try alternate directions before hiding
    // text in dense clusters. Positions stay fixed during a touch gesture.
    const capitals = new Set(Object.values(state.countries).map(country => country.capital));
    const locations = Object.keys(state.sites).sort((a, b) => Number(capitals.has(b)) - Number(capitals.has(a)));
    const boxes = locations.map(id => {
      const [x, y] = sitePoint(id);
      return [x - 4, y - 4, x + 4, y + 4];
    });
    for (const id of locations) {
      const site = state.sites[id];
      const [x, y] = sitePoint(id);
      const capital = capitals.has(id);
      const group = element('g', {class: capital ? 'warring-city warring-capital' : 'warring-city',
        'data-cell': site.cell, 'data-site': id, 'aria-label': site.name});
      group.append(element('circle', {cx: x, cy: y, r: 8, class: 'warring-city-target'}),
        element('circle', {cx: x, cy: y, r: capital ? 3.8 : 2.65}));
      const text = capital ? site.name + ' · 都' : site.name;
      const w = text.length * 4;
      for (const [u, v] of [[x, y - 7], [x, y + 13], [x + w + 6, y + 3], [x - w - 6, y + 3]]) {
        if (boxes.some(([l, t, r, b]) => u + w > l && u - w < r && v + 2 > t && v - 8 < b)) continue;
        boxes.push([u - w, v - 8, u + w, v + 2]);
        group.append(element('text', {x: u, y: v}, text));
        break;
      }
      labelGroup.append(group);
    }
    for (const army of Object.values(state.armies)) {
      const [ax, ay] = atlas.geometry[army.cell].point;
      const [bx, by] = atlas.geometry[army.next ?? army.cell].point;
      const x = ax + (bx - ax) * army.progress;
      const y = ay + (by - ay) * army.progress;
      armies.append(element('path', {d: `M${x},${y}v-13h13l-3,3 3,3h-13`,
        fill: state.countries[army.country].color, class: 'warring-army'}));
      armies.append(element('text', {x, y: y + 8}, army.name));
    }
    const overview = openingSymbols(countryBoxes,false);
    const terrainSites = openingSymbols(excluded,true);
    world.replaceChildren(sea, ground, land, states, regionsLayer, occupations, terrain, landscape, rivers, paleo, lines,
      nationalLines, frontierLayer, labelGroup, overview, terrainSites, nationalLabels, administrationLayer,
      armies, selectionPath, selectionPoint);
    updateMapKey();
    select(selected);
    scheduleCamera();
  }

  function mapTarget(x, y) {
    return document.elementFromPoint(x, y)?.closest('[data-cell], [data-frontier], [data-jurisdiction], [data-feature]');
  }

  function mapPoint(contact, inverse) {
    return new DOMPoint(contact.x, contact.y).matrixTransform(inverse);
  }

  function updateGesture(time, released) {
    const points = [...contacts.values()].slice(0, 2);
    if (!points.length) {
      if (released && gesture && !gesture.dragged && time - gesture.start <= 550) {
        const target = mapTarget(released.x, released.y);
        if (target === gesture.target) {
          const {cell, site, frontier, jurisdiction, feature} = target?.dataset ?? {};
          const showNational = nationalButton.getAttribute('aria-pressed') === 'true';
          if (feature !== undefined) select({feature});
          else if (jurisdiction) select({jurisdiction});
          else if (frontier) select({frontier});
          else if (cell && screen.dataset.mode === 'political' && !showNational && !site && state.cells[cell].sovereign) {
            select({country: state.cells[cell].sovereign});
          }
          else if (cell) select(showNational && !site ? {division: atlas.national.divisionByCell[cell]} : {cell, site});
          else select(null);
        }
      }
      gesture = null;
      return;
    }
    if (!gesture) {
      const first = points[0];
      const inverse = svg.getScreenCTM()?.inverse();
      if (inverse) gesture = {points, start: time, inverse, dragged: points.length > 1,
        target: mapTarget(first.x, first.y)};
      return;
    }
    const last = gesture.points;
    if (points.length !== last.length || points.some((p, i) => p.id !== last[i].id)) {
      gesture.points = points;
      gesture.dragged = true;
      return;
    }
    if (!gesture.dragged && Math.hypot(points[0].x - last[0].x, points[0].y - last[0].y) < 5) return;
    gesture.dragged = true;
    gesture.points = points;
    const [from, otherFrom] = last.map(point => mapPoint(point, gesture.inverse));
    const [to, otherTo] = points.map(point => mapPoint(point, gesture.inverse));
    if (otherTo) {
      const distance = Math.hypot(from.x - otherFrom.x, from.y - otherFrom.y);
      const next = Math.hypot(to.x - otherTo.x, to.y - otherTo.y);
      if (distance > .5 && next > .5) cameraBetween(
        {x: (from.x + otherFrom.x) / 2, y: (from.y + otherFrom.y) / 2},
        {x: (to.x + otherTo.x) / 2, y: (to.y + otherTo.y) / 2}, next / distance);
    } else cameraBetween(from, to);
  }

  function cancelGesture() {
    contacts.clear();
    gesture = null;
  }

  if (!native) {
    svg.addEventListener('pointerdown', event => {
      if (event.button !== 0 || contacts.size >= 2) return;
      svg.setPointerCapture(event.pointerId);
      contacts.set(event.pointerId, {id: event.pointerId, x: event.clientX, y: event.clientY});
      updateGesture(event.timeStamp);
    });
  }
  for (const type of ['pointermove', 'pointerup', 'pointercancel', 'lostpointercapture']) {
    svg.addEventListener(type, event => {
      const p = {id: event.pointerId, x: event.clientX, y: event.clientY};
      if (!contacts.has(p.id) || native) return;
      if (type === 'pointercancel' || type === 'lostpointercapture') return cancelGesture();
      contacts.set(p.id, p);
      updateGesture(event.timeStamp);
      if (type === 'pointerup') {
        contacts.delete(p.id);
        updateGesture(event.timeStamp, p);
      }
    });
  }

  function receiveNativeTouch(action, id, time, width, height, rawPoints) {
    if (screen.hidden) return false;
    if (action === 0 || action === 3) cancelGesture();
    if (action === 3 || !width || !height) return true;
    let changed;
    for (const [pointer, x, y] of rawPoints) {
      const p = {id: pointer, x: x * innerWidth / width, y: y * innerHeight / height};
      if (pointer === id) changed = p;
      if (contacts.has(pointer) || (action === 0 || action === 5) && pointer === id && contacts.size < 2) {
        contacts.set(pointer, p);
      }
    }
    updateGesture(time);
    if ((action === 1 || action === 6) && contacts.delete(id)) updateGesture(time, changed);
    return true;
  }

  svg.addEventListener('wheel', event => {
    event.preventDefault();
    const p = mapPoint({x: event.clientX, y: event.clientY}, svg.getScreenCTM().inverse());
    cameraBetween(p, p, event.deltaY < 0 ? 1.2 : 1 / 1.2);
  }, {passive: false});

  function zoom(factor) {
    const center = {x: mapWidth / 2, y: 52 + visibleHeight / 2};
    cameraBetween(center, center, factor);
  }

  function focusPoint([x, y], zoomLevel) {
    const center = {x: mapWidth / 2, y: 52 + visibleHeight / 2};
    cameraBetween({x: x * camera.scale + camera.x, y: y * camera.scale + camera.y}, center, zoomLevel / camera.scale);
  }

  function locate(point, target, zoomLevel) {
    focusPoint(point, zoomLevel);
    select(target);
    register.close();
  }

  function togglePaleogeography(active) {
    screen.classList.toggle('warring-show-paleogeography', active);
    paleogeographyButton.setAttribute('aria-pressed', String(active));
    if (active) {
      focusPoint(studyFocus, 7);
      select({paleogeography: true});
    } else if (selected?.paleogeography) {
      select(null);
    }
  }

  function toggleFrontiers(active, id) {
    screen.classList.toggle('warring-show-frontiers', active);
    frontierButton.setAttribute('aria-pressed', String(active));
    if (active) select(id ? {frontier: id} : {frontiers: true});
    else if (selected?.frontier || selected?.frontiers) select(null);
  }

  function enter() {
    status.textContent = '';
    storageBlocked = false;
    try {
      state = model.readSave(atlas, localStorage) ?? model.create(atlas);
    } catch {
      storageBlocked = true;
      state = model.create(atlas);
      status.textContent = '原有战国地图存档需要恢复，当前仅查看初始地图。';
    }
    saveButton.disabled = storageBlocked;
    document.getElementById('setup').hidden = true;
    screen.hidden = false;
    selected = null;
    resetView();
    draw();
  }

  function persist(value) {
    if (storageBlocked) return false;
    try {
      model.writeSave(atlas, value, localStorage);
      status.textContent = '地图已保存';
      return true;
    } catch {
      status.textContent = '地图保存失败';
      return false;
    }
  }

  function apply(orders) {
    if (screen.hidden) return false;
    const next = model.apply(atlas, state, orders);
    if (!next || !persist(next)) return false;
    state = next;
    draw();
    return true;
  }

  const modes = screen.querySelectorAll('.warring-modes button');
  for (const button of modes) button.addEventListener('click', () => {
    screen.dataset.mode = button.dataset.mode;
    updateMapKey();
    for (const item of modes) item.setAttribute('aria-pressed', String(item === button));
    nationalButton.setAttribute('aria-pressed', 'false');
    screen.classList.remove('warring-show-national');
    toggleFrontiers(false);
    togglePaleogeography(false);
    riverToggle.checked = terrainToggle.checked = false;
    screen.classList.remove('warring-show-rivers', 'warring-show-terrain');
    select(null);
  });
  document.getElementById('warring-open').addEventListener('click', enter);
  document.getElementById('warring-back').addEventListener('click', () => {
    cancelGesture();
    screen.hidden = true;
    show('setup');
  });
  document.getElementById('warring-close-detail').addEventListener('click', () => select(null));
  document.getElementById('warring-zoom-in').addEventListener('click', () => zoom(1.25));
  document.getElementById('warring-zoom-out').addEventListener('click', () => zoom(.8));
  document.getElementById('warring-overview').addEventListener('click', resetView);
  riverToggle.addEventListener('change', () => screen.classList.toggle('warring-show-rivers', riverToggle.checked));
  terrainToggle.addEventListener('change', () => screen.classList.toggle('warring-show-terrain', terrainToggle.checked));
  nationalButton.addEventListener('click', () => {
    const open = screen.classList.toggle('warring-show-national');
    nationalButton.setAttribute('aria-pressed', String(open));
    if (open && selected?.cell && !selected.site) {
      select({division: atlas.national.divisionByCell[selected.cell]});
    } else if (!open && selected?.division) select(null);
  });
  frontierButton.addEventListener('click', () => {
    toggleFrontiers(!screen.classList.contains('warring-show-frontiers'));
  });
  paleogeographyButton.addEventListener('click', () =>
    togglePaleogeography(!screen.classList.contains('warring-show-paleogeography')));
  const records = document.getElementById('warring-register-list');
  for (const row of atlas.administration) {
    const item = append(records, 'li', '');
    item.dataset.country = row.country;
    item.dataset.search = [atlas.opening.countries[row.country].name + row.name, row.level,
      row.attestation, row.location, ...row.sources.map(id => atlas.sources[id].title)].join(' ');
    append(item, 'strong', `${atlas.opening.countries[row.country].name} · ${row.name} · ${row.level}`);
    append(item, 'p', `${row.attestation} · ${openingStatus[row.openingStatus]}`, 'warring-muted');
    append(item, 'p', row.location);
    append(item, 'small', row.sources.map(id => atlas.sources[id].title).join(' · '), 'warring-muted');
    const action = append(item, 'button', `${row.placement ? '定位考证点' : '查看建制'} · ${row.name}`, 'warring-register-locate');
    action.type = 'button';
    action.addEventListener('click', () => {
      const target = {jurisdiction: row.id};
      if (row.placement) locate(row.placement.point, target, 4.5);
      else {
        select(target);
        register.close();
      }
    });
    if (row.gameCell) districtButton(item, row);
    else if (row.referenceCell) {
      for (const id of atlas.families[row.referenceCell]) {
        const link = append(item, 'button', '查看分区 · ' + atlas.opening.regions[id].name, 'warring-register-locate');
        link.type = 'button';
        link.addEventListener('click', () => locate(atlas.geometry[id].point, {cell: id}, 2.6));
      }
    }
  }
  const locations = document.getElementById('warring-location-list');
  const query = document.getElementById('warring-query');
  const queryCount = document.getElementById('warring-query-count');
  let registerCountry = null;
  function filterRegister() {
    const terms = query.value.trim().split(/\s+/).filter(Boolean);
    function filter(list) {
      let count = 0;
      for (const item of list.children) {
        item.hidden = Boolean(registerCountry && registerCountry !== item.dataset.country)
          || !terms.every(term => item.dataset.search.includes(term));
        if (!item.hidden) count++;
      }
      return count;
    }
    const name = atlas.opening.countries[registerCountry]?.name ?? '全部势力';
    const units = filter(records);
    const cities = filter(locations);
    queryCount.textContent = `${name} · 建制与治地 ${units} 条 · 城邑 ${cities} 处`
      + (units || cities ? '' : ' · 无匹配记录');
  }
  query.addEventListener('input', filterRegister);
  document.getElementById('warring-query-reset').addEventListener('click', () => {
    registerCountry = null;
    query.value = '';
    filterRegister();
    register.scrollTop = 0;
  });
  function openRegister(country = null) {
    registerCountry = country;
    query.value = '';
    locations.replaceChildren();
    for (const [id, location] of Object.entries(atlas.siteLocations)) {
      if (!state.sites[id]) continue;
      const item = append(locations, 'li', '');
      // This is a historical index. Never move records between filters when
      // a site is occupied or ceded in the current save.
      const openingCountry = atlas.opening.sites[id].sovereign;
      item.dataset.country = openingCountry ?? '';
      item.dataset.search = (atlas.opening.countries[openingCountry]?.name ?? '') + state.sites[id].name
        + ' ' + location.note + ' ' + location.sources.map(key => atlas.sources[key].title).join(' ');
      const link = append(item, 'button', `定位${state.sites[id].name}`);
      link.type = 'button';
      link.addEventListener('click', () => locate(sitePoint(id), {cell: state.sites[id].cell, site: id}, 2.6));
      append(item, 'small', locationKinds[location.kind], 'warring-muted');
    }
    filterRegister();
    register.showModal();
    register.scrollTop = 0;
  }
  document.getElementById('warring-register').addEventListener('click', () => openRegister());
  saveButton.addEventListener('click', () => persist(state));

  return Object.freeze({apply, receiveNativeTouch});
})();
