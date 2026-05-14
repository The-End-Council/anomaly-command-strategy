/* global React, BUILDING_TYPES */
// =============================================================
//  2D TOP-DOWN BUILDING SPRITES — Foundation Site
//  Drawn as SVG, exactly w*TILE × d*TILE; rich aerial detail.
// =============================================================

const TILE2D = 56;

// ---------- shared svg helpers ---------------------------------
function hazardStripes(x, y, w, h, key) {
  return (<g key={key}>
    <defs>
      <pattern id={`hz-${key}`} patternUnits="userSpaceOnUse" width="8" height="8" patternTransform="rotate(45)">
        <rect width="4" height="8" fill="#d4a02a"/>
        <rect x="4" width="4" height="8" fill="#1a1a1a"/>
      </pattern>
    </defs>
    <rect x={x} y={y} width={w} height={h} fill={`url(#hz-${key})`} stroke="#1a1a1a" strokeWidth="0.5"/>
  </g>);
}

// concrete roof with form-tie dots + horizontal pour-line shading
function concreteRoof(x, y, w, h, color = "#7a766a", key="c") {
  const r = [];
  r.push(<rect key="bg" x={x} y={y} width={w} height={h} fill={color} stroke="#1a1a1a" strokeWidth="1.2"/>);
  // pour seams (horizontal)
  const rows = Math.max(1, Math.floor(h / 12));
  for (let i = 1; i < rows; i++) {
    r.push(<line key={`pr${i}`} x1={x+1} y1={y + (h/rows)*i} x2={x+w-1} y2={y + (h/rows)*i}
      stroke="rgba(0,0,0,0.32)" strokeWidth="0.5"/>);
  }
  // vertical column lines
  const cols = Math.max(1, Math.floor(w / 16));
  for (let i = 1; i < cols; i++) {
    r.push(<line key={`pv${i}`} x1={x + (w/cols)*i} y1={y+1} x2={x + (w/cols)*i} y2={y+h-1}
      stroke="rgba(0,0,0,0.18)" strokeWidth="0.4" strokeDasharray="2 2"/>);
  }
  // form-tie holes (small dots at intersections)
  for (let i = 1; i < cols; i++) {
    for (let j = 1; j < rows; j++) {
      r.push(<circle key={`d${i}${j}`}
        cx={x + (w/cols)*i} cy={y + (h/rows)*j} r="0.7" fill="rgba(0,0,0,0.55)"/>);
    }
  }
  // top-light/bottom-shadow vignette
  r.push(<rect key="vg" x={x} y={y} width={w} height={h} fill="url(#concVig)" pointerEvents="none"/>);
  return r;
}

// pulsing beacon dot
function blinker(cx, cy, color = "#ff3a3a", r = 2.4, key = "b", dur = 1.6) {
  return (<g key={key}>
    <circle cx={cx} cy={cy} r={r*2} fill={color} opacity="0.25">
      <animate attributeName="opacity" values="0.25;0;0.25" dur={`${dur}s`} repeatCount="indefinite"/>
    </circle>
    <circle cx={cx} cy={cy} r={r} fill={color}>
      <animate attributeName="opacity" values="1;0.25;1" dur={`${dur}s`} repeatCount="indefinite"/>
    </circle>
    <circle cx={cx} cy={cy} r={r*0.4} fill="#fff"/>
  </g>);
}

// HVAC unit (top-down)
function hvacUnit(x, y, w, h, key="h") {
  return (<g key={key}>
    <rect x={x} y={y} width={w} height={h} fill="#3a3a3a" stroke="#1a1a1a" strokeWidth="0.5"/>
    {Array.from({length:4}).map((_,i)=>(
      <line key={i} x1={x+2} y1={y + (h/5)*(i+1)} x2={x+w-2} y2={y + (h/5)*(i+1)}
        stroke="rgba(0,0,0,0.7)" strokeWidth="0.4"/>
    ))}
    <rect x={x + w*0.3} y={y - 1.5} width={w*0.4} height={1.5} fill="#1a1a1a"/>
  </g>);
}

// circular vent stack (cooling tower head)
function ventStack(cx, cy, r, color = "#3a3a3a", key="v") {
  return (<g key={key}>
    <circle cx={cx} cy={cy} r={r} fill={color} stroke="#1a1a1a" strokeWidth="0.8"/>
    <circle cx={cx} cy={cy} r={r-2} fill="#1a1a1a" stroke="#000" strokeWidth="0.4"/>
    <circle cx={cx} cy={cy} r={r*0.4} fill="#0a0a0a"/>
  </g>);
}

// rooftop pipe run
function pipeRun(x1, y1, x2, y2, color="#8a8475", key="p") {
  return (<g key={key}>
    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#1a1a1a" strokeWidth="3.6"/>
    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth="2.4"/>
    {/* joint */}
    <circle cx={x1} cy={y1} r="2" fill="#1a1a1a"/>
    <circle cx={x2} cy={y2} r="2" fill="#1a1a1a"/>
  </g>);
}

// shared svg defs (gradients/filters)
function SharedDefs() {
  return (
    <defs>
      <linearGradient id="concVig" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="rgba(255,255,255,0.10)"/>
        <stop offset="60%" stopColor="rgba(0,0,0,0)"/>
        <stop offset="100%" stopColor="rgba(0,0,0,0.35)"/>
      </linearGradient>
      <radialGradient id="rg-dish">
        <stop offset="0%" stopColor="#f4f0e6"/>
        <stop offset="60%" stopColor="#888"/>
        <stop offset="100%" stopColor="#2a2a2a"/>
      </radialGradient>
      <radialGradient id="rg-keter">
        <stop offset="0%" stopColor="#a0c8e6"/>
        <stop offset="55%" stopColor="#3a6a98"/>
        <stop offset="100%" stopColor="#0a1a2a"/>
      </radialGradient>
      <radialGradient id="rg-euclid">
        <stop offset="0%" stopColor="#f5d36a"/>
        <stop offset="60%" stopColor="#b87c14"/>
        <stop offset="100%" stopColor="#3a2208"/>
      </radialGradient>
      <radialGradient id="rg-safe">
        <stop offset="0%" stopColor="#9fe1a5"/>
        <stop offset="60%" stopColor="#2b5d3a"/>
        <stop offset="100%" stopColor="#0a2010"/>
      </radialGradient>
    </defs>
  );
}

// =============== Profiles ===============
const Profiles2D = {

  hq: (W, D, lv) => (<>
    {/* hazard perimeter band */}
    {hazardStripes(0, 0, W, 5, "hq-n")}
    {hazardStripes(0, D-5, W, 5, "hq-s")}
    {hazardStripes(0, 0, 5, D, "hq-w")}
    {hazardStripes(W-5, 0, 5, D, "hq-e")}
    {/* outer concrete pad */}
    {concreteRoof(7, 7, W-14, D-14, "#6a6658")}
    {/* main tower outline */}
    <rect x={W*0.18} y={D*0.18} width={W*0.64} height={D*0.64} fill="#2a2722" stroke="#000" strokeWidth="1.2"/>
    {concreteRoof(W*0.22, D*0.22, W*0.56, D*0.56, "#3e3a32", "hqcore")}
    {/* observation crown */}
    <rect x={W*0.32} y={D*0.32} width={W*0.36} height={D*0.36}
      fill="url(#rg-dish)" stroke="#000" strokeWidth="1"/>
    <rect x={W*0.34} y={D*0.34} width={W*0.32} height={D*0.32}
      fill="rgba(60,100,150,0.45)" stroke="#1a1a1a" strokeWidth="0.6"/>
    {/* foundation roundel */}
    <circle cx={W/2} cy={D/2} r={W*0.13} fill="#1a1a1a" stroke="#f4f0e6" strokeWidth="1.5"/>
    <circle cx={W/2} cy={D/2} r={W*0.09} fill="none" stroke="#f4f0e6" strokeWidth="0.6"/>
    <text x={W/2} y={D/2+3.5} textAnchor="middle" fontFamily="var(--font-mono)" fontSize="9" fontWeight="800" fill="#f4f0e6" letterSpacing="0.05em">F-██</text>
    {/* corner HVAC units */}
    {hvacUnit(10, 10, 18, 12, "hq-h1")}
    {hvacUnit(W-28, 10, 18, 12, "hq-h2")}
    {hvacUnit(10, D-22, 18, 12, "hq-h3")}
    {/* helipad */}
    <g transform={`translate(${W*0.78} ${D*0.78})`}>
      <circle r="10" fill="none" stroke="#d8d3c2" strokeDasharray="3 2" strokeWidth="1.2"/>
      <circle r="8" fill="rgba(0,0,0,0.3)"/>
      <text textAnchor="middle" y="3.5" fontFamily="var(--font-mono)" fontSize="10" fontWeight="900" fill="#d8d3c2">H</text>
    </g>
    {/* central comms mast viewed top-down — small cross + light */}
    <line x1={W/2-7} y1={D*0.22} x2={W/2+7} y2={D*0.22} stroke="#1a1a1a" strokeWidth="1.5"/>
    <line x1={W/2} y1={D*0.22-6} x2={W/2} y2={D*0.22+6} stroke="#1a1a1a" strokeWidth="1.5"/>
    {/* corner blinkers */}
    {blinker(10, 10, "#ff3a3a", 2.4, "k1", 1.2)}
    {blinker(W-10, 10, "#ff3a3a", 2.4, "k2", 1.6)}
    {blinker(10, D-10, "#ff3a3a", 2.4, "k3", 1.4)}
    {blinker(W-10, D-10, "#ff3a3a", 2.4, "k4", 1.8)}
    {blinker(W/2, D*0.22, "#ff3a3a", 2, "kc", 1.0)}
    {/* code stencil */}
    <text x={W*0.22+2} y={D*0.22+8} fontFamily="var(--font-mono)" fontSize="6" fontWeight="700" fill="#d4a02a" letterSpacing="0.2em">HQ-01 / SECTOR-A</text>
  </>),

  barracks: (W, D, lv) => (<>
    {concreteRoof(2, 2, W-4, D-4, "#6e6a5d", "br")}
    {/* hazard collar */}
    {hazardStripes(2, 2, W-4, 3, "br-n")}
    {hazardStripes(2, D-5, W-4, 3, "br-s")}
    {/* clerestory long bars (top-down they look like long strips of glass) */}
    <rect x={6} y={D*0.28} width={W-12} height={3} fill="#6ea0d0" stroke="#1a1a1a" strokeWidth="0.4"/>
    <rect x={6} y={D*0.62} width={W-12} height={3} fill="#6ea0d0" stroke="#1a1a1a" strokeWidth="0.4"/>
    {/* HVAC */}
    {hvacUnit(8, 9, 14, 8, "br-h1")}
    {hvacUnit(W-22, 9, 14, 8, "br-h2")}
    {/* exhaust stack */}
    {ventStack(W/2, D/2, 4, "#2a2a2a", "br-v")}
    {/* unit code paint */}
    <rect x={W*0.18} y={D*0.78} width={W*0.64} height={5} fill="#d4a02a" opacity="0.35"/>
    <text x={W*0.5} y={D*0.78+4} textAnchor="middle" fontFamily="var(--font-mono)" fontSize="5.5" fontWeight="700" fill="#1a1a1a" letterSpacing="0.25em">UNIT-{(lv||0)+10}</text>
    {/* hangar door at south (visible as paint band at edge) */}
    <rect x={W*0.32} y={D-9} width={W*0.36} height={4} fill="#1a1a1a"/>
    <line x1={W/2} y1={D-9} x2={W/2} y2={D-5} stroke="#d4a02a" strokeWidth="0.6"/>
    {blinker(W-10, 10, "#ff3a3a", 2, "b1", 1.4)}
  </>),

  comms: (W, D, lv) => (<>
    {concreteRoof(2, 2, W-4, D-4, "#7a766a", "co")}
    {/* lattice tower base (square) */}
    <rect x={W*0.62} y={D*0.62} width={14} height={14} fill="#1a1a1a"/>
    {/* lattice grid pattern */}
    <g transform={`translate(${W*0.62} ${D*0.62})`}>
      <line x1="0" y1="0" x2="14" y2="14" stroke="#5a5a5a" strokeWidth="0.5"/>
      <line x1="14" y1="0" x2="0" y2="14" stroke="#5a5a5a" strokeWidth="0.5"/>
      <line x1="7" y1="0" x2="7" y2="14" stroke="#5a5a5a" strokeWidth="0.5"/>
      <line x1="0" y1="7" x2="14" y2="7" stroke="#5a5a5a" strokeWidth="0.5"/>
    </g>
    {/* parabolic dish */}
    <g transform={`translate(${W*0.3} ${D*0.3})`}>
      <circle r="11" fill="url(#rg-dish)" stroke="#1a1a1a" strokeWidth="1"/>
      <circle r="5" fill="rgba(0,0,0,0.4)"/>
      <circle r="2" fill="#1a1a1a"/>
    </g>
    {/* second dish */}
    <g transform={`translate(${W*0.78} ${D*0.28})`}>
      <circle r="7" fill="url(#rg-dish)" stroke="#1a1a1a" strokeWidth="0.8"/>
      <circle r="1.5" fill="#1a1a1a"/>
    </g>
    {/* cable runs */}
    {pipeRun(W*0.3+11, D*0.3, W*0.62, D*0.62, "#3a3a3a", "co-c1")}
    {pipeRun(W*0.78, D*0.28+7, W*0.62+7, D*0.62, "#3a3a3a", "co-c2")}
    {/* hvac */}
    {hvacUnit(8, D-18, 14, 8, "co-h1")}
    {/* tower beacon */}
    {blinker(W*0.62+7, D*0.62+7, "#ff3a3a", 2.4, "co-b", 1.0)}
  </>),

  lab: (W, D, lv) => (<>
    {concreteRoof(2, 2, W-4, D-4, "#7e7a6d", "lb")}
    {/* skylight grid 3x3 — pyramid hatches */}
    {[0,1,2].map(i => [0,1,2].map(j => (
      <g key={`sk-${i}-${j}`} transform={`translate(${10 + i*((W-20)/3)} ${10 + j*((D-20)/3)})`}>
        <rect width={(W-20)/3 - 2} height={(D-20)/3 - 2}
          fill="rgba(80,140,200,0.85)" stroke="#1a1a1a" strokeWidth="0.6"/>
        {/* X cross / pyramid lines */}
        <line x1="0" y1="0" x2={(W-20)/3 - 2} y2={(D-20)/3 - 2} stroke="#1a1a1a" strokeWidth="0.4"/>
        <line x1={(W-20)/3 - 2} y1="0" x2="0" y2={(D-20)/3 - 2} stroke="#1a1a1a" strokeWidth="0.4"/>
        {/* center highlight */}
        <circle cx={((W-20)/3-2)/2} cy={((D-20)/3-2)/2} r="1.5" fill="rgba(255,255,255,0.7)"/>
      </g>
    )))}
    {/* cooling stacks at two corners */}
    {ventStack(W-12, 10, 4, "#2a2a2a", "lb-v1")}
    {ventStack(10, D-12, 4, "#2a2a2a", "lb-v2")}
    {/* corner R&D paint */}
    <rect x={W*0.18} y={D-10} width={W*0.64} height={5} fill="rgba(216,211,194,0.55)"/>
    <text x={W*0.5} y={D-6} textAnchor="middle" fontFamily="var(--font-mono)" fontSize="6" fontWeight="800" fill="#1a1a1a" letterSpacing="0.3em">R&amp;D · LAB-{(lv||0)+5}</text>
    {blinker(W-12, 10, "#5fcc5f", 2, "lb-b1", 2.0)}
  </>),

  factory: (W, D, lv) => (<>
    {concreteRoof(2, 2, W-4, D-4, "#666056", "ft")}
    {/* sawtooth roofs as horizontal slats */}
    {[0,1,2,3,4].map((i)=>(
      <g key={i}>
        <rect x={6} y={8 + i*((D-16)/5)} width={W-12} height={3}
          fill="#3a3631" stroke="#000" strokeWidth="0.4"/>
        <rect x={6} y={11 + i*((D-16)/5)} width={W-12} height={2}
          fill="rgba(110,160,208,0.6)"/>
      </g>
    ))}
    {/* big chimney */}
    <circle cx={W*0.78} cy={D*0.22} r="7" fill="#2a2a2a" stroke="#1a1a1a" strokeWidth="1"/>
    <circle cx={W*0.78} cy={D*0.22} r="4" fill="#1a0a08"/>
    <circle cx={W*0.78} cy={D*0.22} r="3" fill="rgba(255,200,100,0.5)">
      <animate attributeName="opacity" values="0.2;0.7;0.2" dur="2.4s" repeatCount="indefinite"/>
    </circle>
    <circle cx={W*0.78} cy={D*0.22} r="2" fill="rgba(255,150,80,0.8)">
      <animate attributeName="r" values="1.5;2.5;1.5" dur="2.4s" repeatCount="indefinite"/>
    </circle>
    {/* secondary chimneys */}
    {ventStack(10, 10, 3, "#2a2a2a", "ft-v1")}
    {ventStack(10, 22, 3, "#2a2a2a", "ft-v2")}
    {/* hazard band */}
    {hazardStripes(W*0.18, D-9, W*0.64, 4, "ft-h")}
    {blinker(10, D-10, "#d4a02a", 2, "ft-b", 1.2)}
  </>),

  warehouse: (W, D, lv) => (<>
    {concreteRoof(2, 2, W-4, D-4, "#7a766a", "wh")}
    {/* shipping containers grid */}
    {[0,1,2,3].map(i => [0,1].map(j => {
      const colors = ["#8b1a1a", "#2d4a6b", "#6a6a14", "#3a352d"];
      return (
        <g key={`c-${i}-${j}`}>
          <rect x={6 + i*((W-12)/4)} y={6 + j*((D-12)/2)}
            width={(W-12)/4 - 2} height={(D-12)/2 - 2}
            fill={colors[(i*2+j) % 4]} stroke="#1a1a1a" strokeWidth="0.6"/>
          {/* corrugation lines */}
          <line x1={6 + i*((W-12)/4)} y1={6 + j*((D-12)/2) + ((D-12)/2-2)*0.5}
            x2={6 + i*((W-12)/4) + ((W-12)/4-2)} y2={6 + j*((D-12)/2) + ((D-12)/2-2)*0.5}
            stroke="rgba(0,0,0,0.4)" strokeWidth="0.3"/>
        </g>
      );
    }))}
    {/* yard markings */}
    <line x1={6} y1={D/2} x2={W-6} y2={D/2} stroke="#d4a02a" strokeDasharray="3 3" strokeWidth="0.6" opacity="0.6"/>
    {blinker(W-10, 10, "#d4a02a", 2, "wh-b", 1.4)}
  </>),

  radar: (W, D, lv) => (<>
    {concreteRoof(2, 2, W-4, D-4, "#6e6a5d", "rd")}
    {/* outer lattice ring (top-down: octagon) */}
    <g transform={`translate(${W/2} ${D/2})`}>
      <circle r="22" fill="none" stroke="#3a3a3a" strokeWidth="3"/>
      <circle r="22" fill="none" stroke="#1a1a1a" strokeWidth="0.8"/>
      {Array.from({length:8}).map((_,i)=>(
        <line key={i} x1="0" y1="0" x2={Math.cos(i*Math.PI/4)*22} y2={Math.sin(i*Math.PI/4)*22}
          stroke="#3a3a3a" strokeWidth="0.8"/>
      ))}
      {/* rotating dish viewed top-down — long oval */}
      <g>
        <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="7s" repeatCount="indefinite"/>
        <ellipse rx="20" ry="6" fill="url(#rg-dish)" stroke="#1a1a1a" strokeWidth="1"/>
        <ellipse cx="6" rx="14" ry="3" fill="rgba(0,0,0,0.4)"/>
        <circle r="3" fill="#1a1a1a"/>
        {/* sweep highlight */}
        <ellipse cx="14" rx="3" ry="2" fill="#ff3a3a" opacity="0.7"/>
      </g>
      <circle r="3.5" fill="#1a1a1a"/>
    </g>
    {/* equipment shed marks */}
    <rect x={6} y={D-16} width={W-44} height={10} fill="#3a3631" stroke="#1a1a1a" strokeWidth="0.5"/>
    <text x={8} y={D-9} fontFamily="var(--font-mono)" fontSize="5" fontWeight="700" fill="#d4a02a" letterSpacing="0.2em">OBS-██</text>
    {blinker(8, 8, "#ff3a3a", 2, "rd-1", 1.0)}
    {blinker(W-8, 8, "#ff3a3a", 2, "rd-2", 1.4)}
  </>),

  wall: (W, D, lv) => (<>
    {/* main concrete band */}
    <rect x={0} y={0} width={W} height={D} fill="#5a564b" stroke="#1a1a1a"/>
    {/* battlement notches along the top edge */}
    {Array.from({length:8}).map((_,i)=>(
      <rect key={i} x={3 + i*(W-6)/8} y={0} width={(W-6)/16} height={3} fill="#3a352d"/>
    ))}
    {/* hazard band */}
    {hazardStripes(0, D*0.35, W, D*0.3, "wl-h")}
    {/* MG nests / guard towers */}
    {[0.18, 0.5, 0.82].map((t,i)=>(
      <g key={i}>
        <rect x={W*t-7} y={D*0.4} width={14} height={D*0.2} fill="#2a2722" stroke="#1a1a1a" strokeWidth="0.8"/>
        <circle cx={W*t} cy={D*0.5} r="5" fill="#1a1a1a" stroke="#3a3a3a" strokeWidth="0.6"/>
        {/* slit-window */}
        <rect x={W*t-4} y={D*0.48} width={8} height={1.5} fill="#6ea0d0"/>
        {/* spotlight cone */}
        <polygon points={`${W*t},${D*0.5} ${W*t-4},${D-2} ${W*t+4},${D-2}`}
          fill="rgba(255,240,200,0.18)"/>
        {blinker(W*t, D*0.5, "#ff3a3a", 1.6, `wb${i}`, 1.4)}
      </g>
    ))}
    {/* concertina wire suggestion at base edge */}
    <line x1={2} y1={D-2} x2={W-2} y2={D-2}
      stroke="#1a1a1a" strokeWidth="0.8" strokeDasharray="1 2"/>
    <line x1={2} y1={2} x2={W-2} y2={2}
      stroke="#1a1a1a" strokeWidth="0.8" strokeDasharray="1 2"/>
  </>),

  containment_s: (W, D, lv) => (<>
    {concreteRoof(2, 2, W-4, D-4, "#7a766a", "cs")}
    {/* outer ring */}
    <circle cx={W/2} cy={D/2} r={Math.min(W,D)*0.36} fill="#2a2722" stroke="#1a1a1a" strokeWidth="1.5"/>
    {/* containment chamber */}
    <circle cx={W/2} cy={D/2} r={Math.min(W,D)*0.28} fill="url(#rg-safe)" stroke="#1a1a1a" strokeWidth="1.2"/>
    {/* inner ring (window) */}
    <circle cx={W/2} cy={D/2} r={Math.min(W,D)*0.18} fill="#0a2010" stroke="#5fcc5f" strokeWidth="1"/>
    <text x={W/2} y={D/2+3} textAnchor="middle" fontFamily="var(--font-mono)" fontSize="8" fontWeight="800" fill="#5fcc5f" letterSpacing="0.15em">SAFE</text>
    {/* corner vent stacks */}
    {ventStack(9, 9, 2.5, "#2a2a2a", "cs-v1")}
    {ventStack(W-9, 9, 2.5, "#2a2a2a", "cs-v2")}
    {ventStack(9, D-9, 2.5, "#2a2a2a", "cs-v3")}
    {ventStack(W-9, D-9, 2.5, "#2a2a2a", "cs-v4")}
    {/* corner beacons */}
    {blinker(9, 9, "#5fcc5f", 2, "cs-b1", 2.0)}
    {blinker(W-9, 9, "#5fcc5f", 2, "cs-b2", 2.0)}
    {/* blast door mark */}
    <rect x={W*0.42} y={D-9} width={W*0.16} height={4} fill="#1a1a1a"/>
    <line x1={W/2} y1={D-9} x2={W/2} y2={D-5} stroke="#5fcc5f" strokeWidth="0.6"/>
  </>),

  containment_e: (W, D, lv) => (<>
    {concreteRoof(2, 2, W-4, D-4, "#5a564b", "ce")}
    {/* hazard bands */}
    {hazardStripes(6, 6, W-12, 4, "ce1")}
    {hazardStripes(6, D-10, W-12, 4, "ce2")}
    {/* outer ring */}
    <circle cx={W/2} cy={D/2} r={Math.min(W,D)*0.34} fill="#2a2722" stroke="#1a1a1a" strokeWidth="1.5"/>
    {/* drum */}
    <circle cx={W/2} cy={D/2} r={Math.min(W,D)*0.28} fill="url(#rg-euclid)" stroke="#1a1a1a" strokeWidth="1.2"/>
    <circle cx={W/2} cy={D/2} r={Math.min(W,D)*0.18} fill="#3a2208" stroke="#f5b13a" strokeWidth="1"/>
    <text x={W/2} y={D/2+3} textAnchor="middle" fontFamily="var(--font-mono)" fontSize="7" fontWeight="800" fill="#f5b13a" letterSpacing="0.15em">EUCLID</text>
    {/* four vent stacks */}
    {[[9,9],[W-9,9],[9,D-9],[W-9,D-9]].map(([cx,cy],i)=>(
      <g key={i}>
        {ventStack(cx, cy, 3, "#2a2a2a", `ce-v${i}`)}
        {blinker(cx, cy, "#f5b13a", 2, `ce-b${i}`, 1.4)}
      </g>
    ))}
    {/* blast door */}
    <rect x={W*0.38} y={D-10} width={W*0.24} height={5} fill="#1a1a1a"/>
    <line x1={W/2} y1={D-10} x2={W/2} y2={D-5} stroke="#f5b13a" strokeWidth="0.8"/>
  </>),

  containment_k: (W, D, lv) => (<>
    {/* hazard frame all 4 sides */}
    {hazardStripes(0, 0, W, 8, "ck1")}
    {hazardStripes(0, D-8, W, 8, "ck2")}
    {hazardStripes(0, 0, 8, D, "ck3")}
    {hazardStripes(W-8, 0, 8, D, "ck4")}
    {concreteRoof(10, 10, W-20, D-20, "#2a2722", "ck")}
    {/* outer reinforcement ring */}
    <circle cx={W/2} cy={D/2} r={Math.min(W,D)*0.38} fill="none" stroke="#1a1a1a" strokeWidth="2.5"/>
    <circle cx={W/2} cy={D/2} r={Math.min(W,D)*0.36} fill="none" stroke="#ff3a3a" strokeWidth="0.8" strokeDasharray="2 2"/>
    {/* dome */}
    <circle cx={W/2} cy={D/2} r={Math.min(W,D)*0.32} fill="url(#rg-keter)" stroke="#000" strokeWidth="1.5">
      <animate attributeName="r"
        values={`${Math.min(W,D)*0.32};${Math.min(W,D)*0.33};${Math.min(W,D)*0.32}`}
        dur="2.4s" repeatCount="indefinite"/>
    </circle>
    {/* meridians */}
    <line x1={W/2} y1={D/2-Math.min(W,D)*0.32} x2={W/2} y2={D/2+Math.min(W,D)*0.32} stroke="rgba(0,0,0,0.5)" strokeWidth="0.6"/>
    <line x1={W/2-Math.min(W,D)*0.32} y1={D/2} x2={W/2+Math.min(W,D)*0.32} y2={D/2} stroke="rgba(0,0,0,0.5)" strokeWidth="0.6"/>
    <ellipse cx={W/2} cy={D/2} rx={Math.min(W,D)*0.32} ry={Math.min(W,D)*0.14} fill="none" stroke="rgba(0,0,0,0.3)" strokeWidth="0.5"/>
    {/* inner warning ring */}
    <circle cx={W/2} cy={D/2} r={Math.min(W,D)*0.20} fill="none" stroke="#ff3a3a" strokeWidth="1.2"/>
    <text x={W/2} y={D/2+3.5} textAnchor="middle" fontFamily="var(--font-mono)" fontSize="9" fontWeight="900" fill="#fff" letterSpacing="0.18em" style={{filter:'drop-shadow(0 0 3px #ff3a3a)'}}>KETER</text>
    {/* heavy corner vent stacks */}
    {[[11,11],[W-11,11],[11,D-11],[W-11,D-11]].map(([cx,cy],i)=>(
      <g key={i}>
        {ventStack(cx, cy, 4, "#1a1a1a", `ck-v${i}`)}
      </g>
    ))}
    {/* corner blinkers */}
    {[[6,6],[W-6,6],[6,D-6],[W-6,D-6]].map(([cx,cy],i)=>(
      blinker(cx, cy, "#ff3a3a", 2.4, `ck-b${i}`, 0.9)
    ))}
    {/* heavy blast door (south) */}
    <rect x={W*0.35} y={D-12} width={W*0.30} height={6} fill="#0a0a0a" stroke="#ff3a3a" strokeWidth="0.6"/>
    <line x1={W/2} y1={D-12} x2={W/2} y2={D-6} stroke="#ff3a3a" strokeWidth="0.8"/>
    {blinker(W/2, D-10, "#ff3a3a", 1.6, "ck-bd", 0.8)}
  </>),

  // ─────────── SUB BUILDINGS (1×1) ───────────
  sub_bank: (W, D) => (<>
    {concreteRoof(3, 3, W-6, D-6, "#7a766a", "sb")}
    {hazardStripes(3, 3, W-6, 2, "sb-n")}
    <rect x={W*0.28} y={D*0.30} width={W*0.44} height={D*0.40} fill="#2a2722" stroke="#1a1a1a" strokeWidth="0.8"/>
    <circle cx={W/2} cy={D/2} r="9" fill="url(#rg-safe)" stroke="#1a1a1a" strokeWidth="1"/>
    <text x={W/2} y={D/2+3.5} textAnchor="middle" fontFamily="var(--font-mono)" fontSize="10" fontWeight="900" fill="#f5d36a">¥</text>
    {hvacUnit(4, 4, 10, 5, "sb-h")}
    {blinker(W-6, W-6, "#5fcc5f", 1.6, "sb-b", 2.0)}
  </>),
  sub_dorm: (W, D) => (<>
    {concreteRoof(3, 3, W-6, D-6, "#7a766a", "sd")}
    {/* roof window grid */}
    {[0,1,2].map(i => [0,1,2].map(j => (
      <rect key={`w${i}${j}`} x={9 + i*((W-18)/3)} y={9 + j*((D-18)/3)}
        width={(W-18)/3 - 2} height={(D-18)/3 - 2}
        fill="#6ea0d0" stroke="#1a1a1a" strokeWidth="0.4"/>
    )))}
    {/* central water tank */}
    <circle cx={W/2} cy={D/2} r="6" fill="url(#rg-dish)" stroke="#1a1a1a" strokeWidth="0.8"/>
  </>),
  sub_farm: (W, D) => (<>
    <rect x={2} y={2} width={W-4} height={D-4} fill="#2a3a1a" stroke="#1a1a1a"/>
    {/* greenhouse strips */}
    {[0,1,2,3].map(i => (
      <g key={i}>
        <rect x={4} y={5 + i*((D-10)/4)} width={W-8} height={(D-10)/4 - 1.5}
          fill="rgba(110,160,208,0.6)" stroke="#1a1a1a" strokeWidth="0.5"/>
        {/* rib lines */}
        <line x1={4} y1={5 + i*((D-10)/4) + ((D-10)/4-1.5)/2}
          x2={W-4} y2={5 + i*((D-10)/4) + ((D-10)/4-1.5)/2}
          stroke="rgba(255,255,255,0.45)" strokeWidth="0.4"/>
      </g>
    ))}
    {blinker(W-5, 5, "#5fcc5f", 1.4, "sf-b", 2.4)}
  </>),
  sub_power: (W, D) => (<>
    {concreteRoof(3, 3, W-6, D-6, "#5a564b", "sp")}
    {hazardStripes(3, 3, W-6, 2, "sp-n")}
    {/* cooling tower mouth */}
    <circle cx={W/2} cy={D/2} r="13" fill="#1a1a1a" stroke="#000" strokeWidth="0.6"/>
    <circle cx={W/2} cy={D/2} r="11" fill="radial-gradient(circle, #aaa, #444)"/>
    <circle cx={W/2} cy={D/2} r="11" fill="url(#rg-dish)" stroke="#1a1a1a" strokeWidth="0.6"/>
    <circle cx={W/2} cy={D/2} r="6" fill="rgba(255,255,255,0.7)" filter="blur(1)">
      <animate attributeName="opacity" values="0.4;1;0.4" dur="2s" repeatCount="indefinite"/>
      <animate attributeName="r" values="5;8;5" dur="2s" repeatCount="indefinite"/>
    </circle>
    {blinker(6, 6, "#ff3a3a", 1.8, "sp-b", 1.2)}
  </>),
  sub_quarry: (W, D) => (<>
    <rect x={2} y={2} width={W-4} height={D-4} fill="#6b6b6b" stroke="#1a1a1a"/>
    {/* concentric pit terraces */}
    <ellipse cx={W/2} cy={D/2} rx={W*0.42} ry={D*0.36} fill="#5a564b" stroke="#1a1a1a" strokeWidth="0.4"/>
    <ellipse cx={W/2} cy={D/2} rx={W*0.32} ry={D*0.28} fill="#3a352d" stroke="#1a1a1a" strokeWidth="0.4"/>
    <ellipse cx={W/2} cy={D/2} rx={W*0.20} ry={D*0.16} fill="#1a1410" stroke="#1a1a1a" strokeWidth="0.4"/>
    {/* crusher building */}
    <rect x={W*0.62} y={D*0.62} width={10} height={8} fill="#3a3a3a" stroke="#1a1a1a"/>
    {/* conveyor */}
    <line x1={W*0.58} y1={D*0.5} x2={W-6} y2={D-6}
      stroke="#1a1a1a" strokeWidth="3.5"/>
    <line x1={W*0.58} y1={D*0.5} x2={W-6} y2={D-6}
      stroke="#4a4a4a" strokeWidth="2"/>
  </>),
  sub_iron: (W, D) => (<>
    {concreteRoof(3, 3, W-6, D-6, "#5a564b", "si")}
    {/* mineshaft head — square w/ wheel */}
    <rect x={W*0.32} y={D*0.32} width={W*0.36} height={D*0.36} fill="#2a2722" stroke="#1a1a1a" strokeWidth="0.8"/>
    <circle cx={W/2} cy={D/2} r="8" fill="#1a1a1a" stroke="#3a3a3a" strokeWidth="0.6"/>
    <circle cx={W/2} cy={D/2} r="6" fill="none" stroke="#3a3a3a" strokeWidth="0.8" strokeDasharray="2 1"/>
    <circle cx={W/2} cy={D/2} r="2" fill="#6a3514"/>
    {/* ore pile */}
    <polygon points={`6,${D-6} 14,${D*0.6} 22,${D-6}`} fill="#6a3514" stroke="#1a1a1a" strokeWidth="0.4"/>
    {blinker(W-6, 6, "#ff3a3a", 1.6, "si-b", 1.4)}
  </>),
  sub_oil: (W, D) => (<>
    {concreteRoof(3, 3, W-6, D-6, "#3a352d", "so")}
    {/* storage tank */}
    <circle cx={W*0.28} cy={D*0.28} r="8" fill="url(#rg-dish)" stroke="#1a1a1a" strokeWidth="0.8"/>
    <circle cx={W*0.28} cy={D*0.28} r="6" fill="none" stroke="#1a1a1a" strokeWidth="0.4" strokeDasharray="1 1"/>
    {/* pumpjack — animated */}
    <g transform={`translate(${W*0.62} ${D*0.62})`}>
      <rect x="-3" y="-3" width="6" height="6" fill="#1a1a1a"/>
      <g style={{transformOrigin:'center', transformBox:'fill-box'}}>
        <animateTransform attributeName="transform" type="rotate"
          values="-10;10;-10" dur="2.4s" repeatCount="indefinite"/>
        <line x1="-14" y1="0" x2="14" y2="0" stroke="#1a1a1a" strokeWidth="2.2"/>
        <rect x="-16" y="-3" width="6" height="6" fill="#3a3a3a" stroke="#1a1a1a" strokeWidth="0.4"/>
        <polygon points="12,-2 16,0 12,3" fill="#1a1a1a"/>
      </g>
    </g>
    {/* pipe between */}
    {pipeRun(W*0.28+6, D*0.28+2, W*0.62-2, D*0.62-2, "#6a6a14", "so-p")}
  </>),
  sub_mech: (W, D) => (<>
    {concreteRoof(3, 3, W-6, D-6, "#666056", "sm")}
    {hazardStripes(3, 3, W-6, 2, "sm-n")}
    {/* spinning gear */}
    <g transform={`translate(${W/2} ${D/2})`}>
      <g style={{transformOrigin:'center', transformBox:'fill-box'}}>
        <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="6s" repeatCount="indefinite"/>
        {Array.from({length:8}).map((_,i)=>(
          <rect key={i} x="-2" y="-11" width="4" height="4" fill="#1a1a1a"
            transform={`rotate(${i*45})`}/>
        ))}
      </g>
      <circle r="9" fill="url(#rg-dish)" stroke="#1a1a1a" strokeWidth="0.8"/>
      <circle r="4" fill="#1a1a1a"/>
    </g>
    {blinker(W-6, D-6, "#d4a02a", 1.6, "sm-b", 1.4)}
  </>),
  sub_semi: (W, D) => (<>
    <rect x={2} y={2} width={W-4} height={D-4} fill="#2a1a30" stroke="#1a1a1a" strokeWidth="1"/>
    {concreteRoof(3, 3, W-6, D-6, "#3a2540", "ss")}
    {/* circuit pattern */}
    {[0.2, 0.4, 0.6, 0.8].map((t,i)=>(<g key={i}>
      <line x1={W*t} y1={6} x2={W*t} y2={D-6} stroke="#6ea0d0" strokeWidth="0.5" opacity="0.7"/>
      <line x1={6} y1={D*t} x2={W-6} y2={D*t} stroke="#6ea0d0" strokeWidth="0.5" opacity="0.7"/>
      {/* nodes */}
      <circle cx={W*t} cy={D*0.4} r="0.8" fill="#6ea0d0"/>
      <circle cx={W*0.4} cy={D*t} r="0.8" fill="#6ea0d0"/>
    </g>))}
    {/* central chip */}
    <rect x={W*0.36} y={D*0.36} width={W*0.28} height={D*0.28} fill="#1a1a1a" stroke="#6ea0d0" strokeWidth="0.6"/>
    <rect x={W*0.42} y={D*0.42} width={W*0.16} height={D*0.16} fill="#0a0a0a" stroke="#6ea0d0" strokeWidth="0.4"/>
    {/* chip pins */}
    {[0,1,2,3,4].map(i=>(<g key={i}>
      <rect x={W*0.36-1.5} y={D*0.36 + 1 + i*((D*0.28-2)/5)} width={1.5} height={2} fill="#6ea0d0"/>
      <rect x={W*0.64} y={D*0.36 + 1 + i*((D*0.28-2)/5)} width={1.5} height={2} fill="#6ea0d0"/>
    </g>))}
    {blinker(W*0.5, D*0.5, "#6ea0d0", 1.6, "ss-bc", 1.0)}
  </>),
  sub_lab: (W, D) => (<>
    {concreteRoof(3, 3, W-6, D-6, "#7a766a", "sl")}
    {hazardStripes(3, 3, W-6, 2, "sl-n")}
    <circle cx={W/2} cy={D/2} r="10" fill="#1a1a1a" stroke="#1a1a1a" strokeWidth="0.6"/>
    <circle cx={W/2} cy={D/2} r="8" fill="rgba(60,100,150,0.85)" stroke="#000" strokeWidth="0.4"/>
    <circle cx={W/2} cy={D/2} r="5" fill="rgba(110,180,220,0.85)" stroke="#fff" strokeWidth="0.4">
      <animate attributeName="r" values="3.5;6;3.5" dur="2.4s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="0.6;1;0.6" dur="2.4s" repeatCount="indefinite"/>
    </circle>
    <circle cx={W/2} cy={D/2} r="2" fill="#fff"/>
    {blinker(W-6, 6, "#6ea0d0", 1.6, "sl-b", 1.8)}
  </>),
};

function Building2D({ b, type, selected, dragging, onMouseDown, onClick }) {
  const W = type.w * TILE2D;
  const D = type.d * TILE2D;
  const profile = Profiles2D[type.profile] || Profiles2D.barracks;
  return (
    <div
      className={`bldg2d${selected ? ' selected' : ''}${dragging ? ' dragging' : ''}${b.upgrading ? ' upgrading' : ''}`}
      style={{
        position: 'absolute',
        left: b.x * TILE2D, top: b.y * TILE2D,
        width: W, height: D,
      }}
      onMouseDown={(e) => onMouseDown && onMouseDown(b.key, e)}
      onClick={(e) => { e.stopPropagation(); onClick && onClick(b.key); }}
    >
      <svg width={W} height={D} viewBox={`0 0 ${W} ${D}`} style={{display:'block'}}>
        <SharedDefs/>
        {/* drop shadow */}
        <rect x="-2" y="2" width={W+4} height={D} fill="rgba(0,0,0,0.35)" filter="blur(2)"/>
        {profile(W, D, b.lv)}
      </svg>
      <div className="bldg-label" style={{ transform:`translateX(-50%)` }}>
        <span className="lv">Lv{b.lv}{b.upgrading?'↑':''}</span>{type.name}
      </div>
    </div>
  );
}

window.Building2D = Building2D;
