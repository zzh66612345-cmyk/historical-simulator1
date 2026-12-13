'use strict';

const worldWidth211 = 950;
const worldHeight211 = 530;
const layerControls211 = [
  ['realms', '势力疆域'], ['districts', '行政区域'], ['resources', '资源分布'],
  ['armies', '军队部署'], ['geography', '自然地理'], ['terrain', '地形地貌'], ['disaster', '受灾范围']
];
const defaultLayers211 = {realms: true, districts: true, resources: false, armies: true,
  geography: false, terrain: true, disaster: false};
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
const mapSurface211 = $('map-surface');
let frame211 = 0;
let saveCameraTimer211;
let layerState211 = {...defaultLayers211};
let labelIndex211 = [];
let tileBounds211;
const tileNodes211 = new Map();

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
 <image id="relief-background23" href="${atlasRoot211}asia.webp" width="950" height="530" preserveAspectRatio="none"/>
 <g id="relief-tiles211" pointer-events="none"></g>
 <g id="geography23"></g>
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
  const legacyBoundaries = S.scenario.id === 'tang-626';
  $('mini-frontier211').style.display = legacyBoundaries ? '' : 'none';
  const foreignFills = [];
  const enclaves = [];
  const foreignLabels = [];
  for (const [i, spec] of realms211) {
    if (!S.foreign[i]) continue;
    const major = [0, 1, 2, 3, 8].includes(i);
    const status = S.history22.frontiers[i];
    if (i === 8 && status !== '自立') {
      foreignLabels.push(mapLabel211('薛延陀诸部', spec.point, 'distant-name211', 70, 1.2));
      continue;
    }
    if (status === '唐') {
      if (legacyBoundaries) {
        const site = Object.hasOwn(S.world23.seats, 'xia') ? 'xia' : 'liang';
        foreignLabels.push(mapLabel211('唐 · 朔方', spec.point, 'realm-name211', 89, 1,
          'role="button" onclick="openSeat23(\'' + site + '\')"'));
      }
      continue;
    }
    if (S.foreign[i].active === false) continue;
    if (status === '羁縻') {
      foreignLabels.push(mapLabel211('漠南诸部 · 羁縻', spec.point, 'frontier-relation211 realm-name211', 89, 1,
        'role="button" data-frontier-relation="autonomous" onclick="nation(' + i + ')"'));
      continue;
    }
    if (legacyBoundaries) (i === 7 ? enclaves : foreignFills).push('<path class="foreign-realm211" style="--realm-fill:' + spec.fill +
      '" d="' + spec.path + '" data-realm="' + i + '" onclick="nation(' + i + ')"/>');
    foreignLabels.push(mapLabel211(S.foreign[i].name, spec.point, 'realm-name211' + (major ? ' major-realm211' : ''),
      major ? 91 - i * .35 : 84 - i * .3, i >= 12 ? 2.05 : 1, 'onclick="nation(' + i + ')"'));
  }
  for (let i = 0; i < S.foreign.length; i++) {
    if (S.foreign[i].active !== false && !realms211.has(i) && atlas.points[i + S.regions.length]) foreignLabels.push(
      mapLabel211(S.foreign[i].name, atlas.points[i + S.regions.length], 'distant-name211', 50, 1.0, 'onclick="nation(' + i + ')"'));
  }

  const districts = [];
  const occupation = [];
  const hazard = [];
  for (let i = 0; i < S.regions.length; i++) {
    const region = S.regions[i];
    const {path, revised} = districtGeometry211(region, i);
    const clip = revised ? '' : ' clip-path="url(#tang-land211)"';
    const circuit = govt.history.style(i, S);
    const circuitStyle = circuit.color && !region.occupier
      ? ' data-circuit="' + esc(circuit.name) + '" style="--circuit-color:' + circuit.color + '"' : '';
    districts.push('<path class="district211" d="' + path + '"' + clip + circuitStyle + ' onclick="selectRegion211(' + i +
      ')" data-region="' + i + '" aria-label="' + esc(region.name) + '"><title>' +
      esc(region.name + ' · ' + circuit.name) + '</title></path>');
    const owner = S.foreign.findIndex(realm => realm.name === region.occupier);
    if (region.occupier) occupation.push('<path class="occupied211" d="' + path + '"' + clip +
      ' style="--realm-fill:' + (realms211.get(owner)?.fill ?? '#965634') + '"><title>' + esc(region.occupier) + '占领</title></path>');
    else if (revised) occupation.push('<path class="tang-realm211" d="' + path + '"/>');
    if (region.disaster) hazard.push('<path class="disaster211" d="' + path + '"' + clip +
      ' onclick="selectRegion211(' + i + ')"><title>' + esc(region.name + ' · ' + region.disaster) + '</title></path>');
  }

  const seats = TangHistory.places.map((site, id) => {
    const key = TangScenarios23.seatForPlace(id, S.scenario.id);
    const historical = !legacyBoundaries && !site.simulated && S.world23.seats[key];
    const point = historical ? projectPair211([historical.lon, historical.lat]) : sitePoints211[id];
    const label = historical ? {...site, name: atlasName23(key, historical), seat: TangScenarios23.hostCountyName(key) ?? site.seat} : site;
    return landmark211(label, id, point, site.simulated ? 'selectRegion211(' + id + ')' : 'siteInfo21(' + id + ')',
      id === 1 ? 'capital211' : [15, 28].includes(id) ? 'gate211' : site.simulated ? 'prefecture211' : 'minor211');
  });
  Frontiers211.seats.forEach(([name, seat, lon, lat], i) => {
    if (!legacyBoundaries && name === '登州') return;
    const key = TangScenarios23.seatForFrontier(name, S.scenario?.id);
    const historical = S.scenario?.id === 'tang-639' ? S.world23.seats[key] : null;
    const point = historical ? projectPair211([historical.lon, historical.lat]) : TangHistory.project({lon, lat});
    const label = historical ? {name: historical.name, seat: TangScenarios23.hostCountyName(key) ?? seat} : {name, seat};
    seats.push(landmark211(label, i + sitePoints211.length, point, 'seatInfo211(' + i + ')', 'minor211'));
  });
  const physicalLabels = terrainLabels211.map(([name, lon, lat, type]) => mapLabel211(name,
    TangHistory.project({lon, lat}), type + '-name211', type === 'sea' ? 40 : 30, type === 'sea' ? .8 : 2.2));

  $('atlas-overlays211').innerHTML = overlay211('realms',
    '<g clip-path="url(#physical-land211)">' + (legacyBoundaries
      ? '<path class="tang-realm211" d="' + tangPath211 + '"/>' : '') +
    '<g clip-path="url(#outside-tang211)">' + foreignFills.join('') + '</g>' + enclaves.join('') +
    occupation.join('') + '</g>' +
    mapLabel211('大唐', projectPair211(Frontiers211.tangLabel), 'tang-name211', 100, .75) + foreignLabels.join('')) +
    overlay211('districts', '<g clip-path="url(#physical-land211)">' + districts.join('') + '</g>' + historicalMarks23()) +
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

function mapViewport211({rect, inverse}) {
  const top = new DOMPoint(rect.left, rect.top).matrixTransform(inverse);
  const bottom = new DOMPoint(rect.right, rect.bottom).matrixTransform(inverse);
  return {left: top.x, top: top.y, right: bottom.x, bottom: bottom.y};
}

function visibleRect211(position) {
  const bounds = mapViewport211(position);
  return {left: (bounds.left - dx) / scale, top: (bounds.top - dy) / scale,
    right: (bounds.right - dx) / scale, bottom: (bounds.bottom - dy) / scale};
}

function syncTiles211(visible) {
  const {pixelWidth, pixelHeight, tileSize} = AsiaRelief211;
  const colWidth = tileSize * worldWidth211 / pixelWidth;
  const rowHeight = tileSize * worldHeight211 / pixelHeight;
  const cols = Math.ceil(pixelWidth / tileSize);
  const rows = Math.ceil(pixelHeight / tileSize);
  const bounds = scale >= 1.85 && layerState211.terrain && preferences.detail !== 'low'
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
    const gesture = mapGesture211?.dragged ? mapGesture211 : null;
    const position = gesture?.position ?? positionRect211();
    if (!position) return;
    world211.setAttribute('transform', 'translate(' + dx + ' ' + dy + ') scale(' + scale + ')');
    if (gesture) return;
    const visible = visibleRect211(position);
    syncMinimap211(visible);
    updateGeography23();
    syncTiles211(visible);
    arrangeMapLabels211(position);
  });
};

function saveView21() {
  if (!S?.sim21) return;
  S.sim21.view = {scale, dx, dy, layers: {...layerState211}};
  clearTimeout(saveCameraTimer211);
  saveCameraTimer211 = setTimeout(() => save(false), 280);
}

function setCamera211(zoomLevel, x, y, persist = true, bounds = null) {
  scale = clamp(zoomLevel, 1, 13);
  if (!bounds) {
    const position = positionRect211();
    bounds = position && mapViewport211(position);
  }
  if (bounds) {
    // A sliced viewBox already clips part of the atlas. Allow that area to move into view,
    // with a small bounded margin even when the full map fits on one axis.
    const marginX = (bounds.right - bounds.left) * .08;
    const marginY = (bounds.bottom - bounds.top) * .08;
    dx = clamp(x, bounds.right - worldWidth211 * scale - marginX, bounds.left + marginX);
    dy = clamp(y, bounds.bottom - worldHeight211 * scale - marginY, bounds.top + marginY);
  } else {
    dx = clamp(x, worldWidth211 * (1 - scale), 0);
    dy = clamp(y, worldHeight211 * (1 - scale), 0);
  }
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
  for (const group of world211.querySelectorAll('[data-atlas-layer="' + input.value + '"]')) {
    group.style.display = input.checked ? '' : 'none';
  }
  transform();
  saveView21();
});

function zoomAt21(k, x, y, followX = x, followY = y, persist = true, bounds = null) {
  const next = clamp(scale * k, 1, 13);
  setCamera211(next, followX - (x - dx) * next / scale, followY - (y - dy) * next / scale, persist, bounds);
}
zoom = function (factor) { zoomAt21(factor, worldWidth211 / 2, worldHeight211 / 2); };

function svgPoint211(event, surface = svg) {
  return new DOMPoint(event.clientX, event.clientY).matrixTransform(surface.getScreenCTM().inverse());
}
let mapGesture211;
let mousePointer211 = null;
let suppressMapClick211 = false;
const mapTapSlop211 = 5;
const mapTapDuration211 = 550;
const mapTouchOptions211 = {capture: true, passive: false};
const nativeMap211 = typeof window.NativeGame?.supportsNativeMapTouch === 'function';
const nativeMapContacts211 = new Set();

if (nativeMap211) {
  const overlays = [...mapSurface211.parentElement.children].filter(element => element !== mapSurface211);
  const warringSurface = $('warring-surface');
  const warringOverlays = warringSurface ? [...warringSurface.parentElement.children].filter(
    element => element !== warringSurface) : [];
  let scheduled = false;
  let sent;
  const dialogObservers = new WeakSet();
  const layout = new MutationObserver(scheduleMapTouchRegions);
  const resize = new ResizeObserver(scheduleMapTouchRegions);
  for (const element of [mapSurface211, ...overlays]) resize.observe(element);
  for (const element of [$('game'), mapSurface211, ...overlays]) {
    layout.observe(element, {attributes: true, attributeFilter: ['hidden', 'inert', 'class', 'style']});
  }
  if (warringSurface) {
    for (const element of [warringSurface, ...warringOverlays]) resize.observe(element);
    for (const element of [$('warring-screen'), ...warringOverlays]) {
      layout.observe(element, {attributes: true, attributeFilter: ['hidden', 'inert', 'class', 'style']});
    }
  }
  layout.observe(document.body, {childList: true});
  window.addEventListener('resize', scheduleMapTouchRegions);
  scheduleMapTouchRegions();

  function scheduleMapTouchRegions() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      const dialogs = [...document.querySelectorAll('dialog')];
      for (const dialog of dialogs) {
        if (dialogObservers.has(dialog)) continue;
        dialogObservers.add(dialog);
        layout.observe(dialog, {attributes: true, attributeFilter: ['open']});
      }
      const bounds = element => {
        const rect = element.getBoundingClientRect();
        if (!rect.width || !rect.height) return null;
        return [rect.left / innerWidth, rect.top / innerHeight,
          rect.right / innerWidth, rect.bottom / innerHeight].map(value => clamp(value, 0, 1));
      };
      const warringMap = warringSurface && bounds(warringSurface);
      const map = warringMap || bounds(mapSurface211);
      const regions = map && !dialogs.some(dialog => dialog.open) ? [map, ...(warringMap ? warringOverlays : overlays)
        .filter(element => !element.hidden && !element.inert && getComputedStyle(element).pointerEvents !== 'none')
        .map(bounds).filter(Boolean)] : [];
      const json = JSON.stringify(regions);
      if (json !== sent) {
        window.NativeGame.setMapTouchRegions(json);
        sent = json;
      }
    });
  }
}

function mapContact211(contact, id) {
  return {id, x: contact.clientX, y: contact.clientY};
}

function beginMapGesture211(points, target = null, start = performance.now()) {
  const position = positionRect211();
  if (!position) return;
  mapGesture211 = {points, target, position, bounds: mapViewport211(position), start, dragged: points.length > 1};
  moved = mapGesture211.dragged;
  suppressMapClick211 = false;
}

function updateMapGesture211(points) {
  const gesture = mapGesture211;
  const last = gesture.points;
  if (points.length !== last.length || points.some((point, i) => point.id !== last[i].id)) {
    // A finger joined or lifted. Keep the current camera and use the remaining contacts
    // as the new reference so the map does not jump between drag and pinch.
    gesture.points = points;
    gesture.dragged = moved = true;
    return;
  }

  const [first, second] = points;
  if (!gesture.dragged && Math.hypot(first.x - last[0].x, first.y - last[0].y) < mapTapSlop211) return;
  gesture.dragged = moved = true;
  const toMap = point => new DOMPoint(point.x, point.y).matrixTransform(gesture.position.inverse);
  const from = toMap(last[0]);
  const to = toMap(first);
  if (second) {
    const oldOther = toMap(last[1]);
    const newOther = toMap(second);
    const oldDistance = Math.hypot(from.x - oldOther.x, from.y - oldOther.y);
    const newDistance = Math.hypot(to.x - newOther.x, to.y - newOther.y);
    if (oldDistance > .5 && newDistance > .5) {
      zoomAt21(newDistance / oldDistance, (from.x + oldOther.x) / 2, (from.y + oldOther.y) / 2,
        (to.x + newOther.x) / 2, (to.y + newOther.y) / 2, false, gesture.bounds);
    }
  } else {
    setCamera211(scale, dx + to.x - from.x, dy + to.y - from.y, false, gesture.bounds);
  }
  gesture.points = points;
}

function finishMapGesture211() {
  const gesture = mapGesture211;
  if (!gesture) return;
  mapGesture211 = null;
  moved = false;
  if (gesture.dragged) {
    saveView21();
    transform();
  }
  return gesture;
}

function mapTouches211(event) {
  return Array.from(event.touches)
    .filter(touch => mapSurface211.contains(touch.target))
    .slice(0, 2).map(touch => mapContact211(touch, touch.identifier))
    .sort((a, b) => a.id - b.id);
}

function mapTapTarget211(element) {
  const target = element?.closest('[onclick]');
  return target && svg.contains(target) ? target : null;
}

function endMapTouch211(end, time = performance.now()) {
  const {target, start, dragged, points: [first]} = finishMapGesture211();
  if (dragged || !target || !first || !end || time - start > mapTapDuration211) return;
  if (Math.hypot(end.x - first.x, end.y - first.y) >= mapTapSlop211) return;
  if (mapTapTarget211(document.elementFromPoint(end.x, end.y)) !== target) return;
  target.dispatchEvent(new MouseEvent('click', {bubbles: true, cancelable: true,
    clientX: end.x, clientY: end.y, detail: 1}));
}

// Android forwards MotionEvents before Chromium can take over part of a gesture.
// Hit-test the initial contact in the DOM to leave sidebars and dialogs interactive.
if (nativeMap211) window.receiveNativeMapTouch = (action, id, time, width, height, rawPoints) => {
  if (typeof WarringMapView !== 'undefined' && WarringMapView.receiveNativeTouch(action, id, time, width, height, rawPoints)) return;
  const down = action === 0;
  const joined = action === 5;
  const lifted = action === 1 || action === 6;
  if (action === 3 || down) {
    nativeMapContacts211.clear();
    if (mousePointer211 === null) finishMapGesture211();
    if (!down) return;
  }
  if (mousePointer211 !== null) return;
  const points = rawPoints.map(([id, x, y]) => ({id, x: x * innerWidth / width, y: y * innerHeight / height}));
  const changed = points.find(point => point.id === id);
  if ((down || joined) && changed) {
    const element = document.elementFromPoint(changed.x, changed.y);
    if (!mapSurface211.contains(element) || joined && !mapGesture211) return;
    nativeMapContacts211.add(id);
    if (!mapGesture211) beginMapGesture211([changed], mapTapTarget211(element), time);
  }
  if (!mapGesture211) return;
  const contacts = () => points.filter(point => nativeMapContacts211.has(point.id))
    .sort((a, b) => a.id - b.id).slice(0, 2);
  const active = contacts();
  if (active.length) updateMapGesture211(active);
  if (lifted && nativeMapContacts211.delete(id)) {
    const remaining = contacts();
    if (remaining.length) updateMapGesture211(remaining);
    else endMapTouch211(changed, time);
  }
};

// Browsers get one touch stream on the HTML surface. Disable their synthesized
// clicks on the map, which would otherwise compete with the short-tap action.
mapSurface211.addEventListener('touchstart', event => {
  if (nativeMap211) {
    event.preventDefault();
    return;
  }
  const points = mapTouches211(event);
  if (!points.length || mousePointer211 !== null) return;
  event.preventDefault();
  if (!mapGesture211) beginMapGesture211(points, mapTapTarget211(event.target));
  else updateMapGesture211(points);
}, mapTouchOptions211);

mapSurface211.addEventListener('touchmove', event => {
  if (nativeMap211 || !mapGesture211 || mousePointer211 !== null) return;
  event.preventDefault();
  const points = mapTouches211(event);
  if (points.length) updateMapGesture211(points);
}, mapTouchOptions211);

mapSurface211.addEventListener('touchend', event => {
  if (nativeMap211 || !mapGesture211 || mousePointer211 !== null) return;
  event.preventDefault();
  const points = mapTouches211(event);
  if (points.length) {
    updateMapGesture211(points);
    return;
  }
  const id = mapGesture211.points[0].id;
  const end = Array.from(event.changedTouches).find(touch => touch.identifier === id);
  endMapTouch211(end && mapContact211(end, id));
}, mapTouchOptions211);

mapSurface211.addEventListener('touchcancel', () => {
  if (!nativeMap211 && mousePointer211 === null) finishMapGesture211();
}, mapTouchOptions211);

mapSurface211.addEventListener('pointerdown', event => {
  if (event.pointerType === 'touch' || event.button !== 0 || mapGesture211) return;
  beginMapGesture211([mapContact211(event, event.pointerId)]);
  if (mapGesture211) mousePointer211 = event.pointerId;
});

window.addEventListener('pointermove', event => {
  if (event.pointerId !== mousePointer211) return;
  updateMapGesture211([mapContact211(event, event.pointerId)]);
  if (mapGesture211.dragged && !mapSurface211.hasPointerCapture(event.pointerId)) {
    mapSurface211.setPointerCapture(event.pointerId);
  }
});

function endMapPointer211(event) {
  if (event.pointerId !== mousePointer211) return;
  mousePointer211 = null;
  suppressMapClick211 = Boolean(finishMapGesture211()?.dragged);
}
window.addEventListener('pointerup', endMapPointer211);
window.addEventListener('pointercancel', endMapPointer211);
mapSurface211.addEventListener('lostpointercapture', event => {
  if (event.target === mapSurface211) endMapPointer211(event);
});

function resetMapGesture211() {
  mousePointer211 = null;
  nativeMapContacts211.clear();
  finishMapGesture211();
}
window.addEventListener('blur', resetMapGesture211);
window.addEventListener('resize', resetMapGesture211);

mapSurface211.addEventListener('click', event => {
  const nativeTap = nativeMap211 && event.isTrusted
    && (event.pointerType === 'touch' || event.sourceCapabilities?.firesTouchEvents);
  if ((!suppressMapClick211 && !nativeTap) || event.detail === 0) return;
  suppressMapClick211 = false;
  event.stopImmediatePropagation();
  event.preventDefault();
}, true);
svg.addEventListener('contextmenu', event => event.preventDefault());
svg.addEventListener('dragstart', event => event.preventDefault());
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
  const historicalKey = TangScenarios23.seatForPlace(i, S.scenario.id);
  if (S.scenario.id === 'tang-639' && S.world23.seats[historicalKey]) {
    openSeat23(historicalKey);
    return;
  }
  const site = TangHistory.places[i];
  panel(site.name, table([['州治或节点', esc(site.seat)], ['地理', esc(site.terrain)],
    ['经纬度参考', site.lon + '，' + site.lat]]) + '<p class="muted">' + esc(TangHistory.siteNotes[i] ||
    '地名见史籍，点位取今地换算。疆域为推定。') + '</p><button onclick="showSources21()">查看史料</button>' +
    historicalDivisionLink23(i));
}

function seatInfo211(i) {
  if (moved) return;
  const [name, seat, lon, lat, source, region] = Frontiers211.seats[i];
  const historicalKey = TangScenarios23.seatForFrontier(name, S.scenario?.id);
  if (S.scenario?.id === 'tang-639' && S.world23.districts[historicalKey]) {
    openSeat23(historicalKey);
    return;
  }
  const [title, url] = TangHistory.sources[source];
  panel(name + ' · ' + seat, table([['朝代', '唐'], ['治所近似坐标', lon + '，' + lat],
    ['模拟管辖区', esc(S.regions[region].name)]]) + '<p class="muted">州治沿革据地理志。精确界线与具体改名日仍待考。</p>' +
    '<p><a data-history-reference21 href="' + url + '" target="_blank" rel="noopener noreferrer">' + esc(title) +
    '</a></p><button onclick="selectRegion211(' + region + ')">定位模拟辖区</button>' +
    divisionRecordLink23(TangScenarios23.seatForFrontier(name)));
}
