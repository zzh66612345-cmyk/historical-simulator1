'use strict';
// Regenerate the acceptance table from the same modules as the application.
const fs = require('node:fs');
const path = require('node:path');
const map = require('../warring-map.js');
const atlas = require('../assets/warring-361/second.js');
const geo = require('../assets/warring-361/landscape.js');
const {countries, cells, sites, regions} = atlas.opening;
const shapes = map.countryRings(atlas,atlas.opening);
const status = {attested:'开局当年见载',continuity:'据早期记载推定延续',disputed:'开局归属有争议'};
const dir = path.resolve(__dirname,'../docs/warring-stage2');
const refs = new Set();
const totals = Array(8).fill(0);
const report = ['# 前361年全国图层统计','',
  '统计按新开局计算。各国疆域均为闭合的游戏复原面。关联名录统计的是地望与建制线索，未确定任何一块的完整史实辖界。参考区仅作地理索引。城邑按落点统计，包含归属不明的重泉。','',
  '|势力|国土面|参考区|可操作区|关联名录|其他推定|城邑点|名录条目|争议条目|',
  '|---|---:|---:|---:|---:|---:|---:|---:|---:|'];
const notes = [];
const rows = [['编号','地区','政治归属','军事控制','行政管理','名录地望','记载类型','时期说明','治所或城邑参考','区内参考经度','区内参考纬度','参考地貌','相邻编号','边界可信度','来源编号']];
for (const [country,profile] of Object.entries(atlas.national.countryProfiles)) {
  const mine = Object.keys(cells).filter(k=>cells[k].sovereign===country);
  const recorded = mine.filter(k=>atlas.districts[k]);
  const records = atlas.administration.filter(r=>r.country===country);
  const points = Object.values(sites).filter(s=>mine.includes(s.cell));
  const divisions = Object.values(atlas.national.divisions).filter(d=>d.country===country);
  const stats = [shapes[country].length,divisions.length,mine.length,recorded.length,
    mine.length-recorded.length,points.length,records.length,records.filter(r=>r.openingStatus==='disputed').length];
  stats.forEach((n,i)=>totals[i]+=n);
  report.push('|'+countries[country].name+'|'+stats.join('|')+'|');
  notes.push('### '+countries[country].name+' · '+profile.core,'',profile.note,
    '', '开局分区包括'+mine.map(k=>regions[k].name).join('、')+'。',
    '',profile.sources.map(r=>'['+atlas.sources[r].title+']('+atlas.sources[r].url+')').join(' · '),'');
  for (const k of mine) {
    const d = atlas.administrationById[atlas.districts[k]?.center], g = atlas.geometry[k], c = cells[k];
    const sources = new Set([...g.evidence.sources,...(d?.sources ?? []),...(d?.placement?.sources ?? [])]);
    for (const id of sources) refs.add(id);
    rows.push([k,regions[k].name,countries[c.sovereign].name,countries[c.controller].name,
      countries[regions[k].administrator].name,d?.name??'',d?.level??'游戏地理单元',status[d?.openingStatus]??'游戏推定',
      points.filter(s=>s.cell===k).map(s=>s.name).join('、'),...g.anchor.map(v=>v.toFixed(5)),geo.classify(g.anchor),
      [...atlas.topology.neighbors[k]].sort().join(' '),'低 · 推定',[...sources].join(' ')]);
  }
}
for (const item of [...geo.features,...atlas.administration,...Object.values(atlas.siteLocations)]) {
  for (const id of item.sources) refs.add(id);
}
const bibliography = {...atlas.sources,...geo.sources};
report.push('|合计|'+totals.join('|')+'|','','[逐区数据表](districts.csv)中坐标为标注锚点，城邑坐标另列在游戏名录。','',
  '## 各国范围及开局依据','',...notes,'## 来源编号与索引','',
  ...[...refs].sort().map(id=>{
    const {title,url}=bibliography[id];
    return '- '+id+'　'+(url?'['+title+']('+url+')':title);
  }),'');
for (const [file,content] of Object.entries({
  'coverage.md':report.join('\n'),
  'districts.csv':'\uFEFF'+rows.map(row=>row.map(v=>'"'+v.replaceAll('"','""')+'"').join(',')).join('\n')+'\n'
})) {
  if (process.argv.includes('--check')) {
    if (fs.readFileSync(path.join(dir,file),'utf8')!==content) throw Error('统计过期 '+file);
  } else fs.writeFileSync(path.join(dir,file),content);
}
console.log(totals);
