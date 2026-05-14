/* global React */
// Wasteland decorations - random but seeded layout outside the site

function rand(seed) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

// W, D = wasteland total dimensions; INNER = {x,y,w,h} of the protected site rect
function generateDeco(W, D, INNER, seed=42) {
  const r = rand(seed);
  const items = [];
  let id = 0;

  const inSite = (x, y, pad=0) => (
    x > INNER.x - pad && x < INNER.x + INNER.w + pad &&
    y > INNER.y - pad && y < INNER.y + INNER.h + pad
  );

  // 1) Craters (varied sizes, dirt rim)
  for (let i=0; i<22; i++) {
    let x, y, attempts = 0;
    do { x = r()*W; y = r()*D; attempts++; }
    while (inSite(x, y, 30) && attempts < 30);
    if (inSite(x, y, 30)) continue;
    const sz = 30 + r()*70;
    items.push({ id: id++, kind:'crater', x, y, sz });
  }

  // 2) Rubble piles (small black mounds)
  for (let i=0; i<55; i++) {
    let x, y, attempts = 0;
    do { x = r()*W; y = r()*D; attempts++; }
    while (inSite(x, y, 20) && attempts < 30);
    if (inSite(x, y, 20)) continue;
    const sz = 6 + r()*14;
    items.push({ id: id++, kind:'rubble', x, y, sz, rot: r()*360 });
  }

  // 3) Dead trees (sparse silhouettes)
  for (let i=0; i<28; i++) {
    let x, y, attempts = 0;
    do { x = r()*W; y = r()*D; attempts++; }
    while (inSite(x, y, 30) && attempts < 30);
    if (inSite(x, y, 30)) continue;
    items.push({ id: id++, kind:'tree', x, y, sz: 14 + r()*10, flip: r() > 0.5 });
  }

  // 4) Old SCP husks — derelict concrete blocks
  for (let i=0; i<14; i++) {
    let x, y, attempts = 0;
    do { x = 40 + r()*(W-80); y = 40 + r()*(D-80); attempts++; }
    while (inSite(x, y, 50) && attempts < 30);
    if (inSite(x, y, 50)) continue;
    items.push({ id: id++, kind:'husk', x, y, w: 18+r()*30, h: 18+r()*30, rot: (r()-0.5)*30 });
  }

  // 5) Wrecked vehicles
  for (let i=0; i<8; i++) {
    let x, y, attempts = 0;
    do { x = r()*W; y = r()*D; attempts++; }
    while (inSite(x, y, 40) && attempts < 30);
    if (inSite(x, y, 40)) continue;
    items.push({ id: id++, kind:'wreck', x, y, rot: r()*360 });
  }

  // 6) Anomaly fissures (red cracks)
  for (let i=0; i<6; i++) {
    let x, y, attempts = 0;
    do { x = r()*W; y = r()*D; attempts++; }
    while (inSite(x, y, 60) && attempts < 30);
    if (inSite(x, y, 60)) continue;
    items.push({ id: id++, kind:'fissure', x, y, len: 30+r()*60, rot: r()*360 });
  }

  // 7) Charred patches
  for (let i=0; i<18; i++) {
    let x, y, attempts = 0;
    do { x = r()*W; y = r()*D; attempts++; }
    while (inSite(x, y, 30) && attempts < 30);
    if (inSite(x, y, 30)) continue;
    items.push({ id: id++, kind:'char', x, y, sz: 30 + r()*60 });
  }

  // 8) Watchtowers (perimeter, regularly spaced)
  const tps = [
    { x: INNER.x - 30, y: INNER.y - 30 },
    { x: INNER.x + INNER.w + 30, y: INNER.y - 30 },
    { x: INNER.x - 30, y: INNER.y + INNER.h + 30 },
    { x: INNER.x + INNER.w + 30, y: INNER.y + INNER.h + 30 },
    { x: INNER.x + INNER.w/2, y: INNER.y - 60 },
    { x: INNER.x + INNER.w/2, y: INNER.y + INNER.h + 60 },
    { x: INNER.x - 60, y: INNER.y + INNER.h/2 },
    { x: INNER.x + INNER.w + 60, y: INNER.y + INNER.h/2 },
  ];
  tps.forEach(p => items.push({ id: id++, kind:'tower', ...p }));

  // 9) Approach road into the site (from south)
  items.push({ id: id++, kind:'access-road',
    x: INNER.x + INNER.w/2 - 24, y: INNER.y + INNER.h,
    w: 48, h: D - (INNER.y + INNER.h) });

  return items;
}

function Crater({ x, y, sz }) {
  return (<div style={{
    position:'absolute', left: x - sz/2, top: y - sz/2, width: sz, height: sz,
    borderRadius:'50%',
    background: `radial-gradient(circle, #1a0f08 0%, #2a1f12 40%, #4a3826 70%, transparent 100%)`,
    boxShadow:'inset 0 0 8px rgba(0,0,0,0.7)',
    pointerEvents:'none',
  }}/>);
}

function Rubble({ x, y, sz, rot }) {
  return (<div style={{
    position:'absolute', left: x - sz/2, top: y - sz/2, width: sz, height: sz*0.6,
    background: 'linear-gradient(180deg, #5a564b 0%, #2a2722 100%)',
    border:'1px solid #1a0f08',
    transform: `rotate(${rot}deg)`,
    clipPath:'polygon(8% 90%, 22% 10%, 60% 0%, 92% 28%, 100% 90%)',
    pointerEvents:'none',
  }}/>);
}

function DeadTree({ x, y, sz, flip }) {
  return (<svg width={sz} height={sz*1.6} viewBox="0 0 20 32"
    style={{position:'absolute', left: x - sz/2, top: y - sz*0.8,
      transform: flip ? 'scaleX(-1)' : 'none', pointerEvents:'none',
      filter:'drop-shadow(0 1px 0 rgba(0,0,0,0.7))'}}>
    <path d="M10 32 L10 16 M10 22 L4 12 M10 18 L16 8 M6 14 L2 8 M14 12 L18 6 M10 14 L8 6 M10 12 L13 4"
      stroke="#1a0f08" strokeWidth="1.2" fill="none" strokeLinecap="round"/>
  </svg>);
}

function Husk({ x, y, w, h, rot }) {
  return (<div style={{
    position:'absolute', left: x, top: y, width: w, height: h,
    transform: `rotate(${rot}deg)`,
    pointerEvents:'none',
  }}>
    <div style={{
      width: '100%', height: '100%',
      background: 'linear-gradient(180deg, #3a352d 0%, #1a1612 100%)',
      border:'1px solid #1a0f08',
      boxShadow:'inset 0 0 6px rgba(0,0,0,0.5)',
      position:'relative',
    }}>
      {/* broken corner */}
      <div style={{
        position:'absolute', right:-2, top:-2, width: w*0.4, height: h*0.4,
        background:'#0a0805',
        clipPath:'polygon(0 0, 100% 0, 100% 100%)',
      }}/>
      {/* SCP marker peeling off */}
      <div style={{
        position:'absolute', left:'12%', top:'40%',
        font:'700 6px/1 var(--font-mono)', color:'rgba(139,26,26,0.7)',
        letterSpacing:'0.1em', transform:'rotate(-8deg)',
      }}>SCP</div>
    </div>
  </div>);
}

function Wreck({ x, y, rot }) {
  return (<svg width="32" height="20" viewBox="0 0 32 20"
    style={{position:'absolute', left: x-16, top: y-10,
      transform:`rotate(${rot}deg)`, pointerEvents:'none'}}>
    {/* burned out vehicle */}
    <rect x="2" y="6" width="28" height="10" fill="#1a1612" stroke="#0a0805" strokeWidth="0.5"/>
    <rect x="10" y="2" width="14" height="6" fill="#2a2722" stroke="#0a0805" strokeWidth="0.5"/>
    <circle cx="8" cy="16" r="2.5" fill="#0a0805"/>
    <circle cx="24" cy="16" r="2.5" fill="#0a0805"/>
    <line x1="6" y1="10" x2="26" y2="10" stroke="rgba(106,53,20,0.5)" strokeWidth="0.5"/>
    <circle cx="16" cy="10" r="3" fill="rgba(255,150,80,0.15)"/>
  </svg>);
}

function Fissure({ x, y, len, rot }) {
  return (<div style={{
    position:'absolute', left: x, top: y, width: len, height: 4,
    transform: `rotate(${rot}deg)`, transformOrigin:'left center',
    pointerEvents:'none',
    background: 'linear-gradient(90deg, transparent 0%, #5a1414 30%, #ff3a3a 50%, #5a1414 70%, transparent 100%)',
    boxShadow: '0 0 8px rgba(139,26,26,0.6), 0 0 16px rgba(255,58,58,0.3)',
    filter:'blur(0.4px)',
  }}>
    <div style={{
      position:'absolute', left:'25%', top:'50%', width:'50%', height: 1,
      background:'rgba(0,0,0,0.8)',
      transform:'rotate(8deg) translateY(-1px)',
    }}/>
  </div>);
}

function Char({ x, y, sz }) {
  return (<div style={{
    position:'absolute', left: x - sz/2, top: y - sz/2, width: sz, height: sz,
    borderRadius:'50%',
    background:'radial-gradient(circle, rgba(0,0,0,0.7) 0%, rgba(40,20,10,0.4) 50%, transparent 80%)',
    pointerEvents:'none',
  }}/>);
}

function Watchtower({ x, y }) {
  return (<div style={{position:'absolute', left: x-10, top: y-10, width: 20, height: 20,
    pointerEvents:'none'}}>
    <div style={{
      width: 20, height: 20,
      background:'radial-gradient(circle, #5a564b 0%, #1a1a1a 100%)',
      border:'1.5px solid #0a0805',
      borderRadius: 2,
      boxShadow:'0 2px 4px rgba(0,0,0,0.6)',
      position:'relative',
    }}>
      <div style={{
        position:'absolute', inset:'25%',
        background:'#1a1a1a', border:'1px solid #d4a02a',
      }}/>
      <div style={{
        position:'absolute', left:'45%', top:'45%', width: 2, height: 2,
        background:'#ff3a3a', boxShadow:'0 0 4px #ff3a3a',
        animation: 'blink 1.6s infinite',
      }}/>
      {/* spotlight cone */}
      <div style={{
        position:'absolute', left:'50%', top:'100%', width: 60, height: 80,
        marginLeft:-30,
        background:'radial-gradient(ellipse at top, rgba(245,211,106,0.18) 0%, transparent 70%)',
        pointerEvents:'none',
      }}/>
    </div>
  </div>);
}

function AccessRoad({ x, y, w, h }) {
  return (<div style={{
    position:'absolute', left: x, top: y, width: w, height: h,
    background:
      'linear-gradient(180deg, transparent 0%, rgba(30,28,24,0.95) 6%, rgba(30,28,24,0.95) 94%, transparent 100%)',
    pointerEvents:'none',
    borderLeft: '1px solid rgba(0,0,0,0.6)',
    borderRight: '1px solid rgba(0,0,0,0.6)',
  }}>
    {/* center yellow dashed */}
    <div style={{
      position:'absolute', left:'50%', top:0, bottom:0, width: 2, marginLeft:-1,
      background:'repeating-linear-gradient(180deg, #d4a02a 0 8px, transparent 8px 16px)',
    }}/>
  </div>);
}

function Wasteland({ W, D, INNER }) {
  const items = React.useMemo(() => generateDeco(W, D, INNER, 1337), [W, D, INNER.x, INNER.y]);
  return (
    <>
      {items.map(it => {
        switch (it.kind) {
          case 'crater':  return <Crater key={it.id} {...it}/>;
          case 'rubble':  return <Rubble key={it.id} {...it}/>;
          case 'tree':    return <DeadTree key={it.id} {...it}/>;
          case 'husk':    return <Husk key={it.id} {...it}/>;
          case 'wreck':   return <Wreck key={it.id} {...it}/>;
          case 'fissure': return <Fissure key={it.id} {...it}/>;
          case 'char':    return <Char key={it.id} {...it}/>;
          case 'tower':   return <Watchtower key={it.id} {...it}/>;
          case 'access-road': return <AccessRoad key={it.id} {...it}/>;
          default: return null;
        }
      })}
    </>
  );
}

window.Wasteland = Wasteland;
