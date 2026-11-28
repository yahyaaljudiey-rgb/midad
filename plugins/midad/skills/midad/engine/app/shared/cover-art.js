// الغلاف الخارجي المولَّد: ستّ عائلات من صنائع الكتاب الإسلامي، تُرسم متجهةً (SVG) لا صوراً،
// ولكل كتابٍ تنويعٌ يُشتق من عنوانه (الألوان، وكثافة الزخرفة، وموضعها). الغلاف كاملٌ للمطبعة:
// الوجه والكعب والظهر في صفحة واحدة بهامش قصٍّ وعلامات قطع. والكتاب العربي يُفتح من اليمين،
// فالوجه على يسار الملف المبسوط، والظهر على يمينه.
//
// coverHtml(o) ← { html, widthMm, heightMm, spineMm }
//   o.book: { title, subtitle, author, editor, publisher, edition, vol, blurb }
//   o.design: tajlid | girih | kufi | zellij | sarlawh | hibr  (أو auto)
//   o.trim: { w, h } مم · o.pages: عدد صفحات الكتاب · o.paper: وزن الورق (غ/م²) أو o.spineMm
//   o.bleed (٣ مم)، o.marks (علامات القطع)، o.palette (رقم التنويع)، o.fontCss (‎@font-face مضمّنة)

export const DESIGNS = {
  tajlid: { name: 'تجليد', desc: 'جلدٌ عميق اللون بترنجةٍ في وسطه وكوشاتٍ في زواياه وإطارٍ مذهّب، على هيئة جلود المخطوطات المملوكية' },
  girih: { name: 'طبق نجمي', desc: 'نجمةٌ ثُمانية تنسج الغلاف كله كأطباق المساجد، يقطعها شريط العنوان' },
  kufi: { name: 'كوفي مربع', desc: 'متاهةٌ من الكوفي المربع تُولَّد من حروف العنوان نفسه، والعنوان بخطٍّ كوفيٍّ كبير' },
  zellij: { name: 'زليج', desc: 'فسيفساء نجومٍ ملوّنةٍ متعاشقة في أعلى الغلاف، على هيئة زليج المغرب' },
  sarlawh: { name: 'سرلوح', desc: 'ورقٌ عاجيٌّ بسرلوحٍ مذهّب وجدولٍ بخطوطٍ حمراء وزرقاء وذهبية، كافتتاحية المخطوط' },
  hibr: { name: 'حبر', desc: 'أسودٌ خالص وتحميرٌ أحمر واحد، على هيئة الطبعات العلمية القديمة' },
  musnad: { name: 'مسند', desc: 'نقشٌ بخط المسند يكتب عنوان الكتاب ومؤلفه بحروف سبأ على حجرٍ أو برونز، وتحته العنوان بالكوفي الهندسي وإفريز معابد مأرب' },
  sanaa: { name: 'صنعاء', desc: 'آجرٌّ بنّيٌّ تشقّه أفاريز الجصّ البيضاء، وقمريةٌ من زجاجٍ ملوّن فوق نافذة العنوان، على هيئة بيوت صنعاء القديمة' },
};

// الألوان: لكل عائلةٍ تنويعاتٌ مختارة (يُختار منها بالعنوان أو بالرقم)
const PALETTES = {
  tajlid: [
    { ground: '#5a1d1a', deep: '#3f1311', gold: '#c9a253', ink: '#f3e6c8' }, // عقيقي
    { ground: '#1d2d4f', deep: '#121d35', gold: '#c8a658', ink: '#efe3c4' }, // لازوردي
    { ground: '#2f3d24', deep: '#1f2918', gold: '#c4a35c', ink: '#efe6cc' }, // زيتي
    { ground: '#3b2a1e', deep: '#271b12', gold: '#c99f55', ink: '#f2e4c6' }, // بنّي الجلد
  ],
  girih: [
    { ground: '#eef0ea', line: '#1f4f6b', fill: '#d9e2df', band: '#1f4f6b', ink: '#ffffff', text: '#173a50' },
    { ground: '#16343a', line: '#c7a75e', fill: '#1d434a', band: '#c7a75e', ink: '#16343a', text: '#f1e9d2' },
    { ground: '#f2ece2', line: '#7a2e2a', fill: '#ead9c9', band: '#7a2e2a', ink: '#f7efe3', text: '#4f1d1a' },
    { ground: '#23203a', line: '#9c8bd0', fill: '#2c2848', band: '#e3c46d', ink: '#23203a', text: '#ece6ff' },
  ],
  kufi: [
    { ground: '#0f4c3a', maze: '#15624b', title: '#e9c46a', text: '#e8efe9' },
    { ground: '#f4f1e8', maze: '#e3dccb', title: '#8a1c1c', text: '#2a2a2a' },
    { ground: '#141414', maze: '#222222', title: '#d98e2e', text: '#ebe6dc' },
    { ground: '#273c75', maze: '#2f4889', title: '#f2f2f2', text: '#dfe6f7' },
  ],
  zellij: [
    { ground: '#f6f3ec', a: '#1b4e8c', b: '#167a5b', c: '#c58b2b', d: '#a0302a', text: '#1b2a3a' },
    { ground: '#f3efe6', a: '#0f5e6e', b: '#c4502f', c: '#e1b04a', d: '#2b2b2b', text: '#1d2b2f' },
    { ground: '#17242b', a: '#2b7a9b', b: '#3c9a6e', c: '#e0b04c', d: '#efe9dc', text: '#efe9dc' },
  ],
  sarlawh: [
    { paper: '#f1e7d0', gold: '#b88a2e', lapis: '#1f3f7a', red: '#a3281f', ink: '#2a1d14' },
    { paper: '#eee6d6', gold: '#b38b3a', lapis: '#16595a', red: '#8f2a22', ink: '#241a12' },
  ],
  sanaa: [
    { brick: '#6e3d26', deep: '#4f2a19', gypsum: '#f4efe6', glass: ['#b8312f', '#2f5d9e', '#2e8b57', '#e0a526'], text: '#4f2a19' },
    { brick: '#2a2f4a', deep: '#1c2035', gypsum: '#f1ede4', glass: ['#c0392b', '#e1a730', '#3d8d63', '#5aa0d6'], text: '#1c2035' },
    { brick: '#8a4b2c', deep: '#663520', gypsum: '#f6f0e4', glass: ['#9e2a2b', '#1f6f8b', '#d9a441', '#58875a'], text: '#663520' },
  ],
  musnad: [
    { ground: '#d9cbad', plate: '#cdbd9b', carve: '#7d2f1e', bar: '#b7a37c', title: '#3a2817', text: '#3a2817', name: 'حجر' },
    { ground: '#3d2b19', plate: '#4a3520', carve: '#d4ad61', bar: '#6b4f2f', title: '#e2c27c', text: '#eadbbd', name: 'برونز' },
    { ground: '#262523', plate: '#2f2e2b', carve: '#e4d9c6', bar: '#46443f', title: '#e4d9c6', text: '#cfc5b3', name: 'بازلت' },
  ],
  hibr: [
    { paper: '#ffffff', ink: '#111111', red: '#a3201b' },
    { paper: '#f7f5f0', ink: '#141414', red: '#8c1d18' },
  ],
};

/* ------------------------------------------------------------ أدوات */
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
/** بذرةٌ ثابتة من نص (FNV-1a) ومولّدٌ عشوائيٌّ منها: الغلاف نفسه لكل كتابٍ في كل مرة */
export function seedOf(s) {
  let h = 2166136261;
  for (const ch of String(s || '')) {
    h ^= ch.codePointAt(0);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}
function rng(seed) {
  let a = seed >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const f2 = (n) => +n.toFixed(2);

/** سماكة الكعب (مم): نصف عدد الصفحات أوراقاً × سماكة الورقة بوزنها، وزيادةٌ للغلاف نفسه */
export function spineWidth(pages, paperGsm = 70) {
  const perLeaf = { 60: 0.078, 70: 0.09, 80: 0.1, 90: 0.112, 100: 0.125, 115: 0.135 }[paperGsm] || paperGsm * 0.00125;
  return f2(Math.max(3, Math.ceil(Math.max(2, pages) / 2) * perLeaf + 0.6));
}

/** نجمةٌ بعدد رؤوس n حول (cx,cy): نصفا قطرٍ خارجيٌّ وداخلي، ودورانٌ بالدرجات */
function starPath(cx, cy, n, R, r, rot = 0) {
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const a = ((rot + (i * 180) / n) * Math.PI) / 180;
    const rad = i % 2 ? r : R;
    pts.push(f2(cx + rad * Math.sin(a)) + ',' + f2(cy - rad * Math.cos(a)));
  }
  return 'M' + pts.join('L') + 'Z';
}
/** شكلٌ مفصَّص: قطعٌ ناقص يتموّج محيطه (الترنجة والكوشة) */
function lobed(cx, cy, rx, ry, lobes, depth, a0 = 0, a1 = 360) {
  const pts = [];
  const N = 240;
  const full = a1 - a0 >= 360;
  for (let i = 0; i <= N; i++) {
    const t = a0 + ((a1 - a0) * i) / N;
    const a = (t * Math.PI) / 180;
    const k = 1 - depth * (0.5 - 0.5 * Math.cos(lobes * a));
    pts.push(f2(cx + rx * k * Math.sin(a)) + ',' + f2(cy - ry * k * Math.cos(a)));
  }
  return 'M' + (full ? '' : f2(cx) + ',' + f2(cy) + 'L') + pts.join('L') + 'Z';
}

/* ------------------------------------------------------------ العائلات */
// كل عائلةٍ: (ctx) ← { css, front, back, spine } بمقاس اللوح (w×h مم) والكعب (s مم)، والنصوص من ctx.book

function tajlid(c) {
  const { w, h, P, R, book } = c;
  const m = Math.min(w, h);
  const frame = (W, H) => {
    const o = m * 0.055;
    const i = o + m * 0.022;
    const rule = m * 0.0045;
    const ck = m * 0.2; // الكوشة
    // الكوشة: ربع ترنجةٍ مفصَّص في الزاوية، بخطٍّ داخليٍّ كخط الترنجة
    const corner = (x, y, rot) =>
      `<g transform="translate(${f2(x)} ${f2(y)}) rotate(${rot})"><path d="${lobed(0, 0, ck, ck, 10, 0.12, 90, 180)}" fill="${P.gold}"/>` +
      `<path d="${lobed(0, 0, ck * 0.8, ck * 0.8, 10, 0.12, 90, 180)}" fill="none" stroke="${P.deep}" stroke-width="${f2(m * 0.0035)}"/>` +
      `<circle cx="${f2(ck * 0.3)}" cy="${f2(ck * 0.3)}" r="${f2(ck * 0.07)}" fill="${P.deep}"/></g>`;
    return (
      `<rect x="${o}" y="${o}" width="${f2(W - 2 * o)}" height="${f2(H - 2 * o)}" fill="none" stroke="${P.gold}" stroke-width="${f2(rule * 1.6)}"/>` +
      `<rect x="${f2(i)}" y="${f2(i)}" width="${f2(W - 2 * i)}" height="${f2(H - 2 * i)}" fill="none" stroke="${P.gold}" stroke-width="${f2(rule)}"/>` +
      // شريطٌ من نقاطٍ ذهبية بين الإطارين (أثر الأختام)
      `<rect x="${f2((o + i) / 2)}" y="${f2((o + i) / 2)}" width="${f2(W - o - i)}" height="${f2(H - o - i)}" fill="none" stroke="${P.gold}" stroke-width="${f2(rule * 1.2)}" stroke-dasharray="0 ${f2(m * 0.014)}" stroke-linecap="round"/>` +
      corner(i, i, 0) + corner(W - i, i, 90) + corner(W - i, H - i, 180) + corner(i, H - i, 270)
    );
  };
  const mx = w / 2, my = h * 0.47;
  const rx = w * (0.27 + R() * 0.04), ry = h * (0.25 + R() * 0.04);
  const lobes = 14 + Math.floor(R() * 3) * 2;
  const medal =
    `<path d="${lobed(mx, my, rx * 1.08, ry * 1.08, lobes, 0.07)}" fill="${P.gold}"/>` +
    `<path d="${lobed(mx, my, rx, ry, lobes, 0.07)}" fill="${P.deep}"/>` +
    `<path d="${lobed(mx, my, rx * 0.93, ry * 0.93, lobes, 0.07)}" fill="none" stroke="${P.gold}" stroke-width="${f2(m * 0.003)}"/>` +
    // الذؤابتان: فصّان صغيران فوق الترنجة وتحتها
    `<path d="${lobed(mx, my - ry * 1.16, rx * 0.2, ry * 0.12, 6, 0.15)}" fill="${P.gold}"/>` +
    `<path d="${lobed(mx, my + ry * 1.16, rx * 0.2, ry * 0.12, 6, 0.15)}" fill="${P.gold}"/>`;
  const back = `<path d="${lobed(w / 2, h * 0.5, w * 0.12, h * 0.085, 12, 0.08)}" fill="${P.gold}" opacity="0.9"/>`;
  const svg = (inner) => `<svg class="art" viewBox="0 0 ${f2(w)} ${f2(h)}" preserveAspectRatio="none">${inner}</svg>`;
  return {
    css: `.face{background:${P.ground};color:${P.ink}} .spine{background:${P.deep};color:${P.gold}}
      .tj-title{position:absolute;left:${f2(mx - rx * 0.78)}mm;width:${f2(rx * 1.56)}mm;top:${f2(my - ry * 0.62)}mm;height:${f2(ry * 1.24)}mm;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:${P.gold}}
      .tj-title .t{font-family:'Aref Ruqaa';font-weight:700;line-height:1.55}
      .tj-title .sub{font-family:'Amiri';font-size:4.2mm;margin-top:2mm;color:${P.ink};opacity:.9}
      .tj-auth{position:absolute;left:21%;right:21%;bottom:${f2(h * 0.105)}mm;text-align:center;font-family:'Aref Ruqaa';font-weight:700;color:${P.ink}}
      .tj-auth .ed{font-family:'Amiri';font-weight:400;font-size:3.6mm;opacity:.85;margin-top:1mm}
      .tj-blurb{position:absolute;left:18%;right:18%;top:${f2(h * 0.18)}mm;max-height:${f2(h * 0.22)}mm;font-family:'Amiri';font-size:3.9mm;line-height:1.75;text-align:justify;color:${P.ink}}
      .tj-pub{position:absolute;left:0;right:0;bottom:${f2(h * 0.1)}mm;text-align:center;font-family:'Aref Ruqaa';font-size:4.4mm;color:${P.gold}}
      .spine .band{height:.6mm;background:${P.gold};margin:0 1.2mm}`,
    front:
      svg(frame(w, h) + medal) +
      `<div class="tj-title"><div class="t fit" data-max="15">${esc(book.title)}</div>${book.subtitle ? `<div class="sub">${esc(book.subtitle)}</div>` : ''}${book.vol ? `<div class="sub">${esc(book.vol)}</div>` : ''}</div>` +
      `<div class="tj-auth"><div class="fit1" data-max="6.2">${esc(book.author || '')}</div>${book.editor ? `<div class="ed">${esc(book.editorLabel || 'تحقيق')}: ${esc(book.editor)}</div>` : ''}</div>`,
    back: svg(frame(w, h) + back) + (book.blurb ? `<div class="tj-blurb fit-box">${esc(book.blurb)}</div>` : '') + (book.publisher ? `<div class="tj-pub">${esc(book.publisher)}</div>` : ''),
    spine: spineStack(c, `<div class="band"></div>`),
  };
}

function girih(c) {
  const { w, h, P, R, book } = c;
  const cell = Math.min(w, h) * (0.15 + R() * 0.05);
  const Rr = cell * 0.62;
  const rot = R() < 0.5 ? 0 : 22.5;
  // نجومٌ ثُمانية متشابكة على شبكةٍ مربعة، وكل نجمةٍ خطوطٌ ممتدة فتتعاشق مع جاراتها
  const tile = (W, H, ox) => {
    let d = '';
    let fills = '';
    for (let y = -cell; y <= H + cell; y += cell) {
      for (let x = -cell + (ox % cell); x <= W + cell; x += cell) {
        d += starPath(x, y, 8, Rr, Rr * 0.41, rot);
        fills += `<path d="${starPath(x, y, 8, Rr * 0.42, Rr * 0.27, rot)}"/>`;
      }
    }
    return `<g fill="${P.fill}">${fills}</g><path d="${d}" fill="none" stroke="${P.line}" stroke-width="${f2(cell * 0.035)}" stroke-linejoin="round"/>`;
  };
  const bandY = h * (0.36 + R() * 0.08);
  const bandH = h * 0.27;
  return {
    css: `.face{background:${P.ground};color:${P.text}} .spine{background:${P.band};color:${P.ink}}
      .gh-band{position:absolute;left:0;right:0;top:${f2(bandY)}mm;height:${f2(bandH)}mm;background:${P.band};display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0 9%;text-align:center;color:${P.ink}}
      .gh-band::before,.gh-band::after{content:'';position:absolute;left:0;right:0;height:.8mm;background:${P.band}}
      .gh-band::before{top:-2.2mm} .gh-band::after{bottom:-2.2mm}
      .gh-band .t{font-family:'Amiri';font-weight:700;line-height:1.3}
      .gh-band .sub{font-family:'Amiri';font-size:4.2mm;margin-top:1.5mm;opacity:.92}
      .gh-auth{position:absolute;left:8%;right:8%;bottom:${f2(h * 0.075)}mm;text-align:center;background:${P.ground};padding:3mm 4mm;font-family:'Amiri';font-weight:700;color:${P.text}}
      .gh-auth .ed{font-weight:400;font-size:3.6mm;margin-top:.8mm}
      .gh-blurb{position:absolute;left:10%;right:10%;top:${f2(h * 0.16)}mm;max-height:${f2(h * 0.42)}mm;background:${P.ground};padding:6mm;font-family:'Amiri';font-size:3.9mm;line-height:1.8;text-align:justify;color:${P.text}}
      .gh-pub{position:absolute;left:0;right:0;bottom:${f2(h * 0.09)}mm;text-align:center}
      .gh-pub span{background:${P.band};color:${P.ink};padding:1.5mm 5mm;font-family:'Amiri';font-weight:700;font-size:4.2mm}`,
    front:
      `<svg class="art" viewBox="0 0 ${f2(w)} ${f2(h)}">${tile(w, h, 0)}</svg>` +
      `<div class="gh-band"><div class="t fit" data-max="14">${esc(book.title)}</div>${book.subtitle ? `<div class="sub">${esc(book.subtitle)}</div>` : ''}${book.vol ? `<div class="sub">${esc(book.vol)}</div>` : ''}</div>` +
      `<div class="gh-auth"><div class="fit1" data-max="6">${esc(book.author || '')}</div>${book.editor ? `<div class="ed">${esc(book.editorLabel || 'تحقيق')}: ${esc(book.editor)}</div>` : ''}</div>`,
    back: `<svg class="art" viewBox="0 0 ${f2(w)} ${f2(h)}">${tile(w, h, cell / 2)}</svg>` + (book.blurb ? `<div class="gh-blurb fit-box">${esc(book.blurb)}</div>` : '') + (book.publisher ? `<div class="gh-pub"><span>${esc(book.publisher)}</span></div>` : ''),
    spine: spineStack(c, ''),
  };
}

function kufi(c) {
  const { w, h, P, R, book } = c;
  // متاهةٌ كوفية: شبكة خلايا، وكل حرفٍ من العنوان يحدد اتجاه القطعة في خليته (فلكل عنوانٍ متاهته)
  const n = 14 + Math.floor(R() * 4);
  const u = w / n;
  const rows = Math.ceil(h / u);
  const codes = [...String(book.title || 'ورّاق').replace(/\s+/g, '')].map((ch) => ch.codePointAt(0));
  let d = '';
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < n; i++) {
      const k = codes[(i + j * n) % codes.length] + i * 7 + j * 13;
      const x = i * u, y = j * u, g = u * 0.18;
      switch (k % 4) {
        case 0: d += `M${f2(x + g)},${f2(y + g)}h${f2(u - 2 * g)}v${f2(u - 2 * g)}`; break;
        case 1: d += `M${f2(x + g)},${f2(y + u - g)}v${f2(-(u - 2 * g))}h${f2(u - 2 * g)}`; break;
        case 2: d += `M${f2(x + u - g)},${f2(y + g)}v${f2(u - 2 * g)}h${f2(-(u - 2 * g))}`; break;
        default: d += `M${f2(x + g)},${f2(y + u / 2)}h${f2(u - 2 * g)}`;
      }
    }
  }
  const maze = (op) => `<svg class="art" viewBox="0 0 ${f2(w)} ${f2(h)}"><path d="${d}" fill="none" stroke="${P.maze}" stroke-width="${f2(u * 0.2)}" stroke-linecap="square" opacity="${op}"/></svg>`;
  return {
    css: `.face{background:${P.ground};color:${P.text}} .spine{background:${P.ground};color:${P.title}}
      .kf-title{position:absolute;right:9%;left:9%;top:${f2(h * 0.14)}mm;height:${f2(h * 0.5)}mm;display:flex;flex-direction:column;justify-content:flex-start;text-align:right;color:${P.title}}
      .kf-title .t{font-family:'Reem Kufi';font-weight:700;line-height:1.12}
      .kf-title .sub{font-family:'Reem Kufi';font-weight:400;font-size:4.6mm;margin-top:3mm;color:${P.text}}
      .kf-rule{position:absolute;right:9%;width:22%;bottom:${f2(h * 0.24)}mm;height:1.6mm;background:${P.title}}
      .kf-auth{position:absolute;right:9%;left:9%;bottom:${f2(h * 0.1)}mm;text-align:right;font-family:'Reem Kufi';font-weight:500;color:${P.text}}
      .kf-auth .ed{font-weight:400;font-size:3.6mm;margin-top:1mm;opacity:.85}
      .kf-blurb{position:absolute;right:12%;left:12%;top:${f2(h * 0.15)}mm;max-height:${f2(h * 0.45)}mm;font-family:'Amiri';font-size:4mm;line-height:1.85;text-align:justify;color:${P.text}}
      .kf-pub{position:absolute;right:12%;bottom:${f2(h * 0.09)}mm;font-family:'Reem Kufi';font-size:4.4mm;color:${P.title}}`,
    front:
      maze(0.9) +
      `<div class="kf-title"><div class="t fit" data-max="22">${esc(book.title)}</div>${book.subtitle ? `<div class="sub">${esc(book.subtitle)}</div>` : ''}${book.vol ? `<div class="sub">${esc(book.vol)}</div>` : ''}</div>` +
      `<div class="kf-rule"></div><div class="kf-auth"><div class="fit1" data-max="6.5">${esc(book.author || '')}</div>${book.editor ? `<div class="ed">${esc(book.editorLabel || 'تحقيق')}: ${esc(book.editor)}</div>` : ''}</div>`,
    back: maze(0.45) + (book.blurb ? `<div class="kf-blurb fit-box">${esc(book.blurb)}</div>` : '') + (book.publisher ? `<div class="kf-pub">${esc(book.publisher)}</div>` : ''),
    spine: spineStack(c, ''),
  };
}

function zellij(c) {
  const { w, h, P, R, book } = c;
  const cell = w / (5 + Math.floor(R() * 3));
  const colors = [P.a, P.b, P.c, P.d];
  const top = h * (0.4 + R() * 0.08);
  const mosaic = (W, H, shift) => {
    let g = '';
    for (let y = 0, j = 0; y < H + cell; y += cell, j++) {
      for (let x = 0, i = 0; x < W + cell; x += cell, i++) {
        const col = colors[(i + j * 2 + shift) % colors.length];
        g += `<path d="${starPath(x, y, 8, cell * 0.5, cell * 0.36, 22.5)}" fill="${col}"/>`;
        g += `<path d="${starPath(x, y, 8, cell * 0.22, cell * 0.15, 22.5)}" fill="${P.ground}"/>`;
        g += `<path d="${starPath(x + cell / 2, y + cell / 2, 4, cell * 0.2, cell * 0.08, 45)}" fill="${colors[(i + j + shift + 1) % colors.length]}"/>`;
      }
    }
    return g;
  };
  return {
    css: `.face{background:${P.ground};color:${P.text}} .spine{background:${P.a};color:${P.ground}}
      .zl-art{position:absolute;left:0;right:0;top:0;height:${f2(top)}mm;overflow:hidden}
      .zl-art svg{width:100%;height:100%}
      .zl-edge{position:absolute;left:0;right:0;top:${f2(top)}mm;height:1.6mm;background:${P.text}}
      .zl-title{position:absolute;left:9%;right:9%;top:${f2(top + h * 0.06)}mm;height:${f2(h * 0.3)}mm;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
      .zl-title .t{font-family:'El Messiri';font-weight:700;line-height:1.25;color:${P.text}}
      .zl-title .sub{font-family:'El Messiri';font-size:4.4mm;margin-top:2mm;color:${P.d}}
      .zl-auth{position:absolute;left:9%;right:9%;bottom:${f2(h * 0.07)}mm;text-align:center;font-family:'El Messiri';font-weight:600}
      .zl-auth .ed{font-weight:400;font-size:3.6mm;margin-top:1mm}
      .zl-blurb{position:absolute;left:12%;right:12%;top:${f2(top + h * 0.06)}mm;max-height:${f2(h * 0.32)}mm;font-family:'Amiri';font-size:3.9mm;line-height:1.8;text-align:justify}
      .zl-pub{position:absolute;left:0;right:0;bottom:${f2(h * 0.08)}mm;text-align:center;font-family:'El Messiri';font-weight:600;font-size:4.4mm;color:${P.a}}`,
    front:
      `<div class="zl-art"><svg viewBox="0 0 ${f2(w)} ${f2(top)}" preserveAspectRatio="xMidYMid slice">${mosaic(w, top, 0)}</svg></div><div class="zl-edge"></div>` +
      `<div class="zl-title"><div class="t fit" data-max="15">${esc(book.title)}</div>${book.subtitle ? `<div class="sub">${esc(book.subtitle)}</div>` : ''}${book.vol ? `<div class="sub">${esc(book.vol)}</div>` : ''}</div>` +
      `<div class="zl-auth"><div class="fit1" data-max="6">${esc(book.author || '')}</div>${book.editor ? `<div class="ed">${esc(book.editorLabel || 'تحقيق')}: ${esc(book.editor)}</div>` : ''}</div>`,
    back: `<div class="zl-art"><svg viewBox="0 0 ${f2(w)} ${f2(top)}" preserveAspectRatio="xMidYMid slice">${mosaic(w, top, 2)}</svg></div><div class="zl-edge"></div>` + (book.blurb ? `<div class="zl-blurb fit-box">${esc(book.blurb)}</div>` : '') + (book.publisher ? `<div class="zl-pub">${esc(book.publisher)}</div>` : ''),
    spine: spineStack(c, ''),
  };
}

function sarlawh(c) {
  const { w, h, P, R, book } = c;
  const fx = w * 0.09, fy = h * 0.07;
  const fw = w - 2 * fx, fh = h - 2 * fy;
  // الجدول: خطوطٌ متوازية حول النص (أحمر، ذهبي عريض، أزرق) كما في المخطوطات
  const jadwal = `<rect x="${f2(fx)}" y="${f2(fy)}" width="${f2(fw)}" height="${f2(fh)}" fill="none" stroke="${P.red}" stroke-width="0.35"/>` +
    `<rect x="${f2(fx + 1.2)}" y="${f2(fy + 1.2)}" width="${f2(fw - 2.4)}" height="${f2(fh - 2.4)}" fill="none" stroke="${P.gold}" stroke-width="1.1"/>` +
    `<rect x="${f2(fx + 2.6)}" y="${f2(fy + 2.6)}" width="${f2(fw - 5.2)}" height="${f2(fh - 5.2)}" fill="none" stroke="${P.lapis}" stroke-width="0.3"/>`;
  // السرلوح: لوحٌ مذهّبٌ أعلى الجدول، في وسطه خرطوشٌ لازوردي، وعلى جانبيه فصوصٌ وأوراق
  const sy = fy + 4, sh = h * 0.2, sx = fx + 4, sw = fw - 8;
  let leaves = '';
  const nL = 7 + Math.floor(R() * 4);
  for (let i = 0; i < nL; i++) {
    const x = sx + sw * ((i + 0.5) / nL);
    leaves += `<path d="${lobed(x, sy + sh * 0.18, sw / nL / 2.6, sh * 0.13, 6, 0.25)}" fill="${P.lapis}" opacity="0.85"/>`;
    leaves += `<path d="${lobed(x, sy + sh * 0.82, sw / nL / 2.6, sh * 0.13, 6, 0.25)}" fill="${P.lapis}" opacity="0.85"/>`;
  }
  const cart = `<path d="${lobed(w / 2, sy + sh / 2, sw * 0.36, sh * 0.27, 8, 0.12)}" fill="${P.lapis}"/>` + `<path d="${lobed(w / 2, sy + sh / 2, sw * 0.34, sh * 0.24, 8, 0.12)}" fill="none" stroke="${P.gold}" stroke-width="0.4"/>`;
  // تاجٌ فوق السرلوح (شُرفاتٌ مذهّبة)
  let crown = '';
  for (let i = 0; i < 9; i++) crown += `<path d="${lobed(sx + sw * ((i + 0.5) / 9), sy - 0.2, sw / 30, 2.8, 4, 0.3, -90, 90)}" fill="${P.gold}"/>`;
  const head = `<rect x="${f2(sx)}" y="${f2(sy)}" width="${f2(sw)}" height="${f2(sh)}" fill="${P.gold}"/>` + leaves + cart + crown;
  const svg = (inner) => `<svg class="art" viewBox="0 0 ${f2(w)} ${f2(h)}">${inner}</svg>`;
  return {
    css: `.face{background:${P.paper};color:${P.ink}} .spine{background:${P.lapis};color:${P.gold}}
      .sl-cart{position:absolute;left:${f2(w / 2 - sw * 0.3)}mm;width:${f2(sw * 0.6)}mm;top:${f2(sy + sh * 0.3)}mm;height:${f2(sh * 0.4)}mm;display:flex;align-items:center;justify-content:center;text-align:center;font-family:'Aref Ruqaa';font-weight:700;color:${P.gold}}
      .sl-title{position:absolute;left:${f2(fx + 8)}mm;right:${f2(fx + 8)}mm;top:${f2(sy + sh + h * 0.08)}mm;height:${f2(h * 0.3)}mm;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
      .sl-title .t{font-family:'Amiri';font-weight:700;line-height:1.35;color:${P.ink}}
      .sl-title .sub{font-family:'Amiri';font-size:4.4mm;margin-top:2mm;color:${P.red}}
      .sl-auth{position:absolute;left:${f2(fx + 8)}mm;right:${f2(fx + 8)}mm;bottom:${f2(fy + h * 0.07)}mm;text-align:center;font-family:'Aref Ruqaa';font-weight:700}
      .sl-auth .lb{font-family:'Amiri';font-weight:400;font-size:3.6mm;color:${P.red}}
      .sl-auth .ed{font-family:'Amiri';font-weight:400;font-size:3.7mm;margin-top:1.5mm}
      .sl-blurb{position:absolute;left:${f2(fx + 9)}mm;right:${f2(fx + 9)}mm;top:${f2(sy + sh + 8)}mm;max-height:${f2(h * 0.38)}mm;font-family:'Amiri';font-size:3.9mm;line-height:1.85;text-align:justify}
      .sl-pub{position:absolute;left:0;right:0;bottom:${f2(fy + 8)}mm;text-align:center;font-family:'Aref Ruqaa';font-size:4.4mm;color:${P.red}}`,
    front:
      svg(jadwal + head) +
      `<div class="sl-cart"><span class="fit1" data-max="6.5">${esc(book.vol || 'بسم الله الرحمن الرحيم')}</span></div>` +
      `<div class="sl-title"><div class="t fit" data-max="14">${esc(book.title)}</div>${book.subtitle ? `<div class="sub">${esc(book.subtitle)}</div>` : ''}</div>` +
      `<div class="sl-auth"><div class="lb">${esc(book.authorLabel || 'تأليف')}</div><div class="fit1" data-max="6.4">${esc(book.author || '')}</div>${book.editor ? `<div class="ed">${esc(book.editorLabel || 'تحقيق')}: ${esc(book.editor)}</div>` : ''}</div>`,
    back: svg(jadwal + head) + (book.blurb ? `<div class="sl-blurb fit-box">${esc(book.blurb)}</div>` : '') + (book.publisher ? `<div class="sl-pub">${esc(book.publisher)}</div>` : ''),
    spine: spineStack(c, ''),
  };
}

function hibr(c) {
  const { h, P, book } = c;
  return {
    css: `.face{background:${P.paper};color:${P.ink}} .spine{background:${P.paper};color:${P.ink};border-left:.25mm solid ${P.ink};border-right:.25mm solid ${P.ink}}
      .hb-mark{position:absolute;right:11%;top:${f2(h * 0.12)}mm;width:9mm;height:9mm;background:${P.red}}
      .hb-title{position:absolute;right:11%;left:11%;top:${f2(h * 0.2)}mm;height:${f2(h * 0.36)}mm;display:flex;flex-direction:column;justify-content:flex-start;text-align:right}
      .hb-title .t{font-family:'Amiri';font-weight:700;line-height:1.3}
      .hb-title .sub{font-family:'Amiri';font-size:4.6mm;margin-top:3mm}
      .hb-title .vol{font-family:'Amiri';font-size:4.6mm;margin-top:2mm;color:${P.red}}
      .hb-rule{position:absolute;right:11%;left:11%;top:${f2(h * 0.62)}mm;border-top:.3mm solid ${P.ink}}
      .hb-auth{position:absolute;right:11%;left:11%;top:${f2(h * 0.65)}mm;text-align:right;font-family:'Amiri';font-weight:700}
      .hb-auth .ed{font-weight:400;font-size:3.8mm;margin-top:1.5mm}
      .hb-pub{position:absolute;right:11%;bottom:${f2(h * 0.08)}mm;font-family:'Amiri';font-size:4mm}
      .hb-blurb{position:absolute;right:13%;left:13%;top:${f2(h * 0.14)}mm;max-height:${f2(h * 0.5)}mm;font-family:'Amiri';font-size:4mm;line-height:1.85;text-align:justify}`,
    front:
      `<div class="hb-mark"></div><div class="hb-title"><div class="t fit" data-max="17">${esc(book.title)}</div>${book.subtitle ? `<div class="sub">${esc(book.subtitle)}</div>` : ''}${book.vol ? `<div class="vol">${esc(book.vol)}</div>` : ''}</div>` +
      `<div class="hb-rule"></div><div class="hb-auth"><div class="fit1" data-max="6.2">${esc(book.author || '')}</div>${book.editor ? `<div class="ed">${esc(book.editorLabel || 'تحقيق')}: ${esc(book.editor)}</div>` : ''}</div>` +
      (book.publisher ? `<div class="hb-pub">${esc(book.publisher)}</div>` : ''),
    back: (book.blurb ? `<div class="hb-blurb fit-box">${esc(book.blurb)}</div>` : '') + (book.publisher ? `<div class="hb-pub">${esc(book.publisher)}</div>` : ''),
    spine: spineStack(c, ''),
  };
}

function sanaa(c) {
  const { w, h, P, R, book } = c;
  // إفريزٌ من الجصّ: خطّان، وبينهما مثلثاتٌ متقابلة (المسنّنات)، وصفٌّ من النقاط — بين أدوار البيت
  const frieze = (y, bh) => {
    const n = Math.max(8, Math.round(w / (bh * 0.9)));
    const u = w / n;
    let tri = '';
    for (let i = 0; i < n; i++) {
      const x = i * u;
      tri += `M${f2(x)},${f2(y + bh * 0.28)}L${f2(x + u / 2)},${f2(y + bh * 0.62)}L${f2(x + u)},${f2(y + bh * 0.28)}Z`;
      tri += `M${f2(x + u / 2)},${f2(y + bh * 0.72)}L${f2(x + u)},${f2(y + bh * 0.95)}L${f2(x)},${f2(y + bh * 0.95)}Z`;
    }
    let dots = '';
    for (let i = 0; i < n * 2; i++) dots += `<circle cx="${f2((i + 0.5) * (u / 2))}" cy="${f2(y + bh * 0.12)}" r="${f2(bh * 0.05)}"/>`;
    return `<g fill="${P.gypsum}"><rect x="0" y="${f2(y)}" width="${f2(w)}" height="${f2(bh * 0.04)}"/><rect x="0" y="${f2(y + bh * 0.22)}" width="${f2(w)}" height="${f2(bh * 0.04)}"/><path d="${tri}"/>${dots}</g>`;
  };
  // القمرية: نصف دائرةٍ من زجاجٍ ملوّن في إطارٍ من الجصّ، حلقةٌ خارجية من بتلاتٍ وحلقةٌ داخلية ونصف قرصٍ في مركزها
  const cx = w / 2, base = h * 0.43, r = w * (0.3 + R() * 0.03);
  const wedge = (r0, r1, a0, a1, fill) => {
    const p = (rad, a) => `${f2(cx + rad * Math.cos(a))},${f2(base - rad * Math.sin(a))}`;
    return `<path d="M${p(r0, a0)}L${p(r1, a0)}A${f2(r1)},${f2(r1)} 0 0 0 ${p(r1, a1)}L${p(r0, a1)}A${f2(r0)},${f2(r0)} 0 0 1 ${p(r0, a0)}Z" fill="${fill}"/>`;
  };
  const G = P.glass;
  let glass = '';
  const nOut = 9 + Math.floor(R() * 3) * 2;
  for (let i = 0; i < nOut; i++) glass += wedge(r * 0.62, r * 0.97, (Math.PI * i) / nOut, (Math.PI * (i + 1)) / nOut, G[i % G.length]);
  const nIn = 5;
  for (let i = 0; i < nIn; i++) glass += wedge(r * 0.3, r * 0.6, (Math.PI * i) / nIn, (Math.PI * (i + 1)) / nIn, G[(i + 2) % G.length]);
  glass += wedge(0, r * 0.28, 0, Math.PI, G[1]);
  // خطوط الجصّ بين الزجاج (أشعةٌ وأقواس)
  let lead = `<path d="M${f2(cx - r)},${f2(base)}A${f2(r)},${f2(r)} 0 0 1 ${f2(cx + r)},${f2(base)}" fill="none" stroke="${P.gypsum}" stroke-width="${f2(r * 0.07)}"/>`;
  for (const rad of [r * 0.61, r * 0.29]) lead += `<path d="M${f2(cx - rad)},${f2(base)}A${f2(rad)},${f2(rad)} 0 0 1 ${f2(cx + rad)},${f2(base)}" fill="none" stroke="${P.gypsum}" stroke-width="${f2(r * 0.025)}"/>`;
  for (let i = 1; i < nOut; i++) {
    const a = (Math.PI * i) / nOut;
    lead += `<line x1="${f2(cx + r * 0.61 * Math.cos(a))}" y1="${f2(base - r * 0.61 * Math.sin(a))}" x2="${f2(cx + r * 0.97 * Math.cos(a))}" y2="${f2(base - r * 0.97 * Math.sin(a))}" stroke="${P.gypsum}" stroke-width="${f2(r * 0.02)}"/>`;
  }
  for (let i = 1; i < nIn; i++) {
    const a = (Math.PI * i) / nIn;
    lead += `<line x1="${f2(cx + r * 0.29 * Math.cos(a))}" y1="${f2(base - r * 0.29 * Math.sin(a))}" x2="${f2(cx + r * 0.61 * Math.cos(a))}" y2="${f2(base - r * 0.61 * Math.sin(a))}" stroke="${P.gypsum}" stroke-width="${f2(r * 0.02)}"/>`;
  }
  // نافذة العنوان: لوحٌ أبيض بإطارٍ من الجصّ تحت القمرية
  const winTop = base + r * 0.06, winH = h * 0.27, winX = cx - r * 1.04, winW = r * 2.08;
  const win = `<rect x="${f2(winX)}" y="${f2(winTop)}" width="${f2(winW)}" height="${f2(winH)}" fill="${P.gypsum}"/>` +
    `<rect x="${f2(winX + r * 0.06)}" y="${f2(winTop + r * 0.06)}" width="${f2(winW - r * 0.12)}" height="${f2(winH - r * 0.12)}" fill="none" stroke="${P.brick}" stroke-width="${f2(r * 0.012)}"/>`;
  const fh = h * 0.055;
  const svgF = `<svg class="art" viewBox="0 0 ${f2(w)} ${f2(h)}" preserveAspectRatio="none"><rect width="${f2(w)}" height="${f2(h)}" fill="${P.brick}"/>${frieze(h * 0.06, fh)}${glass}${lead}${win}${frieze(h * 0.86, fh)}</svg>`;
  const svgB = `<svg class="art" viewBox="0 0 ${f2(w)} ${f2(h)}" preserveAspectRatio="none"><rect width="${f2(w)}" height="${f2(h)}" fill="${P.brick}"/>${frieze(h * 0.06, fh)}${frieze(h * 0.86, fh)}</svg>`;
  return {
    css: `.face{background:${P.brick};color:${P.gypsum}} .spine{background:${P.deep};color:${P.gypsum}}
      .sn-title{position:absolute;left:${f2(winX + r * 0.12)}mm;width:${f2(winW - r * 0.24)}mm;top:${f2(winTop + r * 0.1)}mm;height:${f2(winH - r * 0.2)}mm;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:${P.text}}
      .sn-title .t{font-family:'Rakkas';line-height:1.3}
      .sn-title .sub{font-family:'Amiri';font-weight:700;font-size:4.2mm;margin-top:1.5mm;color:${P.glass[0]}}
      .sn-auth{position:absolute;left:10%;right:10%;top:${f2(winTop + winH + h * 0.035)}mm;text-align:center;font-family:'Amiri';font-weight:700}
      .sn-auth .ed{font-weight:400;font-size:3.6mm;margin-top:1mm;opacity:.9}
      .sn-blurb{position:absolute;left:13%;right:13%;top:${f2(h * 0.2)}mm;max-height:${f2(h * 0.5)}mm;background:${P.gypsum};color:${P.text};padding:6mm;font-family:'Amiri';font-size:3.9mm;line-height:1.85;text-align:justify}
      .sn-pub{position:absolute;left:0;right:0;bottom:${f2(h * 0.17)}mm;text-align:center;font-family:'Rakkas';font-size:5mm}
      .spine .sp-dot{background:${P.glass[0]}}
      .back .barcode{bottom:${f2(h * 0.145 + 3)}mm}`,
    front:
      svgF +
      `<div class="sn-title"><div class="t fit" data-max="13">${esc(book.title)}</div>${book.subtitle ? `<div class="sub">${esc(book.subtitle)}</div>` : ''}${book.vol ? `<div class="sub">${esc(book.vol)}</div>` : ''}</div>` +
      `<div class="sn-auth"><div class="fit1" data-max="6">${esc(book.author || '')}</div>${book.editor ? `<div class="ed">${esc(book.editorLabel || 'تحقيق')}: ${esc(book.editor)}</div>` : ''}</div>`,
    back: svgB + (book.blurb ? `<div class="sn-blurb fit-box">${esc(book.blurb)}</div>` : '') + (book.publisher ? `<div class="sn-pub">${esc(book.publisher)}</div>` : ''),
    spine: spineStack(c, ''),
  };
}

// العربية بحروف المسند (العربية الجنوبية القديمة)، حرفاً بحرف؛ وما لا يقابله حرفٌ يسقط
const MUSNAD = { ه: 0x10a60, ل: 0x10a61, ح: 0x10a62, م: 0x10a63, ق: 0x10a64, و: 0x10a65, ش: 0x10a66, ر: 0x10a67, ب: 0x10a68, ت: 0x10a69, س: 0x10a6a, ك: 0x10a6b, ن: 0x10a6c, خ: 0x10a6d, ص: 0x10a6e, ف: 0x10a70, ا: 0x10a71, ع: 0x10a72, ض: 0x10a73, ج: 0x10a74, د: 0x10a75, غ: 0x10a76, ط: 0x10a77, ز: 0x10a78, ذ: 0x10a79, ي: 0x10a7a, ث: 0x10a7b, ظ: 0x10a7c };
export function toMusnad(text) {
  return String(text || '')
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآٱء]/g, 'ا')
    .replace(/ؤ/g, 'و')
    .replace(/[ئى]/g, 'ي')
    .replace(/ة/g, 'ت')
    .split(/\s+/)
    .map((w) => [...w].map((ch) => (MUSNAD[ch] ? String.fromCodePoint(MUSNAD[ch]) : '')).join(''))
    .filter(Boolean);
}

function musnad(c) {
  const { w, h, P, R, book } = c;
  // النقش: كلمات العنوان والمؤلف بالمسند، تتكرر حتى تملأ الأسطر، وبين الكلمات الخطّ القائم كما في نقوش سبأ
  const words = [...toMusnad(book.title), ...toMusnad(book.author || '')];
  const nLines = 5 + Math.floor(R() * 2);
  // كل سطرٍ نحو ستة عشر حرفاً (بكلماتٍ كاملة)، فلا يزدحم ولا يفرغ
  const len = (x) => [...x].length;
  const lines = [];
  let k = Math.floor(R() * Math.max(1, words.length));
  for (let i = 0; i < nLines && words.length; i++) {
    const ws = [words[k++ % words.length]];
    let n = len(ws[0]);
    while (n + len(words[k % words.length]) <= 17 && ws.length < 5) {
      n += len(words[k % words.length]);
      ws.push(words[k++ % words.length]);
    }
    lines.push(ws.map((x) => `<span class="mw">${x}</span>`).join('<span class="md"></span>'));
  }
  const insTop = h * 0.08, insH = h * (0.4 + R() * 0.04);
  // إفريز معابد مأرب: ألواحٌ غائرة متدرّجة (النوافذ الصمّاء)
  const fr = (y, fh) => {
    const n = Math.round(w / (fh * 0.55));
    const u = w / n;
    let g = '';
    for (let i = 0; i < n; i++) {
      const x = i * u;
      g += `<rect x="${f2(x + u * 0.12)}" y="${f2(y)}" width="${f2(u * 0.76)}" height="${f2(fh)}" fill="${P.bar}"/>`;
      g += `<rect x="${f2(x + u * 0.3)}" y="${f2(y + fh * 0.18)}" width="${f2(u * 0.4)}" height="${f2(fh * 0.64)}" fill="${P.ground}"/>`;
      g += `<rect x="${f2(x + u * 0.42)}" y="${f2(y + fh * 0.32)}" width="${f2(u * 0.16)}" height="${f2(fh * 0.36)}" fill="${P.bar}"/>`;
    }
    return g;
  };
  const fh = h * 0.05;
  const art = (withPlate) =>
    `<svg class="art" viewBox="0 0 ${f2(w)} ${f2(h)}" preserveAspectRatio="none"><rect width="${f2(w)}" height="${f2(h)}" fill="${P.ground}"/>` +
    (withPlate ? `<rect x="${f2(w * 0.07)}" y="${f2(insTop)}" width="${f2(w * 0.86)}" height="${f2(insH)}" fill="${P.plate}" stroke="${P.bar}" stroke-width="${f2(w * 0.012)}"/>` : '') +
    fr(h * 0.875, fh) + `</svg>`;
  return {
    css: `.face{background:${P.ground};color:${P.text}} .spine{background:${P.plate};color:${P.carve}}
      .ms-ins{position:absolute;left:${f2(w * 0.11)}mm;right:${f2(w * 0.11)}mm;top:${f2(insTop + h * 0.025)}mm;height:${f2(insH - h * 0.05)}mm;display:flex;flex-direction:column;justify-content:space-between;direction:rtl}
      .ms-ins .ml{display:flex;justify-content:center;align-items:center;white-space:nowrap;font-family:'Noto Sans Old South Arabian';color:${P.carve};font-size:${f2(insH / nLines * 0.5)}mm;line-height:1;padding-bottom:${f2(insH / nLines * 0.12)}mm;border-bottom:${f2(w * 0.006)}mm solid ${P.bar}}
      .ms-ins .ml:last-child{border-bottom:0}
      .ms-ins .md{display:inline-block;flex:none;margin:0 ${f2(w * 0.012)}mm;width:${f2(w * 0.006)}mm;height:${f2(insH / nLines * 0.42)}mm;background:${P.carve};opacity:.75}
      .ms-title{position:absolute;left:9%;right:9%;top:${f2(insTop + insH + h * 0.05)}mm;height:${f2(h * 0.2)}mm;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
      .ms-title .t{font-family:'Kufam';font-weight:700;line-height:1.3;color:${P.title}}
      .ms-title .sub{font-family:'Amiri';font-size:4.2mm;margin-top:1.5mm}
      .ms-auth{position:absolute;left:9%;right:9%;bottom:${f2(h * 0.17)}mm;text-align:center;font-family:'Amiri';font-weight:700}
      .ms-auth .ed{font-weight:400;font-size:3.6mm;margin-top:1mm;opacity:.9}
      .ms-blurb{position:absolute;left:12%;right:12%;top:${f2(h * 0.12)}mm;max-height:${f2(h * 0.55)}mm;font-family:'Amiri';font-size:3.9mm;line-height:1.85;text-align:justify}
      .ms-pub{position:absolute;left:0;right:0;bottom:${f2(h * 0.16)}mm;text-align:center;font-family:'Kufam';font-weight:600;font-size:4.4mm;color:${P.title}}
      .back .barcode{bottom:${f2(h * 0.145 + 3)}mm}`,
    front:
      art(true) +
      `<div class="ms-ins">${lines.map((l) => `<div class="ml">${l}</div>`).join('')}</div>` +
      `<div class="ms-title"><div class="t fit" data-max="13">${esc(book.title)}</div>${book.subtitle ? `<div class="sub">${esc(book.subtitle)}</div>` : ''}${book.vol ? `<div class="sub">${esc(book.vol)}</div>` : ''}</div>` +
      `<div class="ms-auth"><div class="fit1" data-max="6">${esc(book.author || '')}</div>${book.editor ? `<div class="ed">${esc(book.editorLabel || 'تحقيق')}: ${esc(book.editor)}</div>` : ''}</div>`,
    back: art(false) + (book.blurb ? `<div class="ms-blurb fit-box">${esc(book.blurb)}</div>` : '') + (book.publisher ? `<div class="ms-pub">${esc(book.publisher)}</div>` : ''),
    spine: spineStack(c, ''),
  };
}

/** نصوص الكعب: العنوان، والمؤلف، والمجلد، بخطٍّ يُصغَّر ليسع (والفاصل بينها زخرفة العائلة) */
function spineStack(c, sep) {
  const { book } = c;
  const parts = [`<div class="sp-t fit-sp">${esc(book.title)}</div>`];
  if (book.author) parts.push(`<div class="sp-a fit-sp">${esc(shortName(book.author))}</div>`);
  if (book.vol) parts.push(`<div class="sp-v">${esc(book.vol.replace(/^المجلد\s+/, ''))}</div>`);
  return `<div class="sp-run">${parts.join(sep || '<div class="sp-dot"></div>')}</div>`;
}
/** اسم المؤلف على الكعب: أوله حتى أول فاصلة (بلا الألقاب والتاريخ) */
const shortName = (s) => String(s).split(/[،,(]/)[0].trim().split(/\s+/).slice(0, 5).join(' ');

/** باركود EAN-13 لرقم ISBN (‎١٣ رقماً)، متجهاً */
export function ean13Svg(isbn) {
  const d = String(isbn || '').replace(/\D/g, '');
  if (d.length !== 13) return '';
  const L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'];
  const G = ['0100111', '0110011', '0011011', '0100001', '0011101', '0111001', '0000101', '0010001', '0001001', '0010111'];
  const Rr = ['1110010', '1100110', '1101100', '1000010', '1011100', '1001110', '1010000', '1000100', '1001000', '1110100'];
  const PAR = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'];
  let bits = '101';
  for (let i = 1; i <= 6; i++) bits += (PAR[+d[0]][i - 1] === 'L' ? L : G)[+d[i]];
  bits += '01010';
  for (let i = 7; i <= 12; i++) bits += Rr[+d[i]];
  bits += '101';
  const mw = 0.33;
  let rects = '';
  [...bits].forEach((b, i) => {
    if (b === '1') rects += `<rect x="${f2(3 + i * mw)}" y="1" width="${mw}" height="${[0, 1, 2, 45, 46, 47, 48, 49, 92, 93, 94].includes(i) ? 22 : 19.5}"/>`;
  });
  const W = 3 + bits.length * mw + 3;
  return `<svg viewBox="0 0 ${f2(W)} 27" width="${f2(W)}mm" height="27mm"><rect width="100%" height="100%" fill="#fff"/><g fill="#000">${rects}</g><text x="${f2(W / 2)}" y="26" font-size="2.6" text-anchor="middle" font-family="Amiri">${d.replace(/^(\d{3})(\d)(\d{4})(\d{4})(\d)$/, '$1-$2-$3-$4-$5')}</text></svg>`;
}

const FAMILIES = { tajlid, girih, kufi, zellij, sarlawh, hibr, sanaa, musnad };

/** العائلة المناسبة إن لم تُختر: بحسب أسلوب الكتاب ثم بالعنوان */
export function pickDesign(book, styleId = '') {
  if (styleId === 'hibr' || styleId === 'r-academic') return 'hibr';
  const map = { mothhab: 'tajlid', zomorrodi: 'tajlid', bustan: 'sarlawh', najd: 'girih', samarqand: 'girih', thurayya: 'girih' };
  if (map[styleId]) return map[styleId];
  const all = Object.keys(FAMILIES);
  return all[seedOf(book.title) % all.length];
}

export function coverHtml(o) {
  const design = FAMILIES[o.design] ? o.design : pickDesign(o.book || {}, o.styleId);
  const book = { ...(o.book || {}) };
  const w = +(o.trim && o.trim.w) || 170;
  const h = +(o.trim && o.trim.h) || 240;
  const s = o.spineMm != null ? Math.max(0, +o.spineMm) : spineWidth(+o.pages || 200, +o.paper || 70);
  const b = o.bleed != null ? +o.bleed : 3;
  const seed = seedOf(book.title + '|' + (book.author || ''));
  const pals = PALETTES[design];
  const P = pals[o.palette != null ? Math.abs(+o.palette) % pals.length : seed % pals.length];
  const R = rng(seed);
  const parts = FAMILIES[design]({ w, h, s, P, R, book });
  const W = 2 * w + s + 2 * b;
  const H = h + 2 * b;
  const barcode = o.isbn ? ean13Svg(o.isbn) : '';
  // علامات القطع خارج منطقة القص (في الهامش)
  const mk = o.marks
    ? (() => {
        const xs = [b, b + w, b + w + s, b + 2 * w + s];
        const ys = [b, b + h];
        let g = '';
        for (const x of [xs[0], xs[3]]) for (const y of ys) g += `<line x1="${x}" y1="${y < H / 2 ? 0 : H}" x2="${x}" y2="${y < H / 2 ? y - 1 : y + 1}"/><line x1="${x < W / 2 ? 0 : W}" y1="${y}" x2="${x < W / 2 ? x - 1 : x + 1}" y2="${y}"/>`;
        for (const x of [xs[1], xs[2]]) g += `<line x1="${x}" y1="0" x2="${x}" y2="${b - 1}"/><line x1="${x}" y1="${H}" x2="${x}" y2="${H - b + 1}"/>`;
        return `<svg class="marks" viewBox="0 0 ${f2(W)} ${f2(H)}" style="width:${f2(W)}mm;height:${f2(H)}mm"><g stroke="#000" stroke-width="0.12">${g}</g></svg>`;
      })()
    : '';
  // الكعب: النص بالطول، يُقرأ من الأسفل إلى الأعلى (الكتاب العربي مستلقٍ ووجهه إلى أعلى)، وما لا يسع يُصغَّر
  const spineCss = s >= 6
    ? `.spine .sp-run{position:absolute;left:50%;top:50%;width:${f2(h * 0.86)}mm;height:${f2(s)}mm;transform:translate(-50%,-50%) rotate(${o.spineDown ? 90 : -90}deg);display:flex;flex-direction:row-reverse;align-items:center;justify-content:center;gap:4mm;white-space:nowrap;direction:rtl}
       .spine .sp-run>*{white-space:nowrap;flex-shrink:0}
       .spine .sp-t{font-family:${design === 'kufi' ? "'Reem Kufi'" : design === 'zellij' ? "'El Messiri'" : design === 'hibr' || design === 'girih' ? "'Amiri'" : design === 'sanaa' ? "'Rakkas'" : design === 'musnad' ? "'Kufam'" : "'Aref Ruqaa'"};font-weight:700}
       .spine .sp-a{font-family:'Amiri';opacity:.9}
       .spine .sp-v{font-family:'Amiri';font-weight:700}
       .spine .sp-dot{width:1.4mm;height:1.4mm;transform:rotate(45deg);background:currentColor;opacity:.8}
       .spine .band{width:.6mm;height:${f2(s * 0.7)}mm}`
    : `.spine .sp-run{display:none}`;
  const html = `<!doctype html><html dir="rtl"><head><meta charset="utf-8"><style>${o.fontCss || ''}
@page{size:${f2(W)}mm ${f2(H)}mm;margin:0}
html,body{margin:0;padding:0}
.sheet{position:relative;width:${f2(W)}mm;height:${f2(H)}mm;overflow:hidden;direction:ltr}
.face,.spine{position:absolute;top:0;height:${f2(H)}mm;overflow:hidden}
/* الوجه يسار الملف (كتابٌ يُفتح من اليمين)، والظهر يمينه؛ وكلٌّ يمتد في هامش القص من جهته */
.front{left:0;width:${f2(b + w)}mm}
.spine{left:${f2(b + w)}mm;width:${f2(s)}mm}
.back{left:${f2(b + w + s)}mm;width:${f2(b + w)}mm}
.panel{position:absolute;top:${f2(b)}mm;width:${f2(w)}mm;height:${f2(h)}mm;direction:rtl}
.front .panel{left:${f2(b)}mm} .back .panel{left:0}
.panel .art{position:absolute;inset:${f2(-b)}mm;width:calc(100% + ${f2(2 * b)}mm);height:calc(100% + ${f2(2 * b)}mm)}
.front .panel .art{left:${f2(-b)}mm} .back .panel .art{left:0}
.barcode{position:absolute;left:8mm;bottom:9mm;background:#fff;padding:1.2mm}
.marks{position:absolute;left:0;top:0;pointer-events:none}
${spineCss}
${parts.css}
</style></head><body><div class="sheet">
<div class="face front"><div class="panel">${parts.front}</div></div>
<div class="spine">${parts.spine}</div>
<div class="face back"><div class="panel">${parts.back}${barcode ? `<div class="barcode">${barcode}</div>` : ''}</div></div>
${mk}</div>
<script>
// تصغير الخط حتى يسع: العنوان (fit) في صندوقه، والسطر الواحد (fit1) في عرضه، والكعب في طوله وعرضه
(async () => {
  await document.fonts.ready;
  // ما لم يسعه مكانه ولو بأصغر خط: يُبلَّغ (meta.overflow)
  const flag = (k) => { const d = document.documentElement.dataset; d.over = (d.over ? d.over + ',' : '') + k; };
  // (يُقاس ما في الصندوق من عناصر لا scrollHeight: زخارف الصندوق الخارجة عنه ‎::after‎ ليست نصاً)
  const over = (box) => {
    const r = box.getBoundingClientRect();
    const cs = getComputedStyle(box);
    const room = r.height - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) + 1;
    let top = Infinity, bottom = -Infinity;
    for (const ch of box.children) { const q = ch.getBoundingClientRect(); top = Math.min(top, q.top); bottom = Math.max(bottom, q.bottom); }
    return bottom - top > room || bottom > r.bottom - parseFloat(cs.paddingBottom) + 1;
  };
  for (const el of document.querySelectorAll('.fit')) {
    const box = el.parentElement;
    let mm = +el.dataset.max || 14;
    el.style.fontSize = mm + 'mm';
    while (mm > 4 && (over(box) || el.scrollWidth > el.clientWidth + 1)) { mm -= 0.25; el.style.fontSize = mm + 'mm'; }
    if (over(box)) flag('title');
  }
  for (const el of document.querySelectorAll('.fit1')) {
    let mm = +el.dataset.max || 6;
    el.style.fontSize = mm + 'mm'; el.style.whiteSpace = 'nowrap';
    const W = el.parentElement.clientWidth;
    while (mm > 3 && el.scrollWidth > W + 1) { mm -= 0.2; el.style.fontSize = mm + 'mm'; }
    if (el.scrollWidth > W + 1) el.style.whiteSpace = 'normal';
  }
  for (const el of document.querySelectorAll('.fit-box')) {
    let mm = 4.8; el.style.fontSize = mm + 'mm';
    while (mm > 2.8 && el.scrollHeight > el.clientHeight + 1) { mm -= 0.1; el.style.fontSize = mm + 'mm'; }
    if (el.scrollHeight > el.clientHeight + 1) flag('blurb');
  }
  // أسطر النقش: يصغر خطّ السطر إن ضاق عنه
  // (والسطر القصير تتباعد حروفه حتى يملأ السطر كله، كالنقوش الكبيرة: لا فجوات بين الكلمات)
  for (const el of document.querySelectorAll('.ms-ins .ml')) {
    let fs = parseFloat(getComputedStyle(el).fontSize);
    while (fs > 6 && el.scrollWidth > el.clientWidth + 1) { fs -= 0.5; el.style.fontSize = fs + 'px'; }
    const ws = el.querySelectorAll('.mw');
    const used = () => [...el.children].reduce((a, x) => a + x.getBoundingClientRect().width + parseFloat(getComputedStyle(x).marginLeft) * 2, 0);
    const n = [...ws].reduce((a, x) => a + [...x.textContent].length, 0);
    if (n) {
      const ls = Math.max(0, (el.clientWidth - used()) / n);
      for (const x of ws) x.style.letterSpacing = Math.min(ls, fs * 1.2) + 'px';
    }
  }
  const run = document.querySelector('.sp-run');
  if (run && getComputedStyle(run).display !== 'none') {
    const s = ${f2(s)};
    const t = run.querySelector('.sp-t'), a = run.querySelector('.sp-a'), v = run.querySelector('.sp-v');
    let k = Math.min(s * 0.62, 9);
    const set = () => { t.style.fontSize = k + 'mm'; if (a) a.style.fontSize = (k * 0.62) + 'mm'; if (v) v.style.fontSize = (k * 0.8) + 'mm'; };
    set();
    while (k > 2.5 && run.scrollWidth > run.clientWidth + 1) { k -= 0.2; set(); }
    if (a && run.scrollWidth > run.clientWidth + 1) a.remove();
    if (run.scrollWidth > run.clientWidth + 1) flag('spine');
  }
  document.documentElement.dataset.ready = '1';
})();
</script></body></html>`;
  return { html, design, palette: pals.indexOf(P), widthMm: f2(W), heightMm: f2(H), spineMm: f2(s), bleedMm: b };
}
