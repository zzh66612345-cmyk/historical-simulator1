'use strict';

const worldWidth211 = 950;
const worldHeight211 = 530;
const layerControls211 = [
  ['realms', '势力疆域'], ['districts', '行政区域'], ['resources', '资源分布'],
  ['armies', '军队部署'], ['disaster', '受灾范围']
];
const defaultLayers211 = {realms: true, districts: true, resources: false, armies: true, disaster: false};
const atlasRoot211 = 'assets/atlas-211/';
const sitePoints211 = TangHistory.places.map(TangHistory.project);
const terrainLabels211 = [
  ['天山', 85.3, 43.6, 'ridge'], ['祁连山', 99.4, 37.4, 'ridge'], ['秦岭', 107.9, 33.25, 'ridge'],
  ['太行山', 113.65, 37.66, 'ridge'], ['昆仑山', 86.4, 36.1, 'ridge'], ['喜马拉雅山', 85.7, 27.62, 'ridge'],
  ['渤海', 120.13, 38.68, 'sea'], ['黄海', 123.43, 34.16, 'sea'],
  ['东海', 125.0, 27.14, 'sea'], ['南海', 114.5, 18.4, 'sea'],
  ['黄河', 110.3, 39.1, 'river'], ['长江', 116.37, 29.91, 'river'], ['青海湖', 100.02, 36.84, 'river']
];
const world211 = $('world');
let frame211 = 0;
let saveCameraTimer211;
let layerState211 = {...defaultLayers211};
let labelIndex211 = [];
let tileBounds211;
const tileNodes211 = new Map();
const pointers211 = new Map();

function projectPair211(pair) {
  return TangHistory.project({lon: pair[0], lat: pair[1]});
}

function windingPath211(coordinates) {
  const ring = coordinates.map(projectPair211);
  const n = ring.length;
  const decimal = point => point.map(value => value.toFixed(2)).join(',');
  let path = 'M' + decimal(ring[0]);
  for (let i = 0; i < n; i++) {
    const old = ring[(i + n - 1) % n];
    const here = ring[i];
    const next = ring[(i + 1) % n];
    const far = ring[(i + 2) % n];
    path += 'C' + decimal(here.map((value, axis) => value + (next[axis] - old[axis]) * .105)) + ' '
      + decimal(next.map((value, axis) => value - (far[axis] - here[axis]) * .105)) + ' ' + decimal(next);
  }
  return path + 'Z';
}

const tangPath211 = windingPath211(Frontiers211.tang);
const realms211 = new Map(Frontiers211.realms.map(([id, fill, location, coordinates]) =>
  [id, {fill, point: projectPair211(location), path: windingPath211(coordinates)}]));
$('mini-frontier211').setAttribute('d', tangPath211);

const mapArt211 = `<defs>
 <clipPath id="physical-land211"><path d="${AsiaRelief211.coast}" clip-rule="evenodd"/></clipPath>
 <clipPath id="tang-land211"><path d="${tangPath211}"/></clipPath>
 <clipPath id="outside-tang211"><path d="M0,0H950V530H0Z ${tangPath211}" clip-rule="evenodd"/></clipPath>
 <linearGradient id="banner-silk211" x2=".86" y2=".5" gradientUnits="objectBoundingBox">
  <stop offset="0" stop-color="#b7553a"/><stop offset=".52" stop-color="#8b2926"/><stop offset="1" stop-color="#5d231c"/>
 </linearGradient>
 <linearGradient id="banner-plaque211" x2="0" y2="1" gradientUnits="objectBoundingBox">
  <stop offset="0" stop-color="#493520"/><stop offset=".56" stop-color="#2b2117"/><stop offset="1" stop-color="#241c13"/>
 </linearGradient>
 <pattern id="disaster-ink211" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(39)"><rect width="6" height="6" fill="#bc3d22" opacity=".4"/><path d="M0 0V6" stroke="#76221b" stroke-width="1.12"/></pattern>
 <symbol id="capital-pin211" viewBox="0 0 36 33">
  <path d="M1 29Q18 25 35 29L33 32H3Z" fill="#72442a" stroke="#432719"/>
  <path d="M5 20H31V29H5Z" fill="#c1924c" stroke="#614026"/>
  <path d="M10 14H26V21H10Z" fill="#b8793d" stroke="#694023"/>
  <path d="M14 7H22V15H14Z" fill="#bd8840" stroke="#67431f"/>
  <path d="M3 19Q12 16 17 12H19Q24 16 33 19L31 21H5Z M7 13Q14 9 17 6H19Q22 9 29 13L27 15H9Z M10 7Q15 4 18 1Q21 4 26 7L24 8H12Z" fill="#813927" stroke="#4b2a1b" stroke-width=".82"/>
  <path d="M5 19H31M9 13H27M12 7H24M8 22H28M5 28H31" stroke="#edbd63" stroke-width="1"/>
  <path d="M16 23Q18 21 20 23V29H16Z M8 23H11V27H8Z M25 23H28V27H25Z" fill="#4f2b1c"/>
 </symbol>
 <symbol id="city-pin211" viewBox="0 0 26 25">
  <path d="M4 16H22V23H4Z" fill="#c5914e" stroke="#4a3020"/>
  <path d="M1 15Q8 12 12 7H14Q18 12 25 15L23 17H3Z" fill="#793c2d" stroke="#4a3020"/>
  <path d="M3 16H23M4 22H22" stroke="#f1c574" stroke-width="1.4"/>
  <path d="M11 19Q13 17 15 19V23H11Z" fill="#4c3324"/>
 </symbol>
 <symbol id="gate-pin211" viewBox="0 0 24 24">
  <path d="M4 6H8V10H10V6H14V10H16V6H20V22H4Z" fill="#ac8051" stroke="#342a1c"/>
  <path d="M4 12H20M4 19H20" stroke="#dbb779" stroke-width="1.2"/>
  <path d="M10 17Q12 14 14 17V22H10Z" fill="#493324"/>
 </symbol>
 </defs>
 <image href="${atlasRoot211}asia.webp" width="950" height="530" preserveAspectRatio="none"/>
 <g id="relief-tiles211" pointer-events="none"></g>
 <g id="atlas-overlays211"></g>`;
world211.innerHTML = mapArt211;

function mapLabel211(text, point, style, priority, minScale, extra = '') {
  return '<text class="label211 ' + style + '" x="' + point[0] + '" y="' + point[1] +
    '" data-priority="' + priority + '" data-min-scale="' + minScale + '" text-anchor="middle" ' + extra + '>' + esc(text) + '</text>';
}

function landmark211(site, i, point, action, qualifier) {
  const [x, y] = point;
  const capital = qualifier === 'capital211';
  const gate = qualifier === 'gate211';
  const icon = capital ? 'capital-pin211' : gate ? 'gate-pin211' : 'city-pin211';
  const focus = ['秦州', '瓜州', '营州', '交州', '汴州', '代州', '徐州', '苏州', '杭州', '青州', '泉州', '襄州'].includes(site.name);
  return '<g class="landmark211 ' + qualifier + '" role="button" aria-label="' + esc(site.seat + ' · ' + site.name) +
    '" onclick="' + action + '"><use class="poi-mark211" x="' + x + '" y="' + y +
    '" href="#' + icon + '"/>' + mapLabel211(capital ? '长安' : site.name, point, 'city-name211',
    capital ? 96 : site.simulated ? 75 : focus ? 62 : 45, capital ? .8 : site.simulated ? 1.18 : focus || gate ? 2.55 : 3.32,
    'data-icon="' + (capital ? 23 : site.simulated ? 13 : 10) + '" data-site="' + i + '"') + '</g>';
}

function armyFigures211() {
  return S.armies.map((unit, i) => {
    const [x, y] = TangSimulation.position(unit);
    const route = unit.to === null ? null : TangSimulation.cachedRoute(unit.at, unit.to);
    const march = route?.legs.length
      ? '<polyline class="march211" points="' + [route.legs[0].from, ...route.legs.map(leg => leg.to)]
        .map(id => sitePoints211[id].join(',')).join(' ') + '"/>' : '';
    const troops = fmt(unit.size);
    const plaqueWidth = Math.max(40, troops.length * 5.8 + 8);
    return march + '<g class="army211" data-x="' + x + '" data-y="' + y + '" data-width="' + plaqueWidth +
      '" role="button" aria-label="' + esc(unit.name + ' ' + troops + '人') + '" onclick="army(' + i +
      ')"><g class="army-badge211' + (i === selectedArmy ? ' selected211' : '') +
      '"><rect x="8" y="-17" width="' + plaqueWidth + '" height="14" rx="2"/>' +
      '<path d="M-6 4Q-3 2 0 4L1 6H-7Z" class="banner-base211"/><path d="M-3 4V-24" class="banner-pole211"/>' +
      '<path d="M-3 -23.7Q5 -24.9 14 -23.4L11.6 -16.9L14.1 -11Q5 -12.6 -3 -10.4Z" class="banner211"/>' +
      '<path d="M-1 -23.2Q5 -24.1 12 -22.9M-2 -11.6Q4 -13 11.7 -11.9" class="banner-seam211"/>' +
      '<circle cx="-3" cy="-25.3" r="1.55" class="banner-finial211"/>' +
      '<text x="4.2" y="-14" class="army-dynasty211">唐</text><text x="' + (8 + plaqueWidth / 2) +
      '" y="-7.2" text-anchor="middle" class="army-count211">' + troops + '</text></g></g>';
  }).join('');
}

function resourceFigures211() {
  const industry = {粮牧: '牧', 农工: '田', 矿农: '矿', 农牧: '牧', 农商: '商', 农矿: '矿', 商工: '工'};
  return S.regions.map((region, id) => {
    const label = industry[TangHistory.places[id].trade] ?? '田';
    const local = region.local21;
    const radius = local.price > 1.7 ? 3.9 : 3;
    const [x, y] = sitePoints211[id];
    return '<g class="resource211" transform="translate(' + (x - 5) + ' ' + (y + 4) +
      ')" onclick="selectRegion211(' + id + ')"><circle r="' + radius + '"/><text y="1.34">' + label +
      '</text><title>' + esc(region.name + '｜农业 ' + fmt(local.agriculture) + '｜矿业 ' + fmt(local.mining) +
      '｜贸易 ' + fmt(local.trade)) + '</title></g>';
  }).join('');
}

function districtGeometry211(region, id) {
  const points = region.boundary211;
  // Reforms or a future campaign may supply a revised jurisdiction in WGS84.
  // A missing or invalid extension keeps the original V2.1 district geometry.
  if (Array.isArray(points) && points.length >= 3 && points.length <= 1500 &&
      points.every(pair => Array.isArray(pair) && pair.length === 2 &&
        pair.every(Number.isFinite) && pair[0] >= 25 && pair[0] <= 180 && pair[1] >= -12 && pair[1] <= 80)) {
    return {path: windingPath211(points), revised: true};
  }
  return {path: atlas.cells[id], revised: false};
}

function overlay211(key, markup) {
  return '<g data-atlas-layer="' + key + '"' + (layerState211[key] ? '' : ' style="display:none"') + '>' + markup + '</g>';
}

draw = function () {
  if (!S?.sim21) return;
  const foreignFills = [];
  const enclaves = [];
  const foreignLabels = [];
  for (const [i, spec] of realms211) {
    if (!S.foreign[i]) continue;
    const major = [0, 1, 2, 3, 8].includes(i);
    (i === 7 ? enclaves : foreignFills).push('<path class="foreign-realm211" style="--realm-fill:' + spec.fill +
      '" d="' + spec.path + '" onclick="nation(' + i + ')"/>');
    foreignLabels.push(mapLabel211(S.foreign[i].name, spec.point, 'realm-name211' + (major ? ' major-realm211' : ''),
      major ? 91 - i * .35 : 84 - i * .3, i >= 12 ? 2.05 : 1));
  }
  for (let i = 0; i < S.foreign.length; i++) {
    if (!realms211.has(i) && atlas.points[i + S.regions.length]) foreignLabels.push(
      mapLabel211(S.foreign[i].name, atlas.points[i + S.regions.length], 'distant-name211', 50, 1.0));
  }

  const districts = [];
  const occupation = [];
  const hazard = [];
  for (let i = 0; i < S.regions.length; i++) {
    const region = S.regions[i];
    const {path, revised} = districtGeometry211(region, i);
    const clip = revised ? '' : ' clip-path="url(#tang-land211)"';
    districts.push('<path class="district211" d="' + path + '"' + clip + ' onclick="selectRegion211(' + i +
      ')" data-region="' + i + '" aria-label="' + esc(region.name) + '"/>');
    const owner = S.foreign.findIndex(realm => realm.name === region.occupier);
    if (region.occupier) occupation.push('<path class="occupied211" d="' + path + '"' + clip +
      ' style="--realm-fill:' + (realms211.get(owner)?.fill ?? '#965634') + '"><title>' + esc(region.occupier) + '占领</title></path>');
    else if (revised) occupation.push('<path class="tang-realm211" d="' + path + '"/>');
    if (region.disaster) hazard.push('<path class="disaster211" d="' + path + '"' + clip +
      ' onclick="selectRegion211(' + i + ')"><title>' + esc(region.name + ' · ' + region.disaster) + '</title></path>');
  }

  const seats = TangHistory.places.map((site, id) => landmark211(site, id, sitePoints211[id],
    site.simulated ? 'selectRegion211(' + id + ')' : 'siteInfo21(' + id + ')',
    id === 1 ? 'capital211' : [15, 28].includes(id) ? 'gate211' : site.simulated ? 'prefecture211' : 'minor211'));
  Frontiers211.seats.forEach(([name, seat, lon, lat], i) => seats.push(landmark211({name, seat},
    i + sitePoints211.length, TangHistory.project({lon, lat}), 'seatInfo211(' + i + ')', 'minor211')));
  const physicalLabels = terrainLabels211.map(([name, lon, lat, type]) => mapLabel211(name,
    TangHistory.project({lon, lat}), type + '-name211', type === 'sea' ? 40 : 30, type === 'sea' ? .8 : 2.2));

  $('atlas-overlays211').innerHTML = overlay211('realms',
    '<g clip-path="url(#physical-land211)"><path class="tang-realm211" d="' + tangPath211 + '"/>' +
    '<g clip-path="url(#outside-tang211)">' + foreignFills.join('') + '</g>' + enclaves.join('') +
    occupation.join('') + '</g>' +
    mapLabel211('大唐', projectPair211(Frontiers211.tangLabel), 'tang-name211', 100, .75) + foreignLabels.join('')) +
    overlay211('districts', '<g clip-path="url(#physical-land211)">' + districts.join('') + '</g>') +
    overlay211('resources', resourceFigures211()) +
    overlay211('disaster', '<g clip-path="url(#physical-land211)">' + hazard.join('') + '</g>') +
    overlay211('armies', armyFigures211()) + '<g class="terrain-names211">' + physicalLabels.join('') +
    '</g><g class="landmarks211">' + seats.join('') + '</g>';
  labelIndex211 = [...$('atlas-overlays211').querySelectorAll('.label211')].map(node => ({
    node, point: [Number(node.getAttribute('x')), Number(node.getAttribute('y'))],
    priority: Number(node.dataset.priority), minScale: Number(node.dataset.minScale),
    layer: node.closest('[data-atlas-layer]')?.dataset.atlasLayer, icon: node.previousElementSibling
  })).sort((a, b) => b.priority - a.priority);
  transform();
};

function positionRect211() {
  const matrix = svg.getScreenCTM();
  if (!matrix) return null;
  const rect = svg.getBoundingClientRect();
  if (!rect.width || !rect.height) return null;
  return {rect, matrix, inverse: matrix.inverse()};
}

function visibleRect211(position) {
  const {rect, inverse} = position;
  const top = new DOMPoint(rect.left, rect.top).matrixTransform(inverse);
  const bottom = new DOMPoint(rect.right, rect.bottom).matrixTransform(inverse);
  return {left: (top.x - dx) / scale, top: (top.y - dy) / scale,
    right: (bottom.x - dx) / scale, bottom: (bottom.y - dy) / scale};
}

function syncTiles211(visible) {
  const {pixelWidth, pixelHeight, tileSize} = AsiaRelief211;
  const colWidth = tileSize * worldWidth211 / pixelWidth;
  const rowHeight = tileSize * worldHeight211 / pixelHeight;
  const cols = Math.ceil(pixelWidth / tileSize);
  const rows = Math.ceil(pixelHeight / tileSize);
  const bounds = scale >= 1.85 && preferences.detail !== 'low'
    ? [clamp(Math.floor(visible.left / colWidth), 0, cols - 1), clamp(Math.floor(visible.top / rowHeight), 0, rows - 1),
      clamp(Math.floor(visible.right / colWidth), 0, cols - 1), clamp(Math.floor(visible.bottom / rowHeight), 0, rows - 1)]
    : null;
  const nextBounds = bounds?.join(',') ?? '';
  if (tileBounds211 === nextBounds) return;
  tileBounds211 = nextBounds;
  const wanted = new Set();
  if (bounds) {
    const [left, top, right, bottom] = bounds;
    for (let r = top; r <= bottom; r++) {
      for (let c = left; c <= right; c++) {
        const key = 'r' + r + '-c' + c;
        wanted.add(key);
        if (tileNodes211.has(key)) continue;
        const image = document.createElementNS(svg.namespaceURI, 'image');
        image.setAttribute('x', c * colWidth);
        image.setAttribute('y', r * rowHeight);
        image.setAttribute('width', Math.min(colWidth, worldWidth211 - c * colWidth));
        image.setAttribute('height', Math.min(rowHeight, worldHeight211 - r * rowHeight));
        image.setAttribute('preserveAspectRatio', 'none');
        image.setAttribute('href', atlasRoot211 + key + '.webp');
        $('relief-tiles211').append(image);
        tileNodes211.set(key, image);
      }
    }
  }
  for (const [key, node] of tileNodes211) {
    if (wanted.has(key)) continue;
    node.remove();
    tileNodes211.delete(key);
  }
}

function arrangeMapLabels211(position) {
  const {matrix, rect} = position;
  const factor = matrix.a * scale;
  const overview = scale < 1.8;
  const actual = (x, y) => [(x * scale + dx) * matrix.a + matrix.e, (y * scale + dy) * matrix.d + matrix.f];
  const occupied = [$('court-menu211'), $('map-rail211')].map(rail => rail.getBoundingClientRect())
    .filter(bounds => bounds.width && bounds.height)
    .map(bounds => [bounds.left - 4, bounds.top, bounds.right + 4, bounds.bottom]);
  const armyBounds = [];
  const realmBounds = [];
  for (const armyPin of $('atlas-overlays211').querySelectorAll('.army211')) {
    if (!layerState211.armies) break;
    const {x, y, width} = armyPin.dataset;
    const origin = actual(Number(x), Number(y));
    const small = rect.width < 1000;
    const size = (overview ? .56 : small ? .87 : 1) / factor;
    armyPin.classList.toggle('army-overview211', overview);
    const lonOff = (4 + (Number(x) % 2) * 2) / factor;
    const latOff = (4 + (Number(y) % 3) * 2) / factor;
    armyPin.setAttribute('transform', 'translate(' + (Number(x) + lonOff) + ' ' + (Number(y) - latOff) + ') scale(' + size + ')');
    const box = overview ? [origin[0] - 1, origin[1] - 18, origin[0] + 16, origin[1] + 2]
      : [origin[0] - 4, origin[1] - 24, origin[0] + Number(width) + 10, origin[1] + 4];
    armyBounds.push({node: armyPin, box});
    if (!overview) occupied.push(box);
  }
  const compact = rect.width < 1000;
  for (const {node, point, priority, minScale, layer, icon} of labelIndex211) {
    if (layer && !layerState211[layer]) continue;
    const big = priority === 100;
    const location = big && overview ? projectPair211(Frontiers211.tangOverviewLabel) : point;
    const [x, y] = actual(...location);
    if (big) {
      node.setAttribute('x', location[0]);
      node.setAttribute('y', location[1]);
    }
    const nation = node.classList.contains('realm-name211');
    const major = node.classList.contains('major-realm211');
    const nameSize = overview ? .6 : 1;
    const font = big ? (compact ? 36 : 57) * nameSize : major ? (compact ? 24 : 36) * nameSize
      : nation ? (compact ? 19 : 24) * nameSize : priority === 96 ? (compact ? 14 : 19)
      : priority > 62 ? (compact ? 11.5 : 13.5) : priority >= 45 ? (compact ? 9.8 : 11.5) : 10;
    const width = node.textContent.length * font * (big ? 1.28 : nation ? 1.13 : 1.03);
    const isPoint = icon?.classList.contains('poi-mark211');
    const marker = Number(node.dataset.icon || 0) * (compact ? .85 : 1);
    const verticalOffsets = isPoint ? (priority === 96 ? [22, -24, 32] : [13, -11, 21]) : [0, 14, -14];
    const tangOffsets = overview ? [[0, 0], [-12, 6], [16, 5], [0, 16], [0, -8], [22, 12]]
      : [[0, 0], [0, -25], [0, 25], [22, -28], [-22, -28], [39, -38], [-36, 37], [0, -56]];
    const offsets = big ? tangOffsets
      : nation ? [[0, 0], [0, -17], [-24, 0], [-44, -9], [22, 12], [0, 20]]
      : verticalOffsets.map(offset => [0, offset]);
    const threshold = !compact && minScale === 3.32 ? 3.0 : minScale;
    let offsetChoice = null;
    if (scale >= threshold && x > rect.left + 9 && x < rect.right - 9 &&
      y > rect.top - 9 && y < rect.bottom + 9) {
      for (const [horizontal, vertical] of offsets) {
        const box = [x + horizontal - width / 2 - 2, y + vertical - font * .82,
          x + horizontal + width / 2 + 2, y + vertical + 4];
        if (box[0] < rect.left || box[1] < rect.top || box[2] > rect.right || box[3] > rect.bottom ||
          occupied.some(item => intersectAtlasBoxes211(box, item))) continue;
        offsetChoice = [horizontal, vertical];
        occupied.push(box);
        if (big || nation) realmBounds.push(box);
        break;
      }
    }
    node.style.visibility = offsetChoice === null ? 'hidden' : 'visible';
    node.style.fontSize = font / factor + 'px';
    node.style.strokeWidth = (big ? .9 : 1.7) / factor + 'px';
    node.setAttribute('dx', (offsetChoice?.[0] ?? 0) / factor);
    node.setAttribute('dy', (offsetChoice?.[1] ?? 0) / factor);
    if (isPoint) {
      const showPoint = offsetChoice !== null || priority === 96;
      icon.style.visibility = showPoint ? 'visible' : 'hidden';
      icon.setAttribute('x', point[0] - marker / (2 * factor));
      icon.setAttribute('y', point[1] - marker * .75 / factor);
      icon.setAttribute('width', marker / factor);
      icon.setAttribute('height', marker / factor);
    }
  }
  for (const {node, box} of armyBounds) {
    node.style.visibility = overview && realmBounds.some(realm => intersectAtlasBoxes211(box, realm)) ? 'hidden' : '';
  }
}

function intersectAtlasBoxes211(a, b) {
  return a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
}

function syncMinimap211(visible) {
  const box = $('mini-view211');
  const x = clamp(visible.left, 0, worldWidth211);
  const y = clamp(visible.top, 0, worldHeight211);
  box.setAttribute('x', x);
  box.setAttribute('y', y);
  box.setAttribute('width', Math.max(0, clamp(visible.right, 0, worldWidth211) - x));
  box.setAttribute('height', Math.max(0, clamp(visible.bottom, 0, worldHeight211) - y));
}

transform = function () {
  if (frame211) return;
  frame211 = requestAnimationFrame(() => {
    frame211 = 0;
    const position = positionRect211();
    if (!position) return;
    world211.setAttribute('transform', 'translate(' + dx + ' ' + dy + ') scale(' + scale + ')');
    const visible = visibleRect211(position);
    syncTiles211(visible);
    syncMinimap211(visible);
    arrangeMapLabels211(position);
  });
};

function saveView21() {
  if (!S?.sim21) return;
  S.sim21.view = {scale, dx, dy, layers: {...layerState211}};
  clearTimeout(saveCameraTimer211);
  saveCameraTimer211 = setTimeout(() => save(false), 280);
}

function setCamera211(zoomLevel, x, y, persist = true) {
  scale = clamp(zoomLevel, 1, 13);
  dx = clamp(x, worldWidth211 * (1 - scale), 0);
  dy = clamp(y, worldHeight211 * (1 - scale), 0);
  transform();
  if (persist) saveView21();
}

function center211(x, y, zoomLevel = scale, persist = true) {
  setCamera211(zoomLevel, worldWidth211 / 2 - x * zoomLevel, worldHeight211 / 2 - y * zoomLevel, persist);
}

function tangZoom211() {
  return svg.clientWidth / Math.max(1, svg.clientHeight) > 2.6 ? 2.64 : 3.02;
}

fitTang = resetView = function () {
  center211(...projectPair211([109.75, 34.9]), tangZoom211());
};
asiaView = function () { setCamera211(1, 0, 0); };

function restoreMap21() {
  const view = S.sim21.view;
  layerState211 = {...defaultLayers211};
  if (view?.layers && typeof view.layers === 'object') {
    for (const [id] of layerControls211) if (typeof view.layers[id] === 'boolean') layerState211[id] = view.layers[id];
  } else {
    const old = {'行政地图': 'districts', '军事地图': 'armies', '地形地图': 'base', '经济地图': 'resources',
      '农业地图': 'resources', '灾害地图': 'disaster'}[view?.layer];
    if (old === 'base') for (const [id] of layerControls211) layerState211[id] = false;
    else if (old) layerState211[old] = true;
  }
  syncLayerChecks211();
  if ([view?.scale, view?.dx, view?.dy].every(Number.isFinite)) setCamera211(view.scale, view.dx, view.dy, false);
  else center211(...projectPair211([109.75, 34.9]), tangZoom211(), false);
}

function syncLayerChecks211() {
  for (const input of $('layers211').querySelectorAll('input')) input.checked = layerState211[input.value];
}

$('layers211').innerHTML = layerControls211.map(([id, name]) => '<label><input type="checkbox" value="' + id +
  '"><span>' + name + '</span></label>').join('');
$('layers211').addEventListener('change', event => {
  const input = event.target;
  if (!Object.hasOwn(defaultLayers211, input.value)) return;
  layerState211[input.value] = input.checked;
  const group = world211.querySelector('[data-atlas-layer="' + input.value + '"]');
  if (group) group.style.display = input.checked ? '' : 'none';
  transform();
  saveView21();
});

function zoomAt21(k, x, y, followX = x, followY = y) {
  const next = clamp(scale * k, 1, 13);
  setCamera211(next, followX - (x - dx) * next / scale, followY - (y - dy) * next / scale);
}
zoom = function (factor) { zoomAt21(factor, worldWidth211 / 2, worldHeight211 / 2); };

function svgPoint211(event, surface = svg) {
  return new DOMPoint(event.clientX, event.clientY).matrixTransform(surface.getScreenCTM().inverse());
}
svg.addEventListener('pointerdown', event => {
  if (event.button > 0) return;
  const point = svgPoint211(event);
  if (!pointers211.size) moved = false;
  pointers211.set(event.pointerId, {origin: point, point});
});
svg.addEventListener('pointermove', event => {
  const pointer = pointers211.get(event.pointerId);
  if (!pointer) return;
  const point = svgPoint211(event);
  const previous = pointer.point;
  pointer.point = point;
  if (pointers211.size > 1) {
    const other = [...pointers211.values()].find(value => value !== pointer).point;
    const oldDist = Math.hypot(previous.x - other.x, previous.y - other.y);
    const newDist = Math.hypot(point.x - other.x, point.y - other.y);
    if (oldDist) zoomAt21(newDist / oldDist, (other.x + previous.x) / 2, (other.y + previous.y) / 2,
      (other.x + point.x) / 2, (other.y + point.y) / 2);
  } else {
    if (!moved && Math.hypot(point.x - pointer.origin.x, point.y - pointer.origin.y) < 3) return;
    setCamera211(scale, dx + point.x - previous.x, dy + point.y - previous.y);
  }
  moved = true;
  if (!svg.hasPointerCapture(event.pointerId)) svg.setPointerCapture(event.pointerId);
});
for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) svg.addEventListener(name, event => {
  pointers211.delete(event.pointerId);
  if (!pointers211.size) setTimeout(() => { if (!pointers211.size) moved = false; }, 150);
});
svg.addEventListener('wheel', event => {
  event.preventDefault();
  const point = svgPoint211(event);
  zoomAt21(Math.exp(clamp(-event.deltaY * .0015, -.28, .28)), point.x, point.y);
}, {passive: false});

const minimap211 = $('minimap211');
minimap211.addEventListener('click', event => {
  const target = svgPoint211(event, minimap211);
  center211(target.x, target.y, Math.max(2.55, scale));
});
minimap211.addEventListener('keydown', event => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    resetView();
  }
});
window.addEventListener('resize', transform);
document.fonts?.ready.then(transform);

function siteInfo21(i) {
  if (moved) return;
  const site = TangHistory.places[i];
  panel(site.name, table([['州治或节点', esc(site.seat)], ['地理', esc(site.terrain)],
    ['经纬度参考', site.lon + '，' + site.lat]]) + '<p class="muted">' + esc(TangHistory.siteNotes[i] ||
    '地名见史籍，点位取今地换算。疆域为推定。') + '</p><button onclick="showSources21()">查看史料</button>');
}

function seatInfo211(i) {
  if (moved) return;
  const [name, seat, lon, lat, source, region] = Frontiers211.seats[i];
  const [title, url] = TangHistory.sources[source];
  panel(name + ' · ' + seat, table([['朝代', '唐'], ['治所近似坐标', lon + '，' + lat],
    ['模拟管辖区', esc(S.regions[region].name)]]) + '<p class="muted">州治沿革据地理志。精确界线与具体改名日仍待考。</p>' +
    '<p><a data-history-reference21 href="' + url + '" target="_blank" rel="noopener noreferrer">' + esc(title) +
    '</a></p><button onclick="selectRegion211(' + region + ')">定位模拟辖区</button>');
}

/* ===== V2.1.2 地图触摸控制修复 ===== */

(function installMapTouch212() {
  const surface = document.getElementById('svg');

  if (!surface || surface.dataset.touch212) return;

  surface.dataset.touch212 = 'true';
  surface.style.touchAction = 'none';
  surface.style.userSelect = 'none';
  surface.style.webkitUserSelect = 'none';
  surface.style.webkitTouchCallout = 'none';

  const active = new Map();

  let dragged = false;
  let suppressUntil = 0;
  let resetTimer = 0;

  function point(event) {
    return new DOMPoint(
      event.clientX,
      event.clientY
    ).matrixTransform(
      surface.getScreenCTM().inverse()
    );
  }

  function consume(event) {
    event.stopImmediatePropagation();

    if (event.cancelable) {
      event.preventDefault();
    }
  }

  function markMoved() {
    dragged = true;
    moved = true;
    suppressUntil = performance.now() + 350;
  }

  function down(event) {
    if (event.button > 0) return;

    event.stopImmediatePropagation();

    clearTimeout(resetTimer);

    if (active.size === 0) {
      dragged = false;
      moved = false;
      suppressUntil = 0;
    }

    const p = point(event);

    active.set(event.pointerId, {
      point: p,
      start: p,
      target: event.target
    });

    if (active.size > 1) {
      markMoved();

      for (const id of active.keys()) {
        try {
          surface.setPointerCapture(id);
        } catch (_) {}
      }
    }
  }

  function move(event) {
    const current = active.get(event.pointerId);

    if (!current) return;

    consume(event);

    const p = point(event);
    const old = current.point;

    if (active.size >= 2) {
      const pair = [...active.values()].slice(0, 2);

      if (!pair.includes(current)) {
        current.point = p;
        return;
      }

      const other = pair.find(v => v !== current).point;

      const before = Math.hypot(
        old.x - other.x,
        old.y - other.y
      );

      const after = Math.hypot(
        p.x - other.x,
        p.y - other.y
      );

      if (before > 0.5 && after > 0.5) {
        zoomAt21(
          after / before,
          (old.x + other.x) / 2,
          (old.y + other.y) / 2,
          (p.x + other.x) / 2,
          (p.y + other.y) / 2
        );
      }

      current.point = p;
      markMoved();

    } else {
      const distance = Math.hypot(
        p.x - current.start.x,
        p.y - current.start.y
      );

      if (!dragged && distance < 2) return;

      markMoved();

      setCamera211(
        scale,
        dx + p.x - old.x,
        dy + p.y - old.y
      );

      current.point = p;

      try {
        if (!surface.hasPointerCapture(event.pointerId)) {
          surface.setPointerCapture(event.pointerId);
        }
      } catch (_) {}
    }
  }

  function end(event) {
    if (!active.has(event.pointerId)) return;

    event.stopImmediatePropagation();

    active.delete(event.pointerId);

    if (dragged) {
      markMoved();
    }

    for (const remaining of active.values()) {
      remaining.start = remaining.point;
    }

    if (active.size === 0) {
      if (dragged) {
        saveView21();
      }

      clearTimeout(resetTimer);

      resetTimer = setTimeout(function () {
        if (active.size === 0) {
          moved = false;
          dragged = false;
        }
      }, 350);
    }
  }

  surface.addEventListener(
    'pointerdown', down,
    {capture: true, passive: false}
  );

  surface.addEventListener(
    'pointermove', move,
    {capture: true, passive: false}
  );

  window.addEventListener(
    'pointerup', end,
    {capture: true}
  );

  window.addEventListener(
    'pointercancel', end,
    {capture: true}
  );

  surface.addEventListener(
    'lostpointercapture', end,
    {capture: true}
  );

  surface.addEventListener('click', function (event) {
    if (dragged || performance.now() < suppressUntil) {
      consume(event);
    }
  }, true);

  surface.addEventListener('contextmenu', function (event) {
    event.preventDefault();
  });

  surface.addEventListener('dragstart', function (event) {
    event.preventDefault();
  });

  window.addEventListener('blur', function () {
    active.clear();
    dragged = false;
    moved = false;
  });

})();

/* ===== V2.1.2 地图触摸修复结束 ===== */

