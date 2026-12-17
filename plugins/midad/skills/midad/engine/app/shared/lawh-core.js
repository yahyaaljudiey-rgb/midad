/* منسوخٌ من محرّك أشكال «لَوح» (مهارة الكتب التعليمية، ~/edu-book-skill/skill/engine/core.js) لرسم مجسّمات «لمسات لَوح» في المِداد.
   يُحدَّث بنسخه من جديد؛ لا يُعدَّل هنا. */
/* لَوح — مولّد الأشكال: النواة
   الشكل = عائلة × حافّة × ركن × عُمق × زخرفة × لون (× بذرة)
   كل الدوال تُرجع نصوص SVG فقط، فتعمل في المتصفح وفي Node بلا DOM. */
(function (g) {
'use strict';
const MM = 96 / 25.4;
const f = n => Math.round(n * 100) / 100;
const P = (x, y) => f(x) + ',' + f(y);
let UID = 0; const uid = () => 'lw' + (++UID).toString(36);

function hash(s) { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function RNG(seed) {
  let a = typeof seed === 'number' ? seed >>> 0 : hash(seed);
  const r = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  r.range = (lo, hi) => lo + (hi - lo) * r();
  r.pick = arr => arr[Math.floor(r() * arr.length)];
  r.weighted = (arr, wf) => { const ws = arr.map(wf); let t = r() * ws.reduce((x, y) => x + y, 0); for (let i = 0; i < arr.length; i++) { t -= ws[i]; if (t <= 0) return arr[i]; } return arr[arr.length - 1]; };
  return r;
}

/* ---------- الألوان ---------- */
function hex2rgb(h) { h = h.replace('#', ''); if (h.length === 3) h = [...h].map(c => c + c).join(''); const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function rgb2hex(r, g2, b) { return '#' + [r, g2, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join(''); }
function mix(a, b, t) { const A = hex2rgb(a), B = hex2rgb(b); return rgb2hex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t); }
function lum(h) { const [r, g2, b] = hex2rgb(h).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * r + .7152 * g2 + .0722 * b; }
function palette(main) {
  return { main, deep: mix(main, '#1a1030', .3), dark: mix(main, '#120a24', .55), light: mix(main, '#ffffff', .32),
    tint: mix(main, '#ffffff', .8), pale: mix(main, '#ffffff', .91), on: lum(main) > .5 ? '#3a2d10' : '#ffffff', ink: '#2B2540' };
}

/* ---------- الحوافّ ---------- */
const EDGES = { straight: 'مستقيمة', wave: 'متموّجة', zigzag: 'مسنّنة', scallop: 'مقوّسة', stamp: 'طابع بريد', torn: 'ممزّقة', deckle: 'يدوية',
  cloud: 'غيمية', bite: 'مقضومة', castle: 'شُرُفات', saw: 'منشار', pixel: 'بكسلية', drip: 'سائلة', ripple: 'تموّج دقيق', fringe: 'أهداب' };
function edge(kind, A, B, o, rng) {
  const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy);
  if (!kind || kind === 'straight' || L < o.step * 1.5) return 'L' + P(B[0], B[1]);
  const ux = dx / L, uy = dy / L, nx = uy, ny = -ux; // العمودي إلى الخارج (المضلّعات باتجاه عقارب الساعة)
  const n = Math.max(2, Math.round(L / o.step)), s = L / n, a = o.amp;
  const pt = (t, off) => P(A[0] + ux * t + nx * off, A[1] + uy * t + ny * off);
  let d = '';
  if (kind === 'wave') for (let i = 0; i < n; i++) d += 'Q' + pt((i + .5) * s, i % 2 ? -a : a) + ' ' + pt((i + 1) * s, 0);
  else if (kind === 'zigzag') for (let i = 0; i < n; i++) d += 'L' + pt((i + .5) * s, a) + 'L' + pt((i + 1) * s, 0);
  else if (kind === 'scallop') for (let i = 0; i < n; i++) d += `A${f(s / 2)},${f(s / 2)} 0 0 1 ` + pt((i + 1) * s, 0);
  else if (kind === 'stamp') for (let i = 0; i < n; i++) d += 'L' + pt(i * s + s * .22, 0) + `A${f(s * .28)},${f(s * .28)} 0 0 0 ` + pt(i * s + s * .78, 0) + 'L' + pt((i + 1) * s, 0);
  else if (kind === 'torn') { const m = n * 3, ss = L / m; for (let i = 1; i < m; i++) d += 'L' + pt(i * ss + (rng() - .5) * ss * .6, (rng() - .5) * 2 * a * (rng() < .2 ? 1.25 : .6)); d += 'L' + P(B[0], B[1]); }
  else if (kind === 'deckle') { const ps = []; for (let i = 1; i < n; i++) ps.push([i * s, (rng() - .5) * 1.6 * a]);
    for (let i = 0; i < ps.length; i++) { const p = ps[i], q = ps[i + 1]; d += 'Q' + pt(p[0], p[1]) + ' ' + (q ? pt((p[0] + q[0]) / 2, (p[1] + q[1]) / 2) : pt(L, 0)); } }
  else if (kind === 'cloud') { const ang = Math.atan2(uy, ux) * 180 / Math.PI; let t = 0; while (t < L - .01) { const seg = Math.min(L - t, s * (.75 + rng() * .9)); t += seg; d += `A${f(seg / 2)},${f(seg * (.3 + rng() * .14))} ${f(ang)} 0 1 ` + pt(t, 0); } }
  else if (kind === 'bite') for (let i = 0; i < n; i++) d += 'L' + pt(i * s + s * .12, 0) + `A${f(s * .38)},${f(s * .38)} 0 0 0 ` + pt(i * s + s * .88, 0) + 'L' + pt((i + 1) * s, 0);
  else if (kind === 'castle') { for (let i = 0; i < n; i++) { const y = i % 2 ? a : 0; d += 'L' + pt(i * s, y) + 'L' + pt((i + 1) * s, y); } d += 'L' + P(B[0], B[1]); }
  else if (kind === 'saw') for (let i = 0; i < n; i++) d += 'L' + pt(i * s + s * .82, a * 1.1) + 'L' + pt(i * s + s * .82, 0) + 'L' + pt((i + 1) * s, 0);
  else if (kind === 'pixel') { const q = s / 2; for (let i = 0; i < n * 2; i++) { const y = Math.floor(rng() * 3) * a / 2; d += 'L' + pt(i * q, y) + 'L' + pt((i + 1) * q, y); } d += 'L' + P(B[0], B[1]); }
  else if (kind === 'drip') { if (ux > -.5) return 'L' + P(B[0], B[1]); for (let i = 0; i < n; i++) { if (rng() < .38) { const x0 = i * s + s * .25, x1 = i * s + s * .75, dl = a * (1.6 + rng() * 2.4); d += 'L' + pt(x0, 0) + 'C' + pt(x0 + s * .05, dl * .5) + ' ' + pt(x0 - s * .06, dl) + ' ' + pt((x0 + x1) / 2, dl) + 'C' + pt(x1 + s * .06, dl) + ' ' + pt(x1 - s * .05, dl * .5) + ' ' + pt(x1, 0); } d += 'L' + pt((i + 1) * s, 0); } }
  else if (kind === 'ripple') { const m2 = n * 2, s2 = L / m2; for (let i = 0; i < m2; i++) d += 'Q' + pt((i + .5) * s2, i % 2 ? -a * .45 : a * .45) + ' ' + pt((i + 1) * s2, 0); }
  else if (kind === 'fringe') { const m2 = n * 3, s2 = L / m2; for (let i = 0; i < m2; i++) { const ln = a * (1.2 + rng() * .7); d += 'L' + pt(i * s2 + s2 * .2, 0) + 'L' + pt(i * s2 + s2 * .28, ln) + 'L' + pt(i * s2 + s2 * .62, ln) + 'L' + pt(i * s2 + s2 * .7, 0) + 'L' + pt((i + 1) * s2, 0); } }
  else d = 'L' + P(B[0], B[1]);
  return d;
}

/* ---------- المحيط: مضلّع بحوافّ وأركان ---------- */
const CORNERS = { round: 'مستدير', sharp: 'حادّ', cut: 'مشطوف', scoop: 'مقعّر' };
function outline(pts, o, rng) {
  const n = pts.length, edges = o.edges || [], R = i => (o.rs ? o.rs[i] : o.r) || 0, ck = i => (o.corners ? o.corners[i] : o.corner) || 'round';
  const toward = (p, q, r) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [p[0] + (q[0] - p[0]) * r / L, p[1] + (q[1] - p[1]) * r / L]; };
  const ent = [], ex = [], rr = [];
  for (let i = 0; i < n; i++) { const p = pts[i], a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n];
    const r = ck(i) === 'sharp' ? 0 : Math.min(R(i), Math.hypot(p[0] - a[0], p[1] - a[1]) / 2, Math.hypot(p[0] - b[0], p[1] - b[1]) / 2);
    rr[i] = r; ent[i] = toward(p, a, r); ex[i] = toward(p, b, r); }
  let d = 'M' + P(ex[0][0], ex[0][1]);
  for (let i = 0; i < n; i++) { const j = (i + 1) % n;
    d += edge(edges[i], ex[i], ent[j], o, rng);
    if (rr[j] > .01) { const v = pts[j], e2 = ex[j], c = ck(j);
      if (c === 'cut') d += 'L' + P(e2[0], e2[1]);
      else if (c === 'scoop') d += 'Q' + P(ent[j][0] + e2[0] - v[0], ent[j][1] + e2[1] - v[1]) + ' ' + P(e2[0], e2[1]);
      else d += 'Q' + P(v[0], v[1]) + ' ' + P(e2[0], e2[1]); } }
  return d + 'Z';
}
const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];

/* منحنى مغلق ناعم يمرّ قرب النقاط (لضربات الفرشاة وأمثالها) */
function smooth(pts) { const n = pts.length, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; let m = mid(pts[n - 1], pts[0]), d = 'M' + P(m[0], m[1]);
  for (let i = 0; i < n; i++) { const q = mid(pts[i], pts[(i + 1) % n]); d += 'Q' + P(pts[i][0], pts[i][1]) + ' ' + P(q[0], q[1]); } return d + 'Z'; }

/* ---------- أشكال الشارات (للأرقام والميداليات) ---------- */
const GLYPHS = { disc: 'قرص', drop: 'قطرة', star8: 'نجمة ثمانية', hex: 'سداسي', shield: 'درع', square: 'مربّع', diamond: 'معيّن', scallop: 'ختم', petal: 'ورقة', flag: 'راية', burst: 'شمس' };
function glyph(kind, cx, cy, r) {
  const poly = (n, rf, rot = 0) => { let d = ''; for (let i = 0; i < n; i++) { const a = rot + i * 2 * Math.PI / n, R = rf(i); d += (i ? 'L' : 'M') + P(cx + R * Math.cos(a), cy + R * Math.sin(a)); } return d + 'Z'; };
  switch (kind) {
    case 'drop': { const s = r / 9; return `M${P(cx, cy - 15.5 * s)}C${P(cx, cy - 15.5 * s)} ${P(cx - 9 * s, cy - 5 * s)} ${P(cx - 9 * s, cy + 1.5 * s)}A${f(9 * s)},${f(9 * s)} 0 0 0 ${P(cx + 9 * s, cy + 1.5 * s)}C${P(cx + 9 * s, cy - 5 * s)} ${P(cx, cy - 15.5 * s)} ${P(cx, cy - 15.5 * s)}Z`; }
    case 'star8': return poly(16, i => i % 2 ? r * .78 : r * 1.02, -Math.PI / 2);
    case 'burst': return poly(24, i => i % 2 ? r * .84 : r * 1.03, -Math.PI / 2);
    case 'hex': return poly(6, () => r * 1.05, -Math.PI / 2);
    case 'diamond': return outline([[cx, cy - r * 1.12], [cx + r * 1.12, cy], [cx, cy + r * 1.12], [cx - r * 1.12, cy]], { r: r * .18 });
    case 'square': return outline(rect(cx - r * .9, cy - r * .9, r * 1.8, r * 1.8), { r: r * .38 });
    case 'shield': return `M${P(cx - r * .92, cy - r * .95)}L${P(cx + r * .92, cy - r * .95)}L${P(cx + r * .92, cy + r * .05)}Q${P(cx + r * .92, cy + r * .75)} ${P(cx, cy + r * 1.1)}Q${P(cx - r * .92, cy + r * .75)} ${P(cx - r * .92, cy + r * .05)}Z`;
    case 'scallop': { const n = 12; let d = ''; for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / n, x = cx + r * .93 * Math.cos(a), y = cy + r * .93 * Math.sin(a); d += i ? `A${f(r * .26)},${f(r * .26)} 0 0 1 ${P(x, y)}` : 'M' + P(x, y); } return d + 'Z'; }
    case 'petal': return `M${P(cx - r, cy + r)}L${P(cx - r, cy)}A${f(r)},${f(r)} 0 0 1 ${P(cx, cy - r)}A${f(r)},${f(r)} 0 0 1 ${P(cx + r, cy)}A${f(r)},${f(r)} 0 0 1 ${P(cx, cy + r)}Z`;
    case 'flag': return `M${P(cx - r * .82, cy - r)}L${P(cx + r * .82, cy - r)}L${P(cx + r * .82, cy + r * 1.1)}L${P(cx, cy + r * .62)}L${P(cx - r * .82, cy + r * 1.1)}Z`;
    default: return `M${P(cx - r, cy)}A${f(r)},${f(r)} 0 1 1 ${P(cx + r, cy)}A${f(r)},${f(r)} 0 1 1 ${P(cx - r, cy)}Z`;
  }
}

/* ---------- سياق الرسم: تعريفات مشتركة (ظلال وتدرّجات وقصّ) ---------- */
function ctx(w, h, pal, rng, extra) {
  const k = Object.assign({ w, h, W: w, tw: w, pal, rng, m: MM, em: 20, defs: [] }, extra);
  const LITE = () => !!(g.Lawh && g.Lawh.LITE);
  k.shadow = (dy = .9, bl = 1.2, op = .24) => { if (LITE()) return ''; const id = uid();
    k.defs.push(`<filter id="${id}" filterUnits="userSpaceOnUse" x="${f(-w * .3 - 60)}" y="${f(-h * .6 - 60)}" width="${f(w * 1.6 + 120)}" height="${f(h * 2.2 + 120)}"><feDropShadow dx="0" dy="${f(dy * k.m)}" stdDeviation="${f(bl * k.m)}" flood-color="#2a1840" flood-opacity="${op}"/></filter>`);
    return `filter="url(#${id})"`; };
  k.blur = (bl = 1) => { if (LITE()) return 'opacity="0"'; const id = uid(); k.defs.push(`<filter id="${id}" filterUnits="userSpaceOnUse" x="${f(-w * .3 - 60)}" y="${f(-h * .6 - 60)}" width="${f(w * 1.6 + 120)}" height="${f(h * 2.2 + 120)}"><feGaussianBlur stdDeviation="${f(bl * k.m)}"/></filter>`); return `filter="url(#${id})"`; };
  k.lin = (stops, x2 = 0, y2 = 1) => { const id = uid(); k.defs.push(`<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">` + stops.map(s => `<stop offset="${s[0]}" stop-color="${s[1]}"${s[2] != null ? ` stop-opacity="${s[2]}"` : ''}/>`).join('') + '</linearGradient>'); return `url(#${id})`; };
  k.rad = (stops, fx = .35, fy = .3) => { const id = uid(); k.defs.push(`<radialGradient id="${id}" cx=".5" cy=".5" r=".62" fx="${fx}" fy="${fy}">` + stops.map(s => `<stop offset="${s[0]}" stop-color="${s[1]}"/>`).join('') + '</radialGradient>'); return `url(#${id})`; };
  k.clip = d => { const id = uid(); k.defs.push(`<clipPath id="${id}"><path d="${d}"/></clipPath>`); return `clip-path="url(#${id})"`; };
  const reg = `filterUnits="userSpaceOnUse" x="${f(-w * .4 - 80)}" y="${f(-h * .8 - 80)}" width="${f(w * 1.8 + 160)}" height="${f(h * 2.6 + 160)}"`;
  k.noise = (freq = .9, oct = 2, op = 1) => { if (LITE()) return 'opacity="0"'; const id = uid(); k.defs.push(`<filter id="${id}" ${reg}><feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="${oct}" seed="${Math.floor(k.rng() * 99)}"/><feColorMatrix type="matrix" values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 ${op * 1.6} -.35"/></filter>`); return `filter="url(#${id})"`; };
  k.rough = (scale = 1, freq = .045) => { if (LITE()) return ''; const id = uid(); k.defs.push(`<filter id="${id}" ${reg}><feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="3" seed="${Math.floor(k.rng() * 99)}" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="${f(scale * k.m)}" xChannelSelector="R" yChannelSelector="G"/></filter>`); return `filter="url(#${id})"`; };
  k.grainy = (freq = .8) => { if (LITE()) return ''; const id = uid(); k.defs.push(`<filter id="${id}" ${reg}><feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="2" seed="${Math.floor(k.rng() * 99)}" result="t"/><feColorMatrix in="t" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.4 1.5" result="a"/><feComposite in="SourceGraphic" in2="a" operator="in"/></filter>`); return `filter="url(#${id})"`; };
  k.glow = (bl = 1.2) => { if (LITE()) return 'opacity="0"'; const id = uid(); k.defs.push(`<filter id="${id}" ${reg}><feGaussianBlur stdDeviation="${f(bl * k.m)}"/></filter>`); return `filter="url(#${id})"`; };
  k.mask = (inner) => { const id = uid(); k.defs.push(`<mask id="${id}" maskUnits="userSpaceOnUse" x="-80" y="-80" width="${f(w + 160)}" height="${f(h + 160)}">${inner}</mask>`); return `mask="url(#${id})"`; };
  k.pattern = (size, inner, rot = 0) => { const id = uid(); k.defs.push(`<pattern id="${id}" width="${f(size)}" height="${f(size)}" patternUnits="userSpaceOnUse"${rot ? ` patternTransform="rotate(${rot})"` : ''}>${inner}</pattern>`); return `url(#${id})`; };
  return k;
}
const S = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;

/* ---------- الأعماق (الجلود) ---------- */
const SKINS = { flat: 'مسطّح', lift: 'ورق مرفوع', gloss: 'لامع', slab: 'مجسّم', hard: 'ظلّ صلب', stack: 'رزمة', stitch: 'مخيّط', outline: 'إطار خطّي', tint: 'شفيف', sketch: 'رسم يد', inset: 'غائر',
  extrude: 'بثق ثلاثي', long: 'ظلّ طويل', bevel: 'مشطوف الحواف', clay: 'طين ناعم', float: 'طافٍ', sunset: 'تدرّج غروب', sticker: 'ملصق', riso: 'طباعة ريزو', comic: 'قصص مصوّرة', crayon: 'شمع ملوّن', felt: 'لبّاد',
  neon: 'نيون', glass: 'زجاج', metal: 'معدن', gold: 'ذهب', papercut: 'ورق مقصوص', watercolor: 'ألوان مائية', dash: 'خطّ متقطّع', double: 'إطار مزدوج', offset: 'إطار مُزاح' };
const FILLED = { flat: 1, lift: 1, gloss: 1, slab: 1, hard: 1, stack: 1, stitch: 1, extrude: 1, long: 1, bevel: 1, clay: 1, float: 1, sunset: 1, sticker: 1, riso: 1, comic: 1, felt: 1 };
function skin(kind, d, k) {
  const c = k.pal, m = k.m, cx = k.w / 2, cy = k.h / 2;
  switch (kind) {
    case 'flat': return S(d, c.main);
    case 'gloss': { const hl = `<ellipse cx="${f(cx)}" cy="0" rx="${f(k.w * .75)}" ry="${f(k.h * .52)}" fill="#fff" opacity=".2" ${k.clip(d)}/>`;
      return S(d, k.lin([[0, c.light], [.5, c.main], [1, c.deep]]), k.shadow()) + hl; }
    case 'slab': return S(d, c.dark, `transform="translate(0,${f(m * .85)})" ${k.shadow(.5, .8, .2)}`) + S(d, k.lin([[0, c.light], [1, c.main]]));
    case 'hard': return S(d, c.dark, `transform="translate(${f(m * .9)},${f(m * .9)})"`) + S(d, c.main, `stroke="${c.dark}" stroke-width="${f(m * .32)}" stroke-linejoin="round"`);
    case 'stack': return S(d, c.light, `transform="rotate(-2.2 ${f(cx)} ${f(cy)})" ${k.shadow(.4, .6, .16)}`) + S(d, c.tint, `transform="rotate(1.5 ${f(cx)} ${f(cy)})" stroke="${c.light}" stroke-width=".6"`) + S(d, c.main, k.shadow(.5, .7, .2));
    case 'stitch': { const q = m * 1.1, sx = Math.max(.5, (k.w - 2 * q) / k.w), sy = Math.max(.5, (k.h - 2 * q) / k.h);
      return S(d, c.main, k.shadow()) + S(d, 'none', `stroke="${c.on}" stroke-opacity=".75" stroke-width="${f(m * .28)}" stroke-dasharray="${f(m * 1.1)} ${f(m * .8)}" stroke-linecap="round" transform="translate(${f(cx)},${f(cy)}) scale(${f(sx)},${f(sy)}) translate(${f(-cx)},${f(-cy)})"`); }
    case 'outline': return S(d, '#ffffff', `stroke="${c.main}" stroke-width="${f(m * .5)}" stroke-linejoin="round"`);
    case 'tint': return S(d, c.tint, `stroke="${c.light}" stroke-width="${f(m * .25)}" stroke-linejoin="round"`);
    case 'sketch': return S(d, c.tint, `transform="translate(${f(m * .7)},${f(m * .6)})"`) + S(d, 'none', `stroke="${c.deep}" stroke-width="${f(m * .34)}" stroke-linejoin="round"`) + S(d, 'none', `stroke="${c.deep}" stroke-width="${f(m * .2)}" opacity=".55" transform="rotate(.5 ${f(cx)} ${f(cy)}) translate(${f(m * .3)},${f(-m * .25)})"`);
    case 'inset': { const id = uid(); k.defs.push(`<filter id="${id}" filterUnits="userSpaceOnUse" x="-40" y="-40" width="${f(k.w + 80)}" height="${f(k.h + 80)}"><feGaussianBlur in="SourceAlpha" stdDeviation="${f(m * .7)}" result="b"/><feOffset in="b" dy="${f(m * .6)}" result="o"/><feComposite in="SourceAlpha" in2="o" operator="out" result="s"/><feFlood flood-color="#2a1840" flood-opacity=".42"/><feComposite in2="s" operator="in" result="sh"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="sh"/></feMerge></filter>`);
      return S(d, c.tint, `filter="url(#${id})"`) + S(d, 'none', `stroke="#fff" stroke-width="1" opacity=".8" transform="translate(0,1)"`); }
    case 'extrude': { const n = 12, st = Math.min(m * .3, k.h * .025 + m * .1); let o = ''; for (let i = n; i >= 1; i--) o += S(d, mix(c.dark, c.deep, i / n), `transform="translate(${f(-st * i * .55)},${f(st * i)})"`);
      return `<g ${k.shadow(.5, .8, .22)}>${o}</g>` + S(d, k.lin([[0, c.light], [1, c.main]])); }
    case 'long': { let o = ''; const ln = Math.min(16, Math.max(6, k.h / m * .5)); for (let i = 1; i <= ln; i++) o += S(d, c.dark, `transform="translate(${f(i * m * .3)},${f(i * m * .3)})"`); return `<g opacity=".16">${o}</g>` + S(d, c.main); }
    case 'bevel': return S(d, c.main, k.shadow(.5, .7, .2)) + `<g ${k.clip(d)}>` + S(d, 'none', `stroke="#fff" stroke-width="${f(m * 1.1)}" opacity=".5" transform="translate(${f(m * .35)},${f(m * .45)})"`) + S(d, 'none', `stroke="${c.dark}" stroke-width="${f(m * 1.1)}" opacity=".45" transform="translate(${f(-m * .35)},${f(-m * .45)})"`) + '</g>';
    case 'clay': return S(d, c.main, k.shadow(1.1, 1.6, .26)) + `<g ${k.clip(d)}>` + S(d, 'none', `stroke="${c.dark}" stroke-width="${f(m * 2.6)}" opacity=".38" transform="translate(0,${f(-m * 1)})" ${k.glow(.9)}`) + S(d, 'none', `stroke="#fff" stroke-width="${f(m * 2.2)}" opacity=".5" transform="translate(0,${f(m * .9)})" ${k.glow(.8)}`) + '</g>';
    case 'float': return `<ellipse cx="${f(cx)}" cy="${f(k.h + Math.min(k.h * .3, m * 4))}" rx="${f(k.w * .42)}" ry="${f(Math.min(k.h * .09, m * 1.6))}" fill="#2a1840" opacity=".28" ${k.glow(.8)}/>` + S(d, k.lin([[0, c.light], [.55, c.main], [1, c.deep]]));
    case 'sunset': return S(d, k.lin([[0, mix(c.main, '#FFC83D', .55)], [.5, c.main], [1, mix(c.main, '#6A2C91', .45)]], 1, .5), k.shadow(.7, 1, .22));
    case 'sticker': return S(d, '#ffffff', `stroke="#ffffff" stroke-width="${f(m * 2.2)}" stroke-linejoin="round" ${k.shadow(.5, .8, .3)}`) + S(d, c.main);
    case 'riso': { const dots = k.pattern(m * 1.1, `<circle cx="${f(m * .3)}" cy="${f(m * .3)}" r="${f(m * .26)}" fill="${c.deep}"/>`, 30);
      return S(d, dots, `transform="translate(${f(m * .9)},${f(m * .9)})" style="mix-blend-mode:multiply"`) + S(d, c.main, 'style="mix-blend-mode:multiply" opacity=".93"'); }
    case 'comic': { const dots = k.pattern(m * 1.2, `<circle cx="${f(m * .3)}" cy="${f(m * .3)}" r="${f(m * .3)}" fill="#1d1530"/>`, 45);
      return S(d, dots, `transform="translate(${f(m * 1)},${f(m * 1)})" style="mix-blend-mode:multiply"`) + S(d, c.main, `stroke="#1d1530" stroke-width="${f(m * .55)}" stroke-linejoin="round"`); }
    case 'crayon': return S(d, c.tint) + S(d, c.light, k.grainy(.55)) + S(d, 'none', `stroke="${c.deep}" stroke-width="${f(m * .45)}" opacity=".7" ${k.rough(.8, .08)}`);
    case 'felt': return S(d, c.main, k.shadow(.6, .9, .22)) + `<rect x="-40" y="-40" width="${f(k.w + 80)}" height="${f(k.h + 80)}" fill="#fff" opacity=".9" ${k.noise(1.4, 3, .55)} ${k.clip(d)} style="mix-blend-mode:soft-light"/>`;
    case 'neon': return S(d, c.pale) + S(d, 'none', `stroke="${c.light}" stroke-width="${f(m * 1.6)}" opacity=".85" ${k.glow(1)}`) + S(d, 'none', `stroke="${c.main}" stroke-width="${f(m * .55)}"`) + S(d, 'none', `stroke="#fff" stroke-width="${f(m * .16)}" opacity=".85"`);
    case 'glass': return S(d, k.lin([[0, '#ffffff', .85], [1, c.tint, .6]], .3, 1), `stroke="#ffffff" stroke-width="${f(m * .45)}" ${k.shadow(1.2, 1.8, .18)}`) + S(d, 'none', `stroke="${c.light}" stroke-width="${f(m * .2)}" opacity=".7"`) + `<path d="M0,0H${f(k.w)}V${f(k.h * .42)}C${f(k.w * .6)},${f(k.h * .58)} ${f(k.w * .3)},${f(k.h * .3)} 0,${f(k.h * .5)}Z" fill="#fff" opacity=".35" ${k.clip(d)}/>`;
    case 'metal': return S(d, k.lin([[0, c.light], [.3, '#ffffff'], [.48, mix(c.light, '#fff', .3)], [.52, c.main], [.8, c.light], [1, c.deep]]), `stroke="${c.deep}" stroke-width="${f(m * .35)}" ${k.shadow(.6, .9, .25)}`) + S(d, 'none', `stroke="#fff" stroke-width="${f(m * .2)}" opacity=".7" transform="translate(0,${f(m * .3)})" ${k.clip(d)}`);
    case 'gold': return S(d, k.lin([[0, '#FFF1A8'], [.28, '#F2C14E'], [.5, '#B07D12'], [.7, '#F6D776'], [1, '#8F6408']], .4, 1), `stroke="#7A5508" stroke-width="${f(m * .35)}" ${k.shadow(.6, .9, .28)}`) + S(d, 'none', `stroke="#FFF6CC" stroke-width="${f(m * .25)}" opacity=".8" transform="translate(0,${f(m * .3)})" ${k.clip(d)}`);
    case 'papercut': { const q = Math.min(m * 1.5, k.h * .09, k.w * .06), cols = [c.deep, c.main, c.light, c.tint]; let o = '';
      cols.forEach((col, i) => { const sx = (k.w - 2 * q * i) / k.w, sy = (k.h - 2 * q * i) / k.h; o += S(d, col, `transform="translate(${f(cx)},${f(cy)}) scale(${f(sx)},${f(sy)}) translate(${f(-cx)},${f(-cy)})" ${k.shadow(.35, .5, .3)}`); }); return o; }
    case 'watercolor': return S(d, c.tint, `${k.rough(1.6, .03)} opacity=".95"`) + S(d, c.light, `${k.rough(2.2, .05)} opacity=".45" transform="translate(${f(m * .4)},${f(m * .3)})"`) + S(d, 'none', `stroke="${c.main}" stroke-width="${f(m * .5)}" opacity=".35" ${k.rough(1.4, .04)}`);
    case 'dash': return S(d, c.pale, `stroke="${c.main}" stroke-width="${f(m * .45)}" stroke-dasharray="${f(m * 1.8)} ${f(m * 1.1)}" stroke-linecap="round" stroke-linejoin="round"`);
    case 'double': { const q = Math.min(m * 1.1, k.h * .1), sx = (k.w - 2 * q) / k.w, sy = (k.h - 2 * q) / k.h;
      return S(d, '#ffffff', `stroke="${c.main}" stroke-width="${f(m * .55)}" stroke-linejoin="round"`) + S(d, c.pale, `stroke="${c.light}" stroke-width="${f(m * .25)}" transform="translate(${f(cx)},${f(cy)}) scale(${f(sx)},${f(sy)}) translate(${f(-cx)},${f(-cy)})"`); }
    case 'offset': return S(d, c.main, `transform="translate(${f(m * 1.1)},${f(m * 1.1)})"`) + S(d, '#ffffff', `stroke="${c.deep}" stroke-width="${f(m * .45)}" stroke-linejoin="round"`);
    default: return S(d, c.main, k.shadow());
  }
}

/* ---------- لمسات السطح (فوق الجلد، مقصوصة عليه) ---------- */
const FINISHES = { none: 'بلا', grain: 'حُبيبات', sheen: 'لمعة مائلة', sparkle: 'بريق', rim: 'ضوء الحافّة', halftone: 'تدرّج نقطي', fiber: 'ألياف ورق', spot: 'بقعة ضوء' };
function star4(x, y, r) { const q = r * .22; return `M${P(x, y - r)}Q${P(x + q, y - q)} ${P(x + r, y)}Q${P(x + q, y + q)} ${P(x, y + r)}Q${P(x - q, y + q)} ${P(x - r, y)}Q${P(x - q, y - q)} ${P(x, y - r)}Z`; }
function finish(kind, d, k, filled) {
  if (!kind || kind === 'none') return ''; const w = k.w, h = k.h, m = k.m, col = filled ? '#ffffff' : k.pal.main, cl = k.clip(d);
  switch (kind) {
    case 'grain': return `<rect x="-40" y="-40" width="${f(w + 80)}" height="${f(h + 80)}" fill="#000" ${k.noise(.95, 2, .9)} opacity="${filled ? .35 : .22}" ${cl} style="mix-blend-mode:${filled ? 'overlay' : 'multiply'}"/>`;
    case 'sheen': { const b = Math.max(m * 2.5, w * .07); return `<g ${cl} opacity="${filled ? .32 : .5}"><path d="M${P(w * .12, -10)}L${P(w * .12 + b, -10)}L${P(w * .12 + b - h * .6, h + 10)}L${P(w * .12 - h * .6, h + 10)}Z" fill="#fff"/><path d="M${P(w * .12 + b * 1.5, -10)}L${P(w * .12 + b * 1.8, -10)}L${P(w * .12 + b * 1.8 - h * .6, h + 10)}L${P(w * .12 + b * 1.5 - h * .6, h + 10)}Z" fill="#fff"/></g>`; }
    case 'sparkle': { const r = Math.min(h * .2, m * 2.6); let o = ''; [[w - r * 1.6, r * 1.3, 1], [w - r * 3.4, r * 2.4, .55], [w - r * 1.1, h - r * 1.4, .45]].forEach(([x, y, s]) => { if (y > 0 && y < h) o += S(star4(x, y, r * s), filled ? '#fff' : k.pal.light, `opacity="${filled ? .9 : 1}"`); }); return o; }
    case 'rim': return S(d, 'none', `stroke="#fff" stroke-width="${f(m * .6)}" opacity="${filled ? .55 : .9}" transform="translate(0,${f(m * .4)})" ${cl}`);
    case 'halftone': { const dots = k.pattern(m * 1.3, `<circle cx="${f(m * .4)}" cy="${f(m * .4)}" r="${f(m * .3)}" fill="${col}"/>`, 45), gid = k.lin([[0, '#fff'], [.55, '#000']], 1, .6);
      return `<g ${cl}><rect x="0" y="0" width="${f(w)}" height="${f(h)}" fill="${dots}" opacity="${filled ? .3 : .35}" style="mix-blend-mode:multiply" ${k.mask(`<rect x="0" y="0" width="${f(w)}" height="${f(h)}" fill="${gid}"/>`)}/></g>`; }
    case 'fiber': { let o = ''; for (let i = 0; i < Math.round(w * h / 9000) + 6; i++) { const x = k.rng() * w, y = k.rng() * h, l = m * (1 + k.rng() * 3); o += `<path d="M${P(x, y)}q${f(l * .5)},${f((k.rng() - .5) * l)} ${f(l)},${f((k.rng() - .5) * l * .4)}" stroke="${filled ? '#fff' : k.pal.deep}" stroke-width=".6" fill="none" opacity=".22"/>`; } return `<g ${cl}>${o}</g>`; }
    case 'spot': return `<ellipse cx="${f(Math.min(w * .14, m * 9))}" cy="${f(h * .26)}" rx="${f(Math.min(w * .12, m * 8))}" ry="${f(Math.min(h * .16, m * 3))}" fill="#fff" opacity="${filled ? .45 : .7}" ${k.glow(.5)} ${cl}/>`;
  } return '';
}

/* ---------- المجسّمات الملحقة (تُرسم عند ركن البداية العلوي) ---------- */
const ACCS = { none: 'بلا', sphere: 'كرة', cube: 'مكعّب', pyramid: 'هرم', star3d: 'نجمة مجسّمة', gem: 'جوهرة', pin: 'دبّوس', tape: 'شريط لاصق', seal: 'ختم شمعي', pencil: 'قلم', ring: 'حلقة' };
function accessory(kind, k) {
  if (!kind || kind === 'none') return ''; const c = k.pal, m = k.m, R = k.role === 'frame' ? m * 5 : Math.max(k.em * .62, Math.min(k.h * .5, k.em * 1.15));
  const x = k.role === 'frame' ? m * 2.5 : -R * .15, y = k.role === 'frame' ? m * 1.5 : k.h * .08, sh = k.shadow(.5, .6, .3); let o = '';
  switch (kind) {
    case 'sphere': o = `<circle cx="${f(x)}" cy="${f(y)}" r="${f(R)}" fill="${k.rad([[0, '#ffffff'], [.12, c.light], [.6, c.main], [1, c.dark]])}" ${sh}/><ellipse cx="${f(x - R * .3)}" cy="${f(y - R * .42)}" rx="${f(R * .34)}" ry="${f(R * .18)}" fill="#fff" opacity=".6" transform="rotate(-30 ${f(x - R * .3)} ${f(y - R * .42)})"/>`; break;
    case 'cube': { const a = R * .95, t = a * .5; o = `<g ${sh}>${S(`M${P(x, y - a)}L${P(x + a, y - a + t)}L${P(x, y - a + 2 * t)}L${P(x - a, y - a + t)}Z`, c.light)}${S(`M${P(x - a, y - a + t)}L${P(x, y - a + 2 * t)}L${P(x, y + a)}L${P(x - a, y + a - t)}Z`, c.main)}${S(`M${P(x + a, y - a + t)}L${P(x, y - a + 2 * t)}L${P(x, y + a)}L${P(x + a, y + a - t)}Z`, c.deep)}</g>`; break; }
    case 'pyramid': o = `<ellipse cx="${f(x)}" cy="${f(y + R * .8)}" rx="${f(R * 1.1)}" ry="${f(R * .2)}" fill="#000" opacity=".18" ${k.glow(.4)}/>` + S(`M${P(x, y - R * 1.1)}L${P(x - R, y + R * .7)}L${P(x + R * .15, y + R * .9)}Z`, c.light) + S(`M${P(x, y - R * 1.1)}L${P(x + R * .15, y + R * .9)}L${P(x + R, y + R * .6)}Z`, c.deep); break;
    case 'star3d': { for (let i = 0; i < 10; i++) { const a1 = -Math.PI / 2 + i * Math.PI / 5, a2 = a1 + Math.PI / 5, r1 = i % 2 ? R * .45 : R * 1.05, r2 = i % 2 ? R * 1.05 : R * .45;
        o += S(`M${P(x, y)}L${P(x + r1 * Math.cos(a1), y + r1 * Math.sin(a1))}L${P(x + r2 * Math.cos(a2), y + r2 * Math.sin(a2))}Z`, i % 2 ? c.deep : c.light, `stroke="${i % 2 ? c.deep : c.light}" stroke-width=".4"`); } o = `<g ${sh}>${o}</g>`; break; }
    case 'gem': { const t = y - R * .55, mid = y - R * .1; o = `<g ${sh}>${S(`M${P(x - R * .55, t)}L${P(x + R * .55, t)}L${P(x + R, mid)}L${P(x - R, mid)}Z`, c.light)}${S(`M${P(x - R, mid)}L${P(x, y + R)}L${P(x - R * .3, mid)}Z`, c.main)}${S(`M${P(x - R * .3, mid)}L${P(x, y + R)}L${P(x + R * .3, mid)}Z`, c.light)}${S(`M${P(x + R * .3, mid)}L${P(x, y + R)}L${P(x + R, mid)}Z`, c.deep)}${S(`M${P(x - R * .2, t)}L${P(x + R * .2, t)}L${P(x + R * .3, mid)}L${P(x - R * .3, mid)}Z`, '#ffffff', 'opacity=".45"')}</g>`; break; }
    case 'pin': o = `<ellipse cx="${f(x + R * .5)}" cy="${f(y + R * .9)}" rx="${f(R * .6)}" ry="${f(R * .22)}" fill="#000" opacity=".22" ${k.glow(.4)}/><path d="M${P(x, y)}L${P(x + R * .45, y + R * .85)}" stroke="#8a929b" stroke-width="${f(R * .12)}" stroke-linecap="round"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(R * .62)}" fill="${k.rad([[0, '#ffffff'], [.2, c.light], [.65, c.main], [1, c.dark]])}"/>`; break;
    case 'tape': { const tw = R * 2.6, th = R * .9, d = outline(rect(-tw / 2, -th / 2, tw, th), { edges: ['straight', 'zigzag', 'straight', 'zigzag'], amp: th * .08, step: th * .2 }, k.rng); o = `<g transform="translate(${f(x + R * .4)},${f(y)}) rotate(-38)">${S(d, c.light, `opacity=".72" ${k.shadow(.2, .3, .15)}`)}</g>`; break; }
    case 'seal': { const blob = []; for (let i = 0; i < 14; i++) { const a = i * 2 * Math.PI / 14, rr = R * (i % 2 ? .92 : 1.02) * (.95 + k.rng() * .1); blob.push([x + rr * Math.cos(a), y + rr * Math.sin(a)]); }
      o = `<g ${sh}>${S(smooth(blob), k.rad([[0, c.light], [.7, c.deep], [1, c.dark]]))}<circle cx="${f(x)}" cy="${f(y)}" r="${f(R * .62)}" fill="none" stroke="${c.dark}" stroke-width="${f(R * .1)}" opacity=".6"/>${S(glyph('star8', x, y, R * .34), c.light, 'opacity=".9"')}</g>`; break; }
    case 'pencil': { const L2 = R * 4.2, t = R * .55; o = `<g transform="translate(${f(x - R * .6)},${f(y + R * .2)}) rotate(-28)" ${sh}><rect x="0" y="${f(-t / 2)}" width="${f(L2 * .72)}" height="${f(t)}" fill="${k.lin([[0, c.light], [.5, c.main], [1, c.deep]])}"/><rect x="${f(-L2 * .1)}" y="${f(-t / 2)}" width="${f(L2 * .1)}" height="${f(t)}" rx="${f(t * .25)}" fill="#F39BB0"/><rect x="${f(-L2 * .02)}" y="${f(-t / 2)}" width="${f(L2 * .07)}" height="${f(t)}" fill="${k.lin([[0, '#eef1f4'], [.5, '#9aa3ad'], [1, '#cfd5db']])}"/><path d="M${P(L2 * .72, -t / 2)}L${P(L2, 0)}L${P(L2 * .72, t / 2)}Z" fill="#E8C690"/><path d="M${P(L2 * .92, -t * .14)}L${P(L2, 0)}L${P(L2 * .92, t * .14)}Z" fill="#3a3340"/></g>`; break; }
    case 'ring': o = `<circle cx="${f(x)}" cy="${f(y)}" r="${f(R * .7)}" fill="none" stroke="${k.lin([[0, c.light], [.5, c.main], [1, c.dark]], 1, 1)}" stroke-width="${f(R * .42)}" ${sh}/><path d="M${P(x - R * .55, y - R * .4)}A${f(R * .7)},${f(R * .7)} 0 0 1 ${P(x + R * .1, y - R * .7)}" stroke="#fff" stroke-width="${f(R * .1)}" fill="none" opacity=".7" stroke-linecap="round"/>`; break;
  } return o;
}

/* ---------- الوضعيات (تحويل CSS على العنصر نفسه) ---------- */
const POSES = { flat: 'مستوٍ', tilt: 'مائل', swing: 'متأرجح', persp: 'منظور', skew: 'منحرف' };
function pose(kind, role, sign) { const s = sign ? 1 : -1, fr = role === 'frame';
  switch (kind) { case 'tilt': return `rotate(${s * (fr ? .8 : 1.6)}deg)`; case 'swing': return fr ? `rotate(${s * 1.4}deg)` : `rotate(${s * 3.2}deg)`;
    case 'persp': return `perspective(${fr ? 1200 : 520}px) rotateY(${s * (fr ? 8 : 22)}deg)`; case 'skew': return fr ? `rotate(${s * .8}deg)` : `skewX(${-s * 8}deg)`; default: return ''; } }

/* ---------- الزخارف (تُقصّ على الشكل) ---------- */
const ORNS = { none: 'بلا', dots: 'نقاط', stripes: 'خطوط مائلة', grid: 'مربّعات', stars: 'نجوم', ruled: 'سطور' };
function ornament(kind, d, k, filled) {
  if (!kind || kind === 'none') return '';
  const col = filled ? k.pal.on : k.pal.main, m = k.m, op = filled ? .16 : .22; let fill;
  if (kind === 'dots') fill = k.pattern(m * 2.4, `<circle cx="${f(m * .6)}" cy="${f(m * .6)}" r="${f(m * .32)}" fill="${col}"/>`, 45);
  else if (kind === 'stripes') fill = k.pattern(m * 2.2, `<rect width="${f(m * .8)}" height="${f(m * 2.2)}" fill="${col}"/>`, 45);
  else if (kind === 'grid') fill = k.pattern(m * 4, `<path d="M0,0H${f(m * 4)}M0,0V${f(m * 4)}" stroke="${col}" stroke-width=".9" fill="none"/>`);
  else if (kind === 'stars') fill = k.pattern(m * 6, S(glyph('star8', m * 3, m * 3, m * 1.3), 'none', `stroke="${col}" stroke-width=".9"`));
  else if (kind === 'ruled') fill = k.pattern(m * 7, `<path d="M0,${f(m * 6.8)}H${f(m * 7)}" stroke="${col}" stroke-width=".8"/>`);
  else return '';
  return `<rect x="-40" y="-40" width="${f(k.w + 80)}" height="${f(k.h + 80)}" fill="${fill}" opacity="${op}" ${k.clip(d)}/>`;
}

/* ---------- سجلّ العائلات والرسم ---------- */
const FAM = {};
function register(id, def) { def.id = id; FAM[id] = def; }
const ROLE_SKIN = { header: 'gloss', frame: 'lift', badge: 'gloss', mark: 'flat' };
function textColor(spec) { const fam = FAM[spec.f], c = palette(spec.color || '#0FA3B4');
  if (fam.text === 'ink') return c.ink; if (fam.text === 'deep') return c.deep; if (fam.text === 'on') return c.on; if (fam.text) return fam.text;
  const sk = spec.skin || ROLE_SKIN[fam.role]; if (fam.skins !== false && sk === 'gold') return '#4A3300'; const filled = FILLED[sk]; return filled ? c.on : fam.role === 'frame' ? c.ink : c.deep; }
function draw(spec, w, h, opt = {}) {
  const fam = FAM[spec.f]; if (!fam) return '';
  const pal = palette(spec.color || '#0FA3B4'), sk = spec.skin || ROLE_SKIN[fam.role];
  const k = ctx(w, h, pal, RNG((spec.seed || 1) + '|' + spec.f), { tw: opt.tw || w, em: opt.em || 20, page: opt.page || '#ffffff',
    role: fam.role, edge: fam.edges ? spec.edge || 'straight' : 'straight', corner: fam.corners ? spec.corner || 'round' : 'round', v: spec.v || (fam.variants && fam.variants[0]), sk });
  k.amp = k.m * (fam.role === 'frame' ? 1.1 : .75); k.step = k.m * (fam.role === 'frame' ? 4.2 : 2.8);
  k.filled = fam.skins === false ? fam.text === 'on' : !!FILLED[sk]; k.on = k.filled ? pal.on : pal.deep;
  const r = fam.draw(w, h, k) || {};
  let body = r.under || '';
  if (r.main) { body += skin(fam.skins === false ? fam.skin || 'lift' : sk, r.main, k); if (fam.skins !== false || fam.orn) body += ornament(spec.orn || fam.orn, r.main, k, k.filled); body += finish(spec.fin, r.main, k, k.filled); }
  body += (r.custom || '') + (r.over || '');
  if (fam.role === 'header' || fam.role === 'frame') body += accessory(spec.acc, k);
  if (opt.rtl && fam.dir !== false) body = `<g transform="translate(${f(w)},0) scale(-1,1)">${body}</g>`;
  return `<svg class="lw-bg" xmlns="http://www.w3.org/2000/svg" width="${f(w)}" height="${f(h)}" viewBox="0 0 ${f(w)} ${f(h)}" style="position:absolute;top:0;left:0;overflow:visible;z-index:-1;pointer-events:none" aria-hidden="true"><defs>${k.defs.join('')}</defs>${body}</svg>`;
}
/* عدد التراكيب الصالحة (قبل الألوان والبذور) */
function count() { const N = o => Object.keys(o).length, ne = N(EDGES), nc = N(CORNERS), ns = N(SKINS), no = N(ORNS), nf = N(FINISHES), na = N(ACCS), np = N(POSES); let total = 0; const by = {};
  for (const id in FAM) { const F = FAM[id], big = F.role === 'header' || F.role === 'frame';
    const n = (F.edges ? ne : 1) * (F.corners ? nc : 1) * (F.skins === false ? 1 : ns * no * nf) * (F.variants ? F.variants.length : 1) * (big ? na : 1) * (F.role === 'header' ? np : F.role === 'frame' ? 4 : 2);
    by[id] = n; total += n; } return { total, by }; }

g.Lawh = { FINISHES, ACCS, POSES, finish, accessory, pose, star4, MM, f, P, uid, hash, RNG, mix, lum, palette, EDGES, CORNERS, SKINS, ORNS, GLYPHS, FILLED, edge, outline, rect, smooth, glyph, ctx, S, skin, ornament, FAM, register, draw, textColor, count, ROLE_SKIN };
})(typeof globalThis !== 'undefined' ? globalThis : window);
