/* global React, BUILDING_TYPES, SITE_COLS, SITE_ROWS */
// =============================================================
//  3D ISOMETRIC BUILDINGS — Foundation Site, brutalist research
//  Every profile is composed from primitive blocks + decals.
// =============================================================

const TILE = 56;

// ---------- 3D box primitive ----------
function Box({ x=0, y=0, z=0, w, d, h, skin='skin-concrete', topSkin, children, style, faces='all' }) {
  const W = w * TILE;
  const D = d * TILE;
  const top = topSkin || 'skin-roof';
  const show = (id) => faces === 'all' || faces.includes(id);
  return (
    <div className="box-3d" style={{
      position: 'absolute', left: x, top: y, width: W, height: D,
      transformStyle: 'preserve-3d',
      transform: `translateZ(${z}px)`,
      ...style,
    }}>
      {show('top') && (
        <div className={`face ${top}`} style={{ width: W, height: D, transform: `translateZ(${h}px)` }}>
          {children}
        </div>
      )}
      {show('s') && (
        <div className={`face ${skin}`} style={{
          width: W, height: h,
          transform: `translate3d(0px, ${D}px, 0px) rotateX(-90deg)`, transformOrigin: 'top',
        }} />
      )}
      {show('n') && (
        <div className={`face ${skin}`} style={{
          width: W, height: h,
          transform: `translate3d(0px, 0px, ${h}px) rotateX(-90deg)`, transformOrigin: 'top',
        }} />
      )}
      {show('w') && (
        <div className={`face ${skin}`} style={{
          width: h, height: D,
          transform: `translate3d(0px, 0px, 0px) rotateY(90deg)`, transformOrigin: 'left',
        }} />
      )}
      {show('e') && (
        <div className={`face ${skin}`} style={{
          width: h, height: D,
          transform: `translate3d(${W}px, 0px, 0px) rotateY(90deg)`, transformOrigin: 'left',
        }} />
      )}
    </div>
  );
}

// ---------- Decal helpers ---------------------------------------
// A point-light (warning beacon) rendered as a billboard at given Z.
function Beacon({ x, y, z=130, color='#ff3a3a', size=5, speed=1.4 }) {
  return (
    <div style={{
      position:'absolute', left:x-size/2, top:y-size/2, width:size, height:size,
      borderRadius:'50%', background:color,
      boxShadow:`0 0 ${size*2}px ${color}`, animation:`blink ${speed}s infinite`,
      transform:`translateZ(${z}px)`,
    }}/>
  );
}
// Antenna mast as a vertical CSS rect "rotated up" via rotateX(-90deg)
function Mast({ x, y, z=0, h=40, thickness=2, color='#1a1a1a', children }) {
  return (
    <div style={{
      position:'absolute', left:x-thickness/2, top:y, width:thickness, height:h,
      background:color, transform:`translateZ(${z}px) rotateX(-90deg)`, transformOrigin:'top',
    }}>
      {children}
    </div>
  );
}
// A flat decal sitting at z height on the top face (small label / paint mark)
function TopDecal({ x, y, z, w, h, children, style }) {
  return (
    <div style={{
      position:'absolute', left:x, top:y, width:w, height:h,
      transform:`translateZ(${z}px)`,
      ...style,
    }}>{children}</div>
  );
}
// A "hatch" / door panel on the south face (front)
function FrontPanel({ width, depth, height, doorW, doorH, doorBg='linear-gradient(180deg,#1a1a1a 0%,#2a2a2a 60%,#1a1a1a 100%)', extra }) {
  return (
    <div style={{
      position:'absolute', left: width/2 - doorW/2, top: depth-1, width: doorW, height: doorH,
      transform:`translateZ(${height}px) rotateX(-90deg)`, transformOrigin:'top',
      background: doorBg, border:'1px solid #000', boxShadow:'inset 0 0 3px rgba(0,0,0,0.6)',
    }}>{extra}</div>
  );
}
// Roof HVAC unit sitting on the top face at given coords
function HVAC({ x, y, w=18, h=10, baseZ=0, color='#3a3a3a' }) {
  return (
    <div style={{
      position:'absolute', left:x, top:y, width:w, height:h, background:color,
      border:'1px solid #1a1a1a',
      backgroundImage:'repeating-linear-gradient(90deg, rgba(0,0,0,0.4) 0 1px, transparent 1px 3px)',
      transform:`translateZ(${baseZ+4}px)`,
    }}>
      {/* small box on top */}
      <div style={{
        position:'absolute', left:'25%', top:-3, width:'50%', height:3,
        background:'#1a1a1a',
      }}/>
    </div>
  );
}
// Bollards along an edge (south)
function Bollards({ count=4, depth, width, baseZ=0 }) {
  const gap = width / (count+1);
  return (<>
    {Array.from({length:count}).map((_,i)=>(
      <div key={i} style={{
        position:'absolute', left: gap*(i+1)-3, top: depth-3,
        width:6, height:6, borderRadius:'50%', background:'#d4a02a',
        border:'1px solid #1a1a1a', transform:`translateZ(${baseZ+8}px)`,
        boxShadow:'0 0 0 1px rgba(0,0,0,0.4)',
      }}>
        <div style={{position:'absolute', inset:1, background:'#1a1a1a', borderRadius:'50%'}}/>
      </div>
    ))}
  </>);
}
// A pipe/conduit running across the roof
function Pipe({ x1, y1, x2, y2, z, color='#8a8475', thickness=3 }) {
  const dx = x2-x1, dy = y2-y1;
  const len = Math.hypot(dx, dy);
  const ang = Math.atan2(dy, dx) * 180/Math.PI;
  return (
    <div style={{
      position:'absolute', left:x1, top:y1-thickness/2, width:len, height:thickness,
      background:`linear-gradient(180deg, ${color}, #1a1a1a)`,
      border:'1px solid #1a1a1a', borderRadius:thickness/2,
      transformOrigin:'left center',
      transform:`translateZ(${z}px) rotate(${ang}deg)`,
    }}/>
  );
}

// ---------- Per-profile building renderers ---------------------
const Profiles = {

  // ────────── HQ : massive central administrative tower ──────────
  hq: (lv) => {
    const W = 3*TILE, D = 3*TILE;
    return (<>
      {/* 1. Concrete plinth (full footprint, low) */}
      <Box w={3} d={3} h={18} skin="skin-concrete-heavy" topSkin="skin-roof-gravel"/>
      {/* hazard skirt around the plinth */}
      <Box x={0} y={0} w={3} d={3} h={4} skin="skin-chevron" topSkin="skin-roof-gravel"
        style={{ transform:`translateZ(14px)` }}/>
      {/* bollards along the south */}
      <Bollards count={6} depth={D} width={W} baseZ={18}/>
      {/* 2. Two reinforced side wings */}
      <Box x={6} y={6} w={0.6} d={1.6} h={36} skin="skin-bunker" topSkin="skin-roof-gravel"
        style={{ transform:`translateZ(18px)` }}/>
      <Box x={W-6-0.6*TILE} y={6} w={0.6} d={1.6} h={36} skin="skin-bunker" topSkin="skin-roof-gravel"
        style={{ transform:`translateZ(18px)` }}/>
      {/* 3. Main tower core */}
      <Box x={TILE*0.55} y={TILE*0.55} w={1.9} d={1.9} h={72} skin="skin-concrete-heavy" topSkin="skin-roof-gravel"
        style={{ transform:`translateZ(18px)` }}/>
      {/* Vertical window slits — set on each side as decals */}
      {[0,1,2,3].map(i => (
        <div key={`slit-s-${i}`} style={{
          position:'absolute', left: TILE*0.55 + 12 + i*22, top: TILE*0.55 + 1.9*TILE - 1,
          width:6, height:46,
          background:'linear-gradient(180deg, #6ea0d0 0%, #2d4a6b 100%)',
          border:'1px solid #1a1a1a',
          transform:`translateZ(18px) rotateX(-90deg)`, transformOrigin:'top',
        }}/>
      ))}
      {/* Hazard band partway up */}
      <Box x={TILE*0.55} y={TILE*0.55} w={1.9} d={1.9} h={5} skin="skin-chevron" topSkin="skin-roof"
        style={{ transform:`translateZ(56px)` }}/>
      {/* 4. Upper crown — observation deck (tinted glass) */}
      <Box x={TILE*0.95} y={TILE*0.95} w={1.1} d={1.1} h={28} skin="skin-glass-tinted" topSkin="skin-roof-gravel"
        style={{ transform:`translateZ(90px)` }}/>
      {/* crown brow */}
      <Box x={TILE*0.85} y={TILE*0.85} w={1.3} d={1.3} h={5} skin="skin-bunker" topSkin="skin-roof"
        style={{ transform:`translateZ(118px)` }}/>
      {/* 5. Comm array on top */}
      {/* tall mast w/ light */}
      <Mast x={W/2} y={D/2-1} z={125} h={70} thickness={2.4}>
        <Beacon x={1.2} y={-2} z={0} color="#ff3a3a" size={5} speed={1.2}/>
        {/* crossarms */}
        <div style={{position:'absolute', top:14, left:-8, width:18, height:1.5, background:'#1a1a1a'}}/>
        <div style={{position:'absolute', top:30, left:-12, width:26, height:1.5, background:'#1a1a1a'}}/>
        <div style={{position:'absolute', top:46, left:-8, width:18, height:1.5, background:'#1a1a1a'}}/>
      </Mast>
      {/* Secondary stubby antenna */}
      <Mast x={W/2-22} y={D/2+12} z={125} h={30} thickness={1.5} color="#3a3a3a"/>
      <Mast x={W/2+22} y={D/2+12} z={125} h={30} thickness={1.5} color="#3a3a3a"/>
      {/* Roof HVAC */}
      <HVAC x={10} y={10} w={22} h={14} baseZ={120} />
      <HVAC x={W-32} y={10} w={22} h={14} baseZ={120}/>
      {/* Helipad H on roof */}
      <TopDecal x={W/2-16} y={D-30} z={123} w={32} h={20}
        style={{
          border:'1.5px dashed rgba(216,211,194,0.75)', borderRadius:'50%',
          display:'grid', placeItems:'center',
          font:'900 14px/1 var(--font-mono)', color:'rgba(216,211,194,0.85)',
        }}>H</TopDecal>
      {/* Foundation roundel (original mark — not the SCP logo) */}
      <TopDecal x={W/2-22} y={D/2-22} z={119} w={44} h={44}
        style={{
          border:'2px solid #f4f0e6', borderRadius:'50%',
          background:'radial-gradient(circle, rgba(20,20,20,0.95) 0%, rgba(40,40,40,0.95) 100%)',
          display:'grid', placeItems:'center',
        }}>
        <div style={{
          font:'900 14px/1 var(--font-mono)', color:'#f4f0e6', letterSpacing:'0.05em',
        }}>F-██</div>
      </TopDecal>
      {/* Front blast door */}
      <FrontPanel width={W} depth={D} height={18} doorW={42} doorH={14}
        doorBg="repeating-linear-gradient(90deg, #1a1a1a 0 4px, #2a2a2a 4px 8px)"
        extra={<>
          <div style={{position:'absolute', left:'50%', top:'50%', transform:'translate(-50%,-50%)',
            color:'#d4a02a', font:'700 7px/1 var(--font-mono)', letterSpacing:'0.15em'}}>HQ-01</div>
        </>}
      />
    </>);
  },

  // ────────── BARRACKS / TRAINING : reinforced hangar ──────────
  barracks: (lv) => {
    const W=2*TILE, D=2*TILE;
    return (<>
      <Box w={2} d={2} h={14} skin="skin-concrete-heavy" topSkin="skin-roof-gravel"/>
      {/* hangar block */}
      <Box x={4} y={4} w={1.86} d={1.86} h={36} skin="skin-bunker" topSkin="skin-roof-gravel"
        style={{ transform:`translateZ(14px)` }}/>
      {/* clerestory window strip on each long side */}
      <div style={{
        position:'absolute', left:6, top: D-1, width: W-12, height: 6,
        background:'repeating-linear-gradient(90deg, #6ea0d0 0 8px, #1a1a1a 8px 10px)',
        transform:`translateZ(44px) rotateX(-90deg)`, transformOrigin:'top',
      }}/>
      <div style={{
        position:'absolute', left:6, top: 0, width: W-12, height: 6,
        background:'repeating-linear-gradient(90deg, #6ea0d0 0 8px, #1a1a1a 8px 10px)',
        transform:`translateZ(50px) rotateX(-90deg)`, transformOrigin:'top',
      }}/>
      {/* hazard band at base of hangar */}
      <Box x={4} y={4} w={1.86} d={1.86} h={4} skin="skin-chevron" topSkin="skin-roof"
        style={{ transform:`translateZ(14px)` }}/>
      {/* HVAC + cooling tower on roof */}
      <HVAC x={14} y={14} w={20} h={12} baseZ={48}/>
      <HVAC x={W-34} y={14} w={20} h={12} baseZ={48}/>
      {/* exhaust stack */}
      <Box x={W*0.5-3} y={D*0.5-6} w={0.12} d={0.12} h={16} skin="skin-bunker" topSkin="skin-roof"
        style={{ transform:`translateZ(50px)` }}/>
      <div style={{
        position:'absolute', left:W*0.5-2, top:D*0.5-5, width:4, height:4,
        background:'radial-gradient(circle, rgba(255,255,255,0.6), transparent)',
        filter:'blur(2px)', transform:`translateZ(70px)`,
      }}/>
      {/* mast w/ light */}
      <Mast x={W-12} y={12} z={50} h={26}>
        <Beacon x={0} y={-2} color="#ff3a3a" size={4}/>
      </Mast>
      {/* main blast door */}
      <FrontPanel width={W} depth={D} height={14} doorW={48} doorH={22}
        doorBg="repeating-linear-gradient(180deg, #1a1a1a 0 3px, #2e2e2e 3px 6px)"
        extra={<>
          <div style={{position:'absolute', left:0, right:0, top:'50%', height:1, background:'#d4a02a', transform:'translateY(-50%)'}}/>
        </>}
      />
      {/* parade-ground markings on roof */}
      <TopDecal x={8} y={8} z={51} w={W-16} h={1} style={{background:'rgba(216,211,194,0.4)'}}/>
      <TopDecal x={8} y={D-9} z={51} w={W-16} h={1} style={{background:'rgba(216,211,194,0.4)'}}/>
      {/* code stencil */}
      <TopDecal x={W-44} y={D-18} z={51} w={36} h={10}
        style={{
          font:'700 7px/10px var(--font-mono)', color:'#d4a02a',
          textAlign:'right', letterSpacing:'0.2em',
        }}>UNIT-{(lv||0)+10}</TopDecal>
    </>);
  },

  // ────────── COMMS / INTEL ──────────
  comms: (lv) => {
    const W=2*TILE, D=2*TILE;
    return (<>
      <Box w={2} d={2} h={12} skin="skin-concrete-heavy" topSkin="skin-roof-gravel"/>
      <Box x={4} y={4} w={1.86} d={1.86} h={26} skin="skin-bunker" topSkin="skin-roof-gravel"
        style={{ transform:`translateZ(12px)` }}/>
      {/* window band */}
      <div style={{
        position:'absolute', left:6, top: D-1, width: W-12, height: 4,
        background:'repeating-linear-gradient(90deg, #6ea0d0 0 5px, #1a1a1a 5px 8px)',
        transform:`translateZ(28px) rotateX(-90deg)`, transformOrigin:'top',
      }}/>
      {/* HVAC */}
      <HVAC x={10} y={10} w={20} h={14} baseZ={38}/>
      {/* Big lattice tower */}
      <Mast x={W-18} y={D-18} z={38} h={92} thickness={3}>
        {Array.from({length:6}).map((_,i)=>(
          <div key={i} style={{
            position:'absolute', top: 8 + i*14, left: -(8 + i*0.5), width: 16 + i, height:1, background:'#1a1a1a',
          }}/>
        ))}
        {/* X-bracing */}
        {Array.from({length:5}).map((_,i)=>(
          <div key={`x${i}`} style={{
            position:'absolute', top: 12 + i*14, left:-4, width: 12, height:14,
            border:'1px solid #1a1a1a', borderTop:'none', borderBottom:'none',
            background:'linear-gradient(45deg, transparent 49%, #1a1a1a 49% 51%, transparent 51%), linear-gradient(-45deg, transparent 49%, #1a1a1a 49% 51%, transparent 51%)',
          }}/>
        ))}
        <Beacon x={0} y={-3} color="#ff3a3a" size={5} speed={1.0}/>
        <Beacon x={0} y={42} color="#ff3a3a" size={3.5} speed={1.6}/>
      </Mast>
      {/* Parabolic dish */}
      <div style={{
        position:'absolute', left:8, top:8, width:24, height:24,
        background:'radial-gradient(circle at 30% 30%, #f4f0e6 0%, #888 60%, #444 100%)',
        borderRadius:'50%', border:'2px solid #1a1a1a',
        transform:`translateZ(40px) rotateX(45deg)`,
      }}>
        <div style={{position:'absolute', left:'45%', top:'45%', width:3, height:3, background:'#1a1a1a', borderRadius:'50%'}}/>
      </div>
      {/* support legs for dish */}
      <Mast x={20} y={20} z={36} h={4} thickness={2} color="#1a1a1a"/>
      {/* Secondary panel antennas */}
      <div style={{
        position:'absolute', left:W/2-2, top:D/2-2, width:4, height:18,
        background:'#1a1a1a', transform:`translateZ(38px) rotateX(-90deg)`, transformOrigin:'top',
      }}>
        <div style={{position:'absolute', top:6, left:-6, width:16, height:3, background:'#2a2a2a', border:'1px solid #1a1a1a'}}/>
      </div>
    </>);
  },

  // ────────── LAB / R&D : cleanroom + skylights ──────────
  lab: (lv) => {
    const W=2*TILE, D=2*TILE;
    return (<>
      <Box w={2} d={2} h={14} skin="skin-concrete-heavy" topSkin="skin-roof-gravel"/>
      {/* main lab block — alloy */}
      <Box x={4} y={4} w={1.86} d={1.86} h={32} skin="skin-alloy" topSkin="skin-roof-gravel"
        style={{ transform:`translateZ(14px)` }}/>
      {/* clerestory glass at top */}
      <Box x={4} y={4} w={1.86} d={1.86} h={6} skin="skin-glass-tinted" topSkin="skin-roof-gravel"
        style={{ transform:`translateZ(40px)` }}/>
      {/* Skylight pyramid grid (3x3 small caps) */}
      {Array.from({length:9}).map((_,i)=>{
        const cx = 12 + (i%3)*30;
        const cy = 12 + Math.floor(i/3)*30;
        return (
          <div key={i} style={{
            position:'absolute', left:cx, top:cy, width:22, height:22,
            background:'linear-gradient(135deg, rgba(160,200,235,0.95), rgba(45,74,107,0.95))',
            border:'1px solid #1a1a1a',
            transform:`translateZ(48px) rotateZ(45deg) scale(0.7)`,
            boxShadow:'inset 0 0 6px rgba(255,255,255,0.3)',
          }}/>
        );
      })}
      {/* Cooling pipes running diagonally on roof */}
      <Pipe x1={6} y1={D-12} x2={W-6} y2={12} z={50} color="#8a8475" thickness={3.5}/>
      <Pipe x1={6} y1={12} x2={W-6} y2={D-12} z={50} color="#6ea0d0" thickness={3.5}/>
      {/* Two cooling stacks */}
      <Box x={W-18} y={6} w={0.22} d={0.22} h={16} skin="skin-bunker" topSkin="skin-roof"
        style={{ transform:`translateZ(46px)` }}/>
      <Box x={6} y={D-18} w={0.22} d={0.22} h={16} skin="skin-bunker" topSkin="skin-roof"
        style={{ transform:`translateZ(46px)` }}/>
      <Beacon x={W-12} y={12} z={64} color="#5fcc5f" size={3.5}/>
      {/* R&D marking on roof */}
      <TopDecal x={W/2-22} y={D-12} z={51} w={44} h={9}
        style={{
          font:'700 8px/9px var(--font-mono)', color:'#1a1a1a', textAlign:'center',
          letterSpacing:'0.3em', background:'rgba(216,211,194,0.6)',
        }}>R&amp;D</TopDecal>
      {/* Front loading dock */}
      <FrontPanel width={W} depth={D} height={14} doorW={28} doorH={18}
        doorBg="linear-gradient(180deg, #1a1a1a 0%, #3a3a3a 50%, #1a1a1a 100%)"
        extra={<div style={{position:'absolute', top:2, left:2, right:2, height:2, background:'#5fcc5f', boxShadow:'0 0 4px #5fcc5f'}}/>}
      />
    </>);
  },

  // ────────── FACTORY / ARSENAL ──────────
  factory: (lv) => {
    const W=2*TILE, D=2*TILE;
    return (<>
      <Box w={2} d={2} h={12} skin="skin-concrete-heavy" topSkin="skin-roof-tar"/>
      {/* main shed */}
      <Box x={4} y={4} w={1.86} d={1.86} h={22} skin="skin-ribbed" topSkin="skin-roof-tar"
        style={{ transform:`translateZ(12px)` }}/>
      {/* sawtooth roof slats (visual top) */}
      {[0,1,2,3].map(i=>(
        <div key={i} style={{
          position:'absolute', left:6, top: 8 + i*((D-16)/4),
          width: W-12, height: 4,
          background:'linear-gradient(180deg, #6ea0d0, #2d4a6b)',
          border:'1px solid #1a1a1a',
          transform:`translateZ(34px)`,
        }}/>
      ))}
      {/* chimney */}
      <Box x={W*0.72} y={6} w={0.32} d={0.32} h={48} skin="skin-bunker" topSkin="skin-roof-tar"
        style={{ transform:`translateZ(34px)` }}/>
      {/* hazard stripe on chimney */}
      <Box x={W*0.72} y={6} w={0.32} d={0.32} h={4} skin="skin-chevron" topSkin="skin-roof"
        style={{ transform:`translateZ(70px)` }}/>
      <Beacon x={W*0.72+TILE*0.16} y={6+TILE*0.16} z={84} color="#ff3a3a" size={4.5}/>
      {/* smoke puff */}
      <div style={{
        position:'absolute', left:W*0.72+TILE*0.16-7, top:6+TILE*0.16-7, width:14, height:14,
        background:'radial-gradient(circle, rgba(220,210,200,0.8), transparent 70%)',
        filter:'blur(3px)', animation:'smokeRise 4s linear infinite',
      }}/>
      {/* Smaller exhaust stacks */}
      <Box x={10} y={10} w={0.22} d={0.22} h={20} skin="skin-bunker" topSkin="skin-roof"
        style={{ transform:`translateZ(34px)` }}/>
      <Box x={10} y={26} w={0.22} d={0.22} h={20} skin="skin-bunker" topSkin="skin-roof"
        style={{ transform:`translateZ(34px)` }}/>
      {/* main hangar door */}
      <FrontPanel width={W} depth={D} height={12} doorW={56} doorH={22}
        doorBg="repeating-linear-gradient(180deg, #1a1a1a 0 3px, #3a3a3a 3px 7px)"
        extra={<>
          <div style={{position:'absolute', bottom:1, left:0, right:0, height:2,
            background:'repeating-linear-gradient(90deg, #d4a02a 0 6px, #1a1a1a 6px 12px)'}}/>
        </>}
      />
      {/* loading bay markings on plinth */}
      <TopDecal x={W/2-22} y={D-12} z={13} w={44} h={6}
        style={{
          background:'repeating-linear-gradient(90deg, transparent 0 4px, #d4a02a 4px 8px)',
          opacity:0.7,
        }}/>
    </>);
  },

  // ────────── WAREHOUSE / STORAGE ──────────
  warehouse: () => {
    const W=2*TILE, D=2*TILE;
    return (<>
      <Box w={2} d={2} h={10} skin="skin-concrete-heavy" topSkin="skin-roof-gravel"/>
      <Box x={2} y={2} w={1.93} d={1.93} h={26} skin="skin-ribbed" topSkin="skin-roof-tar"
        style={{ transform:`translateZ(10px)` }}/>
      {/* shipping containers on the roof */}
      {[
        [10, 8, '#8b1a1a'], [38, 8, '#2d4a6b'], [66, 8, '#6a6a14'],
        [10, 38, '#2d4a6b'], [38, 38, '#8b1a1a'], [66, 38, '#3a352d'],
      ].map(([l,t,c],i)=>(
        <div key={i} style={{
          position:'absolute', left:l, top:t, width:22, height:14,
          background:c, border:'1px solid #1a1a1a',
          backgroundImage:'repeating-linear-gradient(90deg, rgba(0,0,0,0.25) 0 2px, transparent 2px 4px)',
          transform:`translateZ(36px)`,
          boxShadow:'0 1px 0 rgba(0,0,0,0.4)',
        }}/>
      ))}
      {/* yard markings */}
      <TopDecal x={6} y={D/2} z={37} w={W-12} h={1.5} style={{background:'rgba(216,211,194,0.5)'}}/>
      {/* hangar door */}
      <FrontPanel width={W} depth={D} height={10} doorW={58} doorH={20}
        doorBg="repeating-linear-gradient(180deg, #2a2a2a 0 3px, #4a4a4a 3px 6px)"
      />
      {/* corner light */}
      <Beacon x={W-10} y={10} z={38} color="#d4a02a" size={3.5}/>
    </>);
  },

  // ────────── RADAR : huge rotating dish on lattice ──────────
  radar: () => {
    const W=2*TILE, D=2*TILE;
    return (<>
      <Box w={2} d={2} h={14} skin="skin-concrete-heavy" topSkin="skin-roof-gravel"/>
      {/* Equipment shed (lower) */}
      <Box x={4} y={4} w={1.86} d={1.86} h={22} skin="skin-bunker" topSkin="skin-roof-gravel"
        style={{ transform:`translateZ(14px)` }}/>
      {/* central support pedestal */}
      <Box x={W/2-8} y={D/2-8} w={0.3} d={0.3} h={16} skin="skin-bunker" topSkin="skin-roof"
        style={{ transform:`translateZ(36px)` }}/>
      {/* lattice ring under dish */}
      <div style={{
        position:'absolute', left:W/2-18, top:D/2-18, width:36, height:36, borderRadius:'50%',
        border:'2px solid #2a2a2a',
        background:'conic-gradient(from 0deg, #3a3a3a 0 30deg, #2a2a2a 30deg 60deg, #3a3a3a 60deg 90deg, #2a2a2a 90deg 120deg, #3a3a3a 120deg 150deg, #2a2a2a 150deg 180deg, #3a3a3a 180deg 210deg, #2a2a2a 210deg 240deg, #3a3a3a 240deg 270deg, #2a2a2a 270deg 300deg, #3a3a3a 300deg 330deg, #2a2a2a 330deg 360deg)',
        transform:`translateZ(50px)`,
      }}/>
      {/* radar dish */}
      <div style={{
        position:'absolute', left:W/2-24, top:D/2-24, width:48, height:48,
        background:'radial-gradient(ellipse at 30% 30%, #f4f0e6 0%, #aaa 40%, #555 80%, #2a2a2a 100%)',
        borderRadius:'50%', border:'2px solid #1a1a1a',
        transform:`translateZ(54px) rotateX(35deg)`,
        animation:'radarSpin 7s linear infinite',
        boxShadow:'inset 0 0 10px rgba(0,0,0,0.6)',
      }}>
        <div style={{position:'absolute', left:'50%', top:'50%', width:5, height:5, background:'#1a1a1a', borderRadius:'50%', transform:'translate(-50%,-50%)'}}/>
        {/* sweep highlight */}
        <div style={{position:'absolute', left:'50%', top:'10%', width:2, height:'40%', background:'rgba(255,80,80,0.5)', transform:'translateX(-50%)', filter:'blur(1px)'}}/>
      </div>
      {/* secondary masts */}
      <Mast x={8} y={8} z={36} h={30}>
        <Beacon x={0} y={-2} color="#ff3a3a" size={3.5}/>
      </Mast>
      <Mast x={W-8} y={8} z={36} h={30}>
        <Beacon x={0} y={-2} color="#ff3a3a" size={3.5}/>
      </Mast>
      {/* equipment vents on shed */}
      <HVAC x={10} y={D-22} w={16} h={10} baseZ={32}/>
      <TopDecal x={W-44} y={D-12} z={37} w={36} h={8}
        style={{
          font:'700 7px/8px var(--font-mono)', color:'#d4a02a', textAlign:'right',
          letterSpacing:'0.2em',
        }}>OBS-██</TopDecal>
    </>);
  },

  // ────────── WALL : heavy bunker with guard towers ──────────
  wall: () => {
    const W=3*TILE;
    return (<>
      {/* base */}
      <Box w={3} d={1} h={28} skin="skin-concrete-heavy" topSkin="skin-roof"/>
      {/* hazard band */}
      <Box w={3} d={1} h={5} skin="skin-chevron" topSkin="skin-roof"
        style={{ transform:`translateZ(22px)` }}/>
      {/* battlements */}
      {[0,0.5,1,1.5,2,2.5,3].map((u,i)=>(
        <Box key={i} x={u*TILE-6} y={2} w={0.22} d={0.4} h={6} skin="skin-bunker" topSkin="skin-roof"
          style={{ transform:`translateZ(28px)` }}/>
      ))}
      {/* MG nests (three small bunkers) */}
      {[0, 1, 2].map(i=>(
        <React.Fragment key={i}>
          <Box x={(i+0.5)*TILE-8} y={TILE-14} w={0.32} d={0.32} h={14} skin="skin-bunker" topSkin="skin-roof"
            style={{ transform:`translateZ(28px)` }}/>
          {/* slit */}
          <div style={{
            position:'absolute', left: (i+0.5)*TILE-7, top: TILE-4, width:14, height:3, background:'#1a1a1a',
            transform:`translateZ(36px) rotateX(-90deg)`, transformOrigin:'top',
          }}/>
          <Beacon x={(i+0.5)*TILE} y={TILE-6} z={44} color="#ff3a3a" size={3.5} speed={1.8}/>
        </React.Fragment>
      ))}
      {/* corner spotlights */}
      <div style={{
        position:'absolute', left:6, top:0, width:8, height:8, background:'#f4f0e6',
        border:'1px solid #1a1a1a', borderRadius:'50%',
        transform:`translateZ(34px)`, boxShadow:'0 0 8px rgba(244,240,230,0.5)',
      }}/>
      <div style={{
        position:'absolute', left:W-14, top:0, width:8, height:8, background:'#f4f0e6',
        border:'1px solid #1a1a1a', borderRadius:'50%',
        transform:`translateZ(34px)`, boxShadow:'0 0 8px rgba(244,240,230,0.5)',
      }}/>
    </>);
  },

  // ────────── CONTAINMENT — SAFE (S) ──────────
  containment_s: () => {
    const W=2*TILE, D=2*TILE;
    return (<>
      <Box w={2} d={2} h={14} skin="skin-concrete-heavy" topSkin="skin-roof-gravel"/>
      <Box x={4} y={4} w={1.86} d={1.86} h={28} skin="skin-alloy" topSkin="skin-roof-gravel"
        style={{ transform:`translateZ(14px)` }}/>
      {/* observation viewport ring */}
      <div style={{
        position:'absolute', left:W/2-22, top:D/2-22, width:44, height:44,
        borderRadius:'50%', border:'3px solid #2a2a2a',
        background:'radial-gradient(circle, #2b5d3a 30%, #1a3a22 100%)',
        transform:`translateZ(42px)`,
        boxShadow:'inset 0 0 8px rgba(0,0,0,0.5)',
      }}>
        <div style={{
          position:'absolute', inset:6, borderRadius:'50%',
          border:'1px solid #5fcc5f',
          display:'grid', placeItems:'center',
          font:'700 9px/1 var(--font-mono)', color:'#5fcc5f', letterSpacing:'0.15em',
        }}>SAFE</div>
      </div>
      {/* vent stacks at corners */}
      <Box x={6} y={6} w={0.18} d={0.18} h={14} skin="skin-bunker" topSkin="skin-roof"
        style={{ transform:`translateZ(42px)` }}/>
      <Box x={W-16} y={6} w={0.18} d={0.18} h={14} skin="skin-bunker" topSkin="skin-roof"
        style={{ transform:`translateZ(42px)` }}/>
      {/* corner beacons */}
      <Beacon x={6} y={6} z={60} color="#5fcc5f" size={3.5} speed={2.0}/>
      <Beacon x={W-6} y={6} z={60} color="#5fcc5f" size={3.5} speed={2.0}/>
      {/* blast door */}
      <FrontPanel width={W} depth={D} height={14} doorW={26} doorH={20}
        doorBg="linear-gradient(180deg, #1a1a1a 0%, #2a2a2a 50%, #1a1a1a 100%)"
        extra={<>
          <div style={{position:'absolute', left:'50%', top:0, bottom:0, width:1, background:'#2b5d3a', transform:'translateX(-50%)'}}/>
          <div style={{position:'absolute', top:1, left:'50%', transform:'translateX(-50%)', width:6, height:2, background:'#5fcc5f', boxShadow:'0 0 3px #5fcc5f'}}/>
        </>}
      />
    </>);
  },

  // ────────── CONTAINMENT — EUCLID (E) ──────────
  containment_e: () => {
    const W=2*TILE, D=2*TILE;
    return (<>
      <Box w={2} d={2} h={14} skin="skin-concrete-heavy" topSkin="skin-roof-gravel"/>
      <Box x={4} y={4} w={1.86} d={1.86} h={36} skin="skin-bunker" topSkin="skin-roof-gravel"
        style={{ transform:`translateZ(14px)` }}/>
      {/* twin hazard bands */}
      <Box x={4} y={4} w={1.86} d={1.86} h={4} skin="skin-chevron" topSkin="skin-roof"
        style={{ transform:`translateZ(20px)` }}/>
      <Box x={4} y={4} w={1.86} d={1.86} h={4} skin="skin-chevron" topSkin="skin-roof"
        style={{ transform:`translateZ(42px)` }}/>
      {/* observation drum on top */}
      <div style={{
        position:'absolute', left:W/2-22, top:D/2-22, width:44, height:44,
        borderRadius:'50%',
        background:'radial-gradient(circle, #b87c14 25%, #5a3a08 100%)',
        border:'3px solid #1a1a1a',
        transform:`translateZ(50px)`,
        boxShadow:'inset 0 0 8px rgba(0,0,0,0.6), 0 0 14px rgba(245,177,58,0.35)',
      }}>
        <div style={{
          position:'absolute', inset:5, borderRadius:'50%',
          border:'1.5px solid #f5b13a',
          display:'grid', placeItems:'center',
          font:'700 9px/1 var(--font-mono)', color:'#f5b13a', letterSpacing:'0.15em',
        }}>EUCLID</div>
      </div>
      {/* vent stacks */}
      <Box x={6} y={6} w={0.22} d={0.22} h={18} skin="skin-bunker" topSkin="skin-roof"
        style={{ transform:`translateZ(50px)` }}/>
      <Box x={W-18} y={6} w={0.22} d={0.22} h={18} skin="skin-bunker" topSkin="skin-roof"
        style={{ transform:`translateZ(50px)` }}/>
      <Box x={6} y={D-18} w={0.22} d={0.22} h={18} skin="skin-bunker" topSkin="skin-roof"
        style={{ transform:`translateZ(50px)` }}/>
      <Box x={W-18} y={D-18} w={0.22} d={0.22} h={18} skin="skin-bunker" topSkin="skin-roof"
        style={{ transform:`translateZ(50px)` }}/>
      <Beacon x={W/2} y={D-14} z={72} color="#f5b13a" size={5} speed={1.4}/>
      {/* blast door */}
      <FrontPanel width={W} depth={D} height={14} doorW={32} doorH={22}
        doorBg="linear-gradient(180deg, #1a1a1a 0%, #3a3a3a 50%, #1a1a1a 100%)"
        extra={<>
          <div style={{position:'absolute', inset:0, background:'repeating-linear-gradient(45deg, transparent 0 6px, rgba(212,160,42,0.4) 6px 8px)'}}/>
          <div style={{position:'absolute', left:'50%', top:0, bottom:0, width:1, background:'#b87c14', transform:'translateX(-50%)'}}/>
        </>}
      />
    </>);
  },

  // ────────── CONTAINMENT — KETER (K) ──────────
  containment_k: () => {
    const W=2*TILE, D=2*TILE;
    return (<>
      <Box w={2} d={2} h={18} skin="skin-concrete-heavy" topSkin="skin-roof-gravel"/>
      {/* outer reinforcement ring */}
      <Box x={2} y={2} w={1.93} d={1.93} h={6} skin="skin-chevron" topSkin="skin-roof"
        style={{ transform:`translateZ(12px)` }}/>
      {/* dark bunker mass */}
      <Box x={4} y={4} w={1.86} d={1.86} h={48} skin="skin-bunker" topSkin="skin-roof-tar"
        style={{ transform:`translateZ(18px)` }}/>
      {/* three hazard belts */}
      <Box x={4} y={4} w={1.86} d={1.86} h={3} skin="skin-chevron" topSkin="skin-roof"
        style={{ transform:`translateZ(30px)` }}/>
      <Box x={4} y={4} w={1.86} d={1.86} h={3} skin="skin-chevron" topSkin="skin-roof"
        style={{ transform:`translateZ(46px)` }}/>
      <Box x={4} y={4} w={1.86} d={1.86} h={3} skin="skin-chevron" topSkin="skin-roof"
        style={{ transform:`translateZ(60px)` }}/>
      {/* containment dome */}
      <div style={{
        position:'absolute', left:W/2-26, top:D/2-26, width:52, height:52,
        borderRadius:'50%',
        background:'radial-gradient(circle at 35% 30%, #a0c8e6 0%, #4a7eb0 35%, #1a3a5a 80%, #0a1a2a 100%)',
        border:'2px solid #000',
        transform:`translateZ(66px)`,
        boxShadow:'0 0 22px rgba(110,160,208,0.7), inset 0 0 12px rgba(255,255,255,0.18)',
        animation:'coolantPulse 2.4s ease-in-out infinite',
      }}>
        {/* meridian lines */}
        <div style={{position:'absolute', left:'50%', top:0, bottom:0, width:1, background:'rgba(0,0,0,0.4)', transform:'translateX(-50%)'}}/>
        <div style={{position:'absolute', top:'50%', left:0, right:0, height:1, background:'rgba(0,0,0,0.4)', transform:'translateY(-50%)'}}/>
        <div style={{
          position:'absolute', inset:'20%', borderRadius:'50%', border:'1.5px solid #ff3a3a',
          display:'grid', placeItems:'center',
          font:'800 10px/1 var(--font-mono)', color:'#fff', letterSpacing:'0.15em',
          textShadow:'0 0 4px #ff3a3a',
        }}>KETER</div>
      </div>
      {/* heavy corner vent stacks */}
      {[[6,6],[W-22,6],[6,D-22],[W-22,D-22]].map(([lx,ty],i)=>(
        <Box key={i} x={lx} y={ty} w={0.28} d={0.28} h={22} skin="skin-bunker" topSkin="skin-roof"
          style={{ transform:`translateZ(66px)` }}/>
      ))}
      {/* corner beacons */}
      {[[6,6],[W-6,6],[6,D-6],[W-6,D-6]].map(([lx,ty],i)=>(
        <Beacon key={i} x={lx} y={ty} z={92} color="#ff3a3a" size={5} speed={0.9}/>
      ))}
      {/* central tall beacon mast */}
      <Mast x={W/2} y={6} z={68} h={36} thickness={2}>
        <Beacon x={0} y={-3} color="#ff3a3a" size={6} speed={0.8}/>
      </Mast>
      {/* blast door */}
      <FrontPanel width={W} depth={D} height={18} doorW={34} doorH={26}
        doorBg="linear-gradient(180deg, #0a0a0a 0%, #2a2a2a 50%, #0a0a0a 100%)"
        extra={<>
          <div style={{position:'absolute', inset:1, border:'1px solid #ff3a3a'}}/>
          <div style={{position:'absolute', left:'50%', top:0, bottom:0, width:2, background:'#1a1a1a', transform:'translateX(-50%)'}}/>
          <div style={{position:'absolute', top:'50%', left:0, right:0, height:2, background:'#1a1a1a', transform:'translateY(-50%)'}}/>
          <div style={{position:'absolute', top:2, left:'50%', transform:'translateX(-50%)', width:6, height:2, background:'#ff3a3a', boxShadow:'0 0 4px #ff3a3a'}}/>
        </>}
      />
    </>);
  },

  // ===================== SUB BUILDINGS (1×1) =====================
  sub_bank: () => {
    const W=TILE;
    return (<>
      <Box w={1} d={1} h={10} skin="skin-concrete-heavy" topSkin="skin-roof-gravel"/>
      <Box x={3} y={3} w={0.9} d={0.9} h={22} skin="skin-alloy" topSkin="skin-roof-gravel"
        style={{ transform:`translateZ(10px)` }}/>
      {/* hazard collar */}
      <Box x={3} y={3} w={0.9} d={0.9} h={3} skin="skin-chevron" topSkin="skin-roof"
        style={{ transform:`translateZ(10px)` }}/>
      {/* vault top decal */}
      <TopDecal x={W/2-9} y={W/2-9} z={33} w={18} h={18}
        style={{
          background:'radial-gradient(circle, #2b5d3a 30%, #1a3a22 100%)',
          border:'1.5px solid #1a1a1a', borderRadius:'50%',
          display:'grid', placeItems:'center',
          font:'900 11px/1 var(--font-mono)', color:'#f5d36a',
        }}>¥</TopDecal>
      <HVAC x={4} y={4} w={10} h={6} baseZ={30}/>
      <Beacon x={W-6} y={W-6} z={36} color="#5fcc5f" size={2.8}/>
    </>);
  },
  sub_dorm: () => {
    const W=TILE;
    return (<>
      <Box w={1} d={1} h={8} skin="skin-concrete-heavy" topSkin="skin-roof-gravel"/>
      <Box x={2} y={2} w={0.93} d={0.93} h={30} skin="skin-concrete-heavy" topSkin="skin-roof-gravel"
        style={{ transform:`translateZ(8px)` }}/>
      {/* window grid on south face */}
      {Array.from({length:9}).map((_,i)=>{
        const col = i%3, row = Math.floor(i/3);
        return (
          <div key={i} style={{
            position:'absolute', left: 10 + col*12, top: W-1,
            width: 8, height: 5,
            background:'#6ea0d0', border:'1px solid #1a1a1a',
            transform:`translate3d(0, 0, ${12 + row*7}px) rotateX(-90deg)`,
            transformOrigin:'top',
          }}/>
        );
      })}
      {/* roof water tank */}
      <div style={{
        position:'absolute', left:W/2-7, top:W/2-7, width:14, height:14, borderRadius:'50%',
        background:'linear-gradient(180deg,#8a8475,#3a352d)',
        border:'1px solid #1a1a1a', transform:`translateZ(38px)`,
      }}/>
    </>);
  },
  sub_farm: () => {
    const W=TILE;
    return (<>
      <Box w={1} d={1} h={6} skin="skin-concrete-heavy" topSkin="skin-roof-gravel"/>
      {/* hydroponic greenhouse strips */}
      {[0,1,2].map(i=>(
        <Box key={i} x={3} y={3 + i*16} w={0.9} d={0.25} h={16} skin="skin-glass-tinted" topSkin="skin-roof-gravel"
          style={{ transform:`translateZ(6px)` }}/>
      ))}
      {/* central walkway light */}
      <Beacon x={W/2} y={W/2} z={24} color="#5fcc5f" size={3}/>
    </>);
  },
  sub_power: () => {
    const W=TILE;
    return (<>
      <Box w={1} d={1} h={8} skin="skin-concrete-heavy" topSkin="skin-roof-gravel"/>
      <Box x={3} y={3} w={0.9} d={0.9} h={18} skin="skin-bunker" topSkin="skin-roof-gravel"
        style={{ transform:`translateZ(8px)` }}/>
      {/* cooling tower (tapered hyperboloid feel) */}
      <div style={{
        position:'absolute', left:W/2-12, top:W/2-12, width:24, height:24, borderRadius:'50%',
        background:'radial-gradient(circle at 30% 30%, #ccc 0%, #6a6a6a 60%, #2a2a2a 100%)',
        border:'2px solid #1a1a1a', transform:`translateZ(26px)`,
        boxShadow:'inset 0 0 6px rgba(0,0,0,0.5)',
      }}/>
      {/* rim */}
      <div style={{
        position:'absolute', left:W/2-13, top:W/2-13, width:26, height:5, borderRadius:'50%',
        background:'#1a1a1a', transform:`translateZ(48px)`,
      }}/>
      {/* steam plume */}
      <div style={{
        position:'absolute', left:W/2-10, top:W/2-10, width:20, height:20, borderRadius:'50%',
        background:'rgba(255,255,255,0.55)', filter:'blur(5px)',
        animation:'smokeRise 3.5s linear infinite', transform:`translateZ(54px)`,
      }}/>
      <Beacon x={6} y={6} z={28} color="#ff3a3a" size={3} speed={1.2}/>
    </>);
  },
  sub_quarry: () => {
    const W=TILE;
    return (<>
      <Box w={1} d={1} h={4} skin="skin-concrete-heavy" topSkin="skin-roof-gravel"/>
      {/* spoil heap as pyramid */}
      <div style={{
        position:'absolute', left:8, top:8, width:40, height:40,
        background:'linear-gradient(135deg, #aaa 0%, #6b6b6b 100%)',
        clipPath:'polygon(20% 100%, 50% 8%, 80% 100%)',
        transform:`translateZ(4px)`, border:'1px solid #1a1a1a',
      }}/>
      {/* crusher housing */}
      <Box x={4} y={W-14} w={0.5} d={0.22} h={10} skin="skin-bunker" topSkin="skin-roof"
        style={{ transform:`translateZ(4px)` }}/>
      {/* conveyor */}
      <div style={{
        position:'absolute', left:14, top:36, width:30, height:3,
        background:'repeating-linear-gradient(90deg, #2a2a2a 0 3px, #4a4a4a 3px 6px)',
        border:'1px solid #1a1a1a', transform:`translateZ(8px) rotate(-18deg)`, transformOrigin:'left center',
      }}/>
    </>);
  },
  sub_iron: () => {
    const W=TILE;
    return (<>
      <Box w={1} d={1} h={6} skin="skin-concrete-heavy" topSkin="skin-roof-gravel"/>
      <Box x={2} y={2} w={0.93} d={0.93} h={12} skin="skin-ribbed" topSkin="skin-roof-tar"
        style={{ transform:`translateZ(6px)` }}/>
      {/* mineshaft head — tall lattice */}
      <Mast x={W/2} y={W/2} z={18} h={32} thickness={3} color="#1a1a1a">
        <div style={{position:'absolute', top:6, left:-7, width:14, height:1.5, background:'#1a1a1a'}}/>
        <div style={{position:'absolute', top:14, left:-9, width:18, height:1.5, background:'#1a1a1a'}}/>
        <div style={{position:'absolute', top:22, left:-7, width:14, height:1.5, background:'#1a1a1a'}}/>
        {/* wheel */}
        <div style={{
          position:'absolute', top:10, left:-9, width:18, height:18, borderRadius:'50%',
          background:'radial-gradient(circle, #555 30%, #1a1a1a 100%)',
          border:'1.5px solid #1a1a1a',
        }}/>
        <Beacon x={0} y={0} color="#ff3a3a" size={3}/>
      </Mast>
      {/* ore piles */}
      <div style={{
        position:'absolute', left:6, top:W-18, width:18, height:12,
        background:'linear-gradient(180deg, #6a3514 0%, #3a1a08 100%)',
        clipPath:'polygon(15% 100%, 50% 10%, 85% 100%)',
        transform:`translateZ(6px)`,
      }}/>
    </>);
  },
  sub_oil: () => {
    const W=TILE;
    return (<>
      <Box w={1} d={1} h={6} skin="skin-concrete-heavy" topSkin="skin-roof-gravel"/>
      {/* pumpjack base */}
      <Box x={W/2-10} y={W/2-2} w={0.36} d={0.08} h={4} skin="skin-bunker" topSkin="skin-roof"
        style={{ transform:`translateZ(6px)` }}/>
      {/* pivot tower */}
      <Mast x={W/2} y={W/2} z={10} h={18} thickness={2.4} color="#1a1a1a">
        <div style={{
          position:'absolute', top:0, left:-22, width:44, height:3, background:'#1a1a1a',
          transformOrigin:'center', animation:'pumpRock 2.4s ease-in-out infinite',
        }}>
          {/* counterweight + horsehead */}
          <div style={{position:'absolute', left:-4, top:-3, width:10, height:9, background:'#3a3a3a', border:'1px solid #1a1a1a'}}/>
          <div style={{position:'absolute', right:-2, top:-3, width:8, height:9, background:'#1a1a1a'}}/>
        </div>
      </Mast>
      {/* storage tank */}
      <div style={{
        position:'absolute', left:6, top:6, width:18, height:18, borderRadius:'50%',
        background:'radial-gradient(circle at 35% 35%, #8a8475, #3a352d)',
        border:'1.5px solid #1a1a1a', transform:`translateZ(8px)`,
      }}/>
    </>);
  },
  sub_mech: () => {
    const W=TILE;
    return (<>
      <Box w={1} d={1} h={6} skin="skin-concrete-heavy" topSkin="skin-roof-gravel"/>
      <Box x={2} y={2} w={0.93} d={0.93} h={20} skin="skin-ribbed" topSkin="skin-roof-tar"
        style={{ transform:`translateZ(6px)` }}/>
      {/* hazard collar */}
      <Box x={2} y={2} w={0.93} d={0.93} h={3} skin="skin-chevron" topSkin="skin-roof"
        style={{ transform:`translateZ(6px)` }}/>
      {/* spinning gear on top */}
      <div style={{
        position:'absolute', left:W/2-10, top:W/2-10, width:20, height:20, borderRadius:'50%',
        background:'radial-gradient(circle, #888 30%, #2a2a2a 100%)',
        border:'1.5px solid #1a1a1a',
        transform:`translateZ(26px)`, animation:'gearSpin 6s linear infinite',
        boxShadow:'inset 0 0 4px rgba(0,0,0,0.6)',
      }}>
        {/* gear teeth */}
        {Array.from({length:8}).map((_,i)=>(
          <div key={i} style={{
            position:'absolute', left:'50%', top:'-3px', width:4, height:6, background:'#1a1a1a',
            transform:`translateX(-50%) rotate(${i*45}deg)`, transformOrigin:'center 13px',
          }}/>
        ))}
      </div>
      {/* hangar door */}
      <FrontPanel width={W} depth={W} height={6} doorW={24} doorH={10}
        doorBg="repeating-linear-gradient(180deg, #1a1a1a 0 2px, #3a3a3a 2px 4px)"/>
    </>);
  },
  sub_semi: () => {
    const W=TILE;
    return (<>
      <Box w={1} d={1} h={6} skin="skin-concrete-heavy" topSkin="skin-roof-gravel"/>
      <Box x={2} y={2} w={0.93} d={0.93} h={20} skin="skin-glass-tinted" topSkin="skin-roof-gravel"
        style={{ transform:`translateZ(6px)` }}/>
      {/* roof circuit pattern */}
      <TopDecal x={2} y={2} z={27} w={W-4} h={W-4}
        style={{
          backgroundImage:`
            linear-gradient(0deg, #6ea0d0 0 1px, transparent 1px 8px),
            linear-gradient(90deg, #6ea0d0 0 1px, transparent 1px 8px)`,
          opacity:0.5,
        }}/>
      {/* central die */}
      <TopDecal x={W/2-6} y={W/2-6} z={28} w={12} h={12}
        style={{
          background:'#1a1a1a', border:'1.5px solid #6ea0d0',
          boxShadow:'0 0 6px rgba(110,160,208,0.5)',
        }}/>
      <Beacon x={6} y={6} z={28} color="#6ea0d0" size={2.6}/>
      <Beacon x={W-6} y={W-6} z={28} color="#6ea0d0" size={2.6}/>
    </>);
  },
  sub_lab: () => {
    const W=TILE;
    return (<>
      <Box w={1} d={1} h={6} skin="skin-concrete-heavy" topSkin="skin-roof-gravel"/>
      <Box x={2} y={2} w={0.93} d={0.93} h={22} skin="skin-alloy" topSkin="skin-roof-gravel"
        style={{ transform:`translateZ(6px)` }}/>
      {/* test cylinder */}
      <div style={{
        position:'absolute', left:W/2-9, top:W/2-9, width:18, height:18, borderRadius:'50%',
        background:'radial-gradient(circle, rgba(160,210,235,0.95) 0%, #2d4a6b 90%)',
        border:'1.5px solid #1a1a1a',
        transform:`translateZ(28px)`,
        boxShadow:'0 0 10px rgba(110,180,220,0.7)',
        animation:'coolantPulse 2.4s ease-in-out infinite',
      }}>
        <div style={{position:'absolute', left:'50%', top:0, bottom:0, width:1, background:'rgba(0,0,0,0.3)', transform:'translateX(-50%)'}}/>
      </div>
      {/* sample port */}
      <FrontPanel width={W} depth={W} height={6} doorW={20} doorH={10}
        doorBg="linear-gradient(180deg, #1a1a1a 0%, #3a3a3a 50%, #1a1a1a 100%)"
        extra={<div style={{position:'absolute', top:1, left:'50%', transform:'translateX(-50%)', width:6, height:2, background:'#6ea0d0', boxShadow:'0 0 3px #6ea0d0'}}/>}
      />
    </>);
  },
};

function Building({ b, type, selected, dragging, onClick, onMouseDown }) {
  const w = type.w, d = type.d;
  const W = w*TILE, D = d*TILE;
  const profile = Profiles[type.profile] || Profiles.barracks;
  return (
    <div
      className={`bldg${selected ? ' selected' : ''}${b.upgrading ? ' upgrading' : ''}${dragging ? ' dragging' : ''}`}
      style={{
        position: 'absolute',
        left: b.x * TILE, top: b.y * TILE,
        width: W, height: D,
        transformStyle: 'preserve-3d',
      }}
      onMouseDown={(e) => onMouseDown && onMouseDown(b.key, e)}
      onClick={(e) => { e.stopPropagation(); onClick && onClick(b.key); }}
    >
      <div className="bldg-shadow" style={{
        position:'absolute', left:-8, top:-8, width: W+16, height: D+16,
      }}/>
      <div style={{ position:'absolute', inset:0, transformStyle:'preserve-3d' }}>
        {profile(b.lv)}
      </div>
      <div className={`bldg-label${b.upgrading ? ' upgrading' : ''}`}
        style={{ transform: `translateX(-50%) translateZ(180px)` }}>
        <span className="lv">Lv{b.lv}{b.upgrading ? '↑' : ''}</span>
        {type.name}
      </div>
    </div>
  );
}

window.IsoMap_TILE = TILE;
window.IsoBox = Box;
window.Building = Building;
