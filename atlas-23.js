'use strict';

const atlasPathCache23 = new Map();

function geographyMarkup23(detail) {
  if (atlasPathCache23.has(detail)) return atlasPathCache23.get(detail);
  const physical = TangWorld23.geography;
  const land = physical.land.filter(([, rings]) => detail || rings[0].length >= 40)
    .map(([, rings, overview]) => TangWorld23.path(detail ? rings : overview, projectPair211)).join('');
  const lakes = physical.lakes.filter(([, rank]) => detail || rank <= 3)
    .map(([, , rings]) => TangWorld23.path(rings, projectPair211)).join('');
  const rivers = physical.rivers.filter(([, rank]) => detail || rank <= 4)
    .map(([, , line]) => TangWorld23.path([line], projectPair211, false)).join('');
  const markup = '<path class="coasts23" d="' + land + '"/><path class="lakes23" d="' + lakes
    + '"/><path class="rivers23" d="' + rivers + '"/>';
  atlasPathCache23.set(detail, markup);
  return markup;
}

function updateGeography23() {
  const relief = $('relief-background23');
  const tiles = $('relief-tiles211');
  const geographic = $('geography23');
  relief.style.display = layerState211.terrain ? '' : 'none';
  tiles.style.display = relief.style.display;
  geographic.style.display = layerState211.geography ? '' : 'none';
  if (layerState211.geography) {
    const detail = scale >= 3 ? 'local' : 'overview';
    if (geographic.dataset.detail !== detail) {
      geographic.innerHTML = geographyMarkup23(detail === 'local');
      geographic.dataset.detail = detail;
    }
  }
  $('map').dataset.zoomTier = TangWorld23.level(scale);
  $('map-coverage23').textContent = TangWorld23.level(scale) + ' · ' +
    (S?.scenario?.id === 'tang-639' ? '史料治所 · 界线待考' : '旧图范围为推演 · 已录治所');
}

function historicalMarks23() {
  const sites = Object.entries(S.world23.seats);
  return sites.filter(([key]) => key !== 'yong').map(([id, seat]) => {
    const label = S.world23.districts[id]?.name ?? seat.name;
    const county = seat.level === '县';
    const country = ['国都', '割据政权治所'].includes(seat.level);
    const [x, y] = projectPair211([seat.lon, seat.lat]);
    const nation = S.world23.nations[seat.military];
    const occupied = seat.sovereign !== seat.military && nation;
    return '<g class="seat23" role="button" aria-label="' + esc(label) + '" data-historical-seat="' + esc(id)
      + '" onclick="openSeat23(this.dataset.historicalSeat)">'
      + '<circle cx="' + x + '" cy="' + y + '" class="' + (occupied ? 'contested23' : '') + '"/>'
      + mapLabel211(label, [x, y], 'city-name211', country ? 83 : 80, county ? 8 : country ? 1.5 : 3.3,
        'data-icon="' + (county ? 6 : 8) + '"') + '</g>';
  }).join('');
}

function openSeat23(id) {
  if (!Object.hasOwn(S.world23.seats, id)) return;
  const {seats, nations, districts} = S.world23;
  const seat = seats[id];
  const district = districts[seat.jurisdiction];
  const label = districts[id]?.name ?? seat.name;
  const parent = district && districts[district.parent]?.name;
  const source = TangScenarios23.sources[seat.source];
  const owner = key => nations[key]?.name ?? '未定';
  const note = id === 'taiwan' ? '此处使用现代地理名称定位，开局无据可划为唐直属领土。地方政治归属尚未复原。'
    : '治所点位按现代经纬度约定位。可核实的隶属关系随存档记录。';
  const locate = '<button data-site23="' + esc(id) + '" onclick="locateSeat23(this.dataset.site23)">定位治所</button>';
  const parentButton = district?.parent && seats[district.parent] && district.parent !== id
    ? '<button data-site23="' + esc(district.parent) + '" onclick="openSeat23(this.dataset.site23)">查看上级治所</button>' : '';
  panel(label, table([
    ['分类', esc(seat.level)], ['州县隶属', esc(parent ?? district?.name ?? '无已核实上级')],
    ['政治归属', esc(owner(seat.sovereign))], ['军事控制', esc(owner(seat.military))],
    ['行政管理', esc(owner(district?.administrator))], ['定位可信度', esc(seat.confidence)],
    ['治所坐标', seat.lat.toFixed(2) + '°N，' + seat.lon.toFixed(2) + '°E']
  ]) + '<p class="muted">' + note + '</p>' + locate + parentButton + (source
    ? '<p><a data-history-reference21 href="' + source[1] + '" target="_blank" rel="noopener noreferrer">'
      + esc(source[0]) + '</a></p>' : ''));
}

function locateSeat23(id) {
  if (!Object.hasOwn(S.world23.seats, id)) return;
  const seat = S.world23.seats[id];
  $('panel').hidden = true;
  center211(...projectPair211([seat.lon, seat.lat]), seat.level === '县' ? 9 : 5);
}

function historyAtlasIndex23() {
  const scenario = TangScenarios23.get(S.scenario.id);
  panel('剧本地图资料', '<p>' + esc(scenario.name + ' · ' + S.scenario.dataVersion) + '</p><p class="muted">'
    + esc(scenario.note) + ' 已收录治所与地理记名可查，未经核实的精细边界仍待补证。</p>'
    + '<div class="atlas-seats23">' + Object.entries(S.world23.seats).map(([id, seat]) =>
      '<button data-site23="' + esc(id) + '" onclick="openSeat23(this.dataset.site23)">'
        + esc(S.world23.districts[id]?.name ?? seat.name) + '</button>').join('') + '</div>');
}
