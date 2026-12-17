// ما تشترك فيه أداة سطر الأوامر (cli/warraq.mjs) واختبارات التنضيد الذهبية: تشغيل الخادم، وفحص الصفحات المنضَّدة
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { inflateRawSync } from 'node:zlib';
import { zipEntries } from '../shared/docx-import.js';

export const APP = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

/**
 * خادم ورّاق في عمليةٍ مستقلة على منفذٍ محلي (لخطوط المستند وصوره، ولجلب الكتب).
 * المنفذ الفعلي يُقرأ مما يطبعه الخادم: إن كان المطلوب مشغولاً انتقل هو إلى التالي.
 */
export async function startServer() {
  const port = 43900 + Math.floor(Math.random() * 90);
  const srv = spawn(process.execPath, ['server.js'], { cwd: APP, env: { ...process.env, PORT: String(port), HOST: '127.0.0.1' }, stdio: ['ignore', 'pipe', 'pipe'] });
  let err = '';
  let actual = null;
  srv.stderr.on('data', (d) => (err += d));
  srv.stdout.on('data', (d) => {
    const m = /localhost:(\d+)/.exec(String(d));
    if (m) actual = +m[1];
  });
  const t0 = Date.now();
  while (Date.now() - t0 < 30_000) {
    if (srv.exitCode != null) break;
    if (actual) {
      try {
        await fetch(`http://127.0.0.1:${actual}/`);
        return { srv, base: `http://127.0.0.1:${actual}`, stop: () => srv.kill() };
      } catch {}
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  srv.kill();
  throw new Error('لم يبدأ خادم ورّاق' + (err.trim() ? ': ' + err.trim().slice(0, 500) : ' خلال ٣٠ ثانية (الجهاز مشغول؟ أعد المحاولة)'));
}

/** يُنفَّذ داخل المستند المنضَّد: ما في كل صفحة (النوع، والفيض، وطول النص) */
export function pageProbe() {
  const out = [];
  for (const [i, pg] of [...document.querySelectorAll('#book > section.page')].entries()) {
    const body = pg.querySelector(':scope > .body');
    if (!body) continue;
    const box = body.getBoundingClientRect();
    // حدّ الجسم في الصفحة: ارتفاعه في التخطيط (صفحة العنوان قد تُصغَّر بتحويلٍ فيصغر مستطيلها المرسوم)
    const limit = box.top + (body.offsetHeight || box.height);
    // الفيض: عنصرٌ نصيٌّ ينزل عن حدّ جسم الصفحة (لا يُحسب ما خُفي عمداً)
    let over = 0;
    for (const el of body.querySelectorAll('p, li, div, span, table')) {
      if (!el.textContent.trim() || !el.getClientRects().length) continue;
      const r = el.getBoundingClientRect();
      if (r.height && r.bottom > limit + 2) over = Math.max(over, Math.round(r.bottom - limit));
    }
    const flow = pg.querySelector('.flow');
    const text = (flow ? flow.textContent : body.textContent).replace(/\s+/g, ' ').trim();
    // الامتلاء: ما شغله المتن والحواشي من ارتفاع الصفحة (٪)
    let used = 0;
    if (flow && flow.lastElementChild) used += flow.lastElementChild.getBoundingClientRect().bottom - box.top;
    const notes = pg.querySelector('.notes');
    if (notes && notes.querySelector('.fn')) used += notes.getBoundingClientRect().height;
    const fill = box.height ? Math.round((Math.min(used, box.height) / box.height) * 100) : 0;
    // السطر الممدود: فقرةٌ مكسورة في ذيل الصفحة (.brk) آخرُ سطرٍ منها كلمةٌ أو كلمتان، فيمدّها الضبط على عرض السطر كله
    // (كان يقع حين يُقاس النص بخطٍّ بديل ثم يُرسم بخطه)
    let stretch = '';
    const last = flow && flow.querySelector(':scope > p.p.brk:last-of-type');
    if (last) {
      const words = [];
      const tw = document.createTreeWalker(last, NodeFilter.SHOW_TEXT);
      for (let n = tw.nextNode(); n; n = tw.nextNode()) {
        const re = /\S+/g;
        let m;
        while ((m = re.exec(n.data))) {
          const r = document.createRange();
          r.setStart(n, m.index);
          r.setEnd(n, m.index + m[0].length);
          const rc = r.getClientRects();
          if (rc.length) words.push({ t: m[0], b: rc[rc.length - 1].bottom });
        }
      }
      const lb = Math.max(...words.map((w) => w.b));
      const lh = parseFloat(getComputedStyle(last).lineHeight) || 20;
      const onLast = words.filter((w) => w.b > lb - lh * 0.5);
      if (words.length > onLast.length && onLast.length <= 2) stretch = onLast.map((w) => w.t).join(' ');
    }
    out.push({ i: i + 1, kind: pg.className.split(' ')[1] || '', part: pg.classList.contains('hs-partpg'), over, chars: text.length, fill, stretch, text: text.slice(0, 40) });
  }
  return out;
}

/**
 * عيوب الإخراج من نتيجة pageProbe: الفيض، وصفحة متنٍ فارغة، وصفحةٌ لسطرٍ قصير
 * (سطرٌ أقل من ٣٠ حرفاً وحده، أو أقل من ١٦٠ في ذيل قسمٍ تليه صفحةٌ بيضاء أو عنوان جزء)
 */
export function qualityIssues(pp) {
  const content = pp.filter((p) => p.kind === 'content');
  const lastContent = content.length ? content[content.length - 1].i : 0;
  const byI = new Map(pp.map((p) => [p.i, p]));
  const tailOf = (p) => {
    const nx = byI.get(p.i + 1);
    return nx && (nx.kind === 'blank' || nx.part);
  };
  return {
    overflow: pp.filter((p) => p.over > 0),
    empty: content.filter((p) => !p.chars),
    runts: content.filter((p) => p.chars && !p.part && p.i !== lastContent && (p.chars < 30 || (p.chars < 160 && tailOf(p)))),
    // صفحةٌ ثلثها أو أقل ممتلئ ثم صفحةٌ جديدة (باب أو حديث يبدأ صفحة): ليست عيباً في التنضيد، لكنها تُراجع
    // (كثرتها تعني أن «كل قسمٍ في صفحة» يهدر الورق: sharhEnd=ornament أو chapterNewPage=false)
    sparse: content.filter((p) => p.chars >= 30 && !p.part && p.i !== lastContent && p.fill > 0 && p.fill <= 33),
    stretched: content.filter((p) => p.stretch),
  };
}

/** ملف Word: سليمٌ؟ وكم حاشيةً فيه */
export function docxFootnotes(buf) {
  const z = zipEntries(buf);
  const read = (n) => {
    const e = z.get(n);
    if (!e) return null;
    return (e.method === 8 ? inflateRawSync(e.data) : Buffer.from(e.data)).toString('utf8');
  };
  const docXml = read('word/document.xml');
  const notes = read('word/footnotes.xml') || '';
  // (المعرّفان ‎-1 و0 فاصلا الحواشي في Word)
  return { ok: !!docXml && docXml.includes('</w:document>'), footnotes: (notes.match(/<w:footnote\b[^>]*w:id="[1-9]/g) || []).length };
}
