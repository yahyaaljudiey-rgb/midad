#!/usr/bin/env node
// ورّاق بلا واجهة: البحث عن كتب التراث، وتنضيدها PDF وWord بأساليب دور النشر، مع فحص الإخراج.
//
//   warraq search <كلمات>                   كتبٌ من «تراث» (والشاملة المحلية إن وُجدت)
//   warraq info <رقم>                        بيانات الكتاب ومجلداته
//   warraq toc <رقم> [--depth n]             فهرس الكتاب بصفحات المصدر (لاختيار عيّنةٍ من كلام المؤلف أو بابٍ بعينه)
//   warraq preview <ملف.pdf> <صفحات>        صور صفحاتٍ للنظر فيها (1,5,10-12 أو last) — يحتاج pdftoppm
//   warraq styles                            الأساليب المتاحة
//   warraq cover <رقم | ملف> [خيارات]        غلافٌ خارجيٌّ كامل للمطبعة (الوجه والكعب والظهر)؛ --all: كل التصاميم لتختار
//   warraq render <رقم | ملف.docx | ملف.pdf>  تنضيد كتابٍ من «تراث» (مجلداً أو جزءاً منه) أو ملفٍ إلى PDF وWord
//   warraq doctor                            هل كل ما يلزم مثبّت؟
//
// خيارات render:
//   --vol <n>            المجلد (يلزم إن كان للكتاب أكثر من مجلد)
//   --pages <a-b>        صفحاتٌ من المجلد فقط (للتجربة السريعة)، بأرقام المصدر
//   --style <id>         الأسلوب (warraq styles)، والأصل «المُذهَّب»
//   --set <مفتاح=قيمة>   تعديل إعداد، ويتكرر: --set kashida=false --set sizes.body=17
//   --out <مجلد>         مكان الملفات (والأصل المجلد الحالي)
//   --name <اسم>         اسم الملفات (والأصل اسم الكتاب)
//   --pdf / --docx       نوع الإخراج (والأصل PDF وحده؛ واذكرهما معاً لهما)
//   --file <ملف.json>    كتابٌ محفوظ { book, pages } بدل رقمه
//   --page <مقاس>        مقاس الصفحة: a4 أو a5 أو a6 أو b5 أو pocket (120×170) أو 140x200 (مم)،
//                        وتتناسب معه مقاسات الخط والهوامش (وما ذُكر بـ--set يتقدّم)
//   --ignore-breaks      ملف Word/PDF: تجاهل فواصل الصفحات التي فيه
//   --indexes <أنواع>    الفهارس الفنية في آخر الكتاب: quran,hadith,poetry أو all
//   --lawh               لمسات لَوح: ورقةٌ مرفوعة بظلّين، وعناوين شريطية، ومجسّمات، ولونٌ وعلامة لكل باب
//                        (--set lawhIdentity=false: بلا هوية الأبواب)
//   --compact            أقل الصفحات: لا يبدأ بابٌ ولا قسمٌ صفحةً جديدة، ولا فواصل الملف (للكتيّبات والطباعة بالصفحة)
//   --word <k=v,…>       خيارات قراءة ملف Word: toc=file (فهرس الملف بدل فهرس ورّاق)، matn=sep|label|box|none…
//   --cover [تصميم]      ومعه غلافٌ خارجي بعرض كعبٍ من عدد صفحاته (والأصل تصميمٌ يناسب الأسلوب)
// خيارات cover: --design tajlid|girih|kufi|zellij|sarlawh|hibr، --palette رقم، --pages عدد، --paper وزن الورق (٧٠)،
//   --spine مم، --isbn رقم، --blurb «نبذة الظهر»، --page مقاس، --all (صفحة تصاميمٍ للاختيار)، --no-marks
//   --cmyk               ومعه نسخةٌ بألوان المطابع (CMYK) من الكتاب والغلاف (يحتاج Ghostscript)
//   --print <تسلسل>      صفحات البداية في نسخة الطباعة (تُفعّلها). الأصل: half,blank,cover,blank,basmala,blank
//                        (كلٌّ في صفحةٍ فردية والمتن فردية)؛ والأنواع blank وhalf وcover وbasmala
//   --json               التقرير بصيغة JSON (للبرامج)
import fs from 'node:fs';
import path from 'node:path';
import { APP, startServer, pageProbe, qualityIssues, docxFootnotes } from './lib.mjs';

// اسم الأداة كما شُغّلت: «midad» من مهارة المِداد، و«warraq» من البرنامج نفسه
const PROG = /midad/i.test(path.basename(process.argv[1] || '')) ? 'midad' : 'warraq';
const argv = process.argv.slice(2);
const cmd = argv[0];
const pos = [];
const opt = { set: [] };
for (let i = 1; i < argv.length; i++) {
  const a = argv[i];
  if (!a.startsWith('--')) pos.push(a);
  else {
    const k = a.slice(2);
    if (['pdf', 'docx', 'json', 'help', 'ignore-breaks', 'compact', 'all', 'no-marks', 'cmyk'].includes(k)) opt[k] = true;
    else if (k === 'cover' && (!argv[i + 1] || argv[i + 1].startsWith('--'))) opt.cover = 'auto';
    else if (k === 'set') opt.set.push(argv[++i]);
    else opt[k] = argv[++i];
  }
}
const JSON_OUT = !!opt.json;
const say = (...a) => !JSON_OUT && console.log(...a);
const die = (msg, code = 1) => {
  if (JSON_OUT) console.log(JSON.stringify({ ok: false, error: msg }));
  else console.error('✗ ' + msg);
  process.exit(code);
};
const AR = (n) => String(n).replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'[+d]);
const ORD = ['', 'الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن', 'التاسع', 'العاشر'];
const volLabel = (v) => (ORD[+v] ? 'المجلد ' + ORD[+v] : 'المجلد ' + AR(v));

async function getJson(base, p) {
  const r = await fetch(base + p);
  const j = await r.json().catch(() => null);
  if (!r.ok) throw new Error((j && j.error) || 'HTTP ' + r.status);
  return j;
}

/* ------------------------------------------------------------ الأوامر */

async function search(base) {
  const q = pos.join(' ').trim();
  if (q.length < 2) die(`اكتب كلمتين للبحث: ${PROG} search الفتح المبين`);
  const j = await getJson(base, '/api/search?q=' + encodeURIComponent(q));
  const res = (j.results || []).filter((r) => r.id).slice(0, 25);
  if (JSON_OUT) return console.log(JSON.stringify({ ok: true, results: res.map(({ id, name, author, cat, src, srcName, source }) => ({ id, name, author, cat, src, srcName, match: source })) }));
  if (!res.length) return say('لا نتائج.');
  for (const r of res) say(`${String(r.id).padStart(6)}  ${r.name}${r.author ? ' — ' + r.author : ''}${r.source === 'text' ? '  (ورد في نصه)' : ''}`);
}

async function info(base) {
  const id = pos[0];
  if (!id) die(`رقم الكتاب مطلوب: ${PROG} info 8889`);
  const b = await getJson(base, '/api/book?id=' + encodeURIComponent(id));
  const out = { ok: true, id: b.id, name: b.name, src: b.srcName, totalPages: b.totalPages, printedPages: b.printedPages, volumes: (b.volumes || []).map((v) => ({ vol: v.vol, pages: v.pages, start: v.start, end: v.end })), cover: b.cover, info: b.info, link: b.link };
  if (JSON_OUT) return console.log(JSON.stringify(out));
  say(`${b.name}  [${b.srcName || ''} ${b.id}]`);
  if (b.cover) for (const k of ['author', 'editor', 'publisher', 'edition']) if (b.cover[k]) say(`  ${{ author: 'المؤلف', editor: 'المحقق', publisher: 'الناشر', edition: 'الطبعة' }[k]}: ${b.cover[k]}`);
  say(`  الصفحات: ${b.totalPages}${b.printedPages ? ` (المطبوعة ${b.printedPages})` : ''}`);
  for (const v of out.volumes) say(`  المجلد ${v.vol}: ${v.pages} صفحة (${v.start}–${v.end})`);
}

async function toc(base) {
  const id = pos[0];
  if (!id) die(`رقم الكتاب مطلوب: ${PROG} toc 8889`);
  const b = await getJson(base, '/api/book?id=' + encodeURIComponent(id));
  const depth = +opt.depth || 2;
  const hs = ((b.book && b.book.indexes && b.book.indexes.headings) || []).filter((h) => h.level <= depth);
  if (JSON_OUT) return console.log(JSON.stringify({ ok: true, headings: hs }));
  if (!hs.length) return say('لا فهرس لهذا الكتاب في المصدر.');
  for (const h of hs) say(`${String(h.page).padStart(5)}  ${'  '.repeat(h.level - 1)}${h.title}`);
}

async function preview() {
  const [file, spec] = pos;
  if (!file || !spec) die(`${PROG} preview ملف.pdf 1,5,10-12 [--out مجلد]`);
  const { spawnSync } = await import('node:child_process');
  const info = spawnSync('pdfinfo', [file], { encoding: 'utf8' });
  if (info.error) die('preview يحتاج pdftoppm وpdfinfo (poppler-utils). أو افتح ملف PDF بأداة قراءة الملفات مباشرة.');
  const total = +((/Pages:\s+(\d+)/.exec(info.stdout) || [])[1] || 0);
  const pages = new Set();
  for (const part of spec.split(',')) {
    const t = part.trim().replace(/last/g, String(total));
    const m = /^(\d+)(?:-(\d+))?$/.exec(t);
    if (!m) die('صفحاتٌ بصيغة 1,5,10-12 أو last');
    for (let i = +m[1]; i <= Math.min(total, +(m[2] || m[1])); i++) pages.add(i);
  }
  const out = path.resolve(opt.out || path.join(path.dirname(file), 'preview'));
  fs.mkdirSync(out, { recursive: true });
  const made = [];
  for (const n of [...pages].sort((a, b) => a - b)) {
    const prefix = path.join(out, 'p' + String(n).padStart(4, '0'));
    const r = spawnSync('pdftoppm', ['-r', String(+opt.dpi || 80), '-f', String(n), '-l', String(n), '-png', '-singlefile', file, prefix]);
    if (r.status === 0) made.push(prefix + '.png');
  }
  if (JSON_OUT) return console.log(JSON.stringify({ ok: true, pages: total, images: made }));
  say(`${made.length} صورة من ${total} صفحة:`);
  for (const f of made) say('  ' + f);
}

const NAMED_PAGES = { a4: [210, 297], a5: [148, 210], a6: [105, 148], b5: [176, 250], pocket: [120, 170], royal: [170, 240] };
const pageMm = (v) => NAMED_PAGES[String(v).toLowerCase()] || (/^(\d{2,3})\s*[x×*]\s*(\d{2,3})$/i.exec(String(v)) || []).slice(1).map(Number);

/** بيانات الغلاف من بيانات الكتاب: العنوان والمؤلف (بلا تاريخ وفاته) والمحقق والناشر */
function coverBook(cover, name, label) {
  const c = cover || {};
  return {
    title: c.title || name || '',
    subtitle: c.subtitle || '',
    // الاسم وحده بلا ألقابٍ ولا تاريخ (ما قبل أول فاصلة)
    author: String(c.author || '').replace(/\s*\(ت\s*[^)]*\)\s*/g, ' ').split(/[،,]/)[0].trim(),
    editor: String(c.editor || '').split(/\s+-\s+/).slice(0, 2).join(' و'),
    editorLabel: c.editorLabel || 'تحقيق',
    authorLabel: c.authorLabel || 'تأليف',
    publisher: String(c.publisher || '').split(/[،,]/)[0].trim(),
    vol: label || '',
    blurb: opt.blurb || '',
  };
}

/** نسخة CMYK من ملف PDF بجانبه («… (CMYK).pdf») */
async function cmykOf(file, mono) {
  const { toCmyk } = await import('../lib/cmyk.js');
  return toCmyk(file, file.replace(/\.pdf$/i, ' (CMYK).pdf'), { mono });
}

/** يكتب الغلاف (PDF للمطبعة، وصورة الوجه) ويعيد وصفه */
async function writeCover({ book, design, trim, pages, styleId, outDir, base0 }) {
  const { renderCover } = await import('../lib/cover-render.js');
  const r = await renderCover({ book, design: design === 'auto' ? '' : design, styleId, trim, pages, paper: +opt.paper || 70, spineMm: opt.spine != null ? +opt.spine : undefined, palette: opt.palette, isbn: opt.isbn, marks: !opt['no-marks'] });
  const pdf = path.join(outDir, base0 + ' - الغلاف.pdf');
  const png = path.join(outDir, base0 + ' - الغلاف.png');
  fs.writeFileSync(pdf, r.pdf);
  fs.writeFileSync(png, r.front);
  if (opt.cmyk) r.meta.cmyk = await cmykOf(pdf, false);
  if (r.meta.overflow.length) say(`  تنبيه: في الغلاف ما لم يسعه مكانه (${r.meta.overflow.join('، ')}): اختصر النص أو اختر تصميماً آخر`);
  return { pdf, png, ...r.meta };
}

async function cover(base) {
  const { DESIGNS } = await import('../shared/cover-art.js');
  const src = pos[0] || '';
  let info;
  let estimate = 0;
  if (/\.(docx|pdf)$/i.test(src)) {
    const imp = await importFile(base, src, 'books');
    info = { cover: imp.cover, name: imp.name };
    estimate = Math.round(imp.pages.length * 1.4);
  } else if (src) {
    const b = await getJson(base, '/api/book?id=' + encodeURIComponent(src));
    info = { cover: b.cover, name: b.name };
    const v = opt.vol && b.volumes ? b.volumes.find((x) => String(x.vol) === String(opt.vol)) : null;
    estimate = Math.round((v ? v.pages : b.totalPages) * 1.5);
  } else die(`رقم الكتاب أو ملفه مطلوب: ${PROG} cover 8889 --design tajlid`);
  const label = opt.vol ? volLabel(opt.vol) : '';
  const book = coverBook(info.cover, info.name, label);
  const pages = +opt.pages || estimate;
  const m = opt.page ? pageMm(opt.page) : [170, 240];
  if (!m || m.length !== 2) die('--page: a4 أو a5 أو a6 أو b5 أو pocket أو عرض×ارتفاع');
  const trim = { w: m[0], h: m[1] };
  const outDir = path.resolve(opt.out || '.');
  fs.mkdirSync(outDir, { recursive: true });
  const base0 = String(opt.name || book.title + (label ? ' - ' + label : '')).replace(/[\\/:*?"<>|]+/g, ' ').trim().slice(0, 120) || 'book';
  if (opt.all) {
    // كل التصاميم بتنويعاتها: صورة وجهٍ لكلٍّ منها، وصفحةٌ تجمعها للاختيار
    const { renderCover } = await import('../lib/cover-render.js');
    const dir = path.join(outDir, base0 + ' - تصاميم الغلاف');
    fs.mkdirSync(dir, { recursive: true });
    const made = [];
    for (const d of Object.keys(DESIGNS)) {
      const r = await renderCover({ book, design: d, trim, pages, paper: +opt.paper || 70, palette: opt.palette, marks: false });
      const f = path.join(dir, `${d}.png`);
      fs.writeFileSync(f, r.front);
      made.push({ design: d, name: DESIGNS[d].name, palette: r.meta.palette, file: f });
    }
    const sheet = path.join(dir, 'كل التصاميم.png');
    await contactSheet(made, sheet);
    if (JSON_OUT) return console.log(JSON.stringify({ ok: true, sheet, designs: made }));
    say(`صفحة التصاميم: ${sheet}`);
    for (const x of made) say(`  ${x.design.padEnd(8)} ${x.name} (التنويع ${x.palette})  ${x.file}`);
    say(`اختر تصميماً ثم: ${PROG} cover ` + (src || '…') + ' --design <الاسم> [--palette رقم]');
    return;
  }
  const c = await writeCover({ book, design: opt.design || 'auto', trim, pages, styleId: opt.style || '', outDir, base0 });
  if (JSON_OUT) return console.log(JSON.stringify({ ok: true, ...c, pages }));
  say(`✓ غلاف «${DESIGNS[c.design].name}» (التنويع ${c.palette}): ${c.widthMm}×${c.heightMm} مم، الكعب ${c.spineMm} مم لـ${pages} صفحة${opt.pages ? '' : ' (تقديراً؛ --pages للعدد الصحيح)'}`);
  say('  ' + c.pdf + '\n  ' + c.png + (c.cmyk ? '\n  ' + c.cmyk : ''));
}

/** صفحةٌ واحدة تجمع صور التصاميم بأسمائها (للاختيار بالنظر) */
async function contactSheet(items, file) {
  const { chromium } = await import('playwright-core');
  const b = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  try {
    const p = await b.newPage({ viewport: { width: 1500, height: 1100 } });
    const cards = items.map((x) => `<figure><img src="data:image/png;base64,${fs.readFileSync(x.file).toString('base64')}"><figcaption>${x.name}<small>${x.design}</small></figcaption></figure>`).join('');
    await p.setContent(`<html dir="rtl"><body style="margin:0;background:#e9e7e2;font:22px serif"><div style="display:grid;grid-template-columns:repeat(${items.length > 6 ? 4 : 3},1fr);gap:28px;padding:32px">${cards}</div><style>figure{margin:0;text-align:center}img{width:100%;box-shadow:0 6px 18px rgba(0,0,0,.25)}figcaption{margin-top:10px}small{display:block;font:14px monospace;color:#555}</style></body></html>`);
    await p.screenshot({ path: file, fullPage: true });
  } finally {
    await b.close();
  }
}

async function styles() {
  const { publicStyles } = await import('../lib/styles.js');
  const { DEFAULT_BOOK_STYLE } = await import('../shared/presets.js');
  const list = publicStyles().map((s) => ({ id: s.id, name: s.name, kind: (s.settings && s.settings.kind) || 'books', desc: s.desc || '', default: s.id === DEFAULT_BOOK_STYLE }));
  if (JSON_OUT) return console.log(JSON.stringify({ ok: true, styles: list }));
  for (const s of list) say(`${s.id.padEnd(11)} ${s.name}${s.default ? ' (الأصل)' : ''}${s.kind === 'research' ? ' [بحث]' : ''}\n            ${s.desc.slice(0, 110)}`);
}

/** إعداداتٌ بقيمها من --set: «a.b=قيمة»، والقيمة JSON إن صحّت وإلا نص */
function applySets(s, sets) {
  for (const kv of sets) {
    const at = String(kv || '').indexOf('=');
    if (at < 1) die(`--set يحتاج مفتاح=قيمة: ${kv}`);
    const keys = kv.slice(0, at).split('.');
    let v = kv.slice(at + 1);
    try {
      v = JSON.parse(v);
    } catch {}
    let o = s;
    for (const k of keys.slice(0, -1)) o = o[k] = o[k] && typeof o[k] === 'object' ? o[k] : {};
    o[keys[keys.length - 1]] = v;
  }
  return s;
}

async function pagesOf(base, id, from, to) {
  const out = [];
  for (let a = from; a <= to; a += 2000) {
    const b = Math.min(to, a + 1999);
    const j = await getJson(base, `/api/pages?book_id=${encodeURIComponent(id)}&from=${a}&to=${b}`);
    if (j.pages) {
      out.push(...j.pages);
      continue;
    }
    // المصدر لا يعطي الصفحات جملةً: صفحةً صفحة، ستٌّ معاً
    const ids = Array.from({ length: b - a + 1 }, (_, k) => a + k);
    const got = new Array(ids.length);
    let next = 0;
    await Promise.all(
      Array.from({ length: 6 }, async () => {
        while (next < ids.length) {
          const k = next++;
          const p = await getJson(base, `/api/page?book_id=${encodeURIComponent(id)}&pg=${ids[k]}`).catch(() => ({ text: '', meta: {}, failed: true }));
          got[k] = { page_id: ids[k], text: p.text, meta: p.meta };
        }
      }),
    );
    out.push(...got);
  }
  return out;
}

/**
 * ملف Word أو PDF ← كتابٌ بصفحاته (كما يستورده البرنامج). ملف PDF يُقرأ تخطيطه في Chromium بقارئ البرنامج نفسه
 * (pdf.js) إلى ملف Word مكافئ، ثم يُستورد ذاك.
 */
async function importFile(base, file, kind) {
  const { importDocx } = await import('../shared/docx-import.js');
  const { inflateRawSync } = await import('node:zlib');
  let bytes = new Uint8Array(fs.readFileSync(file));
  let fileName = path.basename(file);
  let fromPdf = null;
  if (/\.pdf$/i.test(file)) {
    say('يُقرأ تخطيط ملف PDF…');
    const { chromium } = await import('playwright-core');
    const b = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
    try {
      const page = await b.newPage();
      await page.goto(base + '/api/styles');
      const r = await page.evaluate(async (b64) => {
        const pdfjs = await import('/vendor/pdfjs/pdf.min.mjs');
        pdfjs.GlobalWorkerOptions.workerSrc = '/vendor/pdfjs/pdf.worker.min.mjs';
        const { pdfToDocx } = await import('/shared/pdf-import.js');
        const u8 = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
        try {
          const out = await pdfToDocx(u8, { pdfjs });
          let s = '';
          for (let i = 0; i < out.docx.length; i += 0x8000) s += String.fromCharCode(...out.docx.subarray(i, i + 0x8000));
          return { docx: btoa(s), info: out.info };
        } catch (e) {
          return { error: String((e && e.message) || e) };
        }
      }, Buffer.from(bytes).toString('base64'));
      if (r.error) die(r.error);
      bytes = new Uint8Array(Buffer.from(r.docx, 'base64'));
      fromPdf = r.info || {};
      fileName = fileName.replace(/\.pdf$/i, '.docx');
    } finally {
      await b.close();
    }
  }
  // فهرس ورّاق بأرقام صفحاته الحقيقية (لا فهرس الملف بأرقامه القديمة)، إلا إن طُلب
  let options = { toc: 'site' };
  for (const kv of String(opt.word || '').split(',').filter(Boolean)) {
    const [k, v] = kv.split('=');
    options[k.trim()] = v === 'false' ? false : v === 'true' ? true : (v || '').trim();
  }
  if (kind === 'research') {
    const { RESEARCH_WORD_OPTIONS } = await import('../shared/research.js');
    options = { ...RESEARCH_WORD_OPTIONS, ...options, matn: 'none', embed: 'none' };
  }
  const { pages, stats, ...meta } = await importDocx(bytes, { inflate: (u8) => inflateRawSync(u8), fileName, id: 'file', options });
  // البحث: بيانات صفحة العنوان (العنوان والباحث والمشرف والجامعة والعام) من بنيته
  if (kind === 'research') {
    const { researchOutline } = await import('../shared/research.js');
    const m = researchOutline(pages).meta;
    const c = { ...meta.cover, authorLabel: 'إعداد', editorLabel: 'إشراف' };
    if (m) {
      if (m.title) (c.title = m.title), (meta.name = m.title);
      if (m.subtitle) c.subtitle = m.subtitle;
      if (m.author) c.author = m.author;
      if (m.supervisor) c.editor = m.supervisor;
      if (m.date) c.edition = m.date;
      if (m.inst && m.inst.length) c.publisher = m.inst.join(' — ');
      if (m.meta) c.authorNote = m.meta;
    }
    meta.cover = c;
  }
  return { ...meta, pages, stats, fromPdf };
}

async function render(base) {
  const t0 = Date.now();
  const { parseVolume } = await import('../shared/parser.js');
  const { composeVolume } = await import('../shared/compose.js');
  const { buildQuranIndex } = await import('../shared/quran.js');
  const { cleanRenderSettings, publicStyles, styleExtras } = await import('../lib/styles.js');
  const { styleSettings, DEFAULT_BOOK_STYLE } = await import('../shared/presets.js');
  const { renderPdf, closeBrowser } = await import('../lib/render-pdf.js');

  // ١) الأسلوب (قبل الكتاب: ملف Word يُقرأ بحسبه، فالبحث العلمي لا متن فيه ولا شرح)
  const all = publicStyles();
  const styleId = opt.style || DEFAULT_BOOK_STYLE;
  const st = all.find((s) => s.id === styleId);
  if (!st) die(`لا أسلوب «${styleId}». المتاح: ${all.map((s) => s.id).join('، ')}`);
  const kind = (st.settings && st.settings.kind) === 'research' ? 'research' : 'books';

  // ٢) الكتاب: من «تراث» برقمه، أو ملف Word أو PDF، أو كتابٌ محفوظ JSON
  let book, pages, cover, name, label = '';
  let parseExtra = {};
  // المجلد والصفحات من كتابٍ بمجلداته
  const pickRange = (vols, total) => {
    vols = vols && vols.length ? vols : [{ vol: '1', start: 1, end: total }];
    let v = vols[0];
    if (vols.length > 1) {
      if (!opt.vol) die(`للكتاب ${vols.length} مجلدات؛ اختر بـ--vol: ${vols.map((x) => x.vol).join('، ')}`);
      v = vols.find((x) => String(x.vol) === String(opt.vol));
      if (!v) die(`لا مجلد ${opt.vol}؛ المجلدات: ${vols.map((x) => x.vol).join('، ')}`);
      label = volLabel(v.vol);
    }
    let from = v.start, to = v.end;
    if (opt.pages) {
      const m = /^(\d+)(?:-(\d+))?$/.exec(opt.pages);
      if (!m) die('--pages بصيغة 10-40');
      from = Math.max(v.start, +m[1]);
      to = Math.min(v.end, +(m[2] || m[1]));
    }
    return { from, to };
  };
  const src = pos[0] || '';
  if (opt.file) {
    const fx = JSON.parse(fs.readFileSync(opt.file, 'utf8'));
    ({ book, pages } = fx);
    name = (book && book.meta && book.meta.name) || path.basename(opt.file, '.json');
    cover = fx.cover || {};
  } else if (/\.(docx|pdf)$/i.test(src)) {
    if (!fs.existsSync(src)) die('لا ملف: ' + src);
    const imp = await importFile(base, src, kind);
    const { from, to } = pickRange(imp.volumes, imp.pages.length);
    pages = imp.pages.slice(from - 1, to);
    book = imp.book;
    cover = imp.cover || {};
    name = imp.name || path.basename(src).replace(/\.(docx|pdf)$/i, '');
    // تعليمات قراءة الملف (من المستورد)؛ وفقراته كاملة فلا تُوصل عبر الصفحات
    parseExtra = { ...(imp.parse || {}), mergeBrokenParagraphs: false };
    say(`قُرئ الملف: ${name} (${imp.pages.length} صفحة${imp.fromPdf ? '، من PDF' : ''})`);
  } else {
    const id = src;
    if (!id) die(`رقم الكتاب أو ملف Word/PDF مطلوب: ${PROG} render 8889 أو ${PROG} render بحثي.docx`);
    const b = await getJson(base, '/api/book?id=' + encodeURIComponent(id));
    const { from, to } = pickRange(b.volumes, b.totalPages);
    say(`يُجلب: ${b.name}${label ? ' — ' + label : ''} (ص ${from}–${to})…`);
    book = b.book;
    pages = await pagesOf(base, b.id, from, to);
    cover = b.cover || {};
    name = b.name;
  }
  if (!pages || !pages.length) die('لا صفحات في الكتاب');

  const raw = styleSettings(st, kind);
  // --page: المقاس، وتتناسب معه الخطوط والهوامش (الخط بأس ٠٫٨٥ من نسبة العرض: يصغر أبطأ من الصفحة)
  if (opt.page) {
    const NAMED = { a4: [210, 297], a5: [148, 210], a6: [105, 148], b5: [176, 250], pocket: [120, 170], royal: [170, 240] };
    const m = NAMED[String(opt.page).toLowerCase()] || (/^(\d{2,3})\s*[x×*]\s*(\d{2,3})$/i.exec(String(opt.page)) || []).slice(1).map(Number);
    if (!m || m.length !== 2 || !m[0]) die('--page: a4 أو a5 أو a6 أو b5 أو pocket أو عرض×ارتفاع بالمم (140x200)');
    const pg = raw.page || { w: 170, h: 240, side: 20, top: 18, bottom: 14 };
    const k = m[0] / (pg.w || 170);
    const kf = Math.pow(k, 0.85);
    const half = (v) => Math.round(v * 2) / 2;
    raw.page = { ...pg, w: m[0], h: m[1], side: half(pg.side * k), top: half(pg.top * k), bottom: half(pg.bottom * k) };
    raw.sizes = Object.fromEntries(Object.entries(raw.sizes || {}).map(([key, v]) => [key, typeof v === 'number' ? half(v * kf) : v]));
    if (typeof raw.indentMm === 'number') raw.indentMm = half(raw.indentMm * k);
  }
  // --compact: الأبواب والأقسام متصلة (وما ذُكر بـ--set يتقدّم)
  if (opt.compact) {
    Object.assign(raw, { headScheme: 'style', chapterNewPage: false, sharhEnd: 'ornament' });
    opt['ignore-breaks'] = true;
  }
  // --lawh: «لمسات لَوح» فوق الأسلوب (ورقةٌ مرفوعة، وعناوين شريطية، ومجسّمات، وهويةٌ لكل باب)
  if (opt.lawh) raw.lawh = true;
  if (opt.indexes) {
    const ks = String(opt.indexes) === 'all' ? ['quran', 'hadith', 'poetry'] : String(opt.indexes).split(',').map((x) => x.trim());
    const bad = ks.filter((k) => !['quran', 'hadith', 'poetry'].includes(k));
    if (bad.length) die('--indexes: quran,hadith,poetry أو all');
    raw.indexes = ks;
  }
  applySets(raw, opt.set);
  // تسلسل صفحات البداية في نسخة الطباعة (--print يُفعّلها). أصل الأداة عُرف المطابع: العنوان المختصر والغلاف الداخلي والبسملة
  // كلٌّ في صفحةٍ فردية، والمتن يبدأ فردية (تسلسل البرنامج المكتبي سبع صفحات، فيبدأ المتن زوجيةً وتتوالى بيضاوان)
  let print = null;
  if (opt.print || raw.printReady === true) {
    const { cleanPrint, PRINT_DEFAULT } = await import('../lib/print.js');
    const seq = opt.print || 'half,blank,cover,blank,basmala,blank';
    const front = String(seq).split(',').map((t) => ({ type: t.trim() })).filter((x) => x.type);
    print = cleanPrint({ ...PRINT_DEFAULT, front });
    raw.printReady = true;
    delete raw.printPreset;
  }
  const settings = cleanRenderSettings(raw);

  // ٣) التحليل والتركيب (كما يفعل البرنامج)
  say('يُحلَّل النص…');
  const quran = buildQuranIndex(fs.readFileSync(path.join(APP, 'shared', 'quran', 'quran-simple-clean.txt'), 'utf8'));
  const parsed = parseVolume(book, pages, { matnQawluhu: settings.matnQawluhu !== false, mergeBrokenParagraphs: settings.mergeBroken !== false, ...parseExtra, quran });
  // فواصل الصفحات التي في الملف: تُعدّ (للتقرير) وتُترك إن طُلب
  const fileBreaks = parsed.blocks.filter((b) => b.type === 'pagebreak' || (b.ps && b.ps.pb)).length;
  if (opt['ignore-breaks']) {
    parsed.blocks = parsed.blocks.filter((b) => b.type !== 'pagebreak');
    for (const b of parsed.blocks) if (b.ps && b.ps.pb) b.ps = { ...b.ps, pb: false };
  }
  const doc = composeVolume(parsed, settings);

  // ٤) التنضيد
  const wantPdf = opt.pdf || !opt.docx;
  const outDir = path.resolve(opt.out || '.');
  fs.mkdirSync(outDir, { recursive: true });
  const base0 = String(opt.name || name + (label ? ' - ' + label : '')).replace(/[\\/:*?"<>|]+/g, ' ').trim().slice(0, 120) || 'book';
  const coverV = { ...cover, volLabel: label };
  say('يُنضَّد…');
  const { pdf, layout, probe: pp } = await renderPdf({ doc, settings, cover: coverV, baseUrl: base, extra: styleExtras(settings.styleId), probe: pageProbe, ...(print ? { print } : {}) });
  await closeBrowser();
  const files = {};
  if (wantPdf) fs.writeFileSync((files.pdf = path.join(outDir, base0 + '.pdf')), pdf);
  let docx = null;
  if (opt.docx) {
    const { buildDocx } = await import('../lib/docx.js');
    const buf = buildDocx({ doc, settings, cover: coverV, layout, ...(print ? { print } : {}) });
    fs.writeFileSync((files.docx = path.join(outDir, base0 + '.docx')), buf);
    docx = docxFootnotes(buf);
  }

  // الغلاف الخارجي بعدد صفحات الكتاب المنضَّد ومقاسه
  if (opt.cover) {
    const c = await writeCover({ book: coverBook(cover, name, label), design: opt.cover, trim: { w: settings.page.w, h: settings.page.h }, pages: layout.pageCount, styleId: settings.styleId, outDir, base0 });
    files.cover = c.pdf;
    files.coverFront = c.png;
    if (c.cmyk) files.coverCmyk = c.cmyk;
  }
  // ألوان المطابع للكتاب: الأسلوب الأحادي (كل عناوينه بلون نصه) بالحبر الأسود وحده
  if (opt.cmyk && files.pdf) {
    const hc = settings.headingColors || {};
    const mono = [1, 2, 3, 4].every((k) => !hc[k] || String(hc[k]).toLowerCase() === String(settings.textColor).toLowerCase()) && /^#0{6}$/i.test(settings.textColor);
    files.pdfCmyk = await cmykOf(files.pdf, mono);
  }

  // ٥) التقرير
  const q = qualityIssues(pp);
  const report = {
    ok: !q.overflow.length && !q.empty.length,
    files,
    book: name,
    volume: label || null,
    style: { id: st.id, name: st.name },
    pages: layout.pageCount,
    contentPages: layout.contentPages,
    sourcePages: pages.length,
    fileBreaks,
    headings: Object.keys(layout.headingPages || {}).length,
    indexes: doc.index ? Object.fromEntries(doc.index.kinds.map((k) => [k, (doc.index.order[k] || []).length])) : null,
    typography: layout.typo,
    warnings: layout.warnings,
    issues: {
      overflow: q.overflow.map((p) => ({ page: p.i, px: p.over })),
      emptyPages: q.empty.map((p) => p.i),
      shortPages: q.runts.map((p) => ({ page: p.i, text: p.text })),
      stretchedLines: q.stretched.map((p) => ({ page: p.i, text: p.stretch })),
    },
    // للمراجعة لا للرفض: صفحاتٌ ثلثها ممتلئ قبل صفحةٍ جديدة
    sparsePages: q.sparse.map((p) => ({ page: p.i, fill: p.fill })),
    docx,
    // اقتراحاتٌ إن كثرت الصفحات الشحيحة: أسبابها من الإعدادات
    hints: (() => {
      const many = q.sparse.length + q.runts.length >= 8 && q.sparse.length + q.runts.length >= layout.contentPages * 0.08;
      if (!many) return [];
      const h = [];
      if (!opt.compact) h.push('--compact (كل ما يلي معاً: أقل الصفحات)');
      if (settings.headScheme !== 'style') h.push('--set headScheme=style (الأبواب والفصول لا تبدأ صفحاتٍ فردية ولا بيضاء قبلها؛ للكتب القصيرة الأبواب كالأربعين)');
      if (settings.sharhEnd === 'page' && kind !== 'research') h.push('--set sharhEnd=ornament (فاصلٌ بين الأقسام بدل صفحةٍ جديدة)');
      if (settings.chapterNewPage) h.push('--set chapterNewPage=false (الباب لا يبدأ صفحةً جديدة)');
      if (fileBreaks >= 5 && !opt['ignore-breaks']) h.push(`--ignore-breaks (في الملف ${fileBreaks} فاصل صفحة)`);
      return h;
    })(),
    seconds: +((Date.now() - t0) / 1000).toFixed(1),
  };
  if (JSON_OUT) return console.log(JSON.stringify(report));
  say(`\n✓ ${report.pages} صفحة (المتن ${report.contentPages}) من ${report.sourcePages} صفحة في المصدر، بأسلوب «${st.name}»، في ${report.seconds} ث`);
  for (const f of Object.values(files)) say('  ' + f);
  const ty = layout.typo || {};
  say(`  الضبط: ${ty.kashida || 0} كشيدة، ${ty.widows || 0} أرمل و${ty.orphans || 0} يتيم عولجت، ${ty.squeezed || 0} ذيل قسم ضُغط`);
  if (docx) say(`  Word: ${docx.ok ? 'سليم' : 'تالف!'}، ${docx.footnotes} حاشية`);
  if (report.indexes) say('  الفهارس: ' + Object.entries(report.indexes).map(([k, n]) => `${{ quran: 'الآيات', hadith: 'الأحاديث', poetry: 'الأشعار' }[k]} ${n}`).join('، '));
  const bad = [
    ...report.issues.overflow.map((x) => `فيضٌ في ص${x.page} (+${x.px}px)`),
    ...report.issues.emptyPages.map((x) => `صفحة متنٍ فارغة: ص${x}`),
    ...report.issues.shortPages.map((x) => `صفحةٌ لسطرٍ قصير: ص${x.page} «${x.text}»`),
    ...report.issues.stretchedLines.map((x) => `سطرٌ ممدود في ذيل ص${x.page}: «${x.text}»`),
    ...(report.warnings || []).map((w) => `تحذير المحرك: ${w}`),
  ];
  if (bad.length) say('  يُراجع:\n' + bad.map((b) => '   - ' + b).join('\n'));
  else say('  لا عيوب في الفحص الآلي.');
  const sp = report.sparsePages;
  if (sp.length) say(`  ${sp.length} صفحةً ثلثها ممتلئ أو أقل قبل صفحةٍ جديدة (${sp.slice(0, 12).map((x) => 'ص' + x.page).join('، ')}${sp.length > 12 ? '…' : ''})`);
  for (const h of report.hints) say('  اقتراح: ' + h);
}

async function doctor() {
  const checks = [];
  const add = (name, ok, fix = '') => checks.push({ name, ok, fix });
  add('Node 18.17 فأحدث', +process.versions.node.split('.')[0] >= 18, 'ثبّت Node.js من nodejs.org');
  let chromium = null;
  try {
    const m = await import('playwright-core');
    chromium = m.chromium;
    add('playwright-core', true);
  } catch {
    add('playwright-core', false, `cd "${APP}" && npm install`);
  }
  if (chromium) {
    try {
      const b = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
      await b.close();
      add('Chromium', true);
    } catch {
      add('Chromium', false, `cd "${APP}" && npx playwright-core install --with-deps chromium-headless-shell`);
    }
  }
  const fonts = ['Amiri-Regular.ttf', 'Amiri-Bold.ttf', 'WarraqSigns-Regular.woff2'].every((f) => fs.existsSync(path.join(APP, 'public', 'fonts', f)));
  const { hasGhostscript } = await import('../lib/cmyk.js');
  const gsv = hasGhostscript();
  checks.push({ name: 'Ghostscript (لـ--cmyk وحده)', ok: true, optional: true, note: gsv ? gsv : 'غير مثبّت: لا تحويل لألوان المطابع (sudo apt install ghostscript)' });
  add('الخطوط', fonts, `node "${path.join(APP, 'scripts', 'fetch-fonts.mjs')}"`);
  let net = false;
  try {
    const s = await startServer();
    try {
      const j = await getJson(s.base, '/api/search?q=' + encodeURIComponent('الأربعين النووية'));
      net = (j.results || []).length > 0;
    } catch {}
    s.stop();
  } catch {}
  add('الوصول إلى «تراث»', net, 'تحقق من الاتصال بالإنترنت (turath.io)');
  if (JSON_OUT) return console.log(JSON.stringify({ ok: checks.every((c) => c.ok), checks }));
  for (const c of checks) say(`${c.ok ? '✓' : '✗'} ${c.name}${c.note ? ': ' + c.note : ''}${c.ok ? '' : '\n    الحل: ' + c.fix}`);
  if (!checks.every((c) => c.ok)) process.exit(1);
}

const HELP = fs.readFileSync(new URL(import.meta.url), 'utf8').split('\n').slice(1, 39).map((l) => l.replace(/^\/\/ ?/, '').replace(/\bwarraq /g, PROG + ' ')).join('\n').replace(/^ورّاق بلا واجهة/, PROG === 'midad' ? 'المِداد (بمحرّك ورّاق)' : 'ورّاق بلا واجهة');
if (!cmd || cmd === 'help' || cmd === '--help' || cmd === '-h' || opt.help) {
  console.log(HELP);
  process.exit(0);
}
if (cmd === 'styles') await styles();
else if (cmd === 'doctor') await doctor();
else if (cmd === 'preview') await preview();
else if (['search', 'info', 'toc', 'render', 'cover'].includes(cmd)) {
  const s = await startServer().catch((e) => die(e.message));
  try {
    await { search, info, toc, render, cover }[cmd](s.base);
  } catch (e) {
    die(e.message || String(e));
  } finally {
    s.stop();
  }
} else die(`أمرٌ غير معروف: ${cmd}. اكتب ${PROG} help`);
