/* global React */
// Building/resource definitions for SCP Foundation Site

// =================== RESOURCES ===================
const RESOURCES = [
  { id: 'cash',  name: '資金',       glyph: '¥', cls: 'cash',  rate: 1280 },
  { id: 'staff', name: '人材',       glyph: '人', cls: 'staff', rate: 96 },
  { id: 'food',  name: '食料',       glyph: '麦', cls: 'food',  rate: 540 },
  { id: 'power', name: '電力',       glyph: '⚡', cls: 'power', rate: 320 },
  { id: 'stone', name: '石材',       glyph: '◼', cls: 'stone', rate: 240 },
  { id: 'iron',  name: '鉄',         glyph: 'Fe', cls: 'iron',  rate: 180 },
  { id: 'oil',   name: '石油',       glyph: '油', cls: 'oil',   rate: 120 },
  { id: 'parts', name: '部品',       glyph: '部', cls: 'parts', rate: 64 },
  { id: 'chip',  name: '電子部品',   glyph: 'IC', cls: 'chip',  rate: 32 },
  { id: 'data',  name: '研究データ', glyph: 'D',  cls: 'data',  rate: 18 },
];

const INITIAL_STORE = {
  cash: 248130, staff: 18420, food: 95210, power: 32140, stone: 41200,
  iron: 28430, oil: 12830, parts: 4120, chip: 2810, data: 1850,
  gold: 12480,
};

// Format big numbers — 1.2M / 248.1K / 1234
function fmtNum(n) {
  if (n == null) return "0";
  const abs = Math.abs(n);
  if (abs >= 1e9) return (n/1e9).toFixed(2) + "B";
  if (abs >= 1e6) return (n/1e6).toFixed(2) + "M";
  if (abs >= 1e4) return (n/1e3).toFixed(1) + "K";
  if (abs >= 1e3) return (Math.floor(n/100)/10).toFixed(1).replace(/\.0$/,"") + "K";
  return Math.floor(n).toString();
}

function fmtTime(s) {
  if (s <= 0) return "00:00";
  const h = Math.floor(s/3600);
  const m = Math.floor((s%3600)/60);
  const ss = Math.floor(s%60);
  if (h > 0) return `${h}:${String(m).padStart(2,"0")}:${String(ss).padStart(2,"0")}`;
  return `${String(m).padStart(2,"0")}:${String(ss).padStart(2,"0")}`;
}

// =================== BUILDING TYPES ===================
// kind: 'main' | 'sub' | 'wall' | 'special'
// shape: { w, d, layers: [{ h, skin, decor }] } in tile units
// Each tile = TILE px. Buildings span w×d tiles.
const BUILDING_TYPES = {
  // ---------- MAIN ----------
  hq: {
    name: '財団サイト本部', code: 'SITE-HQ', kind: 'main',
    desc: '全施設を統括する評議会本部。レベル上限を解放し、サイト全体の能力上限を引き上げる。',
    w: 3, d: 3,
    color: '#9c9683',
    icon: 'HQ',
    profile: 'hq',
  },
  sec: { name: '保安訓練施設', code: 'SEC-TRN', kind: 'main',
    desc: 'セキュリティ部隊を訓練。歩兵・戦術・装甲車・砲兵の四兵種を編成可能。',
    w: 2, d: 2, icon: '保', profile: 'barracks' },
  mtf: { name: '機動部隊訓練施設', code: 'MTF-TRN', kind: 'main',
    desc: '機動部隊(MTF)を訓練。Keter級事案への即応戦力。',
    w: 2, d: 2, icon: 'M', profile: 'barracks' },
  rrt: { name: '迅速対応訓練施設', code: 'RRT-TRN', kind: 'main',
    desc: '迅速対応チーム(RRT)を訓練。サイト防衛と奪還作戦に特化。',
    w: 2, d: 2, icon: 'R', profile: 'barracks' },
  intel: { name: '諜報訓練施設', code: 'INT-TRN', kind: 'main',
    desc: '情報機関の部隊を訓練。偵察・潜入・遠隔観測に特化。',
    w: 2, d: 2, icon: 'I', profile: 'comms' },
  isd: { name: '内部保安訓練施設', code: 'ISD-TRN', kind: 'main',
    desc: '内部保安部の部隊を訓練。サイト内反乱・スパイの粛清。',
    w: 2, d: 2, icon: '内', profile: 'comms' },
  wall: { name: '防壁', code: 'WALL', kind: 'main',
    desc: 'サイト境界の防壁。トラップを設置し侵攻を遅延させる。',
    w: 3, d: 1, icon: '壁', profile: 'wall' },
  storage: { name: '倉庫', code: 'WHS', kind: 'main',
    desc: '攻撃を受けた際、保管量上限まで資源を保護する。',
    w: 2, d: 2, icon: '倉', profile: 'warehouse' },
  radar: { name: 'レーダー施設', code: 'RDR', kind: 'main',
    desc: '敵行軍・偵察・拠点情報を事前検知。情報範囲を拡大する。',
    w: 2, d: 2, icon: 'R', profile: 'radar' },
  research: { name: '研究施設', code: 'R&D', kind: 'main',
    desc: '12ジャンルの技術ツリーを進行。基地全体を恒常強化する。',
    w: 2, d: 2, icon: 'L', profile: 'lab' },
  arsenal: { name: '兵器工場', code: 'ARM', kind: 'main',
    desc: '指揮官用装備を製造。素材から銃・防具・道具まで生産。',
    w: 2, d: 2, icon: 'A', profile: 'factory' },
  scp_safe: { name: '収容施設', code: 'CONT-S', kind: 'main',
    desc: 'Safe級SCPを収容。安定収容で研究データを継続産出する。',
    w: 2, d: 2, icon: 'S', profile: 'containment_s' },
  scp_euclid: { name: '強化収容施設', code: 'CONT-E', kind: 'main',
    desc: 'Euclid級SCPを収容。違反確率は上昇するが研究効率も上昇。',
    w: 2, d: 2, icon: 'E', profile: 'containment_e' },
  scp_keter: { name: '重収容施設', code: 'CONT-K', kind: 'main',
    desc: 'Keter級SCPを収容。最大警戒態勢が必要。違反時はサイト規模の損害。',
    w: 2, d: 2, icon: 'K', profile: 'containment_k' },

  // ---------- SUB (production) ----------
  bank:   { name: '銀行',         code: 'BNK', kind: 'sub', desc: '資金の自動産出。', w:1, d:1, icon:'¥', profile:'sub_bank',  produces: 'cash' },
  dorm:   { name: '職員宿舎',     code: 'DRM', kind: 'sub', desc: '人材の自動産出。', w:1, d:1, icon:'人', profile:'sub_dorm',  produces: 'staff' },
  farm:   { name: '農業',         code: 'AGR', kind: 'sub', desc: '食料の自動産出。', w:1, d:1, icon:'麦', profile:'sub_farm',  produces: 'food' },
  pwr:    { name: '発電施設',     code: 'PWR', kind: 'sub', desc: '電力の自動産出。', w:1, d:1, icon:'⚡', profile:'sub_power', produces: 'power' },
  quarry: { name: '採石場',       code: 'QRY', kind: 'sub', desc: '石材の自動産出。', w:1, d:1, icon:'◼', profile:'sub_quarry',produces: 'stone' },
  iron:   { name: '鉄採鉱所',     code: 'IRN', kind: 'sub', desc: '鉄の自動産出。',   w:1, d:1, icon:'Fe',profile:'sub_iron',  produces: 'iron' },
  oil:    { name: '油田ポンプ',   code: 'OIL', kind: 'sub', desc: '石油の自動産出。', w:1, d:1, icon:'油', profile:'sub_oil',   produces: 'oil' },
  mech:   { name: '機械工場',     code: 'MEC', kind: 'sub', desc: '部品の自動産出。', w:1, d:1, icon:'部', profile:'sub_mech',  produces: 'parts' },
  semi:   { name: '半導体ラボ',   code: 'SMC', kind: 'sub', desc: '電子部品の自動産出。', w:1, d:1, icon:'IC',profile:'sub_semi', produces: 'chip' },
  exp:    { name: '実験センター', code: 'EXP', kind: 'sub', desc: '研究データの自動産出。', w:1, d:1, icon:'D', profile:'sub_lab', produces: 'data' },
};

// =================== INITIAL LAYOUT ===================
// Site is 15 wide × 10 deep (cols × rows)
// Coordinates: { x, y, type, lv, key }
const SITE_COLS = 15;
const SITE_ROWS = 10;

const INITIAL_BUILDINGS = [
  // Center HQ
  { key:'hq1',     x: 6, y: 4, type:'hq',         lv: 18 },

  // Training facilities (around HQ)
  { key:'sec1',    x: 3, y: 4, type:'sec',        lv: 16 },
  { key:'mtf1',    x: 9, y: 4, type:'mtf',        lv: 15 },
  { key:'rrt1',    x: 6, y: 1, type:'rrt',        lv: 14 },
  { key:'intel1',  x: 11, y: 2, type:'intel',     lv: 12 },
  { key:'isd1',    x: 3, y: 7, type:'isd',        lv: 13 },

  // Research, arsenal, radar
  { key:'rd1',     x: 9, y: 7, type:'research',   lv: 17 },
  { key:'arm1',    x: 11, y: 5, type:'arsenal',   lv: 14 },
  { key:'rdr1',    x: 1, y: 1, type:'radar',      lv: 11 },
  { key:'whs1',    x: 1, y: 4, type:'storage',    lv: 12 },

  // Containment row (south)
  { key:'cs1',     x: 6, y: 7, type:'scp_safe',   lv: 12 },
  { key:'ce1',     x: 11, y: 7, type:'scp_euclid',lv: 10 },
  { key:'ck1',     x: 13, y: 4, type:'scp_keter', lv: 8  },

  // Wall (north strip)
  { key:'wall1',   x: 1,  y: 9, type:'wall', lv: 9 },
  { key:'wall2',   x: 5,  y: 9, type:'wall', lv: 9 },
  { key:'wall3',   x: 9,  y: 9, type:'wall', lv: 9 },
  { key:'wall4',   x: 12, y: 9, type:'wall', lv: 9 },

  // Sub buildings — production farm
  { key:'bnk1',  x:0, y:0, type:'bank',   lv: 12 },
  { key:'bnk2',  x:14,y:0, type:'bank',   lv: 11 },
  { key:'drm1',  x:0, y:3, type:'dorm',   lv: 10 },
  { key:'drm2',  x:14,y:1, type:'dorm',   lv: 10 },
  { key:'agr1',  x:0, y:6, type:'farm',   lv: 9 },
  { key:'agr2',  x:14,y:8, type:'farm',   lv: 9 },
  { key:'pwr1',  x:8, y:0, type:'pwr',    lv: 11 },
  { key:'qry1',  x:14,y:6, type:'quarry', lv: 10 },
  { key:'irn1',  x:14,y:3, type:'iron',   lv: 10 },
  { key:'oil1',  x:0, y:8, type:'oil',    lv: 9  },
  { key:'mec1',  x:5, y:6, type:'mech',   lv: 10 },
  { key:'smc1',  x:13,y:1, type:'semi',   lv: 8  },
  { key:'exp1',  x:8, y:6, type:'exp',    lv: 11 },
  { key:'exp2',  x:0, y:5, type:'exp',    lv: 9  },
  { key:'agr3',  x:3, y:0, type:'farm',   lv: 9  },
  { key:'pwr2',  x:5, y:0, type:'pwr',    lv: 10 },
];

// Cost scaling per level
function buildingCost(typeKey, lv) {
  const base = {
    cash: 12000, staff: 600, stone: 1800, iron: 1200, parts: 80,
    food: 2400, oil: 200, chip: 30, power: 0, data: 0,
  };
  const m = Math.pow(1.42, lv);
  return Object.fromEntries(Object.entries(base).map(([k,v]) => [k, Math.floor(v*m)]));
}
function buildingTime(typeKey, lv) {
  // seconds
  return Math.floor(60 * Math.pow(1.32, lv));
}
function buildingPower(typeKey, lv) {
  const t = BUILDING_TYPES[typeKey];
  const base = t.kind === 'main' ? 320 : 90;
  return Math.floor(base * lv * 1.4);
}

// Stage labels for footer / quick links
const FOOTER_NAV = [
  { id:'world',    label:'ワールドマップ', glyph:'W', badge: null },
  { id:'mission',  label:'ミッション',     glyph:'M', badge: 3 },
  { id:'item',     label:'アイテム',       glyph:'I', badge: null },
  { id:'alli',     label:'同盟',           glyph:'A', badge: 1 },
  { id:'mail',     label:'メール',         glyph:'@', badge: 7 },
  { id:'more',     label:'その他',         glyph:'⋯', badge: null },
];

window.RESOURCES = RESOURCES;
window.INITIAL_STORE = INITIAL_STORE;
window.fmtNum = fmtNum;
window.fmtTime = fmtTime;
window.BUILDING_TYPES = BUILDING_TYPES;
window.SITE_COLS = SITE_COLS;
window.SITE_ROWS = SITE_ROWS;
window.INITIAL_BUILDINGS = INITIAL_BUILDINGS;
window.buildingCost = buildingCost;
window.buildingTime = buildingTime;
window.buildingPower = buildingPower;
window.FOOTER_NAV = FOOTER_NAV;
