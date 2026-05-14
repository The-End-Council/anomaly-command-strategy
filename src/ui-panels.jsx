/* global React, RESOURCES, fmtNum, fmtTime, BUILDING_TYPES, FOOTER_NAV, buildingCost, buildingTime, buildingPower */
const { useState, useEffect, useMemo } = React;

// ============== HEADER COMPONENTS ==============
function Header({ store, rates, commander, timers, onTimerClick, onResourceClick }) {
  return (
    <div className="header">
      {/* Commander block */}
      <div className="cmdr" title="評議会(指揮官)">
        <div className="cmdr-portrait">
          <div className="o5-tag">O5-CL</div>
          <svg className="silhouette" width="40" height="40" viewBox="0 0 40 40">
            <circle cx="20" cy="14" r="6" fill="currentColor"/>
            <path d="M6 38 Q6 24 20 24 Q34 24 34 38 Z" fill="currentColor"/>
            <rect x="14" y="11" width="12" height="3" fill="rgba(0,0,0,0.4)"/>
          </svg>
          <div className="lvl-badge">Lv {commander.lv}</div>
        </div>
        <div className="cmdr-info">
          <div className="cmdr-name">
            <span>{commander.name}</span>
            <span className="vip">VIP {commander.vip}</span>
          </div>
          <div className="cmdr-meta">
            <span className="pwr">⚔ <b>{fmtNum(commander.power)}</b></span>
            <span>勝 <b>{commander.wins}</b></span>
            <span>敗 <b>{commander.losses}</b></span>
            <span>破壊 <b>{commander.kills}</b></span>
          </div>
          <div className="cmdr-bars">
            <div className="cmdr-bar xp"><span>XP</span>
              <div className="track"><div className="fill" style={{width:`${commander.xpPct}%`}}/></div>
              <span className="pct">{commander.xpPct}%</span></div>
            <div className="cmdr-bar aff"><span>好</span>
              <div className="track"><div className="fill" style={{width:`${commander.affPct}%`}}/></div>
              <span className="pct">{commander.affPct}%</span></div>
            <div className="cmdr-bar sta"><span>体</span>
              <div className="track"><div className="fill" style={{width:`${commander.staPct}%`}}/></div>
              <span className="pct">{commander.staPct}/120</span></div>
          </div>
        </div>
      </div>

      {/* Resources strip */}
      <div className="resources">
        <div className="gold-cell" title="ゴールド">
          <div className="glyph">G</div>
          <div>
            <div className="v">{fmtNum(store.gold)}</div>
            <div style={{font:'500 8px/1 var(--font-mono)', color:'#caa84a', letterSpacing:'0.1em'}}>GOLD</div>
          </div>
          <div className="plus">+</div>
        </div>
        {RESOURCES.map(r => (
          <div key={r.id} className="res-cell" title={`${r.name} 産出/h: ${fmtNum(rates[r.id])}`}
            onClick={() => onResourceClick && onResourceClick(r.id)}>
            <div className="top">
              <div className="glyph"><div className={`rg ${r.cls}`}>{r.glyph}</div></div>
              <div className="label">{r.name}</div>
            </div>
            <div className="v">{fmtNum(store[r.id])}</div>
          </div>
        ))}
      </div>

      {/* Right: timers + actions */}
      <div className="header-right">
        <div className="timers">
          {timers.slice(0, 5).map((t,i) => (
            <div key={t.key} className={`timer ${t.kind}`} title={`${t.label}`} onClick={() => onTimerClick && onTimerClick(t)}>
              <div className="kind">{
                t.kind === 'build' ? '建' :
                t.kind === 'research' ? '研' :
                t.kind === 'train' ? '訓' : '？'
              }</div>
              <div className="icon">{t.icon || '◇'}</div>
              <div className="time">{fmtTime(t.remain)}</div>
            </div>
          ))}
          {timers.length === 0 && (
            <>
              <div className="timer build" style={{opacity:0.4}}>
                <div className="kind">建</div><div className="icon">◇</div><div className="time">--:--</div>
              </div>
              <div className="timer research" style={{opacity:0.4}}>
                <div className="kind">研</div><div className="icon">◇</div><div className="time">--:--</div>
              </div>
              <div className="timer train" style={{opacity:0.4}}>
                <div className="kind">訓</div><div className="icon">◇</div><div className="time">--:--</div>
              </div>
            </>
          )}
          <div className="timer expand" title="全てのタイマー">＋ ALL</div>
        </div>
        <div className="hdr-actions">
          <div className="hdr-btn" title="イベント">
            <div className="dot"/><span>イベント</span><span className="badge">2</span>
          </div>
          <div className="hdr-btn" title="ログイン報酬">
            <div className="dot" style={{background:'#2b5d3a'}}/><span>毎日報酬</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============== FOOTER ==============
function Footer({ onNav }) {
  // Minimal stylized glyphs
  const glyphs = {
    world: (<svg width="22" height="22" viewBox="0 0 22 22" fill="none">
      <circle cx="11" cy="11" r="9" stroke="currentColor" strokeWidth="1.5"/>
      <path d="M2 11h18M11 2c3 3 3 15 0 18M11 2c-3 3-3 15 0 18" stroke="currentColor" strokeWidth="1.2"/>
    </svg>),
    mission: (<svg width="22" height="22" viewBox="0 0 22 22" fill="none">
      <rect x="4" y="3" width="14" height="16" stroke="currentColor" strokeWidth="1.5"/>
      <path d="M7 8h8M7 11h8M7 14h5" stroke="currentColor" strokeWidth="1.2"/>
    </svg>),
    item: (<svg width="22" height="22" viewBox="0 0 22 22" fill="none">
      <rect x="3" y="7" width="16" height="12" stroke="currentColor" strokeWidth="1.5"/>
      <path d="M3 7l3-4h10l3 4M11 7v12" stroke="currentColor" strokeWidth="1.2"/>
    </svg>),
    alli: (<svg width="22" height="22" viewBox="0 0 22 22" fill="none">
      <path d="M11 3l8 4-8 12-8-12 8-4z" stroke="currentColor" strokeWidth="1.5"/>
      <path d="M11 3v16M3 7h16" stroke="currentColor" strokeWidth="1"/>
    </svg>),
    mail: (<svg width="22" height="22" viewBox="0 0 22 22" fill="none">
      <rect x="3" y="5" width="16" height="12" stroke="currentColor" strokeWidth="1.5"/>
      <path d="M3 5l8 7 8-7" stroke="currentColor" strokeWidth="1.2"/>
    </svg>),
    more: (<svg width="22" height="22" viewBox="0 0 22 22" fill="none">
      <circle cx="5" cy="11" r="2" fill="currentColor"/>
      <circle cx="11" cy="11" r="2" fill="currentColor"/>
      <circle cx="17" cy="11" r="2" fill="currentColor"/>
    </svg>),
  };
  return (
    <div className="footer">
      {FOOTER_NAV.map(n => (
        <div key={n.id} className="foot-btn" onClick={() => onNav && onNav(n.id)}>
          <div className="ic">{glyphs[n.id]}</div>
          <div className="lbl">{n.label}</div>
          {n.badge ? <div className="badge">{n.badge}</div> : null}
        </div>
      ))}
    </div>
  );
}

// ============== MISSION CARD + CHAT ==============
function OverFooter({ mission, chats, onChatToggle }) {
  return (
    <div className="over-footer">
      <div className="mission-card" title="推奨ミッション">
        <div className="ic">!</div>
        <div className="body">
          <div className="ttl">{mission.title}</div>
          <div className="sub">{mission.sub}</div>
        </div>
        <div className="go">進む</div>
      </div>
      <div className="chat-strip" onClick={onChatToggle}>
        {chats.slice(-2).map((c, i) => (
          <div key={i} className="chat-line">
            <span className={`who ${c.scope}`}>[{c.scope==='alli'?'同盟':c.scope==='world'?'世界':'システム'}] {c.who}</span>
            <span className="msg">{c.msg}</span>
            <span className="ts">{c.ts}</span>
          </div>
        ))}
      </div>
      <div className="chat-toggle" title="チャットログ">≡</div>
    </div>
  );
}

// ============== DETAIL PANEL ==============
function DetailPanel({ b, type, store, onClose, onUpgrade, onMove, onTrain, onResearch }) {
  const cost = useMemo(() => buildingCost(b.type, b.lv), [b.type, b.lv]);
  const time = useMemo(() => buildingTime(b.type, b.lv), [b.type, b.lv]);
  const pwr = useMemo(() => buildingPower(b.type, b.lv), [b.type, b.lv]);
  const pwrNext = useMemo(() => buildingPower(b.type, b.lv+1), [b.type, b.lv]);
  const canPay = useMemo(() => Object.entries(cost).every(([k,v]) => v <= 0 || (store[k] || 0) >= v), [cost, store]);

  // Pick relevant cost cells (skip zero)
  const costEntries = Object.entries(cost).filter(([_,v]) => v > 0).slice(0, 6);

  return (
    <div className="detail-panel" data-screen-label="Building Detail">
      <div className="dp-head">
        <div>
          <div className="ttl">{type.name}</div>
          <div className="sub">FACILITY-ID / {type.code}-{b.key.toUpperCase()}</div>
        </div>
        <div className="x" onClick={onClose}>×</div>
      </div>

      <div className="dp-banner">
        <div className="id-tag">{type.code}-{String(b.lv).padStart(2,'0')}</div>
        <div className="lvl-pill">Lv {b.lv}</div>
        <div className="iso-mini">
          {/* Mini iso preview */}
          <div style={{
            width: 140, height: 110,
            transformStyle:'preserve-3d',
            transform:'rotateX(58deg) rotateZ(-40deg)',
            position:'relative',
          }}>
            <div style={{
              position:'absolute', left:-20, top:-20, width:90, height:90,
              background:'linear-gradient(180deg, #b8b3a3 0%, #6b6657 100%)',
              border:'1px solid #1a1a1a',
              boxShadow:'inset 0 0 0 2px rgba(0,0,0,0.15)',
            }}/>
            <div style={{
              position:'absolute', left:-2, top:-2, width:54, height:54,
              background:'linear-gradient(180deg, rgba(255,255,255,0.05), rgba(0,0,0,0.3)), repeating-linear-gradient(90deg, rgba(0,0,0,0.06) 0 8px, transparent 8px 16px), #6e6a5d',
              border:'1px solid #1a1a1a',
              transform:'translateZ(34px)',
            }}>
              <div style={{position:'absolute', left:8, top:8, width:8, height:8, borderRadius:'50%',
                background:'#ff3a3a', boxShadow:'0 0 6px #ff3a3a'}}/>
            </div>
          </div>
        </div>
        <div className="scan"/>
      </div>

      <div className="dp-body">
        <div className="dp-section">
          <h4>機能概要 <span style={{color:'var(--ink-fade)'}}>FUNCTION</span></h4>
          <div className="dp-desc">{type.desc}</div>
        </div>

        <div className="dp-section">
          <h4>諸元 <span style={{color:'var(--ink-fade)'}}>STATS</span></h4>
          <div className="dp-stats">
            <div className="dp-stat"><span className="k">レベル</span><span className="v">{b.lv}</span></div>
            <div className="dp-stat"><span className="k">→ 次LV</span><span className="v next">{b.lv+1}</span></div>
            <div className="dp-stat"><span className="k">パワー</span><span className="v">{fmtNum(pwr)}</span></div>
            <div className="dp-stat"><span className="k">→ 次パワー</span><span className="v next">{fmtNum(pwrNext)}</span></div>
            <div className="dp-stat"><span className="k">敷地</span><span className="v">{type.w}×{type.d}</span></div>
            <div className="dp-stat"><span className="k">区分</span><span className="v">{type.kind === 'main' ? 'メイン' : 'サブ'}</span></div>
          </div>
        </div>

        <div className="dp-section">
          <h4>コスト <span style={{color:'var(--ink-fade)'}}>COST / {fmtTime(time)}</span></h4>
          <div className="dp-cost">
            {costEntries.map(([k,v]) => {
              const r = RESOURCES.find(x => x.id === k);
              const short = (store[k] || 0) < v;
              return (
                <div key={k} className={`dp-cost-cell${short ? ' short' : ''}`}>
                  <div className={`rg ${r ? r.cls : ''}`}>{r ? r.glyph : '?'}</div>
                  <span>{fmtNum(v)}</span>
                </div>
              );
            })}
          </div>
        </div>

        {b.type.startsWith('scp_') && (
          <div className="dp-section">
            <h4>収容状況 <span style={{color:'var(--ink-fade)'}}>CONTAINMENT</span></h4>
            <ContainmentMini cls={b.type.replace('scp_','')} lv={b.lv}/>
          </div>
        )}

        {(b.type === 'research' || b.type === 'sec' || b.type === 'mtf' || b.type === 'rrt'
          || b.type === 'intel' || b.type === 'isd') && (
          <div className="dp-section">
            <h4>稼働状況 <span style={{color:'var(--ink-fade)'}}>OPS</span></h4>
            <OpsMini b={b} type={type}/>
          </div>
        )}

        {b.upgrading && (
          <div className="dp-section">
            <h4>アップグレード中 <span style={{color:'var(--amber)'}}>IN PROGRESS</span></h4>
            <UpgradeProgress b={b}/>
          </div>
        )}
      </div>

      <div className="dp-foot">
        <div className="dp-btn" onClick={onMove}>移動<span className="sub">RELOCATE</span></div>
        {b.type === 'research' ? (
          <div className="dp-btn primary" onClick={onResearch}>研究<span className="sub">R&D</span></div>
        ) : b.type.endsWith('_TRN') || ['sec','mtf','rrt','intel','isd'].includes(b.type) ? (
          <div className="dp-btn primary" onClick={onTrain}>訓練<span className="sub">TRAIN</span></div>
        ) : (
          <div className={`dp-btn primary ${(!canPay || b.upgrading) ? 'disabled' : ''}`}
            onClick={(canPay && !b.upgrading) ? onUpgrade : null}
            style={{ opacity: (canPay && !b.upgrading) ? 1 : 0.6, cursor: (canPay && !b.upgrading) ? 'pointer':'not-allowed' }}>
            {b.upgrading ? 'アップグレード中' : `Lv${b.lv+1}へ強化`}
            <span className="sub">UPGRADE / {fmtTime(time)}</span>
          </div>
        )}
      </div>
    </div>
  );
}

function ContainmentMini({ cls, lv }) {
  const cfg = {
    safe:   { color:'#2b5d3a', stab:'安定', risk: Math.max(2, 16 - lv) },
    euclid: { color:'#b87c14', stab:'警戒', risk: Math.max(8, 32 - lv) },
    keter:  { color:'#8b1a1a', stab:'最大警戒', risk: Math.max(20, 60 - lv*2) },
  }[cls];
  return (
    <div style={{
      background:'var(--paper-2)', border:'1px solid var(--line)',
      padding:'8px 10px', display:'grid', gap:6, fontFamily:'var(--font-mono)',
    }}>
      <div style={{display:'flex', justifyContent:'space-between', font:'700 11px/1 var(--font-mono)'}}>
        <span style={{color: cfg.color, letterSpacing:'0.15em'}}>{cls.toUpperCase()}-CLASS</span>
        <span style={{color:'var(--ink-mute)'}}>{cfg.stab}</span>
      </div>
      <div style={{display:'grid', gap:3}}>
        <div style={{display:'flex', justifyContent:'space-between', font:'600 10px/1 var(--font-mono)'}}>
          <span>収容違反確率</span><span>{cfg.risk}%</span>
        </div>
        <div style={{height:6, background:'#e7e2d3', border:'1px solid var(--line-2)', position:'relative'}}>
          <div style={{position:'absolute', inset:0, width:`${cfg.risk}%`, background: cfg.color}}/>
        </div>
      </div>
      <div style={{font:'500 10px/1.4 var(--font-mono)', color:'var(--ink-mute)'}}>
        収容数: {Math.floor(lv*1.5)} / 容量: {lv*2} &nbsp;&nbsp; データ産出: +{lv*4}/h
      </div>
    </div>
  );
}

function OpsMini({ b, type }) {
  return (
    <div style={{
      background:'var(--paper-2)', border:'1px solid var(--line)',
      padding:'8px 10px', display:'grid', gap:4, fontFamily:'var(--font-mono)',
    }}>
      <div style={{display:'flex', justifyContent:'space-between', font:'600 10px/1 var(--font-mono)'}}>
        <span>解放兵種</span><span>ティア {Math.min(10, Math.ceil(b.lv/2))}</span>
      </div>
      <div style={{display:'flex', justifyContent:'space-between', font:'600 10px/1 var(--font-mono)'}}>
        <span>訓練速度</span><span>+{b.lv*4}%</span>
      </div>
      <div style={{display:'flex', justifyContent:'space-between', font:'600 10px/1 var(--font-mono)'}}>
        <span>同時編成</span><span>{Math.floor(b.lv/3)+2}個</span>
      </div>
    </div>
  );
}

function UpgradeProgress({ b }) {
  const pct = Math.max(0, Math.min(100, ((b.upgradeTotal - b.upgradeRemain) / b.upgradeTotal) * 100));
  return (
    <div style={{
      background:'#fff7e8', border:'1px solid var(--amber)', borderLeft:'3px solid var(--amber)',
      padding:'8px 10px', display:'grid', gap:4, fontFamily:'var(--font-mono)',
    }}>
      <div style={{display:'flex', justifyContent:'space-between', font:'700 11px/1 var(--font-mono)'}}>
        <span>残り時間</span><span style={{color:'var(--amber)'}}>{fmtTime(b.upgradeRemain)}</span>
      </div>
      <div style={{height:8, background:'#fff', border:'1px solid var(--amber)', position:'relative'}}>
        <div style={{position:'absolute', inset:0, width:`${pct}%`, background:'var(--amber)'}}/>
      </div>
      <div style={{display:'flex', justifyContent:'space-between', font:'500 9px/1 var(--font-mono)', color:'var(--ink-mute)'}}>
        <span>進行 {pct.toFixed(1)}%</span>
        <span>Lv{b.lv} → Lv{b.lv+1}</span>
      </div>
    </div>
  );
}

window.Header = Header;
window.Footer = Footer;
window.OverFooter = OverFooter;
window.DetailPanel = DetailPanel;
