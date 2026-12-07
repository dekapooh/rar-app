(() => {
  'use strict';

  // A service-worker HTML transform must not create a second sync runtime.
  if (window.__RAR_CAREER_SYNC_STARTED__) return;
  window.__RAR_CAREER_SYNC_STARTED__ = true;

  const API_URL = 'https://rar-project-5a27e.web.app/v1/consumer-data/current';
  const DATASET_API_BASE = 'https://rar-project-5a27e.web.app/v1/consumer-data/dataset/';
  const EXPECTED_SCHEMA = 'rar-app-data-v3';
  const EXPECTED_RELEASE = 'FROZEN_100_20260914';
  const LAST_DATASET_STORAGE_KEY = 'rarLastDatasetKey';
  const LEGACY_DATASET = Object.freeze({
    season_year: 2026,
    club_id: 'silk',
    club_name: 'シルク',
    dataset_key: '2026:silk'
  });

  // Header selector palette. Add future clubs here; selector logic stays generic.
  const CLUB_THEMES = Object.freeze({
    silk: Object.freeze({
      headerLight: '#DDF2F8',
      headerMid: '#6EA8E3',
      headerDark: '#174C99',
      metaText: '#F7FBFF',
      silkAsset: './assets/header-silks/silk.webp'
    }),
    tokyo_tc: Object.freeze({
      headerLight: '#F9D8DA',
      headerMid: '#E66C72',
      headerDark: '#8E1F2B',
      metaText: '#FFF9F9',
      silkAsset: './assets/header-silks/tokyo-tc.webp'
    }),
    carrot: Object.freeze({
      headerLight: '#E5EFE9',
      headerMid: '#8AB29C',
      headerDark: '#315D4C',
      metaText: '#F8FBF9',
      silkAsset: './assets/header-silks/carrot.webp'
    }),
    default: Object.freeze({
      headerLight: '#E5EFE9',
      headerMid: '#8AB29C',
      headerDark: '#315D4C',
      metaText: '#F8FBF9',
      silkAsset: ''
    })
  });

  // Official club lists checked on 2026-11-29. Apply only to the verified number ranges.
  const RECRUITMENT_SNAPSHOTS = Object.freeze({
    '2026:silk': Object.freeze({
      source_url: 'https://silkhorseclub.jp/horse_info/boshu/list',
      last_no: 85,
      open_nos: Object.freeze([13,22,38,51,83]),
      limited_nos: Object.freeze([38]),
      limited_label: '満口近し',
      cancelled_nos: Object.freeze([])
    }),
    '2026:carrot': Object.freeze({
      source_url: 'https://carrotclub.net/office/news_backno.asp?cate=30',
      last_no: 94,
      open_nos: Object.freeze([]),
      cancelled_nos: Object.freeze([56,62])
    }),
    '2026:tokyo_tc': Object.freeze({
      source_url: 'https://www.tokyo-tc.com/next',
      last_no: 41,
      open_nos: Object.freeze([2,5,6,8,9,16,17,21,24,25,26,29,32,34,35,36,37,39,41]),
      limited_nos: Object.freeze([2,8,32,34]),
      limited_label: '残口わずか',
      cancelled_nos: Object.freeze([27])
    })
  });

  // Official registered-name master for 2025 Silk (2024 crop).
  // Verified against Silk Horse Club's official horse pages on 2026-09-28.
  // Empty values mean the official page still has no registered horse name.
  const REGISTERED_NAME_OVERRIDES = Object.freeze({
    '2025:silk': Object.freeze({
      1:'ログポーズ',
      2:'レジューノワール',
      3:'エクアトーレ',
      4:'オプティミスタ',
      5:'セントベルナール',
      6:'サウンドスケイプ',
      7:'フィルダルジャン',
      8:'インシグニア',
      9:'ユタライト',
      10:'コールセレスト',
      11:'ドライブライン',
      12:'ムーンキャスト',
      13:'シーアンドパールズ',
      14:'プリンシパルギフト',
      15:'シルクドマルス',
      16:'タクティシアン',
      17:'ギルデッドグロス',
      18:'ヨハンナ',
      19:'サールナート',
      20:'スナッチアップ',
      21:'スカイズザリミット',
      22:'シルヴレッタ',
      23:'スイープラディウス',
      24:'サンタンヌ',
      25:'リアフレイヤ',
      26:'スペシャルブレンド',
      27:'ナイトオブマース',
      28:'チャランダマルツ',
      29:'アンミサブル',
      30:'ファルコシニョーラ',
      31:'ラエスペーロ',
      32:'ゼフィール',
      33:'ブルーフェイブル',
      34:'ゾディアカルライト',
      35:'ソフィエール',
      36:'アルテミスデフォレ',
      37:'ノヴァルクス',
      38:'アルコデラルーナ',
      39:'ロイヤルヴェイズ',
      40:'ソニックアイル',
      41:'ダブルスプリング',
      42:'ラキアーヴェ',
      43:'ジルファノーガ',
      44:'ウィクフォード',
      45:'ネーラビアンカ',
      46:'エンルートフライト',
      47:'レニュアージュ',
      48:'マスターズボンド',
      49:'キングリア',
      50:'ウィンザーグレース',
      51:'エターナルバラード',
      52:'グラシアレスインク',
      53:'ベルヴェール',
      54:'ポエジア',
      55:'アイオリスパルス',
      56:'メアグローリア',
      57:'ブロッサムスピア',
      58:'ベリルアンヴォル',
      59:'ムーンベリル',
      60:'ファルシストラーダ',
      61:'カッチーニ',
      62:'アンムート',
      63:'セレナード',
      64:'ヌーベルフィズ',
      65:'サルティリア',
      66:'ティスールドール',
      67:'サンティエリュール',
      68:'オレオール',
      69:'シュガーハウス',
      70:'トップチェッカー',
      71:'インディジャズ',
      72:'',
      73:'',
      74:'アーデルプレミア',
      75:'アーキミロナリア',
      76:'アリアニコ',
      77:'シブレット',
      78:'エピドゥブレ',
      79:'ヴァルコイネン',
      80:'ジュディスクイーン',
      81:'ジャストグロリアス',
      82:'クリアストライク',
      83:'バタフライノット',
      84:'プリモヴィータ',
      85:'ガンサルート',
      86:'ヴィクトリアルール',
      87:'ミラベルプラム',
      88:'ガリアルダ',
      89:'ファーストステイト',
      90:'エボニーウイング',
      91:'ベルジャンブ',
      92:'バードギール',
      93:'オプレンシア',
      94:'トップエンドパワー',
      95:'アンソフィリア'
    })
  });

  function applyRegisteredNameOverride(h, datasetKey) {
    const map = REGISTERED_NAME_OVERRIDES[String(datasetKey || '')];
    if (!map) return h;
    const no = Number(h.no);
    if (!Object.prototype.hasOwnProperty.call(map, no)) return h;
    h.registeredNameOfficial = String(map[no] || '').trim();
    return h;
  }

  function applyRecruitmentSnapshot(h, datasetKey) {
    const snapshot = RECRUITMENT_SNAPSHOTS[String(datasetKey || '')];
    const no = Number(h.no);
    if (!snapshot || !Number.isInteger(no) || no < 1 || no > snapshot.last_no) return h;
    h.recruitmentLimitedLabel = snapshot.limited_nos?.includes(no) ? snapshot.limited_label : '';
    if (snapshot.cancelled_nos.includes(no)) {
      h.recruitmentStatus = 'cancelled';
      h.full = true;
      return h;
    }
    if (snapshot.open_nos.includes(no)) {
      h.recruitmentStatus = 'open';
      h.full = false;
      return h;
    }
    h.recruitmentStatus = 'full';
    h.full = true;
    return h;
  }

  function renderRecruitmentUpdate(data, horses) {
    const card = document.getElementById('recruitmentUpdateCard');
    if (!card) return;
    const snapshot = RECRUITMENT_SNAPSHOTS[data.dataset_key];
    card.hidden = !snapshot;
    if (!snapshot) return;
    const openCount = horses.filter(h => h.recruitmentStatus === 'open').length;
    const fullCount = horses.filter(h => h.recruitmentStatus === 'full').length;
    const limitedCount = horses.filter(h => h.recruitmentLimitedLabel).length;
    const cancelledCount = horses.filter(h => h.recruitmentStatus === 'cancelled').length;
    const limited = limitedCount ? `（うち${snapshot.limited_label} ${limitedCount}頭）` : '';
    const cancelled = cancelledCount ? `／募集取消 ${cancelledCount}頭` : '';
    card.querySelector('b').textContent = `${data.club_name}の募集状況`;
    card.querySelector('p').textContent = `募集中 ${openCount}頭${limited}／満口 ${fullCount}頭${cancelled}`;
    card.querySelector('a').href = snapshot.source_url;
    document.getElementById('tokyoSecondRecruitment').hidden = data.dataset_key !== '2026:tokyo_tc';
  }

  let availableDatasets = [LEGACY_DATASET];
  let activeDatasetKey = LEGACY_DATASET.dataset_key;
  let staticHorseSnapshot = null;
  let auditedCareerDisplay = null;
  let auditedCareerDisplayRequest = null;

  async function loadAuditedCareerDisplay(data) {
    if (data.dataset_key !== '2026:silk') return;
    if (!auditedCareerDisplayRequest) {
      const controller = new AbortController();
      const deadline = setTimeout(() => controller.abort(),5000);
      auditedCareerDisplayRequest = fetch('./audit/silk-2026-career-sources-v2.json', {cache:'no-store',signal:controller.signal})
        .then(response => { if (!response.ok) throw new Error('Career display audit unavailable'); return response.json(); })
        .then(value => {
          if (value.schema_version !== 'rar-audited-career-display-v1' || value.dataset_key !== '2026:silk'
              || value.status !== 'REPLAY_MATCHED_DISPLAY_ONLY' || value.records?.length !== 82
              || value.records.some(row=>!row.recorded_suitability || !row.recorded_career)) {
            throw new Error('Career display audit identity mismatch');
          }
          auditedCareerDisplay = value;
        }).catch(error => { console.warn('[RAR] audited Career display unavailable', error); })
        .finally(() => clearTimeout(deadline));
    }
    await auditedCareerDisplayRequest;
  }

  function auditedDisplayRecord(record, datasetKey) {
    if (datasetKey !== '2026:silk' || record.career?.details_version || !auditedCareerDisplay) return record;
    const audit = auditedCareerDisplay.records.find(item => item.no === record.no);
    if (!audit || ['horse_id','source_submission_id','name','sire','sex'].some(key => audit[key] !== record[key])) return record;
    if (Object.entries(audit.score_binding).some(([key,value]) => record[key] !== value)) return record;
    if (['dream','investment','rar'].some(group => Object.entries(audit.scenarios_binding[group]).some(([key,value]) => record.scenarios?.[group]?.[key] !== value))) return record;
    if (Object.entries(audit.career_binding).some(([key,value]) => JSON.stringify(record.career?.[key]) !== JSON.stringify(value))) return record;
    return {...record, suitability:audit.suitability,
      recorded_suitability:audit.recorded_suitability,recorded_career:audit.recorded_career,
      career:{...record.career,...audit.career_details}, display_origin:'AUDITED_CURRENT_CAREER'};
  }

  function loadLastDatasetKey() {
    try {
      const key = String(localStorage.getItem(LAST_DATASET_STORAGE_KEY) || '').trim().toLowerCase();
      return /^\d{4}:[a-z0-9][a-z0-9_-]*$/.test(key) ? key : null;
    } catch {
      return null;
    }
  }

  function saveLastDatasetKey(datasetKey) {
    const key = String(datasetKey || '').trim().toLowerCase();
    if (!/^\d{4}:[a-z0-9][a-z0-9_-]*$/.test(key)) return;
    try { localStorage.setItem(LAST_DATASET_STORAGE_KEY, key); } catch {}
  }

  function ensureHeaderMetaBlock() {
    let block = document.getElementById('rarHeaderMetaBlock');
    if (block) return block;
    const header = document.querySelector('header');
    const sub = header?.querySelector('.sub');
    if (!header || !sub) return null;
    if (getComputedStyle(header).position === 'static') header.style.position = 'relative';

    const raw = String(sub.textContent || '').trim();
    const parts = raw.split('｜').map(x => x.trim()).filter(Boolean);
    const title = parts[0] || 'Racehorse Analysis Rating';
    const version = 'β Ver.1.0 RC71';

    block = document.createElement('div');
    block.id = 'rarHeaderMetaBlock';
    block.className = 'rar-header-meta rar-version-block';
    block.innerHTML = `
      <div id="rarSystemMasterUpdatedAt" class="rar-header-meta-line rar-header-status" aria-live="polite">最終更新 確認中…</div>
      <div class="rar-header-meta-line rar-version-title">${title}</div>
      <div class="rar-header-meta-line rar-version-value">${version}</div>
    `;
    header.appendChild(block);
    return block;
  }

  function ensureStatusEl() {
    const block = ensureHeaderMetaBlock();
    return block?.querySelector('#rarSystemMasterUpdatedAt') || null;
  }

  function setStatus(text, state = 'ok') {
    const el = ensureStatusEl();
    if (!el) return;
    el.textContent = text;
    el.dataset.state = state;
  }

  function n(value, name) {
    const x = Number(value);
    if (!Number.isFinite(x)) throw new Error(`${name} must be finite`);
    return x;
  }

  function normalizeDatasetIdentity(data) {
    if (!data || typeof data !== 'object') throw new Error('dataset identity missing');

    const seasonYear = Number(data.season_year ?? data.recruitment_year ?? LEGACY_DATASET.season_year);
    if (!Number.isInteger(seasonYear) || seasonYear < 2000 || seasonYear > 2100) {
      throw new Error(`invalid season_year: ${seasonYear}`);
    }

    let clubId = String(data.club_id || '').trim().toLowerCase();
    const legacyClub = String(data.club || '').trim();
    if (!clubId && /silk horse club|シルク/i.test(legacyClub)) clubId = 'silk';
    if (!clubId && seasonYear === LEGACY_DATASET.season_year && !legacyClub) clubId = LEGACY_DATASET.club_id;
    if (!/^[a-z0-9][a-z0-9_-]*$/.test(clubId)) throw new Error(`invalid club_id: ${clubId || '(missing)'}`);

    const clubName = String(data.club_name || (clubId === 'silk' ? LEGACY_DATASET.club_name : legacyClub) || '').trim();
    if (!clubName) throw new Error('club_name missing');

    const expectedKey = `${seasonYear}:${clubId}`;
    const suppliedKey = String(data.dataset_key || '').trim();
    if (suppliedKey && suppliedKey !== expectedKey) {
      throw new Error(`dataset_key mismatch: ${suppliedKey} !== ${expectedKey}`);
    }

    return {
      ...data,
      season_year: seasonYear,
      club_id: clubId,
      club_name: clubName,
      dataset_key: expectedKey
    };
  }

  function normalizeCatalogEntry(entry) {
    const normalized = normalizeDatasetIdentity(entry);
    return {
      season_year: normalized.season_year,
      club_id: normalized.club_id,
      club_name: normalized.club_name,
      dataset_key: normalized.dataset_key,
      version_id: normalized.version_id || null,
      record_count: Number(normalized.record_count || 0),
      transferred_at: normalized.transferred_at || null
    };
  }

  function catalogFromDataset(data) {
    const candidates = Array.isArray(data.available_datasets) && data.available_datasets.length
      ? data.available_datasets
      : [data];
    const byKey = new Map();
    for (const entry of candidates) {
      const normalized = normalizeCatalogEntry(entry);
      byKey.set(normalized.dataset_key, normalized);
    }
    const current = normalizeCatalogEntry(data);
    byKey.set(current.dataset_key, current);
    return [...byKey.values()].sort((a, b) => b.season_year - a.season_year || a.club_name.localeCompare(b.club_name, 'ja'));
  }

  function ensureDatasetSelectorStyle() {
    if (document.getElementById('rarDatasetSelectorStyle')) return;
    const style = document.createElement('style');
    style.id = 'rarDatasetSelectorStyle';
    style.textContent = `
      header.rar-dataset-header-ready{
        position:fixed;
        overflow:hidden;
        --rar-header-light:#E5EFE9;
        --rar-header-mid:#8AB29C;
        --rar-header-dark:#315D4C;
        --rar-header-meta:#F8FBF9;
        background:
          linear-gradient(
            90deg,
            #FAFCF8 0%,
            #FFFFFF 18%,
            var(--rar-header-light) 34%,
            var(--rar-header-mid) 50%,
            var(--rar-header-dark) 100%
          )!important
      }
      header.rar-dataset-header-ready .sub{display:none!important}
      header.rar-dataset-header-ready .brand{position:relative;z-index:4}

      .rar-header-silk{
        position:absolute;
        z-index:2;
        pointer-events:none;
        width:190px;
        height:110px;
        right:-5px;
        top:-18px;
        opacity:.98;
        -webkit-mask-image:linear-gradient(90deg,rgba(0,0,0,1) 0%,rgba(0,0,0,.98) 54%,rgba(0,0,0,.62) 82%,rgba(0,0,0,.08) 100%);
        mask-image:linear-gradient(90deg,rgba(0,0,0,1) 0%,rgba(0,0,0,.98) 54%,rgba(0,0,0,.62) 82%,rgba(0,0,0,.08) 100%)
      }
      .rar-header-silk-img{
        display:block;
        width:100%;
        height:100%;
        object-fit:cover;
        object-position:50% 55%;
        filter:drop-shadow(0 3px 5px rgba(10,35,30,.18))
      }

      .rar-dataset-selectors{
        position:absolute;left:16px;right:auto;bottom:8px;width:47%;
        display:grid;grid-template-columns:76px minmax(0,1fr);gap:6px;
        margin:0;padding:0;border:0;background:transparent;z-index:4
      }
      .rar-dataset-field{display:block;min-width:0}
      .rar-dataset-field label{
        position:absolute!important;width:1px!important;height:1px!important;
        padding:0!important;margin:-1px!important;overflow:hidden!important;
        clip:rect(0,0,0,0)!important;white-space:nowrap!important;border:0!important
      }

      .rar-dataset-field--year,
      .rar-dataset-field--club{
        --rar-selector-accent:#D4AF37;
        --rar-selector-bg:rgba(250,252,248,.97);
        --rar-selector-border:rgba(212,175,55,.58);
        --rar-selector-text:#173D30
      }
      .rar-dataset-field select{
        appearance:auto;min-width:0;width:100%;height:26px;
        padding:0 21px 0 9px;border:1px solid var(--rar-selector-border);
        border-radius:8px;background-color:var(--rar-selector-bg);
        color:var(--rar-selector-text);font-size:10px;font-weight:900;line-height:1;
        box-shadow:inset 3px 0 0 var(--rar-selector-accent),0 1px 2px rgba(3,31,21,.10);
        outline:none
      }
      .rar-dataset-field select:focus{
        box-shadow:inset 3px 0 0 var(--rar-selector-accent),0 0 0 2px rgba(243,215,120,.18)
      }
      .rar-dataset-field select:disabled{opacity:.9}

      .rar-header-meta{
        position:absolute;right:14px;top:10px;width:43%;
        display:grid;grid-template-rows:repeat(3,minmax(0,auto));gap:1px;
        text-align:right;z-index:3;pointer-events:none
      }
      .rar-header-meta-line{
        min-height:11px;font-size:9.4px;line-height:1.22;font-weight:800;
        letter-spacing:.005em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
        color:var(--rar-header-meta);
        text-shadow:0 1px 3px rgba(8,25,22,.42),0 0 8px rgba(8,25,22,.18)
      }
      .rar-header-status{font-weight:760;color:var(--rar-header-meta)}
      .rar-header-status[data-state="error"]{color:#FFE0E0}
      .rar-header-status[data-state="fallback"]{color:#FFF0B3}
      .rar-version-title{font-weight:800;color:var(--rar-header-meta)}
      .rar-version-value{font-weight:850;color:var(--rar-header-meta)}

      .rar-update-latest{display:block}
      .rar-update-history{display:grid;gap:0;margin-top:3px;border-top:1px solid #e5ece8}
      .rar-update-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;align-items:center;padding:7px 0;border-bottom:1px solid #e5ece8}
      .rar-update-row:last-child{border-bottom:0}
      .rar-update-name{display:block;font-size:12px;font-weight:900;color:#173d30}
      .rar-update-meta{display:block;font-size:9.5px;color:#6f7f77;margin-top:2px}
      .rar-update-date{font-size:10px;font-weight:850;color:#315d4c;white-space:nowrap}

      @media(max-width:390px){
        .rar-dataset-selectors{left:12px;bottom:8px;width:48%;grid-template-columns:72px minmax(0,1fr);gap:4px}
        .rar-dataset-field select{height:25px;font-size:9.5px;padding-left:8px;padding-right:18px}
        .rar-header-meta{right:9px;top:10px;width:44%;gap:1px}
        .rar-header-meta-line{font-size:8.8px;line-height:1.2}
        .rar-header-silk{width:180px;height:105px;right:-4px;top:-16px}
      }
    `;
    document.head.appendChild(style);
  }

  function ensureVersionBlock() {
    return ensureHeaderMetaBlock();
  }

  function ensureHeaderSilk() {
    let el = document.getElementById('rarHeaderSilk');
    if (el) return el;
    const header = document.querySelector('header');
    if (!header) return null;
    el = document.createElement('div');
    el.id = 'rarHeaderSilk';
    el.className = 'rar-header-silk';
    const img = document.createElement('img');
    img.className = 'rar-header-silk-img';
    img.alt = '';
    img.setAttribute('aria-hidden', 'true');
    img.decoding = 'async';
    img.loading = 'eager';
    el.appendChild(img);
    header.appendChild(el);
    return el;
  }

  function applyClubTheme(clubId) {
    const root = document.getElementById('rarDatasetSelectors');
    const header = document.querySelector('header');
    if (!header) return;
    const key = String(clubId || '').trim().toLowerCase();
    const theme = CLUB_THEMES[key] || CLUB_THEMES.default;

    header.style.setProperty('--rar-header-light', theme.headerLight);
    header.style.setProperty('--rar-header-mid', theme.headerMid);
    header.style.setProperty('--rar-header-dark', theme.headerDark);
    header.style.setProperty('--rar-header-meta', theme.metaText);

    const silk = ensureHeaderSilk();
    if (silk) {
      const asset = String(theme.silkAsset || '');
      const img = silk.querySelector('.rar-header-silk-img');
      if (img) {
        if (asset && img.getAttribute('src') !== asset) img.setAttribute('src', asset);
        if (!asset) img.removeAttribute('src');
      }
      silk.hidden = !asset;
      silk.dataset.clubTheme = CLUB_THEMES[key] ? key : 'default';
    }
    if (root) root.dataset.clubTheme = CLUB_THEMES[key] ? key : 'default';
  }

  function ensureDatasetSelectors() {
    let root = document.getElementById('rarDatasetSelectors');
    if (root) return root;
    const header = document.querySelector('header');
    if (!header) return null;

    ensureDatasetSelectorStyle();
    header.classList.add('rar-dataset-header-ready');
    ensureVersionBlock();
    root = document.createElement('div');
    root.id = 'rarDatasetSelectors';
    root.className = 'rar-dataset-selectors';
    root.innerHTML = `
      <div class="rar-dataset-field rar-dataset-field--year">
        <label for="rarSeasonSelect">年代</label>
        <select id="rarSeasonSelect" aria-label="募集年代"></select>
      </div>
      <div class="rar-dataset-field rar-dataset-field--club">
        <label for="rarClubSelect">クラブ</label>
        <select id="rarClubSelect" aria-label="クラブ"></select>
      </div>
    `;
    header.appendChild(root);

    const seasonSelect = root.querySelector('#rarSeasonSelect');
    const clubSelect = root.querySelector('#rarClubSelect');
    seasonSelect.addEventListener('change', () => {
      renderDatasetSelectorOptions(Number(seasonSelect.value), null);
      const requestedKey = clubSelect.value;
      if (requestedKey && requestedKey !== activeDatasetKey) void selectDataset(requestedKey);
    });
    clubSelect.addEventListener('change', () => {
      const requestedKey = clubSelect.value;
      if (requestedKey && requestedKey !== activeDatasetKey) void selectDataset(requestedKey);
    });
    return root;
  }

  function renderDatasetSelectorOptions(preferredYear = null, preferredKey = null) {
    const root = ensureDatasetSelectors();
    if (!root) return;
    const seasonSelect = root.querySelector('#rarSeasonSelect');
    const clubSelect = root.querySelector('#rarClubSelect');
    const years = [...new Set(availableDatasets.map(d => d.season_year))].sort((a, b) => b - a);
    const activeMeta = availableDatasets.find(d => d.dataset_key === (preferredKey || activeDatasetKey));
    const chosenYear = years.includes(Number(preferredYear))
      ? Number(preferredYear)
      : (activeMeta?.season_year ?? years[0]);

    seasonSelect.innerHTML = '';
    for (const year of years) {
      const option = document.createElement('option');
      option.value = String(year);
      option.textContent = String(year);
      option.selected = year === chosenYear;
      seasonSelect.appendChild(option);
    }

    const clubs = availableDatasets.filter(d => d.season_year === chosenYear);
    clubSelect.innerHTML = '';
    for (const d of clubs) {
      const option = document.createElement('option');
      option.value = d.dataset_key;
      option.textContent = d.club_name;
      option.selected = d.dataset_key === (preferredKey || activeDatasetKey);
      clubSelect.appendChild(option);
    }
    if (!clubSelect.value && clubs[0]) clubSelect.value = clubs[0].dataset_key;

    seasonSelect.disabled = years.length <= 1;
    clubSelect.disabled = clubs.length <= 1;

    const themedClub = clubs.find(d => d.dataset_key === clubSelect.value) || activeMeta || clubs[0] || null;
    applyClubTheme(themedClub?.club_id);
  }

  function renderDatasetUpdateHistory() {
    ensureDatasetSelectorStyle();
    const home = document.getElementById('home');
    if (!home) return;
    let card = document.getElementById('rarDatasetUpdateHistory');
    if (!card) {
      const titles = [...home.querySelectorAll('.home-section-title')];
      const updateTitle = titles.find(el => String(el.textContent || '').includes('更新情報'));
      if (!updateTitle) return;
      card = document.createElement('details');
      card.id = 'rarDatasetUpdateHistory';
      card.className = 'topic-card topic-fold';
      card.innerHTML = '<summary><span class="topic-heading"><b>RARデータ更新履歴</b><span class="topic-meta">DATASET UPDATE</span></span><span class="rar-update-latest"></span></summary>';
      updateTitle.insertAdjacentElement('afterend', card);
    }
    const rows = [...availableDatasets]
      .filter(d => Number.isFinite(Date.parse(d.transferred_at)))
      .sort((x, y) => Date.parse(y.transferred_at) - Date.parse(x.transferred_at));
    const part = (className, value) => {
      const el = document.createElement('span');
      el.className = className;
      if (value !== undefined) el.textContent = value;
      return el;
    };
    const renderRow = d => {
      const row = part('rar-update-row');
      const identity = part('rar-update-identity');
      identity.append(
        part('rar-update-name', `${d.season_year} ${d.club_name}`),
        part('rar-update-meta', `${Number(d.record_count || 0)}頭｜${d.dataset_key}`)
      );
      row.append(identity, part('rar-update-date', formatTokyo(d.transferred_at)));
      return row;
    };
    const latest = card.querySelector('.rar-update-latest');
    latest.replaceChildren(rows.length ? renderRow(rows[0]) : part('rar-update-meta', '更新履歴を取得中…'));
    let history = card.querySelector('.rar-update-history');
    if (rows.length > 1) {
      if (!history) {
        history = document.createElement('div');
        history.className = 'rar-update-history';
        card.append(history);
      }
      history.replaceChildren(...rows.slice(1).map(renderRow));
    } else {
      history?.remove();
      card.open = false;
    }
  }

  function updateDatasetCatalog(data) {
    availableDatasets = catalogFromDataset(data);
    renderDatasetUpdateHistory();
  }

  function validateDataset(rawData) {
    const data = normalizeDatasetIdentity(rawData);
    if (data.schema_version !== EXPECTED_SCHEMA) throw new Error(`schema mismatch: ${data.schema_version}`);
    if (data.release_class !== EXPECTED_RELEASE) throw new Error(`release mismatch: ${data.release_class}`);
    const count = Number(data.record_count);
    if (!Number.isInteger(count) || count <= 0 || count > 500) throw new Error(`invalid record_count: ${data.record_count}`);
    if (!Array.isArray(data.records) || data.records.length !== count) throw new Error('records length must equal record_count');

    const nos = new Set();
    const ranks = new Set();
    for (const r of data.records) {
      const no = n(r.no, 'no');
      const rank = n(r.officialRank, `No.${no}.officialRank`);
      if (!Number.isInteger(no) || no < 1 || nos.has(no)) throw new Error(`invalid/duplicate no: ${no}`);
      if (!Number.isInteger(rank) || rank < 1 || rank > count || ranks.has(rank)) throw new Error(`invalid/duplicate rank: ${rank}`);
      nos.add(no); ranks.add(rank);
      const potential = n(r.potential, `No.${no}.potential`);
      const pedigree = n(r.pedigree, `No.${no}.pedigree`);
      const dream = n(r.dream, `No.${no}.dream`);
      const investment = n(r.investment, `No.${no}.investment`);
      const total = n(r.total, `No.${no}.total`);
      if (Math.abs((potential + pedigree + dream + investment) - total) > 1e-6) {
        throw new Error(`No.${no} total identity mismatch`);
      }
      if (r.manager_status !== 'FROZEN_FINAL') throw new Error(`No.${no} is not FROZEN_FINAL`);
    }
    for (let i = 1; i <= count; i++) {
      if (!ranks.has(i)) throw new Error(`rank set must be 1..${count}`);
    }
    if (!data.transferred_at) throw new Error('transferred_at missing');
    return data;
  }

  async function expandStoredCareerDetails(data) {
    for (const row of data.records) {
      const stored=row.career?.stored_details;
      if (!stored) continue;
      if(stored.schema_version!=='rar-career-details-gzip-v1'
        || !Number.isInteger(stored.raw_bytes) || stored.raw_bytes<=0 || stored.raw_bytes>250000
        || typeof stored.gzip_base64!=='string' || stored.gzip_base64.length>140000)
        throw new Error('No.'+row.no+' Career詳細の保存形式を確認できません');
      const bytes=Uint8Array.from(atob(stored.gzip_base64),c=>c.charCodeAt(0));
      const reader=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')).getReader();
      const chunks=[];let length=0;
      for(;;){const {done,value}=await reader.read();if(done)break;length+=value.length;
        if(length>250000){await reader.cancel();throw new Error('Career詳細が上限を超えました');}chunks.push(value);}
      const raw=new Uint8Array(length);let offset=0;
      for(const chunk of chunks){raw.set(chunk,offset);offset+=chunk.length;}
      const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',raw)),v=>v.toString(16).padStart(2,'0')).join('');
      if(length!==stored.raw_bytes||hash!==stored.raw_sha256)throw new Error('No.'+row.no+' Career詳細の照合に失敗しました');
      const details=JSON.parse(new TextDecoder().decode(raw));
      for(const mode of ['middle','high']){
        const events=details['events_'+mode];
        if(!Array.isArray(events)||events.length!==row.career[mode+'_starts']
          ||Math.abs(events.reduce((v,e)=>v+Number(e.gross_prize_yen),0)-row.career[mode+'_prize_yen'])>0.00001)
          throw new Error('No.'+row.no+' Career詳細と出走数・賞金が一致しません');
      }
      row.career={...row.career,...details};delete row.career.stored_details;
    }
    return data;
  }

  function patchHorse(h, r) {
// Owner-approved aptitude presentation, 2026-11-28. No score/history writes.
function distanceIntervalLabel(band) {
  let lo=band?.lower_m,hi=band?.upper_m;
  if(!Number.isInteger(lo)||!Number.isInteger(hi)||lo<=0||hi<lo){const m=String(band?.display||'').match(/^(\d+)[〜～](\d+)m$/);if(!m)return band?.display||'—';lo=Number(m[1]);hi=Number(m[2]);if(lo<=0||hi<lo)return '—';}
  const low=Math.floor(lo/200)*200,high=Math.ceil(hi/200)*200;
  if(low<=1000||high<=1200)return '〜'+high+'m';
  if(high>2400)return (low>2400?(lo>=3000?3000:2400):low)+'m〜';
  return low+'〜'+high+'m';
}
function surfaceSymbols(counts){
  if(!counts||!['turf','dirt'].every(k=>Number.isInteger(counts[k])&&counts[k]>=0&&counts[k]<=1000)||counts.turf+counts.dirt!==1000)return null;
  const grade=n=>n>=600?'◎':n>=401?'○':'△';
  return {turf:grade(counts.turf),dirt:grade(counts.dirt)};
}
function aptitudePresentation(record){
  const a=record.suitability?.individual_assessment;
  if(a?.schema_version!=='rar-cohort85-source-estimate-v3'||a.no!==record.no||a.horse_id!==record.horse_id)return null;
  const counts=a.sample_counts?.surface,symbols=surfaceSymbols(counts);if(!symbols)return null;
  const surfaces=['turf','dirt'].filter(k=>counts[k]>=334);
  const active=[...surfaces].sort((a,b)=>counts[b]-counts[a]);
  const intervals=a.source_distance_intervals||{};
  const labels=surfaces.map(k=>(k==='turf'?'芝':'ダート')+distanceIntervalLabel(intervals[k]));
  const female=['牝','牝馬','メス','♀','female','filly','mare'].includes(String(record.sex).trim().toLowerCase());
  const femaleClassicRoute=female&&String(record.suitability?.category||record.career?.category||record.category||'').includes('牝馬クラシック');
  const openClassics=['皐月賞','日本ダービー','菊花賞'];
  const races=[{"race_name":"プロキオンS","aliases":["プロキオンステークス"],"surface":"dirt","distance_m":1800,"grade":"G2","sex_restriction":null,"allowed_sexes":null,"country":null},{"race_name":"根岸S","aliases":["根岸ステークス"],"surface":"dirt","distance_m":1400,"grade":"G3","sex_restriction":null,"allowed_sexes":null,"country":null},{"race_name":"クイーンC","aliases":["クイーンカップ"],"surface":"turf","distance_m":1600,"grade":"G3","sex_restriction":"牝","allowed_sexes":null,"country":null},{"race_name":"共同通信杯","aliases":[],"surface":"turf","distance_m":1800,"grade":"G3","sex_restriction":null,"allowed_sexes":null,"country":null},{"race_name":"フェブラリーS","aliases":["フェブラリーステークス"],"surface":"dirt","distance_m":1600,"grade":"G1","sex_restriction":null,"allowed_sexes":null,"country":null},{"race_name":"チューリップ賞","aliases":[],"surface":"turf","distance_m":1600,"grade":"G2","sex_restriction":"牝","allowed_sexes":null,"country":null},{"race_name":"スプリングS","aliases":["スプリングステークス"],"surface":"turf","distance_m":1800,"grade":"G2","sex_restriction":null,"allowed_sexes":["牡","牝"],"country":null},{"race_name":"ファルコンS","aliases":["ファルコンステークス"],"surface":"turf","distance_m":1400,"grade":"G3","sex_restriction":null,"allowed_sexes":null,"country":null},{"race_name":"毎日杯","aliases":[],"surface":"turf","distance_m":1800,"grade":"G3","sex_restriction":null,"allowed_sexes":null,"country":null},{"race_name":"大阪杯","aliases":[],"surface":"turf","distance_m":2000,"grade":"G1","sex_restriction":null,"allowed_sexes":null,"country":null},{"race_name":"阪神牝馬S","aliases":["阪神牝馬ステークス"],"surface":"turf","distance_m":1600,"grade":"G2","sex_restriction":"牝","allowed_sexes":null,"country":null},{"race_name":"桜花賞","aliases":[],"surface":"turf","distance_m":1600,"grade":"G1","sex_restriction":"牝","allowed_sexes":null,"country":null},{"race_name":"皐月賞","aliases":[],"surface":"turf","distance_m":2000,"grade":"G1","sex_restriction":null,"allowed_sexes":["牡","牝"],"country":null},{"race_name":"青葉賞","aliases":[],"surface":"turf","distance_m":2400,"grade":"G2","sex_restriction":null,"allowed_sexes":null,"country":null},{"race_name":"フローラS","aliases":["フローラステークス"],"surface":"turf","distance_m":2000,"grade":"G2","sex_restriction":"牝","allowed_sexes":null,"country":null},{"race_name":"ユニコーンS","aliases":["ユニコーンステークス"],"surface":"dirt","distance_m":1900,"grade":"G3","sex_restriction":null,"allowed_sexes":null,"country":null},{"race_name":"京王杯SC","aliases":["京王杯Sカップ","京王杯スプリングC"],"surface":"turf","distance_m":1400,"grade":"G2","sex_restriction":null,"allowed_sexes":null,"country":null},{"race_name":"天皇賞（春）","aliases":[],"surface":"turf","distance_m":3200,"grade":"G1","sex_restriction":null,"allowed_sexes":null,"country":null},{"race_name":"エプソムC","aliases":["エプソムカップ"],"surface":"turf","distance_m":1800,"grade":"G3","sex_restriction":null,"allowed_sexes":null,"country":null},{"race_name":"NHKマイルC","aliases":["NHKマイルカップ"],"surface":"turf","distance_m":1600,"grade":"G1","sex_restriction":null,"allowed_sexes":["牡","牝"],"country":null},{"race_name":"ヴィクトリアマイル","aliases":[],"surface":"turf","distance_m":1600,"grade":"G1","sex_restriction":"牝","allowed_sexes":null,"country":null},{"race_name":"オークス","aliases":[],"surface":"turf","distance_m":2400,"grade":"G1","sex_restriction":"牝","allowed_sexes":null,"country":null},{"race_name":"日本ダービー","aliases":[],"surface":"turf","distance_m":2400,"grade":"G1","sex_restriction":null,"allowed_sexes":["牡","牝"],"country":null},{"race_name":"安田記念","aliases":[],"surface":"turf","distance_m":1600,"grade":"G1","sex_restriction":null,"allowed_sexes":null,"country":null},{"race_name":"宝塚記念","aliases":[],"surface":"turf","distance_m":2200,"grade":"G1","sex_restriction":null,"allowed_sexes":null,"country":null},{"race_name":"ラジオNIKKEI賞","aliases":[],"surface":"turf","distance_m":1800,"grade":"G3","sex_restriction":null,"allowed_sexes":null,"country":null},{"race_name":"関屋記念","aliases":[],"surface":"turf","distance_m":1600,"grade":"G3","sex_restriction":null,"allowed_sexes":null,"country":null},{"race_name":"ローズS","aliases":["ローズステークス"],"surface":"turf","distance_m":1800,"grade":"G2","sex_restriction":"牝","allowed_sexes":null,"country":null},{"race_name":"富士S","aliases":["富士ステークス"],"surface":"turf","distance_m":1600,"grade":"G2","sex_restriction":null,"allowed_sexes":null,"country":null},{"race_name":"秋華賞","aliases":[],"surface":"turf","distance_m":2000,"grade":"G1","sex_restriction":"牝","allowed_sexes":null,"country":null},{"race_name":"菊花賞","aliases":[],"surface":"turf","distance_m":3000,"grade":"G1","sex_restriction":null,"allowed_sexes":["牡","牝"],"country":null},{"race_name":"天皇賞（秋）","aliases":[],"surface":"turf","distance_m":2000,"grade":"G1","sex_restriction":null,"allowed_sexes":null,"country":null},{"race_name":"武蔵野S","aliases":["武蔵野ステークス"],"surface":"dirt","distance_m":1600,"grade":"G3","sex_restriction":null,"allowed_sexes":null,"country":null},{"race_name":"エリザベス女王杯","aliases":[],"surface":"turf","distance_m":2200,"grade":"G1","sex_restriction":"牝","allowed_sexes":null,"country":null},{"race_name":"マイルCS","aliases":["マイルCステークス","マイルチャンピオンシップ"],"surface":"turf","distance_m":1600,"grade":"G1","sex_restriction":null,"allowed_sexes":null,"country":null},{"race_name":"ジャパンC","aliases":["ジャパンカップ"],"surface":"turf","distance_m":2400,"grade":"G1","sex_restriction":null,"allowed_sexes":null,"country":null},{"race_name":"チャンピオンズC","aliases":["チャンピオンズカップ"],"surface":"dirt","distance_m":1800,"grade":"G1","sex_restriction":null,"allowed_sexes":null,"country":null},{"race_name":"有馬記念","aliases":[],"surface":"turf","distance_m":2500,"grade":"G1","sex_restriction":null,"allowed_sexes":null,"country":null},{"race_name":"シルクロードS","aliases":[],"surface":"turf","distance_m":1200,"grade":"G3","sex_restriction":null,"allowed_sexes":null,"country":null},{"race_name":"阪神大賞典","aliases":[],"surface":"turf","distance_m":3000,"grade":"G2","sex_restriction":null,"allowed_sexes":null,"country":null},{"race_name":"阪神C","aliases":[],"surface":"turf","distance_m":1400,"grade":"G2","sex_restriction":null,"allowed_sexes":null,"country":null},{"race_name":"カペラS","aliases":[],"surface":"dirt","distance_m":1200,"grade":"G3","sex_restriction":null,"allowed_sexes":null,"country":null},{"race_name":"高松宮記念","aliases":[],"surface":"turf","distance_m":1200,"grade":"G1","sex_restriction":null,"allowed_sexes":null,"country":null},{"race_name":"JBCスプリント","aliases":[],"surface":"dirt","distance_m":1400,"grade":"Jpn1","sex_restriction":null,"allowed_sexes":null,"country":null},{"race_name":"アルクオーツスプリント","aliases":[],"surface":"turf","distance_m":1200,"grade":"G1","sex_restriction":null,"allowed_sexes":null,"country":"UAE"},{"race_name":"ドバイゴールデンシャヒーン","aliases":[],"surface":"dirt","distance_m":1200,"grade":"G1","sex_restriction":null,"allowed_sexes":null,"country":"UAE"},{"race_name":"ドバイターフ","aliases":[],"surface":"turf","distance_m":1800,"grade":"G1","sex_restriction":null,"allowed_sexes":null,"country":"UAE"},{"race_name":"ドバイシーマクラシック","aliases":[],"surface":"turf","distance_m":2410,"grade":"G1","sex_restriction":null,"allowed_sexes":null,"country":"UAE"},{"race_name":"ドバイワールドカップ","aliases":[],"surface":"dirt","distance_m":2000,"grade":"G1","sex_restriction":null,"allowed_sexes":null,"country":"UAE"}];
  const existing=record.suitability?.target_races?.length?record.suitability.target_races:record.career?.representative_targets||[];
  const selected=[];
  for(const surface of active){
    const band=intervals[surface];if(!band||!Number.isFinite(band.lower_m)||!Number.isFinite(band.upper_m))continue;
    const long=band.upper_m>2400;
    const lower=long&&band.lower_m>2400?(band.lower_m>=3000?3000:2400):band.lower_m;
    const upper=band.upper_m;
    const permitted=races.filter(r=>r.surface===surface
      &&(!r.sex_restriction||r.sex_restriction===(female?'牝':'牡'))
      &&(!r.allowed_sexes||r.allowed_sexes.includes(female?'牝':'牡'))
      &&!(femaleClassicRoute&&openClassics.includes(r.race_name)));
    const eligible=permitted.filter(r=>r.distance_m>=lower&&r.distance_m<=upper);
    const classics=female&&surface==='turf'?['桜花賞','オークス','秋華賞'].filter(name=>eligible.some(r=>r.race_name===name)):[];
    if(classics.length){selected.push(...classics.slice(0,2));continue;}
    // No.85の保存済み目標には、公開する200m刻みのダート距離上限を適用する。
    const targetUpper=record.horse_id==='SILK_2026_085'&&surface==='dirt'?Math.ceil(upper/200)*200:upper;
    const matched=existing.map(name=>permitted.find(r=>r.distance_m>=lower&&r.distance_m<=targetUpper
      &&(r.race_name===name||r.aliases?.includes(name)))).filter(Boolean);
    if(matched.length){selected.push(matched[0].race_name);continue;}
    const order=['G1','Jpn1','G2','G3'];
    eligible.sort((a,b)=>(a.country==='UAE')-(b.country==='UAE')||order.indexOf(a.grade)-order.indexOf(b.grade)||Math.abs(a.distance_m-(lower+upper)/2)-Math.abs(b.distance_m-(lower+upper)/2)||a.race_name.localeCompare(b.race_name,'ja'));
    if(eligible.length)selected.push(eligible[0].race_name);
  }
  return {distance:labels.join('／'),turf:symbols.turf,dirt:symbols.dirt,targets:[...new Set(selected)].join('・')||'適性内の主要重賞を確認中',rule:'RAR_APTITUDE_PRESENTATION_20261128_V3'};
}


    const career = r.career || {};
    const scenarios = r.scenarios || {};
    const dreamSc = scenarios.dream || {};
    const invSc = scenarios.investment || {};
    const small = r.small || {};
    const smallStatus = r.small_status || {};
    const suitability = r.suitability || {};
    // A recruitment label is not an official registered horse name.
    const rawRegistered = String(r.registered_name ?? h.registeredNameOfficial ?? '').trim();
    const recruitmentLabel = String(r.recruitment_name || r.name || '').trim();
    const registeredName = rawRegistered === recruitmentLabel ? '' : rawRegistered;
    const hasCareerDetails = career.details_version === 'CAREER_CONSUMER_DETAILS_V1_20261121';
    const careerCategories = {
      NON_WINNER:'未勝利', CENTRAL_WINNER:'中央勝ち上がり',
      ONE_WIN_CLASS_WINNER:'1勝クラス', TWO_WIN_CLASS_WINNER:'2勝クラス',
      THREE_WIN_TO_OPEN:'3勝クラス～オープン', G3_G2:'GⅢ～GⅡ', G1_JPN1:'GⅠ／JpnⅠ'
    };
    const preferredSurfaces = Array.isArray(suitability.preferred_surfaces)
      ? suitability.preferred_surfaces.map(x => String(x || '').toLowerCase())
      : (Array.isArray(career.preferred_surfaces) ? career.preferred_surfaces.map(x => String(x || '').toLowerCase()) : []);
    const distanceMin = Number(suitability.distance_min_m ?? career.distance_min_m);
    const distanceMax = Number(suitability.distance_max_m ?? career.distance_max_m);
    const hasDistance = Number.isFinite(distanceMin) && Number.isFinite(distanceMax) && distanceMin > 0 && distanceMax >= distanceMin;
    const surfacePrefix = preferredSurfaces.includes('turf') && preferredSurfaces.includes('dirt')
      ? '芝・ダ'
      : preferredSurfaces.includes('dirt') ? 'ダ' : preferredSurfaces.includes('turf') ? '芝' : '';
    const potentialSmallKeys = ['scale_frame', 'rear', 'trunk', 'front'];
    const pedigreeSmallKeys = ['mother', 'sibling', 'sibling_winup', 'nicks'];
    const hasNumericSmall = (obj, key) => obj[key] !== null && obj[key] !== undefined && obj[key] !== '' && Number.isFinite(Number(obj[key]));
    const inferredPotentialSmallStatus = potentialSmallKeys.every(key => hasNumericSmall(small, key)) ? 'AVAILABLE' : 'UNKNOWN';
    const inferredPedigreeSmallStatus = pedigreeSmallKeys.every(key => hasNumericSmall(small, key)) ? 'AVAILABLE' : 'UNKNOWN';

    Object.assign(h, {
      name: r.name ?? h.name,
      registeredNameOfficial: registeredName,
      sex: r.sex ?? h.sex,
      sire: r.sire ?? h.sire,
      dam: r.dam ?? h.dam,
      birth: r.birth ?? h.birth,
      trainer: r.trainer ?? h.trainer,
      breeder: r.breeder ?? h.breeder,
      sharePrice: Number.isFinite(Number(r.sharePrice)) ? Number(r.sharePrice) : h.sharePrice,
      price: Number.isFinite(Number(r.price)) ? Number(r.price) : h.price,
      height: Number.isFinite(Number(r.height)) ? Number(r.height) : h.height,
      chest: Number.isFinite(Number(r.chest)) ? Number(r.chest) : h.chest,
      cannon: Number.isFinite(Number(r.cannon)) ? Number(r.cannon) : h.cannon,
      weight: Number.isFinite(Number(r.weight)) ? Number(r.weight) : h.weight,
      potential: n(r.potential, `No.${r.no}.potential`),
      pedigree: n(r.pedigree, `No.${r.no}.pedigree`),
      dream: n(r.dream, `No.${r.no}.dream`),
      roi: n(r.investment, `No.${r.no}.investment`),
      ivOfficial: n(r.investment, `No.${r.no}.investment`),
      total: n(r.total, `No.${r.no}.total`),
      officialRank: n(r.officialRank, `No.${r.no}.officialRank`),
      dreamMiddle: Number.isFinite(Number(dreamSc.middle)) ? Number(dreamSc.middle) : h.dreamMiddle,
      dreamHigh: Number.isFinite(Number(dreamSc.high)) ? Number(dreamSc.high) : h.dreamHigh,
      dreamLower: Number.isFinite(Number(dreamSc.middle)) ? Number(dreamSc.middle) : h.dreamLower,
      dreamUpper: Number.isFinite(Number(dreamSc.high)) ? Number(dreamSc.high) : h.dreamUpper,
      roiMiddlePct: Number.isFinite(Number(career.roi_middle_pct)) ? Number(career.roi_middle_pct) : h.roiMiddlePct,
      roiHighPct: Number.isFinite(Number(career.roi_high_pct)) ? Number(career.roi_high_pct) : h.roiHighPct,
      roiOfficialPct: Number.isFinite(Number(career.roi_official_pct)) ? Number(career.roi_official_pct) : h.roiOfficialPct,
      prizeMiddleYen: Number.isFinite(Number(career.middle_prize_yen)) ? Number(career.middle_prize_yen) : h.prizeMiddleYen,
      prizeHighYen: Number.isFinite(Number(career.high_prize_yen)) ? Number(career.high_prize_yen) : h.prizeHighYen,
      prizeOfficialYen: Number.isFinite(Number(career.official_prize_yen)) ? Number(career.official_prize_yen) : h.prizeOfficialYen,
      expectedPrize: Number.isFinite(Number(career.official_prize_yen)) ? Number(career.official_prize_yen) / 10000 : h.expectedPrize,
      returnRate: Number.isFinite(Number(career.roi_official_pct)) ? Number(career.roi_official_pct) / 100 : h.returnRate,
      rarStatus: r.manager_status || h.rarStatus,
      turf: preferredSurfaces.length ? (preferredSurfaces.includes('turf') ? (preferredSurfaces.length>1?'○':'◎') : (hasCareerDetails ? '主適性外' : '')) : h.turf,
      dirt: preferredSurfaces.length ? (preferredSurfaces.includes('dirt') ? (preferredSurfaces.length>1?'○':'◎') : (hasCareerDetails ? '主適性外' : '')) : h.dirt,
      distance: hasDistance ? `${surfacePrefix}${distanceMin}～${distanceMax}m` : h.distance,
      category: suitability.category || career.category || r.category
        || (hasCareerDetails && careerCategories[career.category_code] ? `${surfacePrefix}・${careerCategories[career.category_code]}（High）` : '') || h.category,
      growth: suitability.growth_display
        || ((suitability.growth_type && suitability.growth_type !== 'unknown') ? suitability.growth_type : '')
        || ((career.growth && career.growth !== 'unknown') ? career.growth : '')
        || (career.growth_status === 'NOT_INFERRED_OBJECTIVE_V1' ? '未判定（Objective v1では推定なし）' : '') || h.growth,
      targets: Array.isArray(suitability.target_races) && suitability.target_races.length
        ? suitability.target_races.join('・')
        : (Array.isArray(career.target_races) && career.target_races.length ? career.target_races.join('・')
          : (hasCareerDetails && Array.isArray(career.representative_targets) ? career.representative_targets.join('・') : h.targets)),
      careerDetails: hasCareerDetails ? career : null,
      suitabilityOrigin: r.display_origin || (hasCareerDetails ? 'PUBLISHED_CAREER' : 'DETAILS_UNAVAILABLE')
    });

    h.distanceSummary=null;h.distanceHistogramBySurface=null;h.scoringDistance='';
    const individual = suitability.individual_assessment;
    h.individualAssessment = ['rar-reference82-individual-input-estimate-v1','rar-cohort85-reference-estimate-v2','rar-cohort85-source-estimate-v3'].includes(individual?.schema_version)
      && Number(individual.no) === Number(r.no) && individual.horse_id === r.horse_id
      && individual.profile_count === 1000
      && individual.sample_counts?.surface?.turf + individual.sample_counts?.surface?.dirt === 1000
      ? individual : null;
    if (h.individualAssessment) {
      const counts=individual.sample_counts.surface;
      const symbols=surfaceSymbols(counts);
      // Legacy published assessments retain raw counts; derive display only.
      for(const k of ['turf','dirt']) h[k]=symbols?.[k] ?? '参照分布 '+counts[k]+'／1000';
      const histogram=individual.sample_counts.distance || {};
      const values=Object.entries(histogram).map(([d,n])=>[Number(d),Number(n)]).sort((a,b)=>a[0]-b[0]);
      if(values.length && values.every(([d,n])=>Number.isInteger(d)&&d>0&&Number.isInteger(n)&&n>=0)
        && values.reduce((v,[,n])=>v+n,0)===1000){
        const quantile=p=>{let sum=0;for(const [d,n] of values){sum+=n;if(sum>=Math.ceil(1000*p))return d;}};
        h.distanceSummary={p10_m:quantile(.1),p50_m:quantile(.5),p90_m:quantile(.9)};
        h.distance=quantile(.1)+'～'+quantile(.9)+'m（分布の中央80%）';
        h.distanceHistogramBySurface=individual.sample_counts.distance_by_surface || {turf:{},dirt:{}};
        if(!individual.sample_counts.distance_by_surface){
          for(const r of individual.sample_counts.joint||[]){const bucket=h.distanceHistogramBySurface[r.surface];
            if(bucket)bucket[r.distance_m]=(bucket[r.distance_m]||0)+r.count;}
        }
        if(symbols){
          const active=['turf','dirt'].filter(k=>counts[k]>=334);
          const labels=active.map(k=>{
            const bins=Object.entries(h.distanceHistogramBySurface[k]||{}).map(([d,n])=>[Number(d),Number(n)]).sort((a,b)=>a[0]-b[0]);
            if(!bins.length||!bins.every(([d,n])=>Number.isInteger(d)&&d>0&&Number.isInteger(n)&&n>=0)||bins.reduce((a,[,n])=>a+n,0)!==counts[k])return null;
            const q=p=>{let sum=0;for(const [d,n] of bins){sum+=n;if(sum>=Math.ceil(counts[k]*p))return d;}};
            return (k==='turf'?'芝':'ダート')+q(.1)+'～'+q(.9)+'m';
          });
          if(labels.length&&labels.every(Boolean))h.distance=labels.join('／')+'（参照分布）';
        }
        h.scoringDistance=hasDistance?surfacePrefix+distanceMin+'～'+distanceMax+'m':'';
      }

    }


      if(h.individualAssessment&&individual.schema_version==='rar-cohort85-source-estimate-v3'){
        const counts=individual.sample_counts.surface;
        const active=['turf','dirt'].filter(k=>counts[k]>=334);
        const intervals=individual.source_distance_intervals||{};
        const labels=active.map(k=>{const b=intervals[k],lo=b?.lower_m,hi=b?.upper_m;
          if(!Number.isInteger(lo)||!Number.isInteger(hi)||lo<=0||hi<lo||lo%100||hi%100)return null;
          const low=Math.floor(lo/200)*200,high=Math.ceil(hi/200)*200;
          return (k==='turf'?'芝':'ダート')+(low<=1000||high<=1200?'〜'+high+'m':high>2400?low+'m〜':low+'〜'+high+'m');});
        if(labels.length&&labels.every(Boolean)){h.distance=labels.join('／');h.scoringDistance=h.distance;}
      }

    // Keep each horse's recorded aptitude separate from its current score route.
    // Only the identity/score-bound 82-horse audit can supply original records.
    h.scoringSuitability = Object.fromEntries(['turf','dirt','distance','growth','category','targets'].map(key=>[key,h[key]||'']));
    h.recordedCareer = r.recorded_career || null;
    h.recordedSuitability = r.recorded_suitability || null;
    if (h.recordedSuitability) {
      for (const key of ['turf','dirt','distance','growth','category','targets']) h[key]=h.recordedSuitability[key]||'';
    }

    h.small = h.small || {};
    h.smallStatus = {
      potential: String(smallStatus.potential || inferredPotentialSmallStatus),
      pedigree: String(smallStatus.pedigree || inferredPedigreeSmallStatus)
    };
    for (const key of ['scale_frame', 'rear', 'trunk', 'front', 'mother', 'sibling', 'sibling_winup', 'nicks']) {
      if (hasNumericSmall(small, key)) h.small[key] = Number(small[key]);
    }
    if (Number.isFinite(Number(dreamSc.middle))) h.small.dream_middle = Number(dreamSc.middle);
    if (Number.isFinite(Number(dreamSc.high))) h.small.dream_high = Number(dreamSc.high);
    if (Number.isFinite(Number(invSc.official))) h.ivOfficial = Number(invSc.official);
    const presentation=aptitudePresentation(r);
    if(presentation){Object.assign(h,presentation);h.scoringDistance=presentation.distance;h.scoringSuitability=Object.fromEntries(['turf','dirt','distance','growth','category','targets'].map(k=>[k,h[k]||'']));}
    if(h.turf==='◎'&&h.dirt==='◎'){h.turf='○';h.dirt='○';}
  }

  function cloneHorse(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function blankHorse(no) {
    return {
      no, name: '', registeredNameOfficial: '', sex: '', sire: '', dam: '', birth: '', trainer: '', breeder: '',
      sharePrice: 0, price: 0, height: 0, chest: 0, cannon: 0, weight: 0,
      potential: 0, pedigree: 0, dream: 0, roi: 0, ivOfficial: 0, total: 0,
      officialRank: no, dreamMiddle: 0, dreamHigh: 0, dreamLower: 0, dreamUpper: 0,
      roiMiddlePct: 0, roiHighPct: 0, roiOfficialPct: 0,
      prizeMiddleYen: 0, prizeHighYen: 0, prizeOfficialYen: 0,
      expectedPrize: 0, returnRate: 0, full: false,
      turf: '', dirt: '', distance: '', category: '', growth: '', targets: '', comment: '',
      small: {},
      smallStatus: { potential: 'UNKNOWN', pedigree: 'UNKNOWN' }
    };
  }

  function applyDataset(data) {
    if (typeof HORSES === 'undefined' || !Array.isArray(HORSES)) {
      throw new Error('RAR HORSES base is unavailable');
    }
    if (!staticHorseSnapshot) staticHorseSnapshot = HORSES.map(cloneHorse);
    const legacyByNo = new Map(staticHorseSnapshot.map(h => [Number(h.no), h]));
    const nextHorses = data.records.map(r => {
      const no = Number(r.no);
      const base = data.dataset_key === LEGACY_DATASET.dataset_key && legacyByNo.has(no)
        ? cloneHorse(legacyByNo.get(no))
        : blankHorse(no);
      if (data.dataset_key === LEGACY_DATASET.dataset_key && legacyByNo.has(no)) {
        base.legacySuitability = base.legacySuitability || Object.fromEntries(['turf','dirt','distance','growth','category','targets'].map(key => [key,base[key] || '']));
        // A successful API sync must not mix current scores with legacy aptitude.
        for (const key of ['turf','dirt','distance','growth','category','targets']) base[key] = '';
      }
      patchHorse(base, auditedDisplayRecord(r,data.dataset_key));
      applyRegisteredNameOverride(base, data.dataset_key);
      applyRecruitmentSnapshot(base, data.dataset_key);
      if (!base.turf && !base.dirt && r.career?.surface === 'turf') base.turf = '◎';
      if (!base.turf && !base.dirt && r.career?.surface === 'dirt') base.dirt = '◎';
      if (!base.turf && !base.dirt && r.career?.surface === 'both') { base.turf = '◎'; base.dirt = '◎'; }
      return base;
    });
    HORSES.splice(0, HORSES.length, ...nextHorses);
    renderRecruitmentUpdate(data, nextHorses);

    if (typeof CAREER_META !== 'undefined' && CAREER_META) {
      for (const key of Object.keys(CAREER_META)) delete CAREER_META[key];
      for (const r of data.records) {
        const no = Number(r.no);
        const career = r.career || {};
        CAREER_META[String(no)] = {
          middleStarts: Number(career.middle_starts || 0),
          highStarts: Number(career.high_starts || 0),
          surface: career.surface || 'turf'
        };
      }
    }

    // Publish dataset metadata before refreshing UI so every renderer sees
    // the same dataset identity/count as the HORSES array it is rendering.
    window.__RAR_SYSTEM_MASTER__ = {
      version_id: data.version_id,
      payload_sha256: data.payload_sha256,
      consumer_records_sha256: data.consumer_records_sha256,
      source_submission_id: data.source_submission_id,
      transferred_at: data.transferred_at,
      record_count: data.record_count,
      season_year: data.season_year,
      club_id: data.club_id,
      club_name: data.club_name,
      dataset_key: data.dataset_key
    };
    for (const fn of ['syncBaseControls', 'syncScenarioButtons', 'syncBaseScenarioButtons', 'renderRanking', 'renderSearch', 'updateMyPage', 'updateAppDiagnostics']) {
      try {
        if (typeof globalThis[fn] === 'function') globalThis[fn]();
        else if (typeof eval(fn) === 'function') eval(fn)();
      } catch (e) {
        console.warn(`[RAR SYSTEM MASTER] ${fn} refresh skipped`, e);
      }
    }
  }

  function formatTokyo(iso) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return String(iso);
    return new Intl.DateTimeFormat('ja-JP', {
      timeZone: 'Asia/Tokyo', year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', hour12: false
    }).format(d).replaceAll('/', '/');
  }

  async function selectDataset(datasetKey) {
    const requested = String(datasetKey || '').trim();
    const selected = availableDatasets.find(d => d.dataset_key === requested);
    if (!selected) throw new Error(`unknown dataset: ${requested}`);
    const detail = { ...selected, active_dataset_key: activeDatasetKey };
    window.dispatchEvent(new CustomEvent('rar:dataset-selection-requested', { detail }));
    setStatus(`切替中 ${selected.season_year} ${selected.club_name}…`);
    try {
      const res = await fetch(`${DATASET_API_BASE}${encodeURIComponent(requested)}`, { cache: 'no-store', mode: 'cors' });
      if (!res.ok) throw new Error(`consumer dataset API HTTP ${res.status}`);
      const data = validateDataset(await res.json());
      await expandStoredCareerDetails(data);
      await loadAuditedCareerDisplay(data);
      if (data.dataset_key !== requested) throw new Error(`dataset response mismatch: ${data.dataset_key}`);
      window.dispatchEvent(new CustomEvent('rar:dataset-before-apply', { detail: {
        season_year: data.season_year,
        club_id: data.club_id,
        club_name: data.club_name,
        dataset_key: data.dataset_key,
        record_count: data.record_count
      } }));
      updateDatasetCatalog(data);
      applyDataset(data);
      activeDatasetKey = data.dataset_key;
      saveLastDatasetKey(activeDatasetKey);
      renderDatasetSelectorOptions(data.season_year, data.dataset_key);
      setStatus(`最終更新 ${formatTokyo(data.transferred_at)}`);
      window.dispatchEvent(new CustomEvent('rar:dataset-changed', { detail: { ...window.__RAR_SYSTEM_MASTER__ } }));
      return window.__RAR_SYSTEM_MASTER__;
    } catch (e) {
      console.error('[RAR SYSTEM MASTER] dataset switch failed; active dataset kept', e);
      window.dispatchEvent(new CustomEvent('rar:dataset-apply-failed', { detail: {
        dataset_key: activeDatasetKey,
        failed_dataset_key: requested
      } }));
      renderDatasetSelectorOptions(null, activeDatasetKey);
      setStatus('切替失敗｜現在データを継続', 'error');
      return null;
    }
  }

  async function sync() {
    ensureStatusEl();
    ensureDatasetSelectorStyle();
    renderDatasetSelectorOptions(LEGACY_DATASET.season_year, LEGACY_DATASET.dataset_key);
    renderDatasetUpdateHistory();
    setStatus('最終更新 確認中…');
    try {
      const res = await fetch(API_URL, { cache: 'no-store', mode: 'cors' });
      if (!res.ok) throw new Error(`consumer API HTTP ${res.status}`);
      const data = validateDataset(await res.json());
      await expandStoredCareerDetails(data);
      await loadAuditedCareerDisplay(data);
      window.dispatchEvent(new CustomEvent('rar:dataset-before-apply', { detail: {
        season_year: data.season_year,
        club_id: data.club_id,
        club_name: data.club_name,
        dataset_key: data.dataset_key,
        record_count: data.record_count
      } }));
      updateDatasetCatalog(data);
      applyDataset(data);
      activeDatasetKey = data.dataset_key;
      renderDatasetSelectorOptions(data.season_year, data.dataset_key);
      setStatus(`最終更新 ${formatTokyo(data.transferred_at)}`);

      const preferredKey = loadLastDatasetKey();
      if (preferredKey && preferredKey !== activeDatasetKey && availableDatasets.some(d => d.dataset_key === preferredKey)) {
        const restored = await selectDataset(preferredKey);
        if (restored) {
          console.info('[RAR SYSTEM MASTER] restored last dataset', restored);
          return restored;
        }
      }
      saveLastDatasetKey(activeDatasetKey);
      console.info('[RAR SYSTEM MASTER] synced', window.__RAR_SYSTEM_MASTER__);
      return window.__RAR_SYSTEM_MASTER__;
    } catch (e) {
      console.error('[RAR SYSTEM MASTER] sync failed; static fallback kept', e);
      setStatus('最終更新 取得不可｜保存データ表示', 'fallback');
      return null;
    }
  }

  window.RARDatasetSelector = {
    get activeDatasetKey() { return activeDatasetKey; },
    get availableDatasets() { return availableDatasets.map(d => ({ ...d })); },
    normalizeDatasetIdentity,
    render: renderDatasetSelectorOptions,
    select: selectDataset
  };
  window.RARSystemMasterSync = { sync, validateDataset };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => queueMicrotask(sync), { once: true });
  } else {
    queueMicrotask(sync);
  }
})();

