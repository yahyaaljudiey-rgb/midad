// «لمسات لَوح»: طبقةٌ فوق أي أسلوب (الإعداد lawh). تأخذ من مهارة الكتب التعليمية «لَوح» شكلها لا مكوّناتها:
//   - ورقةٌ مرفوعة بظلّين خلف المتن، بنقطٍ خفيف كورق الكرّاسة
//   - الفصل (المستوى ٢) شريطٌ ملوّن بطرفٍ مشقوق وطيّةٍ تحته، والفرعي (٣) رقعةٌ بخرزةٍ لامعة
//   - مجسّماتٌ ثلاثية الأبعاد (تُرسم بمحرّك لَوح نفسه: shared/lawh-core.js) حول عنوان الباب في صفحة افتتاحه
//   - وهويةٌ لكل باب (lawhIdentity): لونٌ وعلامةٌ مجسّمة، تظهر كبيرةً في افتتاحه وصغيرةً في ركن صفحاته
// الألوان من الأسلوب نفسه: لون الباب الأول لون عناوينه، والذهب لون زخرفته. والنص والحواشي والتوزيع لا تتغيّر.
import '../shared/lawh-core.js';

const L = globalThis.Lawh;
// ألوان الأبواب بعد الأول: داكنةٌ متباعدة تحتمل النص الأبيض والذهب (لازوردي، زمرّدي، عنّابي، بنفسجي، فيروزي، آجرّي، بنّي)
const DEEP = ['#17325C', '#0F5B4A', '#7A1F2E', '#4B2E6F', '#0E6E7E', '#B04A1E', '#6B4423'];
const SHAPES = ['cube', 'gem', 'sphere', 'pyramid', 'star3d', 'ring', 'seal'];
const MAX_CH = 60; // أبوابٌ لها قاعدة؛ وما بعدها يعود إلى الأول

const hexOk = (c) => /^#[0-9a-f]{6}$/i.test(c || '');
const near = (a, b) => {
  const v = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [v(a), v(b)];
  return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]) < 28;
};

/** مجسّمٌ من لَوح صورةَ SVG (data URI) بلونٍ واحد */
const toyCache = new Map();
function toy(kind, color, seed = 1) {
  const key = kind + color + seed;
  if (toyCache.has(key)) return toyCache.get(key);
  const k = L.ctx(400, 400, L.palette(color), L.RNG('mi' + seed), { role: 'frame' });
  const a = L.accessory(kind, k);
  // المجسّمات مرسومةٌ حول الأصل بنحو ±٣٥ وحدة، والظلّ تحتها
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-44 -44 88 88" width="88" height="88">${k.defs.length ? '<defs>' + k.defs.join('') + '</defs>' : ''}${a}</svg>`;
  const uri = 'data:image/svg+xml;base64,' + Buffer.from(svg).toString('base64');
  toyCache.set(key, uri);
  return uri;
}

/** ألوان الأبواب: الأول لون عناوين الأسلوب، ثم السبعة الداكنة بلا ما يقاربه */
function palette(S) {
  const first = hexOk(S.headingColors && S.headingColors[1]) && S.headingColors[1] !== '#000000' ? S.headingColors[1] : DEEP[0];
  return [first, ...DEEP.filter((c) => !near(c, first))].slice(0, 7);
}

/** الباب رقم n (من ١): لونه وشكل علامته — يُزاح اللون ثلاثاً كل دورة فلا يتكرر الزوجان في ٤٩ باباً */
function chapterId(n, cols) {
  const i = n - 1;
  return { color: cols[(i + 3 * Math.floor(i / cols.length)) % cols.length], shape: SHAPES[i % SHAPES.length] };
}

function css(S, cols) {
  const gold = hexOk(S.ornamentColor) && S.ornamentColor !== '#000000' ? S.ornamentColor : '#B8913F';
  const P = S.page || { top: 28, bottom: 27, side: 27 };
  const r = (x) => +x.toFixed(1);
  const inset = `${r(P.top * 0.49)}mm ${r(P.side * 0.575)}mm ${r(P.bottom * 0.83)}mm`;
  const idOn = S.lawhIdentity !== false;
  let out = `
/* ===== لمسات لَوح (lib/lawh-layer.js) ===== */
#book { --lw-c: ${cols[0]}; --lw-g: ${gold}; --lw-mark: url("${toy(SHAPES[0], cols[0])}"); }
.deco .lw-panel { position: absolute; inset: ${inset}; border-radius: 3mm; pointer-events: none;
  background: radial-gradient(circle, color-mix(in srgb, var(--lw-c) 9%, transparent) .3mm, transparent .36mm) 0 0 / 4mm 4mm,
    linear-gradient(color-mix(in srgb, var(--lw-c) 3%, #FCFAF4), color-mix(in srgb, var(--lw-c) 7%, #F5EFE1));
  box-shadow: 0 .5mm 1mm rgba(23,50,92,.12), 0 3mm 6mm rgba(23,50,92,.15), inset 0 0 0 .25mm color-mix(in srgb, var(--lw-g) 45%, transparent); }
${idOn ? `.deco .lw-mark { position: absolute; top: ${r(P.top * 0.49 + 1.6)}mm; left: ${r(P.side * 0.575 + 1.5)}mm; width: 6.5mm; height: 6.5mm; background: var(--lw-mark) center / contain no-repeat; }` : '.deco .lw-mark { display: none; }'}

/* الفصل: شريطٌ بطرفٍ مشقوق، وخطٌّ ذهبي، وطيّةٌ تحته */
#book .h2 { text-align: start; margin: 6.4mm 0 4.2mm; filter: drop-shadow(0 .7mm .7mm rgba(23,50,92,.28)); color: #fff; }
#book .h2::before, #book .h2::after { display: none; }
#book .h2 > .lw2 { position: relative; display: inline-block; color: #fff; padding: 1.3mm 5mm 1.9mm 8mm; margin-inline-start: -4.5mm; line-height: 1.55; z-index: 0; }
#book .h2 > .lw2::before { content: ''; position: absolute; inset: 0; z-index: -1;
  background: linear-gradient(transparent calc(100% - .55mm), var(--lw-g) 0), linear-gradient(180deg, color-mix(in srgb, var(--lw-c) 78%, #fff), var(--lw-c));
  clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%, 3.2mm 50%); }
#book .h2 > .lw2::after { content: ''; position: absolute; right: 0; bottom: -1.5mm; width: 1.5mm; height: 1.5mm;
  background: color-mix(in srgb, var(--lw-c) 60%, #000); clip-path: polygon(0 0, 100% 0, 0 100%); }
#book.dir-ltr .h2 > .lw2::after, [dir="ltr"] .h2 > .lw2::after { right: auto; left: 0; clip-path: polygon(0 0, 100% 0, 100% 100%); }

/* الفرعي: رقعةٌ بحافّةٍ سفلية وخرزةٍ لامعة بلون الباب */
#book .h3 { border-bottom: 0; padding: 0; margin: 5mm 0 2.6mm; text-align: start; }
#book .h3::before, #book .h3::after { display: none; }
#book .h3 > .lw3 { display: inline-block; padding: .5mm 3.6mm 1mm 4mm; border-radius: 99mm; color: var(--lw-c); line-height: 1.6;
  background: linear-gradient(color-mix(in srgb, var(--lw-g) 12%, #FFFDF6), color-mix(in srgb, var(--lw-g) 30%, #FFF8E8));
  border: .3mm solid color-mix(in srgb, var(--lw-g) 75%, #fff); box-shadow: 0 .8mm 0 color-mix(in srgb, var(--lw-g) 55%, #fff), 0 1.6mm 1.8mm rgba(23,50,92,.14); }
#book .h3 > .lw3::before { content: ''; display: inline-block; width: 3.6mm; height: 3.6mm; margin-inline-end: 1.8mm; vertical-align: -.4mm; border-radius: 50%;
  box-shadow: 0 .3mm .5mm rgba(0,0,0,.25);
  background: radial-gradient(circle at 34% 28%, rgba(255,255,255,.85) 0 10%, transparent 24%),
    radial-gradient(circle at 40% 35%, color-mix(in srgb, var(--lw-c) 55%, #fff), var(--lw-c) 55%, color-mix(in srgb, var(--lw-c) 65%, #000)); }

/* افتتاح الباب: مجسّماتٌ تحفّ عنوانه (علامته كبيرة، وثلاثةٌ ذهبية) */
.deco .lw-toys { display: none; }
.page.opens .deco .lw-toys { display: block; position: absolute; left: 0; right: 0; top: ${r(P.top)}mm; height: 46mm; }
.lw-toys i { position: absolute; background: center / contain no-repeat; filter: drop-shadow(0 1mm 1.2mm rgba(23,50,92,.18)); }
.lw-toys .t1 { width: 16mm; height: 16mm; top: -3mm; right: 20%; background-image: var(--lw-mark); transform: rotate(-8deg); }
.lw-toys .t2 { width: 8mm; height: 8mm; top: 10mm; left: 22%; background-image: url("${toy('star3d', gold, 2)}"); }
.lw-toys .t3 { width: 7mm; height: 7mm; top: 28mm; right: 14%; background-image: url("${toy('sphere', gold, 3)}"); }
.lw-toys .t4 { width: 6mm; height: 6mm; top: -2mm; left: 38%; background-image: url("${toy('ring', gold, 4)}"); }
#book .h1 { color: var(--lw-c); }
`;
  if (idOn)
    for (let n = 1; n <= MAX_CH; n++) {
      const c = chapterId(n, cols);
      out += `.page.ch-${n} { --lw-c: ${c.color}; --lw-mark: url("${toy(c.shape, c.color, n)}"); }\n`;
    }
  return out;
}

/**
 * يدمج «لمسات لَوح» في إضافات الأسلوب (من extrasFor) ويعيدها: CSS بعد CSS الأسلوب، وقالبا العنوانين، وطبقة الصفحة قبل طبقته
 * @param {object} S إعدادات التنضيد (بعد التنقية)
 * @param {object|null} extra إضافات الأسلوب
 */
export function lawhLayer(S, extra) {
  const e = extra || { css: '', tpl: {}, pages: [], opts: {}, script: '' };
  const cols = palette(S);
  return {
    ...e,
    css: (e.css || '') + css(S, cols),
    tpl: {
      ...(e.tpl || {}),
      h2: '<span class="lw2">{{text}}</span>',
      h3: '<span class="lw3">{{text}}</span>',
      page: '<div class="lw-panel"></div><i class="lw-mark"></i><div class="lw-toys"><i class="t1"></i><i class="t2"></i><i class="t3"></i><i class="t4"></i></div>' + ((e.tpl && e.tpl.page) || ''),
    },
  };
}

export const LAWH = { DEEP, SHAPES, chapterId, palette, toy };
