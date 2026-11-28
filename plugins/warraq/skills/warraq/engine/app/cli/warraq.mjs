#!/usr/bin/env node
// ورّاق بلا واجهة: البحث عن كتب التراث، وتنضيدها PDF وWord بأساليب دور النشر، مع فحص الإخراج.
//
//   warraq search <كلمات>                   كتبٌ من «تراث» (والشاملة المحلية إن وُجدت)
//   warraq info <رقم>                        بيانات الكتاب ومجلداته
//   warraq toc <رقم> [--depth n]             فهرس الكتاب بصفحات المصدر (لاختيار عيّنةٍ من كلام المؤلف أو بابٍ بعينه)
//   warraq preview <ملف.pdf> <صفحات>        صور صفحاتٍ للنظر فيها (1,5,10-12 أو last) — يحتاج pdftoppm
//   warraq styles                            الأساليب المتاحة
//   warraq render <رقم> [خيارات]             تنضيد مجلد (أو جزءٍ منه) إلى PDF وWord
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
//   --print <تسلسل>      صفحات البداية في نسخة الطباعة (تُفعّلها). الأصل: half,blank,cover,blank,basmala,blank
//                        (كلٌّ في صفحةٍ فردية والمتن فردية)؛ والأنواع blank وhalf وcover وbasmala
//   --json               التقرير بصيغة JSON (للبرامج)
import fs from 'node:fs';
import path from 'node:path';
import { APP, startServer, pageProbe, qualityIssues, docxFootnotes } from './lib.mjs';

const argv = process.argv.slice(2);
const cmd = argv[0];
const pos = [];
const opt = { set: [] };
for (let i = 1; i < argv.length; i++) {
  const a = argv[i];
  if (!a.startsWith('--')) pos.push(a);
  else {
    const k = a.slice(2);
    if (['pdf', 'docx', 'json', 'help'].includes(k)) opt[k] = true;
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
  if (q.length < 2) die('اكتب كلمتين للبحث: warraq search الفتح المبين');
  const j = await getJson(base, '/api/search?q=' + encodeURIComponent(q));
  const res = (j.results || []).filter((r) => r.id).slice(0, 25);
  if (JSON_OUT) return console.log(JSON.stringify({ ok: true, results: res.map(({ id, name, author, cat, src, srcName, source }) => ({ id, name, author, cat, src, srcName, match: source })) }));
  if (!res.length) return say('لا نتائج.');
  for (const r of res) say(`${String(r.id).padStart(6)}  ${r.name}${r.author ? ' — ' + r.author : ''}${r.source === 'text' ? '  (ورد في نصه)' : ''}`);
}

async function info(base) {
  const id = pos[0];
  if (!id) die('رقم الكتاب مطلوب: warraq info 8889');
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
  if (!id) die('رقم الكتاب مطلوب: warraq toc 8889');
  const b = await getJson(base, '/api/book?id=' + encodeURIComponent(id));
  const depth = +opt.depth || 2;
  const hs = ((b.book && b.book.indexes && b.book.indexes.headings) || []).filter((h) => h.level <= depth);
  if (JSON_OUT) return console.log(JSON.stringify({ ok: true, headings: hs }));
  if (!hs.length) return say('لا فهرس لهذا الكتاب في المصدر.');
  for (const h of hs) say(`${String(h.page).padStart(5)}  ${'  '.repeat(h.level - 1)}${h.title}`);
}

async function preview() {
  const [file, spec] = pos;
  if (!file || !spec) die('warraq preview ملف.pdf 1,5,10-12 [--out مجلد]');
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

async function render(base) {
  const t0 = Date.now();
  const { parseVolume } = await import('../shared/parser.js');
  const { composeVolume } = await import('../shared/compose.js');
  const { buildQuranIndex } = await import('../shared/quran.js');
  const { cleanRenderSettings, publicStyles, styleExtras } = await import('../lib/styles.js');
  const { styleSettings, DEFAULT_BOOK_STYLE } = await import('../shared/presets.js');
  const { renderPdf, closeBrowser } = await import('../lib/render-pdf.js');

  // ١) الكتاب: من «تراث» برقمه، أو من ملفٍ محفوظ
  let book, pages, cover, name, label = '';
  if (opt.file) {
    const fx = JSON.parse(fs.readFileSync(opt.file, 'utf8'));
    ({ book, pages } = fx);
    name = (book && book.meta && book.meta.name) || path.basename(opt.file, '.json');
    cover = fx.cover || {};
  } else {
    const id = pos[0];
    if (!id) die('رقم الكتاب مطلوب: warraq render 8889 --vol 1');
    const b = await getJson(base, '/api/book?id=' + encodeURIComponent(id));
    const vols = b.volumes && b.volumes.length ? b.volumes : [{ vol: '1', start: 1, end: b.totalPages }];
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
    say(`يُجلب: ${b.name}${label ? ' — ' + label : ''} (ص ${from}–${to})…`);
    book = b.book;
    pages = await pagesOf(base, b.id, from, to);
    cover = b.cover || {};
    name = b.name;
  }
  if (!pages || !pages.length) die('لا صفحات في الكتاب');

  // ٢) الأسلوب والإعدادات
  const all = publicStyles();
  const styleId = opt.style || DEFAULT_BOOK_STYLE;
  const st = all.find((s) => s.id === styleId);
  if (!st) die(`لا أسلوب «${styleId}». المتاح: ${all.map((s) => s.id).join('، ')}`);
  const kind = (st.settings && st.settings.kind) === 'research' ? 'research' : 'books';
  const raw = applySets(styleSettings(st, kind), opt.set);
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
  const parsed = parseVolume(book, pages, { matnQawluhu: settings.matnQawluhu !== false, mergeBrokenParagraphs: settings.mergeBroken !== false, quran });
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
    headings: Object.keys(layout.headingPages || {}).length,
    typography: layout.typo,
    warnings: layout.warnings,
    issues: {
      overflow: q.overflow.map((p) => ({ page: p.i, px: p.over })),
      emptyPages: q.empty.map((p) => p.i),
      shortPages: q.runts.map((p) => ({ page: p.i, text: p.text })),
    },
    // للمراجعة لا للرفض: صفحاتٌ ثلثها ممتلئ قبل صفحةٍ جديدة
    sparsePages: q.sparse.map((p) => ({ page: p.i, fill: p.fill })),
    docx,
    seconds: +((Date.now() - t0) / 1000).toFixed(1),
  };
  if (JSON_OUT) return console.log(JSON.stringify(report));
  say(`\n✓ ${report.pages} صفحة (المتن ${report.contentPages}) من ${report.sourcePages} صفحة في المصدر، بأسلوب «${st.name}»، في ${report.seconds} ث`);
  for (const f of Object.values(files)) say('  ' + f);
  const ty = layout.typo || {};
  say(`  الضبط: ${ty.kashida || 0} كشيدة، ${ty.widows || 0} أرمل و${ty.orphans || 0} يتيم عولجت، ${ty.squeezed || 0} ذيل قسم ضُغط`);
  if (docx) say(`  Word: ${docx.ok ? 'سليم' : 'تالف!'}، ${docx.footnotes} حاشية`);
  const bad = [
    ...report.issues.overflow.map((x) => `فيضٌ في ص${x.page} (+${x.px}px)`),
    ...report.issues.emptyPages.map((x) => `صفحة متنٍ فارغة: ص${x}`),
    ...report.issues.shortPages.map((x) => `صفحةٌ لسطرٍ قصير: ص${x.page} «${x.text}»`),
    ...(report.warnings || []).map((w) => `تحذير المحرك: ${w}`),
  ];
  if (bad.length) say('  يُراجع:\n' + bad.map((b) => '   - ' + b).join('\n'));
  else say('  لا عيوب في الفحص الآلي.');
  const sp = report.sparsePages;
  if (sp.length) say(`  ${sp.length} صفحةً ثلثها ممتلئ أو أقل قبل صفحةٍ جديدة (${sp.slice(0, 12).map((x) => 'ص' + x.page).join('، ')}${sp.length > 12 ? '…' : ''})${sp.length >= 8 ? ' — كثيرة: جرّب --set sharhEnd=ornament' : ''}`);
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
  for (const c of checks) say(`${c.ok ? '✓' : '✗'} ${c.name}${c.ok ? '' : '\n    الحل: ' + c.fix}`);
  if (!checks.every((c) => c.ok)) process.exit(1);
}

const HELP = fs.readFileSync(new URL(import.meta.url), 'utf8').split('\n').slice(1, 27).map((l) => l.replace(/^\/\/ ?/, '')).join('\n');
if (!cmd || cmd === 'help' || opt.help) {
  console.log(HELP);
  process.exit(0);
}
if (cmd === 'styles') await styles();
else if (cmd === 'doctor') await doctor();
else if (cmd === 'preview') await preview();
else if (['search', 'info', 'toc', 'render'].includes(cmd)) {
  const s = await startServer().catch((e) => die(e.message));
  try {
    await { search, info, toc, render }[cmd](s.base);
  } catch (e) {
    die(e.message || String(e));
  } finally {
    s.stop();
  }
} else die(`أمرٌ غير معروف: ${cmd}. اكتب warraq help`);
