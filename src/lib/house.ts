/**
 * The house, drawn in section. One unit is one centimetre.
 * x runs from the street (left) to the garden (right). y = 0 is the finished ground floor.
 * Each layer can arrive (`in`) and leave (`out`) between two points on the stage scale,
 * where stage 0 is the existing house and stage 6 is the finished extension.
 */
export type Move = { t: [number, number]; dx?: number; dy?: number; fx?: 'draw' | 'growUp' | 'growDown' };
export type Layer = { id: string; svg: string; in?: Move; out?: Move };
export type Label = {
  id: string; x: number; y: number; dx: number; dy: number; text: string;
  t: [number, number]; mobile?: boolean; mdx?: number; mdy?: number;
};

const n = (v: number) => +v.toFixed(1);
const R = (x: number, y: number, w: number, h: number, c: string, extra = '') =>
  `<rect class="${c}" x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"${extra}/>`;
const P = (d: string, c: string, extra = '') => `<path class="${c}" d="${d}"${extra}/>`;
const L = (x1: number, y1: number, x2: number, y2: number, c = 'l') => P(`M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}`, c);
const C = (x: number, y: number, r: number, c: string) => `<circle class="${c}" cx="${n(x)}" cy="${n(y)}" r="${n(r)}"/>`;
const range = (a: number, b: number, s: number) => {
  const o: number[] = [];
  for (let v = a; v <= b + 1e-6; v += s) o.push(v);
  return o;
};
/** Small repeatable random, so every build draws the same tree. */
const rnd = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

/* ---------- parts ---------- */

const sash = (x: number, y: number, w: number, h: number, bars = 2) => {
  let s = R(x, y, w, h, 'glass') + R(x, y, w, h, 'l') + R(x + 4, y + 4, w - 8, h - 8, 'll') + L(x, y + h / 2, x + w, y + h / 2, 'l');
  for (let i = 1; i < bars; i++) s += L(x + (w / bars) * i, y + 4, x + (w / bars) * i, y + h - 4, 'll');
  return s;
};
/** A sash window that has been cut through: frame top and bottom, two panes slightly offset. */
const sashCut = (x: number, w: number, top: number, bottom: number, out: 1 | -1) => {
  const m = x + w / 2, mid = (top + bottom) / 2;
  return R(m - 6, top, 12, 6, 'tim') + R(m - 6, bottom - 6, 12, 6, 'tim') +
    R(m - 3 + 3 * out, top + 6, 3, mid - top - 4, 'pane') + R(m - 3 - 3 * out, mid - 2, 3, bottom - mid - 4, 'pane') +
    P(out > 0 ? `M${x} ${bottom}h${w + 7}v5h${-w - 7}z` : `M${x - 7} ${bottom}h${w + 7}v5h${-w - 7}z`, 'stone');
};
const fireplace = (cx: number, base: number, w: number, h: number) => {
  const x = cx - w / 2;
  return R(x - 8, base - h, w + 16, 7, 'white') + R(x, base - h + 7, w, h - 7, 'white') +
    P(`M${x + 18} ${base}V${base - h + 45}Q${cx} ${base - h + 20} ${x + w - 18} ${base - h + 45}V${base}Z`, 'dark') +
    P(`M${x + 26} ${base - 22}H${x + w - 26}M${x + 26} ${base - 12}H${x + w - 26}`, 'bar');
};
const joistEnds = (x1: number, x2: number, top: number, h: number) =>
  P(range(x1, x2, 40).map((x) => `M${n(x)} ${top}h5v${h}h-5z`).join(''), 'tim');
const pendant = (x: number, top: number, drop: number, r = 13) =>
  L(x, top, x, top + drop) + P(`M${x - r} ${top + drop + r * 0.8}a${r} ${r} 0 0 1 ${r * 2} 0z`, 'dark');
const tree = (cx: number, base: number, trunk: number, r: number, seed: number) => {
  const f = rnd(seed);
  const cy = base - trunk - r * 0.75;
  const pts = range(0, 17, 1).map((i) => {
    const a = (i / 18) * Math.PI * 2, q = r * (0.82 + f() * 0.3);
    return [cx + Math.cos(a) * q * 1.1, cy + Math.sin(a) * q];
  });
  let d = `M${n(pts[0][0])} ${n(pts[0][1])}`;
  for (let i = 1; i <= pts.length; i++) {
    const [x, y] = pts[i % pts.length];
    d += `A${n(r * 0.24)} ${n(r * 0.24)} 0 0 1 ${n(x)} ${n(y)}`;
  }
  const branches = [-0.5, -0.15, 0.3, 0.6].map((a) => `M${cx} ${n(base - trunk)}L${n(cx + a * r)} ${n(cy - r * (0.3 - Math.abs(a) * 0.3))}`).join('');
  return P(d + 'Z', 'leaf') + P(`M${cx - 7} ${base}L${cx - 4} ${n(base - trunk - r * 0.3)}h8L${cx + 8} ${base}`, 'trunk') + P(branches, 'll');
};
const cat = (x: number, y: number, curled = false) =>
  curled
    ? P(`M${x} ${y}c-3-9 6-15 17-15c12 0 19 6 18 13c0 2-1 2-3 2z`, 'dark') + P(`M${x + 2} ${y - 7}l1-7 4 4 4-1 4-3 0 7c0 6-13 7-13 0z`, 'dark')
    : P(`M${x} ${y}c-2-12 2-18 5-22l-1-9 5 4h5l4-4v10c0 3-1 4-3 6c5 5 6 10 6 15z`, 'dark') + P(`M${x + 19} ${y - 2}c10 2 11 10 9 18`, 'tail');
const iBeam = (cx: number, top: number, w: number, h: number) =>
  P(`M${cx - w / 2} ${top}h${w}v3.4h${-(w / 2 - 1.6)}v${h - 6.8}h${w / 2 - 1.6}v3.4h${-w}v-3.4h${w / 2 - 1.6}v${-(h - 6.8)}h${-(w / 2 - 1.6)}z`, 'steel');
const prop = (x: number, top: number, bottom: number) => {
  const m = bottom - (bottom - top) * 0.52;
  return R(x - 8, top, 16, 2, 'steel') + R(x - 2.4, top, 4.8, m - top, 'prop') + R(x - 3.6, m, 7.2, bottom - m, 'prop') +
    R(x - 6, m - 5, 12, 6, 'steel') + P(`M${x - 11} ${m - 1}h22`, 'bar') + R(x - 9, bottom - 2, 18, 2, 'steel');
};
/** Running bond blockwork, one path per course, so the wall can go up a course at a time. */
const blockCourse = (x1: number, x2: number, y: number, h: number, odd: boolean) => {
  let s = R(x1, y, x2 - x1, h, 'block');
  let d = `M${x1} ${n(y)}H${x2}`;
  for (let x = x1 + (odd ? 22 : 44); x < x2 - 3; x += 44) d += `M${n(x)} ${n(y)}v${n(h)}`;
  return s + P(d, 'joint');
};

/* ---------- fixed measurements ---------- */

const FF = -318; // first floor level
const EAVES = -600;
const RIDGE = -905;
const FRONT = 300, REAR = 1150, W = 33, MID = 725;
export const OUT = 1450; // outside face of the extension, 3 m from the original rear wall
const GARDEN = 15;

const slope = (x: number) => EAVES + ((RIDGE - EAVES) * (x < MID ? x - FRONT : REAR - x)) / (MID - FRONT);

/* ---------- layers ---------- */

const ground =
  P(`M-4000 48H-105V34H90V30H228V62H333H1117V${GARDEN}H5000V4000H-4000Z`, 'soil') +
  P(`M-4000 150C-900 140 200 165 900 150S2100 160 5000 148V4000H-4000Z`, 'clay') +
  P(range(-20, 44, 1).map((i) => { const x = i * 58 + (i % 3) * 14, y = 185 + ((i * 37) % 90); return `M${x} ${y}h${14 + (i % 4) * 6}`; }).join(''), 'fleck') +
  P(range(-20, 44, 1).map((i) => { const x = i * 58 + 30 + (i % 2) * 14, y = 300 + ((i * 53) % 160); return `M${x} ${y}h${14 + (i % 4) * 6}`; }).join(''), 'fleck') +
  P(`M-4000 48H-105V34H90V30H228M1150 ${GARDEN}H5000`, 'cutline') +
  P('M-105 34h14v30h-14z', 'stone');

const street =
  // Front garden wall, bins, path
  R(90, -52, 22, 100, 'cut') + R(86, -58, 30, 6, 'stone') +
  P('M136 30l3-92h44l3 92z', 'bin') + P('M132 -62h56l-4-9h-44z', 'bin') + C(178, 27, 7, 'dark') +
  P('M192 30l2-74h30l2 74z', 'bin') + P('M190 -44h38l-3-7h-30z', 'bin');

const car =
  '<g transform="translate(180 0)">' + P('M-560 26c-4-30 8-40 40-44c30-34 52-46 104-46c48 0 72 16 96 46c36 4 48 12 48 44z', 'car') +
  P('M-498 -20c22-26 40-34 72-34v34zM-416 -54c36 0 54 12 74 34h-74z', 'glass') +
  L(-421, -54, -421, 24) + C(-486, 27, 21, 'dark') + C(-486, 27, 10, 'stone') + C(-338, 27, 21, 'dark') + C(-338, 27, 10, 'stone') + '</g>';

const beyond = () => {
  // Next door's back addition and the garden wall, seen past our own garden
  let s = R(1150, -560, 330, 575, 'brickfar') + P('M1150 -640L1500 -566V-552H1150Z', 'slatefar') +
    sash(1215, -510, 80, 135) + sash(1350, -500, 62, 105) + L(1462, -552, 1462, -165, 'l') + L(1469, -552, 1469, -165, 'l') +
    R(1392, -668, 52, 80, 'brickfar') + R(1388, -674, 60, 8, 'stone') + P('M1402 -674l2-26h12l2 26zM1424 -674l2-26h12l2 26z', 'pot');
  s = tree(1770, -100, 130, 175, 77) + tree(2230, -80, 90, 135, 21) + tree(2620, -80, 160, 190, 5) + s;
  s += R(1150, -165, 3850, 180, 'brick') + P('M1150 -172H5000v7H1150z', 'stone');
  for (const x of [1700, 2150, 2600]) s += R(x, -178, 34, 193, 'brick') + R(x - 4, -184, 42, 7, 'stone');
  return s;
};

const garden =
  // Shed
  P('M1960 15V-150L2060 -196L2160 -150V15Z', 'shed') + P(range(1980, 2140, 20).map((x) => `M${x} 15V${-155 - (x < 2060 ? (x - 1960) * 0.4 : (2160 - x) * 0.4)}`).join(''), 'll') +
  P('M1950 -146L2060 -198L2170 -146', 'cutline') + R(2032, -128, 56, 143, 'l0');

const rooms = () => {
  let s = '';
  // Room backgrounds: we are looking at the party wall
  s += R(228, -262, 110, 262, 'wall1') + R(333, -290, 358, 290, 'wall1') + R(702, -290, 415, 290, 'wall2') +
    R(333, -590, 358, 272, 'wall3') + R(702, -590, 415, 272, 'wall1') +
    P(`M${FRONT + 5} -598L${MID} ${RIDGE + 12}L${REAR - 5} -598Z`, 'brickin');
  s += R(333, 2, 784, 60, 'void');
  // Chimney breasts
  for (const [cx, w] of [[500, 150], [905, 150]] as const) {
    s += R(cx - w / 2, -290, w, 290, 'breast') + R(cx - w / 2 + 6, -590, w - 12, 272, 'breast');
    s += P(`M${cx - 58} -598L${cx - 40} -720V${n(slope(cx - 40))}L${cx + 40} ${n(slope(cx + 40))}V-720L${cx + 58} -598Z`, 'brick');
  }
  // Skirting, picture rail, cornice
  const trim = (x1: number, x2: number, floor: number, ceil: number) =>
    P(`M${x1} ${floor - 17}H${x2}M${x1} ${floor - 14}H${x2}M${x1} ${ceil + 48}H${x2}M${x1} ${ceil + 12}H${x2}M${x1} ${ceil + 7}H${x2}`, 'll');
  s += trim(333, 691, 0, -290) + trim(702, 1117, 0, -290) + trim(333, 691, FF, -590) + trim(702, 1117, FF, -590);
  s += fireplace(500, 0, 104, 112) + fireplace(905, 0, 96, 108) + fireplace(500, FF, 78, 92) + fireplace(905, FF, 74, 90);
  // Mirror over the front fireplace, bookshelves in the alcove
  s += P('M462 -124v-66q38 -34 76 0v66z', 'mirror');
  s += R(590, -220, 92, 220, 'l0') + P([-44, -88, -132, -176].map((y) => `M590 ${y}h92`).join(''), 'l');
  const f = rnd(9);
  for (const y of [-44, -88, -132, -176]) for (let x = 594; x < 672; ) { const w = 4 + f() * 6, h = 22 + f() * 14; if (f() > 0.18) s += R(x, y - h, w, h, f() > 0.6 ? 'book2' : 'book'); x += w + 0.6; }
  // Sofa in the front room
  s += P('M346 0v-6h-6v-52q0-10 10-10h8v-24q0-10 10-10h34q10 0 10 10v86h4v6h-6v-6h-58v6z', 'soft') + L(352, -40, 412, -40, 'll');
  // Bedrooms
  s += P(`M352 ${FF}v-78h8v32h150v-6q0-8-8-8h-142`, 'l0') + P(`M360 ${FF - 14}h152v14h-6v-6H366v6h-6z`, 'tim0') + P(`M360 ${FF - 14}v-32q0-6 8-6h136q8 0 8 8v30z`, 'soft') + P(`M364 ${FF - 52}q4-14 18-12h16q8 0 8 12z`, 'white');
  s += R(596, FF - 205, 86, 205, 'l0') + L(639, FF - 200, 639, FF - 6, 'l') + R(1016, FF - 74, 84, 5, 'tim0') + P(`M1022 ${FF - 69}V${FF}M1094 ${FF - 69}V${FF}`, 'l') + R(1040, FF - 108, 42, 28, 'dark') + L(1061, FF - 80, 1061, FF - 74);
  s += R(716, FF - 190, 96, 190, 'l0') + L(764, FF - 186, 764, FF - 5, 'l');
  // Pendants
  s += pendant(420, -290, 52) + pendant(800, -290, 60) + pendant(560, -590, 44, 11) + pendant(860, -590, 40, 11);
  return s;
};

const shell = () => {
  let s = '';
  // Ground floor: joists run between the party walls, so we see their ends
  s += joistEnds(345, 1100, 3, 19) + P('M250 0H1117V3H250Z', 'cut') + R(333, 60, 784, 12, 'conc') + R(683, 24, 22, 38, 'cut');
  // First floor and top ceiling
  s += joistEnds(345, 1100, FF + 3, 23) + R(333, FF, 784, 3, 'cut') + R(333, -292, 784, 3, 'cut');
  s += R(FRONT + 6, -601, REAR - FRONT - 12, 9, 'tim') + R(333, -592, 784, 3, 'cut');
  // Wall between front and back rooms, with the double doors open
  s += R(691, -290, 11, 75, 'cut') + R(691, -590, 11, 272, 'cut') + P('M691 0V-215M702 0V-215', 'l') + R(687, -219, 19, 4, 'tim');
  // Front wall
  s += P(`M${FRONT} -262H${FRONT + W}V-403H${FRONT}Z`, 'cut') + R(FRONT, EAVES, W, 52, 'cut') + R(FRONT, 3, W, 59, 'cut') +
    P(`M${FRONT - 7} 62h${W + 14}v12h${-W - 14}zM${FRONT - 14} 74h${W + 28}v14h${-W - 28}z`, 'cut') + sashCut(FRONT, W, -548, -403, -1);
  // Bay
  s += R(228, -62, 22, 136, 'cut') + R(222, 74, 34, 12, 'cut') + sashCut(228, 22, -240, -62, -1) + R(226, -262, 26, 22, 'cut') +
    P('M220 -266L300 -306V-300L226 -262Z', 'slate') + P('M250 -262H300V-258H250Z', 'cut') + L(300, -262, 300, 0, 'll') + L(333, -262, 333, 0, 'll');
  // Rear wall above the ground floor
  s += R(REAR - W, -262, W, 0.1, 'cut') + R(REAR - W, -403, W, 119, 'cut') + R(REAR - W, EAVES, W, 52, 'cut') + sashCut(REAR - W, W, -548, -403, 1);
  // Rear footing
  s += R(REAR - W, 3, W, 59, 'cut') + P(`M${REAR - W - 7} 62h${W + 14}v12h${-W - 14}zM${REAR - W - 14} 74h${W + 28}v14h${-W - 28}z`, 'cut');
  return s;
};

const loftOld = () => {
  let s = '';
  // Loft: water tank, suitcases, the box marked Christmas
  s += R(610, -676, 74, 58, 'white') + L(606, -676, 688, -676, 'l') + R(618, -618, 58, 5, 'tim') + R(628, -613, 8, 14, 'tim') + R(660, -613, 8, 14, 'tim');
  s += R(748, -640, 58, 41, 'box') + L(777, -640, 777, -599, 'll') + R(760, -672, 40, 32, 'box') + R(964, -626, 60, 27, 'soft') + P('M984 -626v-6h20v6', 'l');
  return s;
};

const roof = () => {
  let s = '';
  // Roof
  const th = 11;
  s += P(`M${FRONT - 14} ${n(EAVES + 10)}L${MID} ${RIDGE}L${REAR + 14} ${n(EAVES + 10)}V${n(EAVES + 10 + th)}L${MID} ${RIDGE + th + 3}L${FRONT - 14} ${n(EAVES + 10 + th)}Z`, 'tim');
  s += P(`M${FRONT - 24} ${n(EAVES + 12)}L${MID} ${RIDGE - 6}L${REAR + 24} ${n(EAVES + 12)}`, 'slateline') + P(`M${MID - 9} ${RIDGE - 2}l9 -10l9 10z`, 'slate');
  s += R(MID - 2.5, RIDGE + 6, 5, 22, 'tim');
  for (const x of [510, 940]) { const y = slope(x); s += R(x - 6, y + 16, 12, 18, 'tim') + P(x < MID ? `M${x + 4} ${n(y + 34)}L640 -598` : `M${x - 4} ${n(y + 34)}L810 -598`, 'strut'); }
  // Gutters
  s += P(`M${FRONT - 32} ${EAVES + 12}a7 7 0 0 0 14 0`, 'cutline') + P(`M${REAR + 18} ${EAVES + 12}a7 7 0 0 0 14 0`, 'cutline');
  return s;
};

const stacks = () =>
  [500, 905].map((cx) => {
    const top = -1000;
    const yl = slope(cx - 44), yr = slope(cx + 44);
    return P(`M${cx - 44} ${n(yl)}V${top}H${cx + 44}V${n(yr)}Z`, 'brick') + R(cx - 50, top - 6, 100, 10, 'stone') + R(cx - 47, top + 10, 94, 5, 'brick') +
      [-28, 0, 28].map((o) => P(`M${cx + o - 9} ${top - 6}l2 -34h14l2 34z`, 'pot')).join('') +
      P(`M${cx - 50} ${n(yl + 2)}L${cx + 50} ${n(yr + 2)}`, 'cutline');
  }).join('');

const layers: Layer[] = [];
const add = (id: string, svg: string, inn?: Move, out?: Move) => layers.push({ id, svg, in: inn, out });

add('beyond', beyond());
add('garden', garden);
add('ground', ground);
add('stacks', stacks());
add('rooms', rooms());

/* Sewer along the back of the terrace */
add('sewer', C(1330, 104, 17, 'gravel') + C(1330, 104, 9, 'pipe') + C(1330, 104, 6.5, 'void0'));

/* The masonry between the first floor and the opening stays put for ever */
add('rear-hold', R(REAR - W, -290, W, 28, 'cut') + R(REAR - W, -284, W, 22, 'cut'));

/* Existing lean-to */
add('lean-inside',
  P('M1150 -286L1376 -209V15H1150Z', 'wall2') + R(1300, -76, 68, 91, 'white') + R(1296, -80, 74, 5, 'dark') + L(1334, -72, 1334, 12, 'l') + P('M1318 -80v-22q0-8 9-8t9 8v4', 'l') +
  R(1206, -78, 56, 93, 'white') + R(1210, -52, 48, 44, 'l0') + P('M1214 -65h40', 'l') + P('M1212 -80h12v-3h-12zM1240 -80h12v-3h-12z', 'dark') + R(1262, -80, 34, 95, 'white') +
  pendant(1250, -250, 40, 10) + P('M1160 -165h40M1160 -130h40', 'l') + R(1164, -181, 10, 16, 'book') + R(1178, -178, 14, 13, 'book2') + R(1166, -146, 16, 16, 'book2'),
  undefined, { t: [0.2, 0.36], dy: 6 });
add('lean-roof',
  P('M1150 -292L1402 -206V-198L1150 -284Z', 'tim') + P('M1150 -297L1410 -207', 'slateline') + P('M1404 -206a7 7 0 0 0 14 0', 'cutline') + P('M1150 -306l16 4v8l-16-4z', 'slate'),
  undefined, { t: [0.34, 0.52], dy: 60 });
add('lean-wall-3', R(1368, -210, 22, 24, 'cut'), undefined, { t: [0.46, 0.58], dy: 90, dx: 14 });
add('lean-wall-2', sashCut(1368, 22, -186, -96, 1), undefined, { t: [0.5, 0.62], dy: 60, dx: 10 });
add('lean-wall-1', R(1368, -90, 22, 105, 'cut'), undefined, { t: [0.58, 0.72], dy: 30 });
add('lean-floor', R(1150, 15, 240, 12, 'conc') + R(1366, 15, 26, 50, 'cut') + R(1360, 65, 38, 10, 'cut'), undefined, { t: [0.72, 0.85] });

/* Old rear wall at ground level, in four lifts, with a door in it */
add('rear-door', R(REAR - W + 12, -210, 6, 210, 'tim') + L(REAR - W, -210, REAR - W, 0, 'll'), undefined, { t: [0.62, 0.76] });
for (let i = 0; i < 4; i++) {
  const y = -262 + i * 13;
  add(`rear-wall-${i}`, R(REAR - W, y, W, 13.4, 'cut'), undefined, { t: [2.56 + i * 0.03, 2.64 + i * 0.03], dy: 40, dx: 10 });
}

add('loft-old', loftOld());
add('shell', shell());
add('roof', roof());
add('street', street);
add('car', car, undefined, { t: [0.15, 0.6], dx: -900 });
add('car-back', car, { t: [5.4, 5.9], dx: -900 });

add('cat-wall', cat(1530, -172), undefined, { t: [0.15, 0.3], dx: 60, dy: -10 });

/* What is planned */
add('plan',
  P(`M1150 -300H${OUT}V${GARDEN}`, 'dash') + P(`M1150 -330H${OUT}M1150 -340v20M${OUT} -340v20`, 'dim'),
  { t: [-0.75, -0.35] }, { t: [0.2, 0.4] });

/* 1. Strip out */
add('ghost', P('M1150 -297L1410 -207M1390 -200V15H1150', 'dash'), { t: [0.4, 0.6] }, { t: [1.2, 1.4] });
add('skip',
  P('M-430 34L-456 -62H-150L-176 34Z', 'skip') + P('M-462 -62h318v-7h-318z', 'skip') + P('M-400 -62L-392 34M-340 -62V34M-266 -62V34M-206 -62L-214 34', 'l') + R(-432, 34, 24, 14, 'dark') + R(-198, 34, 24, 14, 'dark'),
  { t: [0.35, 0.7], dx: -700 }, { t: [5.2, 5.6], dx: -700 });
add('skip-load',
  P('M-440 -69c20-22 44-12 58-28c30-10 40-22 70-16c30-6 46 10 66 14c22 2 40 18 74 30z', 'rubble') + P('M-380 -92l70 -46 6 9-58 44zM-250 -95l54 -38 5 7-48 40z', 'tim'),
  { t: [0.72, 0.95], dy: 30 }, { t: [5.2, 5.6], dx: -700 });
add('partition',
  R(1040, -290, 5, 290, 'tim') + R(1045, -289, 1.6, 289, 'poly') + R(1036, -290, 14, 4, 'tim') + R(1036, -4, 14, 4, 'tim'),
  { t: [0.55, 0.8], dy: -20 }, { t: [5.15, 5.35], dy: -20 });
add('camp',
  R(362, -76, 0, 0, 'l0') + R(586, -76, 104, 5, 'tim') + P('M596 -71L604 0M680 -71L672 0M600 -30H676', 'l') +
  R(594, -108, 48, 32, 'white') + R(598, -103, 32, 22, 'dark') + P('M652 -76v-20q8-10 18 0v20zM670 -92q8 0 6 12M656 -100h10', 'l0') + R(604, -128, 26, 20, 'book2'),
  { t: [0.6, 0.85], dy: -14 }, { t: [5.4, 5.6], dy: -14 });
add('cat-bed', cat(420, FF - 46, true), { t: [0.5, 0.7] }, { t: [5.3, 5.5] });

/* 2. Foundations */
add('dig', P(`M1150 14V49H1392V140H1468V14Z`, 'void0') + P(`M1150 49H1392V140H1468V15`, 'cutline'), { t: [1.2, 1.55], fx: 'growDown' });
add('spoil', P('M1540 15c30-22 46-60 92-74c30-16 58 2 78 26c26 12 46 34 70 48z', 'heap') + P('M1668 -42L1700 -150', 'pole') + P('M1652 -10l12-38 14 4-10 40q-10 6-16-6z', 'steel'), { t: [1.3, 1.6], dy: 40 }, { t: [3.2, 3.6], dy: 40 });
add('sewer-guard', P('M1304 78h52v9h-52z', 'conc') + R(1304, 87, 8, 34, 'conc') + R(1348, 87, 8, 34, 'conc'), { t: [1.52, 1.62] });
add('footing', R(1392, 50, 76, 90, 'conc'), { t: [1.6, 1.85], fx: 'growUp' });
add('hardcore', R(1150, 34, 242, 15, 'gravel'), { t: [1.7, 1.8], dy: -8 });
add('slab', R(1150, 22, 268, 13, 'conc'), { t: [1.82, 1.95], dy: -8 });
add('dpc-wall', R(1440, -2, 10, 52, 'brickcut') + R(1418, 0, 10, 50, 'blockcut') + R(1428, 0, 12, 50, 'insul'), { t: [1.86, 1.98], dy: -10 });

add('backfill', R(1450, 14, 18.6, 36.5, 'soilin') + P(`M1449 ${GARDEN}h22`, 'cutline') + R(1392, 34.5, 26, 15.5, 'gravel'), { t: [2.05, 2.15] });

/* 3. Walls and steel */
for (let i = 0; i < 13; i++) {
  const h = i === 12 ? 12.8 : 21.6, y = i === 12 ? -250 : 22 - (i + 1) * 21.6;
  add(`block-${i}`, blockCourse(1150, 1418, y, h + 0.2, i % 2 === 1), { t: [2.12 + i * 0.022, 2.17 + i * 0.022], dy: -10 });
}
add('post', R(1424, -236, 20, 236, 'steelfar'), { t: [2.3, 2.42], dy: -30 });
add('rear-beam', iBeam(1434, -250, 20, 18), { t: [2.42, 2.52], dy: -40 });
add('needle', R(1052, -284, 178, 15, 'steelbar') + P('M1052 -279h178M1052 -274h178', 'll'), { t: [2.3, 2.42], dx: 160 }, { t: [3.3, 3.42], dx: 160 });
add('prop-in', prop(1084, -269, 0), { t: [2.38, 2.48], dy: 30 }, { t: [3.24, 3.34], dy: 30 });
add('prop-out', prop(1198, -269, 22), { t: [2.38, 2.48], dy: 30 }, { t: [3.24, 3.34], dy: 30 });
add('steel', R(REAR - W, -262, W, 2, 'steel') + iBeam(REAR - W / 2, -260, 26, 26), { t: [2.72, 2.92], dx: 90, dy: 130 });
add('padstone', P(`M${REAR - W} -234V0M${REAR} -234V22`, 'll') + R(REAR - W, -234, W, 15, 'stonefar'), { t: [2.66, 2.72] });

/* 4. Roof and glazing */
add('joists', R(1150, -268, 74, 18, 'tim') + R(1346, -268, 72, 18, 'tim'), { t: [3.22, 3.42], dx: 60 });
add('trimmers', R(1222, -268, 6, 18, 'tim') + R(1342, -268, 6, 18, 'tim'), { t: [3.4, 3.46] });
add('parapet', R(1440, -308, 10, 60, 'brickcut') + R(1418, -298, 10, 50, 'blockcut') + R(1428, -298, 12, 48, 'insul') + R(1414, -313, 40, 6, 'stone'), { t: [3.44, 3.56], dy: -20 });
add('deck', R(1150, -271, 76, 3, 'tim') + R(1344, -271, 74, 3, 'tim'), { t: [3.5, 3.58], dy: -12 });
add('warm', R(1150, -285, 76, 14, 'insul') + R(1344, -285, 74, 14, 'insul'), { t: [3.56, 3.68], dy: -16 });
add('membrane', P('M1150 -304V-287H1226V-300M1344 -300V-287H1418V-300', 'slateline'), { t: [3.68, 3.78], dy: -6 });
add('rooflight', P('M1222 -300h8v32h-8zM1340 -300h8v32h-8z', 'tim') + P('M1218 -304L1352 -300V-306L1218 -310Z', 'pane'), { t: [3.74, 3.9], dy: -70 });
add('doors', R(1424, -232, 20, 5, 'steel') + R(1424, -3, 22, 5, 'steel') + R(1431, -227, 3, 224, 'pane') + R(1436, -227, 3, 224, 'pane') + P('M1430 -112h-6v16', 'l'), { t: [3.8, 3.96], dx: 80 });

/* 5. First fix */
add('ufh', P(range(1162, 1408, 15).map((x) => `M${x} 14.5a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0 -5.2 0`).join(''), 'hot') + R(1150, 17.5, 268, 4.5, 'insul'), { t: [4.55, 4.8], dy: -8 });
add('cable-1', P('M1156 -243H1410M1176 -243V-112M1262 -243V-112M1300 -243V-112M1396 -230V-122', 'cable', ' pathLength="100"'), { t: [4.2, 4.55], fx: 'draw' });
add('boxes', [1176, 1262, 1300].map((x) => R(x - 7, -112, 14, 9, 'steel')).join('') + R(1391, -122, 10, 13, 'steel') + [1190, 1380].map((x) => P(`M${x} -243v-7h-5h10`, 'l')).join(''), { t: [4.4, 4.6] });
add('water', P('M1226 22V-64H1244M1234 22V-54H1250', 'hotline', ' pathLength="100"') + P('M1217 22V-74H1238', 'coldline', ' pathLength="100"'), { t: [4.25, 4.6], fx: 'draw' });
add('waste', P('M1210 -40h-8V22', 'wasteline', ' pathLength="100"') + P('M1202 34V84H1318', 'wasteline', ' pathLength="100"'), { t: [4.3, 4.6], fx: 'draw' });
add('duct', P('M1330 -243h80v13h-67v62h-13z', 'ductline') + P('M1343 -168h-13l-20 15h53z', 'ductline'), { t: [4.35, 4.6], dy: -10 });

/* 6. Finish */
add('screed', R(1150, 6, 268, 11.5, 'screed'), { t: [5.12, 5.25] });
add('floor', R(REAR - W, 0, 301, 6, 'floor') + R(REAR - W, 6, W, 16, 'conc'), { t: [5.4, 5.55], dx: -20 });
add('plaster', R(REAR - W, -231, W, 231, 'wall4') + R(1150, -248, 268, 248, 'wall4') + P('M1117 -8H1418', 'll'), { t: [5.2, 5.4] });
add('ceiling', R(1150, -250, 76, 3, 'cut') + R(1344, -250, 74, 3, 'cut') + P('M1113 -290V-231H1154V-250', 'cutline') + R(1414, -250, 4, 22, 'cut') + P('M1226 -247v-22M1344 -247v-22', 'l'), { t: [5.24, 5.42], dy: -8 });
add('units',
  R(1354, -214, 58, 208, 'unit') + L(1383, -210, 1383, -8, 'l') + P('M1378 -120v24M1388 -120v24', 'bar') +
  R(1160, -88, 194, 82, 'unit') + R(1156, -92, 198, 5, 'stone') + P('M1209 -85V-8M1258 -85V-8M1306 -85V-8M1172 -78h26M1221 -78h26M1270 -78h26M1318 -78h26', 'l') +
  P('M1232 -92v-26q0-9 9-9t9 9v5', 'cutline') + R(1306, -7, 0, 0, 'l') + R(1160, -160, 118, 4, 'tim0') +
  R(1168, -180, 10, 20, 'book') + R(1181, -176, 12, 16, 'book2') + R(1200, -172, 20, 12, 'soft') + R(1228, -184, 7, 24, 'book2') + R(1238, -181, 9, 21, 'book') +
  R(1160, -6, 252, 6, 'dark') + R(1292, -91.5, 48, 1.6, 'dark') + P('M1312 -92v-10q0-3 3-3h12q3 0 3 3v10zM1330 -101q7 0 5 6', 'dark'),
  { t: [5.42, 5.62], dy: 14 });
add('table',
  R(922, -75, 170, 5, 'tim') + P('M940 -70L934 0M1074 -70L1080 0', 'pole') +
  P('M898 0L901 -46H934L937 0M901 -46L895 -94', 'chair') + P('M1078 0L1081 -46H1108L1111 0M1108 -46L1113 -94', 'chair') + P('M1000 -75l3-14h18l3 14z', 'soft') + P('M1008 -89q-8-14-2-22M1014 -89q2-16 10-24M1012 -89q-2-20 2-30', 'll'),
  { t: [5.56, 5.76], dy: 14 });
add('lamps', pendant(1007, -290, 118, 20) , { t: [5.62, 5.8], dy: -20 });
add('patio', R(1450, 9, 250, 6, 'stone') + P(range(1500, 1650, 50).map((x) => `M${x} 9v6`).join(''), 'l') + R(1560, -30, 46, 39, 'steelfar') + P('M1566 -30q-14-30-4-52M1576 -30q-6-44 4-72M1586 -30q4-40 14-60M1596 -30q8-24 20-34M1571 -30q-22-18-26-34', 'stem') + P('M1680 9V-30H1740M1740 9V-30M1740 -30L1752 -84', 'chair'), { t: [5.6, 5.85], dy: 10 });
add('cat-home', cat(1386, 0), { t: [5.75, 5.92], dx: -30 });

/* ---------- alternatives used on the service pages ---------- */

const dormerRoof =
  P(`M${FRONT - 14} ${EAVES + 10}L${MID} ${RIDGE}V${RIDGE + 14}L${FRONT - 14} ${EAVES + 21}Z`, 'tim') + P(`M${FRONT - 24} ${EAVES + 12}L${MID + 4} ${RIDGE - 8}`, 'slateline') +
  P(`M${FRONT + 8} ${EAVES + 4}L${MID} ${RIDGE + 14}V${RIDGE + 30}L${FRONT + 30} ${EAVES + 6}Z`, 'insul');
const alt: Layer[] = [
  {
    id: 'loft-new',
    svg:
      // New room behind everything
      P(`M392 -640V${n(slope(392) + 32)}L${MID} ${RIDGE + 32}V-882H1092V-640Z`, 'wall2') +
      // Chimney breasts carry on through the room
      P(`M460 -640V${n(slope(460) + 32)}L540 ${n(slope(540) + 32)}V-640Z`, 'breast') + R(865, -882, 80, 242, 'breast') +
      dormerRoof +
      // Dormer: flat roof, tile-hung cheek, window
      R(MID - 4, -892, 390, 11, 'tim') + R(MID - 4, -905, 390, 13, 'insul') + P(`M${MID - 4} -907H1114V-895`, 'slateline') + R(MID, -885, 372, 3, 'cut') +
      R(1092, -881, 16, 25, 'cut') + R(1092, -760, 16, 128, 'cut') + sashCut(1092, 16, -856, -760, 1) + P('M1108 -896l4 0V-632l-4 0z', 'slate') +
      P(`M1100 ${n(slope(1100) + 0)}L${REAR + 14} ${EAVES + 10}V${EAVES + 21}L1100 ${n(slope(1100) + 12)}Z`, 'tim') + P(`M1108 ${n(slope(1108) - 5)}L${REAR + 24} ${EAVES + 12}`, 'slateline') +
      // Ridge steel, floor steels, new joists above the old ceiling
      iBeam(MID, -900, 20, 26) + iBeam(386, -642, 16, 24) + iBeam(1100, -632, 16, 24) +
      R(394, -640, 698, 4, 'floor') + joistEnds(410, 1080, -636, 24) + R(394, -612, 698, 8, 'insul') +
      // Rooflight in the front slope
      P(`M560 ${n(slope(560) - 10)}L640 ${n(slope(640) - 10)}`, 'panel') +
      // Knee wall, bed, desk, door, shower
      R(478, -696, 6, 56, 'cut') + P('M520 -640v-14h170v14h-6v-6H526v6z', 'tim0') + P('M520 -654v-24q0-8 8-8h154q8 0 8 8v24z', 'soft') + P('M526 -686q4-12 18-11h18q8 0 8 11z', 'white') +
      R(792, -882, 6, 242, 'cut') + R(812, -822, 0, 0, 'l') + P('M1004 -640V-836M1004 -836h66M1070 -836v6M1004 -640h70v-6h-70', 'l') + P('M1054 -836v8M1062 -836v8M1070 -836v8', 'll') +
      R(966, -724, 26, 6, 'stone') + P('M970 -718l3 78M988 -718l-3 78', 'l') + pendant(690, -868, 30, 10),
  },
  {
    id: 'loft-limits',
    svg: P(`M${MID} ${RIDGE - 6}L${REAR + 24} ${EAVES + 12}`, 'dash') + P(`M660 ${RIDGE - 10}H1240`, 'dash'),
  },
  {
    id: 'refurb-services',
    svg:
      // Boiler on the first floor, hot and return pipes in the floor zones, radiators under the windows
      R(640, -520, 40, 66, 'white') + P('M652 -454V-306M660 -454V-312', 'hotplain') + P('M668 -454V-300', 'coldplain') +
      P('M345 -306H1100M352 -306V-330M1092 -306V-330M660 -306V-10M345 11H1100M660 -10V11M1092 11V-12M560 11V-12', 'hotplain') +
      P('M345 -300H1096M668 -300V16M345 16H1096', 'coldplain') +
      [[352, FF - 4, 0], [1046, FF - 4, 0], [1046, -4, 0], [556, -4, 0]].map(([x, y]) => R(x, y - 46, 52, 42, 'white') + P(range(6, 46, 7).map((d) => `M${x + d} ${y - 42}v34`).join(''), 'll')).join('') +
      // Cables drop from each ceiling
      P('M345 -298H1104M392 -298V-130M716 -298V-130M1010 -298V-44M345 -594H1104M590 -594V-440M716 -594V-440M1000 -594V-370', 'cableplain') +
      [[392, -130], [716, -130], [1010, -44], [590, -440], [716, -440], [1000, -370]].map(([x, y]) => R(x - 7, y, 14, 9, 'steel')).join('') +
      // New insulation in the loft and under the ground floor
      R(333, -616, 784, 15, 'insul') + R(333, 24, 350, 12, 'insul') + R(705, 24, 412, 12, 'insul'),
  },
];

export const byId = new Map([...layers, ...alt].map((l) => [l.id, l]));
export { layers };

/** Ground line and front wall for the footer. */
export const streetFront =
  P('M-4000 48H-105V34H90V90H-4000ZM112 34H4000V90H112Z', 'soil') + P('M-4000 48H-105V34H90M112 34H4000', 'cutline') + R(90, 30, 22, 38, 'cut') + R(84, 68, 34, 10, 'cut') + P('M-105 34h14v30h-14z', 'stone');

/** Which layers are on the drawing once a stage has settled. */
export const layersAt = (stage: number) =>
  layers.filter((l) => (!l.in || l.in.t[1] <= stage) && (!l.out || l.out.t[0] >= stage));

/* ---------- camera ---------- */

/** What each stage should show: x, y, width, height. Index 0 is the opening view, then stages 0 to 6. */
export const views: { wide: number[]; narrow: number[] }[] = [
  { wide: [205, -1050, 1330, 1200], narrow: [210, -1050, 1300, 1190] },
  { wide: [820, -420, 860, 560], narrow: [1010, -390, 560, 520] },
  { wide: [330, -640, 1180, 750], narrow: [560, -340, 900, 440] },
  { wide: [1090, -110, 470, 290], narrow: [1100, -130, 440, 330] },
  { wide: [980, -370, 520, 440], narrow: [1010, -350, 470, 410] },
  { wide: [1030, -350, 500, 400], narrow: [1080, -350, 400, 390] },
  { wide: [1090, -300, 390, 410], narrow: [1110, -290, 350, 390] },
  { wide: [820, -430, 860, 560], narrow: [900, -340, 660, 380] },
];

export const labels: Label[] = [
  { id: 'pd', x: 1300, y: -330, dx: 0, dy: -14, text: '3.0 m from the original rear wall', t: [-0.7, 0.35] },
  { id: 'lean', x: 1290, y: -150, dx: 0, dy: 0, text: '', t: [9, 9] },
  { id: 'sewer0', x: 1330, y: 104, dx: 70, dy: 26, text: 'Shared sewer', t: [-0.6, 0.35], mdx: 34 },
  { id: 'partition', x: 1043, y: -200, dx: -70, dy: -40, text: 'Dust screen', t: [0.85, 1.25], mobile: true, mdx: -40 },
  { id: 'camp', x: 640, y: -118, dx: 40, dy: -64, text: 'Temporary kitchen', t: [0.88, 1.25], mdx: 24, mdy: -40 },
  { id: 'gone', x: 1300, y: -246, dx: 40, dy: -44, text: 'Lean-to, gone', t: [0.85, 1.25], mobile: false },
  { id: 'inspect', x: 1430, y: 138, dx: 60, dy: 34, text: 'Building control looks here first', t: [1.55, 2.3], mdx: -40, mdy: 30 },
  { id: 'guard', x: 1306, y: 104, dx: -70, dy: 40, text: 'Sewer, bridged', t: [1.65, 2.3], mdx: -50, mdy: 34 },
  { id: 'slab', x: 1200, y: 28, dx: 20, dy: -50, text: 'Slab', t: [1.85, 2.3] },
  { id: 'needle', x: 1222, y: -277, dx: 60, dy: -46, text: 'Needle, through the wall', t: [2.45, 3.25], mdx: 26, mdy: -34 },
  { id: 'prop', x: 1084, y: -90, dx: -56, dy: 34, text: 'Prop', t: [2.5, 3.2], mdx: 24, mdy: 24 },
  { id: 'steel', x: 1134, y: -247, dx: -90, dy: -84, text: 'New steel', t: [2.86, 3.3], mdx: -28, mdy: -60 },
  { id: 'pack', x: 1390, y: -120, dx: 0, dy: 0, text: '', t: [9, 9] },
  { id: 'rooflight', x: 1284, y: -306, dx: 50, dy: -46, text: 'Rooflight', t: [3.9, 4.3], mdx: 30, mdy: -30 },
  { id: 'warm', x: 1190, y: -278, dx: 40, dy: 84, text: 'Insulation goes above the joists', t: [3.7, 4.3], mdx: 16, mdy: 64 },
  { id: 'doors', x: 1436, y: -170, dx: 46, dy: 30, text: 'Doors to the garden', t: [3.86, 4.3], mobile: false },
  { id: 'ufh', x: 1330, y: 14, dx: 60, dy: 60, text: 'Underfloor heating pipe', t: [4.8, 5.2], mdx: -20, mdy: 44 },
  { id: 'socket', x: 1300, y: -106, dx: 30, dy: 44, text: 'Last cheap chance to add one of these', t: [4.6, 5.2], mdx: 0, mdy: 40 },
  { id: 'duct', x: 1362, y: -200, dx: 0, dy: 0, text: '', t: [9, 9] },
].filter((l) => l.text) as Label[];
