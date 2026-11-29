import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
const source=fs.readFileSync('system-master-sync-career-v6.js','utf8');const patch=source.slice(source.indexOf('  function patchHorse('),source.indexOf('  function cloneHorse('));
const c=vm.createContext({});vm.runInContext('function n(v){return Number(v);}\n'+patch+'this.patch=patchHorse;',c);
function row(a,b,t=500){return {no:1,horse_id:'SILK_2026_001',name:'TEST',potential:10,pedigree:5,dream:4,investment:3,total:22,career:{},suitability:{preferred_surfaces:['turf','dirt'],distance_min_m:1400,distance_max_m:2000,growth_type:'持続成長',individual_assessment:{schema_version:'rar-cohort85-source-estimate-v3',no:1,horse_id:'SILK_2026_001',profile_count:1000,sample_counts:{surface:{turf:t,dirt:1000-t},distance:{1600:1000},distance_by_surface:{turf:{1600:t},dirt:{1600:1000-t}}},source_distance_intervals:{turf:a,dirt:b},career1000_execution:{completed_careers:1000}}}};}
let h={};c.patch(h,row({lower_m:1500,upper_m:2000},{lower_m:1100,upper_m:1700}));assert.equal(h.distance,'芝1400〜2000m／ダート〜1800m');assert.equal(h.turf,'○');assert.equal(h.dirt,'○');
h={};c.patch(h,row({lower_m:800,upper_m:1200},{lower_m:1000,upper_m:1400},1000));assert.equal(h.distance,'芝〜1200m');
h={};c.patch(h,row({lower_m:2400,upper_m:3200},{lower_m:1600,upper_m:2400},1000));assert.equal(h.distance,'芝2400m〜');assert.equal(h.total,22);
console.log('SOURCE_CAREER_V3_BOTH_SURFACES_200M_OPEN_ENDPOINTS_AND_SCORES_PASS');

h={};const original=row({lower_m:1400,upper_m:2000},{lower_m:900,upper_m:1500},0);const before=JSON.stringify(original);c.patch(h,original);assert.equal(h.distance,'ダート〜1600m');assert.equal(JSON.stringify(original),before);assert.equal(h.total,22);
h={};c.patch(h,row({lower_m:1400,upper_m:2000},{lower_m:1000,upper_m:1500},0));assert.equal(h.distance,'ダート〜1600m');
h={};c.patch(h,row({lower_m:1200,upper_m:1600},{lower_m:1400,upper_m:2000},1000));assert.equal(h.distance,'芝1200〜1600m');
console.log('JRA1000_LOWER_ENDPOINT_HIDDEN_SPRINT_DISPLAY_AND_RAW_DATA_PRESERVED_PASS');

const html=fs.readFileSync('index.html','utf8');const distribution=html.slice(html.indexOf('function formatSuitabilityDistance('),html.indexOf('function renderCareerEventDetails('));
vm.runInContext('function escapeHTML(v){return String(v);};'+distribution+'this.distribution=renderDistanceDistribution;',c);
const distributionInputs={
  individualAssessment:{profile_count:1000},
  distanceHistogramBySurface:{
    turf:{800:5,900:15,1000:20,1200:30,1201:10,1400:20,1401:40,2300:30,2400:12,2401:20,2900:28},
    dirt:{800:8,1000:22,1400:35,1801:100,2000:175,2001:150,2400:280},
  },
  scoringDistance:'ダート〜1600m',
};
const inputSnapshot=JSON.stringify(distributionInputs);
const output=c.distribution(distributionInputs);
const [turfRows,dirtRows]=output.split('<caption>ダート</caption>');
assert.match(turfRows,/<td>1000〜1200m<\/td><td>70<\/td>/);
assert.match(turfRows,/<td>1201〜1400m<\/td><td>30<\/td>/);
assert.match(turfRows,/<td>1401〜1600m<\/td><td>40<\/td>/);
assert.match(turfRows,/<td>2201〜2400m<\/td><td>42<\/td>/);
assert.match(turfRows,/<td>2400m超（長距離）<\/td><td>48<\/td>/);
assert.match(dirtRows,/<td>1801〜2000m<\/td><td>275<\/td>/);
assert.match(dirtRows,/<td>2000m超（長距離）<\/td><td>430<\/td>/);
assert.doesNotMatch(output,/<td>(800|900|2300|2900)m/);
assert.match(output,/1000m未満の参照値は1000〜1200mに合算/);
assert.match(output,/採点用の代表範囲 ダート 〜1600m/);
assert.doesNotMatch(output,/スプリント/);
assert.doesNotMatch(html,/dCategory|rc34-category/);
assert.equal([...output.matchAll(/<td>(\d+)<\/td>/g)].reduce((total,match)=>total+Number(match[1]),0),1000);
assert.equal(JSON.stringify(distributionInputs),inputSnapshot);
assert.equal(c.distribution({individualAssessment:{},distanceHistogramBySurface:{turf:{1600:0}}}),'');
console.log('SURFACE_DISTANCE_BANDS_PRESERVE_COUNTS_AND_ORIGINAL_BINS_PASS');

let female=row({lower_m:1500,upper_m:2100},{lower_m:1100,upper_m:1700},801);female.sex='牝';female.career.representative_targets=['皐月賞'];h={};c.patch(h,female);assert.equal(h.distance,'芝1400〜2200m');assert.equal(h.targets,'桜花賞・秋華賞');assert.ok(!h.targets.includes('皐月賞'));
let sprinter=row({lower_m:1400,upper_m:1900},{lower_m:1000,upper_m:1500},108);sprinter.sex='牡';sprinter.career.representative_targets=['フェブラリーS'];h={};c.patch(h,sprinter);assert.equal(h.targets,'JBCスプリント');assert.equal(h.distance,'ダート〜1600m');
const perfectFlute = {...sprinter, no:85, horse_id:'SILK_2026_085', suitability:structuredClone(sprinter.suitability)};
const perfectFluteAssessment = perfectFlute.suitability.individual_assessment;
Object.assign(perfectFluteAssessment, {no:85, horse_id:perfectFlute.horse_id});
h = {}; c.patch(h, perfectFlute);
assert.equal(h.distance, 'ダート〜1600m');
assert.equal(h.targets, 'フェブラリーS');
perfectFluteAssessment.source_distance_intervals.dirt.upper_m = 1400;
h = {}; c.patch(h, perfectFlute);
assert.equal(h.distance, 'ダート〜1400m');
assert.equal(h.targets, 'JBCスプリント');
let stayer=row({lower_m:2700,upper_m:3500},{lower_m:1700,upper_m:2500},1000);stayer.sex='牡';stayer.career.representative_targets=['菊花賞'];h={};c.patch(h,stayer);assert.equal(h.distance,'芝2400m〜');assert.equal(h.targets,'菊花賞');
for(let count=0;count<=1000;count++){
  h={};c.patch(h,row({lower_m:1400,upper_m:1800},{lower_m:1200,upper_m:1600},count));
  const grade=n=>n>=600?'◎':n>=401?'○':'△';
  assert.equal(h.turf,grade(count));assert.equal(h.dirt,grade(1000-count));
  if(h.turf==='◎')assert.equal(h.dirt,'△');
  if(h.dirt==='◎')assert.equal(h.turf,'△');
}
const historical=row({lower_m:1400,upper_m:1800},{lower_m:1200,upper_m:1600},391);
Object.assign(historical.suitability.individual_assessment,{
  schema_version:'rar-cohort85-reference-estimate-v2',surface_display:{turf:'○',dirt:'○'},
  surface_display_rule:'RAR_SURFACE_DISPLAY_FROZEN_20261126_V1'
});
const historicalBefore=JSON.stringify(historical);
h={};c.patch(h,historical);assert.equal(h.turf,'△');assert.equal(h.dirt,'◎');
assert.equal(JSON.stringify(historical),historicalBefore);
let conflict=row({lower_m:2700,upper_m:3500},{lower_m:1000,upper_m:1500},1000);conflict.recorded_suitability={distance:'芝2700〜3500m',turf:'◎',dirt:'◎',targets:'フェブラリーS'};h={};c.patch(h,conflict);assert.equal(h.distance,'芝2400m〜');assert.equal(h.turf,'◎');assert.equal(h.dirt,'△');
const worker=fs.readFileSync('sw.js','utf8');const inject=worker.slice(worker.indexOf('const SYSTEM_MASTER_SCRIPT='),worker.indexOf('const RC66_BRAND_CSS='));const cache=vm.createContext({});vm.runInContext(inject+'this.inject=injectSystemMasterSync;',cache);const migrated=cache.inject('<body><script src="./system-master-sync-career-v2.js?v=old"></script></body>');assert.match(migrated,/system-master-sync-career-v6.js/);assert.doesNotMatch(migrated,/career-v2/);assert.equal((migrated.match(/system-master-sync/g)||[]).length,1);
console.log('SURFACE_GRADE_BOUNDARIES_EXISTING_DISTANCE_TARGETS_AND_CACHED_HTML_UPGRADE_PASS');

const display = vm.createContext({});
const helpers = html.slice(html.indexOf('function suitabilityDistanceText('), html.indexOf('function effectiveRegisteredName('));
vm.runInContext(distribution + helpers + 'this.distanceText=suitabilityDistanceText;this.targetsText=suitabilityTargetsText;', display);
const dualSurface = row({lower_m:1400,upper_m:1800},{lower_m:1000,upper_m:1400},445);
const dualHorse = {};
c.patch(dualHorse, dualSurface);
assert.equal(display.distanceText(dualHorse), '芝1400〜1800m\nダート 〜1400m');
assert.equal(display.distanceText({turf:'◯',dirt:'◎',distance:'芝・ダ1400〜1800m'}), '芝1400〜1800m\nダート 1400〜1800m');
assert.equal(display.distanceText({turf:'△',dirt:'◎',distance:'ダート〜1600m'}), 'ダート 〜1600m');
assert.equal(display.distanceText({turf:'△',dirt:'◎',distance:'ダート 1400〜1800m'}), 'ダート 1400〜1800m');
assert.equal(display.targetsText({sex:'牝馬',category:'牝馬クラシック～中距離',distance:'芝1500〜2100m',targets:'皐月賞'}), '桜花賞・秋華賞');
assert.equal(display.targetsText({sex:'牡',category:'クラシック～中距離',distance:'芝1500〜2100m',targets:'皐月賞'}), '皐月賞');

const longFemale = row({lower_m:2700,upper_m:3500},{lower_m:1200,upper_m:1600},1000);
longFemale.sex = '♀';
longFemale.suitability.category = '牝馬クラシック～中長距離';
longFemale.career.representative_targets = ['菊花賞'];
const longHorse = {};
c.patch(longHorse, longFemale);
assert.equal(longHorse.targets, 'オークス');
console.log('DEPLOYED_SYNC_DUAL_SURFACE_NEWLINES_AND_FEMALE_TARGETS_PASS');

const localTargetCode=html.slice(html.indexOf('const LOCAL_DIRT_GRADE_2026 ='),html.indexOf('function renderHorseSuitability('));
vm.runInContext(localTargetCode+'this.localCandidates=localDirtTargetCandidates;this.localSchedule=LOCAL_DIRT_GRADE_2026;',display);
const candidates=(distance,sex='牡',dirt='◎',turf='△')=>display.localCandidates({distance,sex,dirt,turf});
assert.equal(display.localSchedule.length,46);
assert.equal(new Set(display.localSchedule.map(race=>race.name)).size,46);
assert.ok(candidates('ダート〜1600m').some(race=>race.name==='かしわ記念'&&race.distance===1600));
assert.ok(!candidates('ダート〜1600m').some(race=>race.name==='JBCレディスクラシック'));
assert.ok(candidates('ダート〜1600m','牝').some(race=>race.name==='JBCレディスクラシック'&&race.distance===1500));
assert.ok(candidates('芝1400〜1800m／ダート〜1400m','牡','○','○').every(race=>race.distance<=1400));
assert.ok(candidates('ダート2000〜2400m').some(race=>race.name==='ダイオライト記念'&&race.distance===2400));
assert.ok(candidates('ダート2100〜2400m').every(race=>race.distance>=2100));
assert.equal(candidates('芝1800〜2000m','牝','△','◎').length,0);
console.log('LOCAL_DIRT_GRADES_DISTANCE_AND_ELIGIBILITY_PASS');

const handlers = {};
const origin = 'https://rar.example';
const requests = [];
vm.runInNewContext(worker, {
  self: { location: { origin }, registration: { scope: `${origin}/` }, addEventListener(type, handler) { handlers[type] = handler; } },
  URL, Response, AbortController, setTimeout, clearTimeout,
  caches: {
    async match(_, {ignoreSearch}) { return ignoreSearch ? new Response('stale script') : undefined; },
    async open() { return { async put() {} }; },
  },
  async fetch(request, options) {
    requests.push({url:request.url, cache:options.cache});
    return new Response('updated script');
  },
});
const scriptUrl = `${origin}/system-master-sync-career-v6.js?v=surface-grades-20261129`;
let response;
handlers.fetch({request:{url:scriptUrl,method:'GET'},respondWith(value){response=value;}});
assert.equal(await (await response).text(), 'updated script');
assert.deepEqual(requests, [{url:scriptUrl,cache:'no-store'}]);
console.log('NEW_VERSIONED_SYNC_CANNOT_REUSE_OLD_QUERY_CACHE_PASS');
