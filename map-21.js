'use strict';

const mapModes21 = ['政治地图', '行政地图', '军事地图', '地形地图', '经济地图', '人口地图',
  '农业地图', '交通地图', '灾害地图', '外交地图'];
$('mode').innerHTML = mapModes21.map(mode => '<option>' + mode + '</option>').join('');
const projected21 = TangHistory.places.map(TangHistory.project).map(point => point.map(value => Math.round(value * 100) / 100));
const frontierMarkup21 = '<polyline class="frontier21" points="' + TangHistory.frontier.map(([lon, lat]) =>
  TangHistory.project({lon, lat}).map(value => value.toFixed(1)).join(',')).join(' ') + '"/>';
const roadsMarkup21 = TangHistory.roads.map(road => '<polyline points="'
  + road.stops.map(id => projected21[id].join(',')).join(' ') + '"><title>' + road.name + '（拟合）</title></polyline>').join('');
const waterMarkup21 = '<g class="map-water21" pointer-events="none">' + atlas.water.map(([name, points]) =>
  '<path d="' + riverCurve15(points) + '"/><text class="map-label21 river21" data-weight="4" x="'
  + points[1][0] + '" y="' + (points[1][1] - 1) + '">' + esc(name) + '</text>').join('')
  + atlas.lakes.map(([name, x, y, rx, ry]) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry
    + '"/><text class="map-label21 river21" data-weight="3" x="' + x + '" y="' + y + '">' + esc(name) + '</text>').join('') + '</g>';

const terrainColors21 = {干旱: '#bf9e69', 温带: '#b5b887', 寒冷: '#b1ac9b', 湿润: '#9ead84', 岭南: '#7d9c7b'};
const shade21 = (value, upper, hue) => 'hsl(' + hue + ' 35% ' + (78 - clamp(value / upper, 0, 1) * 36) + '%)';

function mapFill21(i, mode) {
  const region = S.regions[i];
  const nation = S.foreign[i - S.regions.length];
  if (!region) {
    if (mode === '外交地图') return shade21((nation?.relation ?? 0) + 100, 200, nation?.relation < 0 ? 14 : 142);
    if (mode === '政治地图') return ['#aba58e', '#aa957f', '#a5a686', '#a59b96', '#bca579'][Math.floor((i - 12) / 3) % 5];
    return '#b2a98d';
  }
  const local = region.local21;
  switch (mode) {
    case '行政地图': return shade21(local.registries, 1, 105);
    case '军事地图': return shade21(region.army, 22000, 22);
    case '地形地图': return terrainColors21[TangHistory.places[i].climate];
    case '经济地图': return shade21(local.income + local.trade + local.mining, 26000, 43);
    case '人口地图': return shade21(region.pop, 670000, 89);
    case '农业地图': return shade21(local.agriculture || region.land / 10, 140000, 113);
    case '交通地图': return shade21(local.road, 6, 35);
    case '灾害地图': return region.disaster ? '#ab5e49' : shade21(region.order, 100, 115);
    case '外交地图': return '#bdc490';
    default: return region.occupier ? '#a4775f' : '#adb984';
  }
}

function locationMarkup21(mode) {
  let html = '<g class="map-sites21">';
  for (const site of TangHistory.places) {
    if (!site.simulated && !['行政地图', '交通地图', '地形地图'].includes(mode) && site.id !== 28) continue;
    const [x, y] = projected21[site.id];
    const target = site.simulated ? 'region(' + site.id + ')' : 'siteInfo21(' + site.id + ')';
    const label = site.simulated && mode === '行政地图' ? site.name : site.seat === '位置约略' ? site.name : site.seat;
    html += '<g onclick="' + target + '"><circle cx="' + x + '" cy="' + y + '" r="' + (site.simulated ? 2.4 : 1.7)
      + '"/><text class="map-label21" text-anchor="middle" data-weight="' + (site.id === 1 ? 12 : site.simulated ? 9 : 5)
      + '" x="' + x + '" y="' + (y - 4) + '">' + esc(label) + '</text></g>';
  }
  return html + '</g>';
}

function armyMarkup21() {
  let output = '';
  for (let i = 0; i < S.armies.length; i++) {
    const unit = S.armies[i];
    const [x, y] = TangSimulation.position(unit);
    if (unit.to !== null) {
      const route = TangSimulation.cachedRoute(unit.at, unit.to);
      output += '<polyline class="march-road21" points="' + [route.legs[0].from, ...route.legs.map(leg => leg.to)]
        .map(id => projected21[id].join(',')).join(' ') + '"/>';
    }
    output += '<g class="army-pin21" transform="translate(' + (x + 6) + ' ' + (y - 9) + ')" onclick="army(' + i
      + ')"><rect x="-7" y="-5" width="14" height="10" rx="2" fill="' + (selectedArmy === i ? '#883925' : '#30332a')
      + '"/><text y="2" text-anchor="middle">' + (unit.size / 1000).toFixed(1) + 'k</text></g>';
  }
  return output;
}

function siteInfo21(i) {
  if (moved) return;
  const place = TangHistory.places[i];
  panel(place.name, table([['州治或节点', esc(place.seat)], ['地理', esc(place.terrain)], ['经纬度参考', place.lon + '，' + place.lat]])
    + '<p class="muted">' + esc(TangHistory.siteNotes[i] || '史籍地名为参考，坐标为后世地图换算。作为驿道或行政标注使用。')
    + '</p><button onclick="showSources21()">查看史料</button>');
}

draw = function () {
  if (!S?.sim21) return;
  const mode = $('mode').value;
  const sparse = preferences.detail === 'low';
  const parts = ['<defs><pattern id="disaster21" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 6L6 0" stroke="#7f372e" stroke-width="1.2"/></pattern>'
    + '<clipPath id="coast21"><path d="' + atlas.land + '"/></clipPath></defs><path class="coast-fill21" d="' + atlas.land + '"/>',
    '<g clip-path="url(#coast21)">'];
  for (let i = 0; i < atlas.cells.length; i++) {
    const region = S.regions[i];
    const nation = S.foreign[i - S.regions.length];
    const action = region ? 'region(' + i + ')' : 'nation(' + (i - S.regions.length) + ')';
    parts.push('<path class="atlasarea area21" onclick="' + action + '" d="' + atlas.cells[i] + '" fill="' + mapFill21(i, mode) + '"/>');
    if (region?.occupier || mode === '灾害地图' && region?.disaster) {
      parts.push('<path pointer-events="none" d="' + atlas.cells[i] + '" fill="url(#disaster21)"/>');
    }
    if (nation && (!sparse || i < 25) && ['政治地图', '外交地图', '军事地图'].includes(mode)) {
      const [x, y] = atlas.points[i];
      parts.push('<text class="map-label21 realm-label21" data-weight="' + (i < 25 ? 7 : 4) + '" x="' + x + '" y="'
        + y + '" text-anchor="middle">' + esc(nation.name) + '</text>');
    }
  }
  const showRoads = ['交通地图', '军事地图', '行政地图'].includes(mode);
  if (mode === '政治地图') parts.push(frontierMarkup21);
  parts.push('</g>', sparse ? '' : waterMarkup21, showRoads ? '<g class="roads21">' + roadsMarkup21 + '</g>' : '',
    locationMarkup21(mode), armyMarkup21());
  $('world').innerHTML = parts.join('');
  labelNodes21 = null;
  armyPins21 = S.armies.map(unit => {
    const [x, y] = TangSimulation.position(unit);
    return [x + 6, y - 9];
  });
  transform();
};

let labelNodes21;
let armyPins21 = [];
let frame21 = 0;
let saveViewTimer21;
function placeLabels21() {
  if (!labelNodes21) {
    labelNodes21 = Array.from($('world').querySelectorAll('.map-label21')).map(node => ({node,
      x: Number(node.getAttribute('x')), y: Number(node.getAttribute('y')), length: node.textContent.length,
      weight: Number(node.dataset.weight)})).sort((a, b) => b.weight - a.weight);
  }
  const bounds = svg.getBoundingClientRect();
  const factor = Math.min(bounds.width / 950, bounds.height / 530);
  const unitSize = scale * factor;
  const screenX = x => (x * scale + dx) * factor + (bounds.width - factor * 950) / 2;
  const screenY = y => (y * scale + dy) * factor + (bounds.height - factor * 530) / 2;
  const occupied = armyPins21.map(([x, y]) => [screenX(x) - 8 * unitSize, screenY(y) - 6 * unitSize,
    screenX(x) + 8 * unitSize, screenY(y) + 6 * unitSize]);
  for (const label of labelNodes21) {
    const x = screenX(label.x), y = screenY(label.y);
    const w = label.length * (label.weight >= 7 ? 10 : 8) + 9;
    let placement = null;
    if (x > 0 && x < bounds.width && (label.weight >= 7 || scale >= 2.05 || $('mode').value === '交通地图')) {
      for (const offset of [0, -13, 13, -25]) {
        const line = y + offset;
        const box = [x - w / 2, line - 10, x + w / 2, line + 5];
        if (line < 8 || line > bounds.height - 4 || occupied.some(old =>
          box[0] < old[2] && box[2] > old[0] && box[1] < old[3] && box[3] > old[1])) continue;
        placement = offset;
        occupied.push(box);
        break;
      }
    }
    label.node.style.visibility = placement === null ? 'hidden' : 'visible';
    label.node.style.fontSize = (label.weight >= 7 ? 11 : 9) / Math.max(.25, unitSize) + 'px';
    label.node.setAttribute('dy', (placement ?? 0) / Math.max(.25, unitSize));
  }
}

function saveView21() {
  if (!S?.sim21) return;
  S.sim21.view = {scale, dx, dy, layer: $('mode').value};
  clearTimeout(saveViewTimer21);
  saveViewTimer21 = setTimeout(() => save(false), 280);
}

transform = function () {
  if (frame21) return;
  frame21 = requestAnimationFrame(() => {
    frame21 = 0;
    $('world').setAttribute('transform', 'translate(' + dx + ' ' + dy + ') scale(' + scale + ')');
    placeLabels21();
  });
};

function snapView21(zoomLevel, x, y, remember = true) {
  scale = zoomLevel;
  dx = x;
  dy = y;
  transform();
  if (remember) saveView21();
}
fitTang = resetView = function () {
  const [x, y] = projected21[1];
  snapView21(3.05, 475 - x * 3.05, 265 - y * 3.05);
};
asiaView = function () { snapView21(1, 0, 0); };

function restoreMap21() {
  const view = S.sim21.view;
  if (view && Number.isFinite(view.scale) && Number.isFinite(view.dx) && Number.isFinite(view.dy)) {
    if (mapModes21.includes(view.layer)) $('mode').value = view.layer;
    snapView21(clamp(view.scale, .75, 12), clamp(view.dx, -11000, 850), clamp(view.dy, -6200, 500), false);
  } else {
    $('mode').value = '政治地图';
    const [x, y] = projected21[1];
    snapView21(3.05, 475 - x * 3.05, 265 - y * 3.05, false);
  }
}
function zoomAt21(k, x, y) {
  const old = scale;
  scale = clamp(scale * k, .75, 12);
  dx = x - (x - dx) * scale / old;
  dy = y - (y - dy) * scale / old;
  transform();
  saveView21();
}
zoom = function (k) { zoomAt21(k, 475, 265); };

const pointers21 = new Map();
function pointerPoint21(event) {
  return new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.getScreenCTM().inverse());
}

svg.addEventListener('pointerdown', event => {
  if (event.button > 0) return;
  const point = pointerPoint21(event);
  if (!pointers21.size) moved = false;
  pointers21.set(event.pointerId, {start: point, point});
});
svg.addEventListener('pointermove', event => {
  const pointer = pointers21.get(event.pointerId);
  if (!pointer) return;
  const point = pointerPoint21(event);
  const previous = pointer.point;
  pointer.point = point;
  if (pointers21.size >= 2) {
    const other = Array.from(pointers21.values()).find(value => value !== pointer).point;
    const oldLength = Math.hypot(previous.x - other.x, previous.y - other.y);
    const newLength = Math.hypot(point.x - other.x, point.y - other.y);
    if (oldLength > 0) zoomAt21(newLength / oldLength, (point.x + other.x) / 2, (point.y + other.y) / 2);
    dx += (point.x - previous.x) / 2;
    dy += (point.y - previous.y) / 2;
    moved = true;
  } else {
    if (!moved && Math.hypot(point.x - pointer.start.x, point.y - pointer.start.y) < 3) return;
    dx += point.x - previous.x;
    dy += point.y - previous.y;
    moved = true;
  }
  if (!svg.hasPointerCapture(event.pointerId)) svg.setPointerCapture(event.pointerId);
  transform();
  saveView21();
});
for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) svg.addEventListener(name, event => {
  pointers21.delete(event.pointerId);
  if (!pointers21.size) setTimeout(() => { if (!pointers21.size) moved = false; }, 160);
});
svg.addEventListener('wheel', event => {
  event.preventDefault();
  const point = pointerPoint21(event);
  zoomAt21(Math.exp(clamp(-event.deltaY * 0.0015, -.28, .28)), point.x, point.y);
}, {passive: false});
$('mode').addEventListener('change', saveView21);
window.addEventListener('resize', transform);
document.querySelector('.mapnote').textContent = '626 年州治与势力示意 · 国界及驿道为近似复原';
