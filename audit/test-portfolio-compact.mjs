import fs from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const html=fs.readFileSync('index.html','utf8');
const extract=(start,end)=>html.slice(html.indexOf(start),html.indexOf(end,html.indexOf(start)));
const elements=new Map();
const element=id=>elements.get(id)||elements.set(id,{innerHTML:'',textContent:'',setAttribute(){},hidden:false}).get(id);
const owned={no:14,name:'ベルゼールの25',sharePrice:8,sex:'牝',distance:'芝1800m〜／ダート1200〜2000m',growth:'持続成長（参照推定）'};
const candidates=[{...owned,no:83,name:'エイシンシルダリアの25'},{...owned,no:85,name:'パーフェクトフルートの25'}];
const context=vm.createContext({
 document:{getElementById:element},
 HORSES:[owned,...candidates],
 state:{invested:{14:true},finalists:{83:true,85:true},excluded:{},portfolio:{horses:{14:{surface:'turf',min:'1600',max:'2400',growth:'標準',memos:{馬体:'メモ'}}},order:[83,85],star:83}},
 activePersonalDatasetKey:'2026:silk',activeRecruitmentYear:()=>2026,normalizePersonalObject:x=>x&&typeof x==='object'?x:{},
 canViewHorseSuitability:()=>true,effectiveRegisteredName:h=>h.no===14?'登録名テスト':'',sexKind:v=>v==='牝'?'female':'male',
 escapeHTML:s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
});
vm.runInContext(extract('const portfolioRanges=','function portfolioTeamRows()')+extract('function rarPortfolioRows()','function syncRarPortfolioRange(')+'function renderPortfolioTeam(){}; renderRarPortfolio();',context);
const output=element('rarPortfolioList').innerHTML;
const cards=output.match(/<article class="card pf-horse"[\s\S]*?<\/article>/g);
assert.equal(cards.length,3);
const card=cards[2];
assert.match(card,/<div class="pf-row-head"><span class="pf-meta">No\.14<\/span><button[^>]*>登録名テスト<\/button><span class="pf-price">8万円\/口<\/span><button[^>]*data-p-action="edit"[^>]*>見立て・メモ 1件<\/button><\/div>/);
assert.match(card,/<div class="pf-readout"><span>見立て<\/span><strong>芝 ／ 1600m〜2400m ／ 標準<\/strong><\/div><p class="pf-tag-readout">牝クラシック ・ 芝マイル ・ 芝中距離<\/p><p class="pf-reference"><span>RAR参考<\/span>芝1800m〜／ダート1200〜2000m ／ 持続成長（参照推定）<\/p><form/);
assert.doesNotMatch(card.slice(0,card.indexOf('<form')),/出資馬|pf-candidate-controls|ベルゼールの25/);
assert.match(card,/<textarea[^>]*>メモ<\/textarea>/);
assert.match(cards[0],/data-p-action="detail"[^>]*>エイシンシルダリアの25<\/button>/);
assert.match(cards[1],/data-p-action="detail"[^>]*>パーフェクトフルートの25<\/button>/);
assert.match(cards[0],/data-star="true"[\s\S]*?data-p-action="star"[\s\S]*?aria-pressed="true"/);
assert.match(cards[0],/data-p-action="down"/);
assert.match(cards[0],/data-p-action="up"[^>]*disabled/);
vm.runInContext('canViewHorseSuitability=()=>false;renderRarPortfolio()',context);
assert.doesNotMatch(element('rarPortfolioList').innerHTML,/class="pf-reference"/);
assert.match(html,/\.pf-row-head[^\n]*white-space:nowrap;overflow-x:auto/);
console.log('PORTFOLIO_FOUR_ROW_ORDER_MEMO_CANDIDATE_PERMISSION_PASS');
