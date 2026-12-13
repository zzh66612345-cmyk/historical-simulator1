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
  const tier = TangWorld23.level(scale);
  const late = S?.scenario?.id === 'tang-639';
  $('map').dataset.zoomTier = tier;
  const coverage = tier + (late ? ' · 史料治所 · 界线待考' : ' · 旧图范围为推演 · 已录治所');
  const caption = late ? '639年剧本 · 经营区域为推演，历史界线待考 · Natural Earth'
    : '626年剧本 · 旧图疆域与州界为推演 · Natural Earth';
  if ($('map-coverage23').textContent !== coverage) $('map-coverage23').textContent = coverage;
  if ($('map-caption23').textContent !== caption) $('map-caption23').textContent = caption;
}

function historicalMarks23() {
  const sites = Object.entries(S.world23.seats);
  const existingMarks = new Set(TangHistory.places.map((_, index) => TangScenarios23.seatForPlace(index, S.scenario.id)));
  for (const [name] of Frontiers211.seats) existingMarks.add(TangScenarios23.seatForFrontier(name, S.scenario?.id));
  return sites.filter(([key]) => !existingMarks.has(key)).map(([id, seat]) => {
    const label = atlasName23(id, seat);
    const county = seat.level === '县';
    const country = ['国都', '割据政权治所'].includes(seat.level);
    const [x, y] = projectPair211([seat.lon, seat.lat]);
    const nation = S.world23.nations[seat.military];
    const occupied = seat.sovereign !== seat.military && nation;
    const style = seat.gazetteerRef ? 'seat23 gazetteer-seat23' : 'seat23';
    return '<g class="' + style + '" role="button" aria-label="' + esc(label) + '" data-historical-seat="' + esc(id)
      + '" onclick="openSeat23(this.dataset.historicalSeat)">'
      + '<circle cx="' + x + '" cy="' + y + '" class="' + (occupied ? 'contested23' : '') + '"/>'
      + mapLabel211(label, [x, y], 'city-name211', country ? 83 : 80, county ? 8 : country ? 1.5 : 3.3,
        'data-icon="' + (county ? 6 : 8) + '"') + '</g>';
  }).join('');
}

function atlasName23(id, seat) {
  return S.world23.districts[id]?.name ?? (formerPrefecture23(id, seat) ? seat.name + '旧治' : seat.name);
}

function formerPrefecture23(id, seat) {
  return S.scenario.id === 'tang-639' && seat?.level === '州' && !Object.hasOwn(S.world23.districts, id);
}

function atlasRecordButton23(id, name) {
  return '<button data-site23="' + esc(id) + '" onclick="openSeat23(this.dataset.site23)">' + esc(name) + '</button>';
}

function divisionRecordLink23(id) {
  return id && Object.hasOwn(S.world23.districts, id) ? atlasRecordButton23(id, '查州县名录') : '';
}

function historicalDivisionLink23(place) {
  return divisionRecordLink23(TangScenarios23.seatForPlace(place, S.scenario.id));
}

function atlasSourceLink23(source) {
  return '<p><a data-history-reference21 href="' + esc(source[1]) + '" target="_blank" rel="noopener noreferrer">'
    + esc(source[0]) + '</a></p>';
}

function openSeat23(id) {
  const {seats, nations, districts} = S.world23;
  if (!Object.hasOwn(seats, id) && !Object.hasOwn(districts, id)) return;
  const seat = seats[id];
  const district = districts[seat?.jurisdiction ?? id];
  const seatReference = seat ?? (district?.seatAt ? seats[district.seatAt] : null);
  const retired = formerPrefecture23(id, seat);
  const label = atlasName23(id, seat);
  const parentId = district?.parent;
  const source = TangScenarios23.sources[seat?.gazetteerRef ? district?.source ?? seat.source : seat?.source ?? district?.source];
  const locationSource = seat?.gazetteerRef
    ? ['TGAZ 坐标出处 · ' + seat.gazetteerRef, 'https://tgaz.fudan.edu.cn/tgaz/placename/' + seat.gazetteerRef]
    : TangScenarios23.sources[seat?.locationSource];
  const owner = key => nations[key]?.name ?? '未定';
  const administration = district?.localCommunity && district.administrator === null
    ? '羁縻 · ' + district.localCommunity + '自理' : owner(district?.administrator);
  const note = retired ? '原建制已在本局撤并。此点保留原治所位置，现辖按本局记录显示。'
    : id === 'taiwan' ? '此处使用现代地理名称定位，开局无据可划为唐直属领土。地方政治归属尚未复原。'
    : district?.note ?? seat?.note ?? '已录治所采用现代经纬度约定位。各项归属按本局地图资料显示。';
  const locate = seatReference ? '<button data-site23="' + esc(seat ? id : district.seatAt)
    + '" onclick="locateSeat23(this.dataset.site23)">' + (seat ? '定位治所' : '定位参考地') + '</button>' : '';
  const children = Object.entries(districts).filter(([, row]) => row.parent === id);
  const commandingOffices = Object.entries(districts).filter(([, row]) => row.commandedDistricts?.includes(id));
  const commanded = districts[id]?.commandedDistricts ?? [];
  const linkId = retired ? seat.jurisdiction : parentId;
  const linkLabel = retired ? '查现辖 · ' : '查上级 · ';
  const hierarchy = '<div class="atlas-seats23">' + (linkId ? atlasRecordButton23(linkId, linkLabel + districts[linkId].name) : '')
    + (children.length ? '<h3>已录下辖 (' + children.length + ')</h3>' : '')
    + children.map(([key, row]) => atlasRecordButton23(key, row.name)).join('') + '</div>';
  const commandLinks = '<div class="atlas-seats23">'
    + (commanded.length ? '<h3>所督州 (' + commanded.length + ')</h3>' : '')
    + commanded.map(key => atlasRecordButton23(key, districts[key].name)).join('')
    + commandingOffices.map(([key, row]) => atlasRecordButton23(key, '督州关系 · ' + row.name)).join('') + '</div>';
  const holder = seat ? [
    ['政治归属', esc(owner(seat.sovereign))], ['军事控制', esc(owner(seat.military))]
  ] : [];
  const faction = seat?.locationSource ? S.foreign.findIndex(row => row.active !== false && row.name === owner(seat.sovereign)) : -1;
  const factionLink = faction < 0 ? '' : '<button onclick="nation(' + faction + ')">查所属势力</button>';
  const seatLocation = seatReference ? seatReference.lat.toFixed(2) + '°N，' + seatReference.lon.toFixed(2) + '°E'
    : '未核定，暂不标图';
  panel(label, table([
    ['分类', retired ? '旧治参考点' : esc(seat?.level ?? district.level)],
    [retired ? '现辖州县' : '记载上级', esc((retired ? district : districts[parentId])?.name ?? '未录')],
    ...(district?.area ? [['开局十道框架', esc(district.area)]] : []), ...holder,
    ['行政管理', esc(administration)], ['定位可信度', esc(seatReference?.confidence ?? district.confidence)],
    ...(seat || !seatReference ? [['治所坐标', seatLocation]] : [
      ['治所参考', esc(districts[district.seatAt]?.name ?? seatReference.name) + ' · ' + seatLocation]
    ])
  ]) + '<p class="muted">' + esc(note) + '</p>' + locate + factionLink + hierarchy + commandLinks
    + (source ? atlasSourceLink23(source) : '') + (locationSource ? atlasSourceLink23(locationSource) : ''));
  $('panel').scrollTop = 0;
}

function locateSeat23(id) {
  if (!Object.hasOwn(S.world23.seats, id)) return;
  const seat = S.world23.seats[id];
  $('panel').hidden = true;
  const detail = S.scenario.id === 'tang-639' && TangScenarios23.hostCountyName(id);
  center211(...projectPair211([seat.lon, seat.lat]), seat.level === '县' ? 9 : detail ? 8 : 5);
}

function filterHistoricalAtlas23() {
  const search = $('atlas-search23').value.trim();
  for (const button of $('atlas-catalog23').querySelectorAll('button')) {
    button.hidden = !button.textContent.includes(search);
  }
}

function historyAtlasIndex23() {
  const scenario = TangScenarios23.get(S.scenario.id);
  const {seats, districts} = S.world23;
  const located = Object.entries(seats).map(([id, seat]) => atlasRecordButton23(id, atlasName23(id, seat)));
  const unlocated = Object.entries(districts).filter(([id]) => !Object.hasOwn(seats, id))
    .map(([id, row]) => atlasRecordButton23(id, row.name));
  panel('剧本地图资料', '<p>' + esc(scenario.name + ' · ' + S.scenario.dataVersion) + '</p><p class="muted">'
    + esc(scenario.note) + ' 治所、县界与州县隶属分别核对。</p>'
    + '<label class="atlas-search23">筛选地名 <input id="atlas-search23" oninput="filterHistoricalAtlas23()"></label>'
    + '<div id="atlas-catalog23" class="atlas-seats23"><h3>地图治所 (' + located.length + ')</h3>' + located.join('')
    + (unlocated.length ? '<h3>已录行政建制 (' + unlocated.length + ')</h3>' + unlocated.join('') : '') + '</div>');
}
