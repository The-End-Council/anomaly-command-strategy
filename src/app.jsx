/* global React, ReactDOM, INITIAL_STORE, RESOURCES, BUILDING_TYPES, INITIAL_BUILDINGS,
   SITE_COLS, SITE_ROWS, IsoMap_TILE, Building, Building2D, Wasteland,
   Header, Footer, OverFooter, DetailPanel,
   buildingCost, buildingTime, buildingPower, useTweaks, TweaksPanel, TweakSection,
   TweakRadio, TweakSlider, TweakToggle, TweakColor, fmtNum, fmtTime */
const { useState, useEffect, useRef, useMemo, useCallback } = React;

const TILE = IsoMap_TILE;
const TILE2D = 56;
// outer wasteland surrounds the site by this many "site cells" worth on each side
const PAD_X = 6;  // cols of wasteland
const PAD_Y = 4;

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "viewMode": "iso",
  "compactHud": true,
  "tilt": 56,
  "rotZ": -38,
  "scale": 1,
  "showGrid": true,
  "labels": "smart"
}/*EDITMODE-END*/;

function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const is2D = t.viewMode === '2d';

  const [store, setStore] = useState(INITIAL_STORE);
  const [buildings, setBuildings] = useState(INITIAL_BUILDINGS.map(b => ({...b})));
  const [selected, setSelected] = useState(null);
  const [moveMode, setMoveMode] = useState(false);
  const [pan, setPan] = useState({ x: 0, y: -40 });
  const [zoom, setZoom] = useState(1);
  const [toasts, setToasts] = useState([]);
  const [tick, setTick] = useState(0);
  const [drag, setDrag] = useState(null); // {key, dx, dy, gx, gy, valid, mode:'iso'|'2d'}

  const commander = {
    name: 'Dr. ████████',
    lv: 42, vip: 8, power: 3284910,
    wins: 318, losses: 47, kills: 92,
    xpPct: 64, affPct: 38, staPct: 86,
  };

  const rates = useMemo(() => {
    const r = Object.fromEntries(RESOURCES.map(x => [x.id, 0]));
    buildings.forEach(b => {
      const ty = BUILDING_TYPES[b.type];
      if (ty.produces) {
        const base = RESOURCES.find(x => x.id === ty.produces).rate;
        r[ty.produces] += Math.floor(base * Math.pow(1.18, b.lv));
      }
    });
    return r;
  }, [buildings]);

  const timers = useMemo(() => {
    const list = [];
    buildings.forEach(b => {
      if (b.upgrading) {
        list.push({ key:'b'+b.key, kind:'build', icon: BUILDING_TYPES[b.type].icon,
          remain: b.upgradeRemain, label: BUILDING_TYPES[b.type].name+' Lv'+(b.lv+1) });
      }
    });
    list.push({ key:'r0', kind:'research', icon:'L', remain: 4820, label:'経済研究 Lv12' });
    list.push({ key:'t0', kind:'train', icon:'M', remain: 1240, label:'MTF工作員 ×120' });
    return list;
  }, [buildings, tick]);

  const mission = { title:'研究施設をLv18へ強化', sub:'TASK-04 / 異常研究ツリー解放まで残り 1 段階' };
  const chats = [
    { scope:'alli', who:'D-9341', msg:'本部裏のKeter収容、援軍頼む。15分以内', ts:'21:42' },
    { scope:'world', who:'O5-7', msg:'第3区画でMTF-ε-11と接触報告', ts:'21:43' },
    { scope:'sys', who:'SYSTEM', msg:'収容違反警報レベル2 / 自動防壁起動', ts:'21:44' },
  ];

  useEffect(() => {
    const id = setInterval(() => {
      setTick(t => t+1);
      setStore(prev => {
        const next = {...prev};
        RESOURCES.forEach(r => {
          next[r.id] = (prev[r.id] || 0) + Math.max(1, Math.floor((rates[r.id] || 0) / 36));
        });
        return next;
      });
      setBuildings(prev => prev.map(b => {
        if (!b.upgrading) return b;
        const remain = b.upgradeRemain - 1;
        if (remain <= 0) {
          pushToast('完了: ' + BUILDING_TYPES[b.type].name + ' Lv' + (b.lv+1));
          return { ...b, lv: b.lv+1, upgrading: false, upgradeRemain: 0, upgradeTotal: 0 };
        }
        return { ...b, upgradeRemain: remain };
      }));
    }, 1000);
    return () => clearInterval(id);
  }, [rates]);

  function pushToast(msg, kind='ok') {
    const id = Math.random().toString(36).slice(2);
    setToasts(t => [...t, {id, msg, kind}]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 2700);
  }

  const selB = buildings.find(b => b.key === selected);
  const selT = selB ? BUILDING_TYPES[selB.type] : null;

  function handleUpgrade() {
    if (!selB) return;
    const cost = buildingCost(selB.type, selB.lv);
    const time = buildingTime(selB.type, selB.lv);
    for (const [k,v] of Object.entries(cost)) {
      if (v > 0 && (store[k] || 0) < v) {
        pushToast('資源不足: ' + (RESOURCES.find(r => r.id===k)?.name || k), 'warn');
        return;
      }
    }
    setStore(prev => {
      const n = {...prev};
      Object.entries(cost).forEach(([k,v]) => { if (v>0) n[k] = (n[k]||0) - v; });
      return n;
    });
    setBuildings(prev => prev.map(b =>
      b.key === selB.key ? { ...b, upgrading: true, upgradeRemain: time, upgradeTotal: time } : b
    ));
    pushToast('建設開始: ' + selT.name + ' Lv' + (selB.lv+1));
  }

  function handleMove() {
    if (!selB) return;
    setMoveMode(true);
    pushToast('移動先のマスをクリック (またはドラッグ)');
  }

  function placeAt(x, y) {
    if (!moveMode || !selB) return;
    if (!moveValid(x, y)) { pushToast('配置不可', 'warn'); return; }
    setBuildings(prev => prev.map(b => b.key === selB.key ? {...b, x, y} : b));
    setMoveMode(false);
    pushToast('再配置完了');
  }

  function handleNav(id) {
    pushToast({
      world: 'ワールドマップを開く', mission: 'ミッション一覧',
      item: 'インベントリ', alli: '同盟HQ', mail: 'メールボックス', more: 'メニュー',
    }[id] || id);
  }

  // ----- Drag-to-move (hold-and-drag) -----
  // Works in both iso and 2D. In iso we project mouse delta back through inverse transform;
  // for simplicity we use a 2D-screen drag that approximates by treating the iso plane
  // as a slanted top-down. Both modes snap to grid on drop.
  const stageRef = useRef(null);
  const worldRef = useRef(null);
  const holdTimer = useRef(null);
  const dragRef = useRef(null);

  const moveValid = useCallback((x, y, ignoreKey=null) => {
    const key = ignoreKey ?? selB?.key;
    const type = ignoreKey
      ? buildings.find(b => b.key === ignoreKey) && BUILDING_TYPES[buildings.find(b => b.key === ignoreKey).type]
      : (selB ? BUILDING_TYPES[selB.type] : null);
    if (!type) return false;
    if (x < 0 || y < 0 || x + type.w > SITE_COLS || y + type.d > SITE_ROWS) return false;
    return !buildings.some(b => {
      if (b.key === key) return false;
      const bt = BUILDING_TYPES[b.type];
      return !(x + type.w <= b.x || x >= b.x + bt.w || y + type.d <= b.y || y >= b.y + bt.d);
    });
  }, [selB, buildings]);

  function startBuildingMouseDown(key, e) {
    if (e.button !== 0) return;
    e.stopPropagation();
    const startX = e.clientX, startY = e.clientY;
    const b = buildings.find(x => x.key === key);
    if (!b || b.upgrading) return;

    let started = false;
    holdTimer.current = setTimeout(() => {
      // Begin drag
      started = true;
      const tile = is2D ? TILE2D : TILE;
      dragRef.current = {
        key, startX, startY,
        origX: b.x, origY: b.y,
        gx: b.x, gy: b.y,
        valid: true,
        tile,
      };
      setDrag({ key, gx: b.x, gy: b.y, valid: true });
      // selection follows
      setSelected(key);
    }, 320);

    const onMove = (ev) => {
      if (!started) {
        if (Math.hypot(ev.clientX - startX, ev.clientY - startY) > 4) {
          // small wiggle before hold completes — cancel hold to allow click
          // (we keep waiting; click will fire on mouseup)
        }
        return;
      }
      const d = dragRef.current; if (!d) return;
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      // Convert screen delta to world tiles. For iso mode, undo rotZ + tilt scaling roughly.
      // Use the inverse: world dx ≈ (sx*cos - sy*sin/cos(tilt)) / tile, world dy ≈ (sx*sin + sy*cos/cos(tilt)) / tile
      let wx, wy;
      const z = zoom * t.scale;
      if (is2D) {
        wx = dx / (d.tile * z);
        wy = dy / (d.tile * z);
      } else {
        const rad = (-t.rotZ) * Math.PI / 180;
        const cos = Math.cos(rad), sin = Math.sin(rad);
        const tiltScale = Math.cos(t.tilt * Math.PI / 180);
        const lx = dx / z;
        const ly = (dy / z) / tiltScale;
        // because world is rotated by rotZ around Z, then tilted, undo rotation:
        wx = (lx * cos + ly * sin) / d.tile;
        wy = (-lx * sin + ly * cos) / d.tile;
      }
      let nx = Math.round(d.origX + wx);
      let ny = Math.round(d.origY + wy);
      // clamp
      const ty = BUILDING_TYPES[buildings.find(x => x.key === key).type];
      nx = Math.max(0, Math.min(SITE_COLS - ty.w, nx));
      ny = Math.max(0, Math.min(SITE_ROWS - ty.d, ny));
      const valid = moveValid(nx, ny, key);
      d.gx = nx; d.gy = ny; d.valid = valid;
      setDrag({ key, gx: nx, gy: ny, valid });
    };

    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      if (holdTimer.current) { clearTimeout(holdTimer.current); holdTimer.current = null; }
      if (started) {
        const d = dragRef.current;
        if (d && d.valid) {
          setBuildings(prev => prev.map(x => x.key === key ? {...x, x: d.gx, y: d.gy} : x));
          if (d.gx !== d.origX || d.gy !== d.origY) pushToast('再配置完了');
        } else {
          pushToast('配置不可', 'warn');
        }
        dragRef.current = null;
        setDrag(null);
      } else {
        // it was a click — select
        setSelected(key);
      }
    };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  }

  // Stage pan & zoom (only when not on a building)
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    let dragging = false; let sx=0, sy=0; let psx=0, psy=0;
    const md = (e) => {
      if (e.target.closest('.bldg') || e.target.closest('.bldg2d') || e.target.closest('.tile-hit')) return;
      dragging = true; sx = e.clientX; sy = e.clientY;
      psx = pan.x; psy = pan.y;
      el.style.cursor = 'grabbing';
    };
    const mm = (e) => { if (!dragging) return;
      setPan({ x: psx + (e.clientX - sx), y: psy + (e.clientY - sy) }); };
    const mu = () => { dragging = false; el.style.cursor = ''; };
    const wh = (e) => { if (!el.contains(e.target)) return;
      e.preventDefault();
      setZoom(z => Math.max(0.6, Math.min(1.6, z + (e.deltaY < 0 ? 0.05 : -0.05))));
    };
    el.addEventListener('mousedown', md);
    window.addEventListener('mousemove', mm);
    window.addEventListener('mouseup', mu);
    el.addEventListener('wheel', wh, { passive: false });
    return () => {
      el.removeEventListener('mousedown', md);
      window.removeEventListener('mousemove', mm);
      window.removeEventListener('mouseup', mu);
      el.removeEventListener('wheel', wh);
    };
  }, [pan.x, pan.y]);

  // World/site geometry
  const tile = is2D ? TILE2D : TILE;
  const SITE_W = SITE_COLS * tile;
  const SITE_H = SITE_ROWS * tile;
  const WORLD_W = SITE_W + PAD_X * tile * 2;
  const WORLD_H = SITE_H + PAD_Y * tile * 2;
  const SITE_X = PAD_X * tile;
  const SITE_Y = PAD_Y * tile;
  const INNER = { x: SITE_X, y: SITE_Y, w: SITE_W, h: SITE_H };

  const isoTransform = is2D
    ? `translate(-50%, -50%) translate(${pan.x}px, ${pan.y}px) scale(${zoom * t.scale})`
    : `translate(-50%, -50%) translate(${pan.x}px, ${pan.y}px) scale(${zoom * t.scale}) rotateX(${t.tilt}deg) rotateZ(${t.rotZ}deg)`;

  // tiles for hit detection (only inside the site area)
  const TILES = [];
  for (let y=0; y<SITE_ROWS; y++) for (let x=0; x<SITE_COLS; x++) TILES.push({x,y});

  // Render preview position when dragging
  const ghostBldg = drag ? buildings.find(b => b.key === drag.key) : null;
  const ghostType = ghostBldg ? BUILDING_TYPES[ghostBldg.type] : null;

  return (
    <div className="app" data-screen-label="Site Home">
      <div className="doc-watermark"/>
      <Header
        store={store} rates={rates} commander={commander} timers={timers}
        onTimerClick={(t) => pushToast(t.label)}
        onResourceClick={(id) => pushToast(`${RESOURCES.find(r=>r.id===id).name} 産出 +${fmtNum(rates[id])}/h`)}
      />

      {/* MAP STAGE */}
      <div className="stage" ref={stageRef}>
        <div className="iso-viewport">
          <div ref={worldRef} className={`iso-world ${is2D ? 'flat' : ''}`}
            style={{
              transform: isoTransform,
              width: WORLD_W, height: WORLD_H,
              marginLeft: -WORLD_W/2, marginTop: -WORLD_H/2,
              transformStyle: is2D ? 'flat' : 'preserve-3d',
            }}>

            {/* WASTELAND outer ground */}
            <div className="wasteland-ground" style={{
              position:'absolute', left:0, top:0, width: WORLD_W, height: WORLD_H,
            }}/>
            <Wasteland W={WORLD_W} D={WORLD_H} INNER={INNER}/>

            {/* SITE inner concrete pad (with hazard frame & roads) */}
            <div className="site-ground" style={{
              position:'absolute', left: SITE_X, top: SITE_Y,
              width: SITE_W, height: SITE_H,
              transform: is2D ? 'none' : 'translateZ(1px)',
            }}/>
            {/* Roads — cross at center */}
            <div className="site-road-h" style={{
              position:'absolute', left: SITE_X + 4, top: SITE_Y + SITE_H/2 - 14,
              width: SITE_W - 8, height: 28,
            }}/>
            <div className="site-road-v" style={{
              position:'absolute', left: SITE_X + SITE_W/2 - 14, top: SITE_Y + 4,
              width: 28, height: SITE_H - 8,
            }}/>
            {/* Helipad */}
            <div className="helipad" style={{
              left: SITE_X + SITE_W - 88, top: SITE_Y + SITE_H - 88,
            }}/>

            {/* Hazard chevron border (corners frame the site) */}
            <div className="hazard-band" style={{
              position:'absolute', left: SITE_X-3, top: SITE_Y-3, width: SITE_W+6, height: 4,
            }}/>
            <div className="hazard-band" style={{
              position:'absolute', left: SITE_X-3, top: SITE_Y+SITE_H-1, width: SITE_W+6, height: 4,
            }}/>
            <div className="hazard-band" style={{
              position:'absolute', left: SITE_X-3, top: SITE_Y-3, width: 4, height: SITE_H+6,
            }}/>
            <div className="hazard-band" style={{
              position:'absolute', left: SITE_X+SITE_W-1, top: SITE_Y-3, width: 4, height: SITE_H+6,
            }}/>

            {/* Site address */}
            <div style={{
              position:'absolute', left: SITE_X + SITE_W/2 - 80, top: SITE_Y - 30,
              width: 160, textAlign:'center',
              font:'700 12px/1 var(--font-mono)',
              color:'#d4a02a', letterSpacing:'0.2em',
              textShadow:'0 1px 0 #000',
            }}>SITE-██ / SECTOR-A</div>

            {/* Grid lines (only inside the site, only in iso) */}
            {t.showGrid && !is2D && (
              <svg className="grid-svg" width={SITE_W} height={SITE_H}
                style={{position:'absolute', left:SITE_X, top:SITE_Y, pointerEvents:'none'}}>
                {Array.from({length: SITE_COLS+1}).map((_,i)=>(
                  <line key={'v'+i} x1={i*TILE} y1={0} x2={i*TILE} y2={SITE_H}
                    stroke={i%5===0 ? 'rgba(216,211,194,0.30)' : 'rgba(216,211,194,0.15)'}
                    strokeWidth={i%5===0?1:0.5}/>
                ))}
                {Array.from({length: SITE_ROWS+1}).map((_,i)=>(
                  <line key={'h'+i} x1={0} y1={i*TILE} x2={SITE_W} y2={i*TILE}
                    stroke={i%5===0 ? 'rgba(216,211,194,0.30)' : 'rgba(216,211,194,0.15)'}
                    strokeWidth={i%5===0?1:0.5}/>
                ))}
              </svg>
            )}

            {/* Site tile hit-targets — offset by SITE_X/Y */}
            <div style={{position:'absolute', left:SITE_X, top:SITE_Y, width:SITE_W, height:SITE_H, transformStyle: is2D ? 'flat' : 'preserve-3d'}}>
              {TILES.map(({x,y}) => {
                const occupied = buildings.some(b => {
                  if (drag && b.key === drag.key) return false;
                  const bt = BUILDING_TYPES[b.type];
                  return x >= b.x && x < b.x+bt.w && y >= b.y && y < b.y+bt.d;
                });
                const isMoveTarget = moveMode && moveValid(x,y);
                return (
                  <div key={`${x}-${y}`}
                    className={`iso-tile ${occupied ? 'occ' : 'empty'} ${isMoveTarget ? 'move-target' : ''}`}
                    style={{ left: x*tile, top: y*tile, width: tile, height: tile }}>
                    <div className="tile-hit"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (moveMode) placeAt(x, y);
                        else if (!occupied) setSelected(null);
                      }}/>
                  </div>
                );
              })}

              {/* Drag preview (ghost outline) */}
              {drag && ghostBldg && ghostType && (
                <div style={{
                  position:'absolute',
                  left: drag.gx * tile, top: drag.gy * tile,
                  width: ghostType.w * tile, height: ghostType.d * tile,
                  border: `2px dashed ${drag.valid ? '#5fcc5f' : '#ff5555'}`,
                  background: drag.valid ? 'rgba(95,204,95,0.14)' : 'rgba(255,85,85,0.18)',
                  pointerEvents:'none',
                  zIndex: 50,
                }}/>
              )}

              {/* Buildings */}
              {is2D
                ? [...buildings].sort((a,b) => a.y - b.y).map(b => (
                    <Building2D key={b.key} b={drag && drag.key === b.key ? {...b, x: drag.gx, y: drag.gy} : b}
                      type={BUILDING_TYPES[b.type]}
                      selected={selected === b.key}
                      dragging={drag && drag.key === b.key}
                      onMouseDown={startBuildingMouseDown}
                      onClick={(k) => { if (!moveMode) setSelected(k); }}
                    />
                  ))
                : [...buildings].sort((a,b) => (a.y - b.y) + (a.x - b.x)*0.001).map(b => (
                    <Building key={b.key} b={drag && drag.key === b.key ? {...b, x: drag.gx, y: drag.gy} : b}
                      type={BUILDING_TYPES[b.type]}
                      selected={selected === b.key}
                      dragging={drag && drag.key === b.key}
                      onMouseDown={startBuildingMouseDown}
                      onClick={(k) => { if (!moveMode) setSelected(k); }}
                    />
                  ))}
            </div>
          </div>
        </div>

        {/* Stage chrome */}
        <div className="stage-chrome">
          <div className="compass">
            <svg viewBox="0 0 84 84">
              <circle cx="42" cy="42" r="34" fill="rgba(255,255,255,0.5)" stroke="#1a1a1a" strokeWidth="1"/>
              <circle cx="42" cy="42" r="28" fill="none" stroke="rgba(20,20,20,0.3)" strokeWidth="0.5"/>
              <path d="M42 12 L46 42 L42 38 L38 42 Z" fill="#8b1a1a"/>
              <path d="M42 72 L46 42 L42 46 L38 42 Z" fill="#1a1a1a"/>
              <text x="42" y="14" textAnchor="middle" fontSize="9" fontFamily="var(--font-mono)" fontWeight="700" fill="#1a1a1a">N</text>
              <text x="42" y="80" textAnchor="middle" fontSize="9" fontFamily="var(--font-mono)" fontWeight="700" fill="#1a1a1a">S</text>
              <text x="14" y="46" textAnchor="middle" fontSize="9" fontFamily="var(--font-mono)" fontWeight="700" fill="#1a1a1a">W</text>
              <text x="70" y="46" textAnchor="middle" fontSize="9" fontFamily="var(--font-mono)" fontWeight="700" fill="#1a1a1a">E</text>
              <text x="42" y="56" textAnchor="middle" fontSize="7" fontFamily="var(--font-mono)" fill="#6b6960">SECTOR A</text>
            </svg>
          </div>

          <div className="coords">
            <span className="live-dot"/>
            <span>SITE-██</span>
            <span>X<b>+0247</b></span>
            <span>Y<b>+0934</b></span>
            <span>POP <b>{fmtNum(commander.power)}</b></span>
          </div>

          <div className="classification-stamp">
            分類: 機密
            <span className="small">CLEARANCE LV.5 / O5 EYES ONLY</span>
          </div>

          {drag && (
            <div className="drag-hint">
              ドラッグ中 → <b>{drag.valid ? '配置可能' : '配置不可'}</b>
            </div>
          )}

          <div className="zoom-ctl">
            <button onClick={() => setZoom(z => Math.min(1.6, z+0.1))}>＋</button>
            <button onClick={() => setZoom(z => Math.max(0.6, z-0.1))}>−</button>
            <button className={`move-mode ${moveMode ? 'on' : ''}`} onClick={() => setMoveMode(m => !m)} title="移動モード">移動</button>
            <button className="move-mode" onClick={() => { setPan({x:0, y:-40}); setZoom(1); }} title="ホーム">⌂</button>
          </div>
        </div>

        <div className="toast-wrap">
          {toasts.map(t => <div key={t.id} className={`toast ${t.kind || ''}`}>{t.msg}</div>)}
        </div>

        {selB && !moveMode && !drag && (
          <DetailPanel b={selB} type={selT} store={store}
            onClose={() => setSelected(null)}
            onUpgrade={handleUpgrade} onMove={handleMove}
            onTrain={() => pushToast('訓練キューを開く')}
            onResearch={() => pushToast('研究ツリーを開く')}/>
        )}
      </div>

      <OverFooter mission={mission} chats={chats} onChatToggle={() => pushToast('チャットログを展開')}/>
      <Footer onNav={handleNav}/>

      <TweaksPanel title="Tweaks">
        <TweakSection title="ビュー">
          <TweakRadio label="マップ表現" value={t.viewMode}
            options={[{value:'iso', label:'アイソメ'}, {value:'2d', label:'2D'}]}
            onChange={(v) => setTweak('viewMode', v)}/>
          <TweakSlider label="傾き" min={20} max={70} step={1} value={t.tilt}
            onChange={(v) => setTweak('tilt', v)}/>
          <TweakSlider label="回転" min={-90} max={0} step={1} value={t.rotZ}
            onChange={(v) => setTweak('rotZ', v)}/>
          <TweakSlider label="拡大" min={0.7} max={1.4} step={0.05} value={t.scale}
            onChange={(v) => setTweak('scale', v)}/>
          <TweakToggle label="グリッド表示" value={t.showGrid} onChange={(v) => setTweak('showGrid', v)}/>
        </TweakSection>
        <TweakSection title="ヒント">
          <div style={{font:'500 11px/1.5 var(--font-sans)', color:'#6b6960'}}>
            建物を<b style={{color:'#1a1a1a'}}>長押し</b>するとドラッグで再配置できます。
          </div>
        </TweakSection>
        <TweakSection title="デバッグ">
          <button onClick={() => {
            setStore(s => Object.fromEntries(Object.entries(s).map(([k,v]) => [k, v + 100000])));
            pushToast('資源 +100000');
          }} style={{
            padding:'6px 10px', fontFamily:'var(--font-mono)', fontSize:11, cursor:'pointer',
            background:'#1a1a1a', color:'#fff', border:'1px solid #000', width:'100%',
          }}>全資源 +100,000</button>
          <button onClick={() => {
            setBuildings(prev => prev.map(b => ({...b, lv: b.lv+1})));
            pushToast('全施設 +1Lv');
          }} style={{
            padding:'6px 10px', fontFamily:'var(--font-mono)', fontSize:11, cursor:'pointer',
            background:'#fff', color:'#1a1a1a', border:'1px solid #1a1a1a', width:'100%', marginTop:6,
          }}>全施設 +1Lv</button>
        </TweakSection>
      </TweaksPanel>
    </div>
  );
}

window.App = App;
ReactDOM.createRoot(document.getElementById('root')).render(<App/>);
