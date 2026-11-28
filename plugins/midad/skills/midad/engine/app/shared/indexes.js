// الفهارس الفنية: الآيات القرآنية، والأحاديث النبوية (أطرافها)، والأشعار (على القوافي).
// تُجمع مداخلها من نموذج الإخراج بعد تركيبه، ويُعلَّم كل موضعٍ منها (r.ix في المقطع، b.ix في البيت)؛
// والمحرّك (typeset/engine.js) يعرف بعد التنضيد في أي صفحةٍ وقع كل موضع، فيكتب الفهارس بأرقام صفحاتها الحقيقية.
import { suraName } from './quran.js';
import { nabawiRanges } from './typo-rules.js';

export const INDEX_KINDS = ['quran', 'hadith', 'poetry'];
export const INDEX_TITLES = { quran: 'فهرس الآيات القرآنية', hadith: 'فهرس الأحاديث النبوية', poetry: 'فهرس الأشعار' };

const HARAKAT = /[ً-ٰٟـۖ-ۭ]/g;
const plain = (s) => String(s || '').replace(HARAKAT, '').replace(/\s+/g, ' ').trim();
/** للترتيب الهجائي: الهمزات ألفاً، والتاء المربوطة هاءً، والألف المقصورة ياءً، بلا تشكيل ولا علامات */
export const sortKey = (s) =>
  plain(s)
    .replace(/[«»"“”()[\]﴿﴾{}.,،؛:!?؟…\-–—*]/g, ' ')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/\s+/g, ' ')
    .trim();
/** أول الكلام: كلماتٌ بعدد n، و«…» إن بقي */
const head = (s, n) => {
  // (بتشكيله كما في الكتاب: الآية خاصةً لا تُكتب بلا حركاتها)
  const w = String(s || '').replace(/\u0640/g, '').replace(/\s+/g, ' ').trim().replace(/^[«"“(﴿\s]+/, '').replace(/[»"”)﴾\s]+$/, '').split(' ').filter(Boolean);
  return w.slice(0, n).join(' ') + (w.length > n ? '…' : '');
};

// حروف الهجاء بترتيبها (للقوافي)
const ABJAD = 'ءابتثجحخدذرزسشصضطظعغفقكلمنهوي';
/** رويّ البيت: آخر حرفٍ من عجزه، بعد ألف الإطلاق أو واوه أو يائه (كاسيا ← ي، ظلموني ← ن) */
export function rawiOf(line) {
  let t = plain(line).replace(/[^ء-ي]+$/g, '');
  t = t.replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي');
  if (t.length > 2 && /[اوي]$/.test(t)) t = t.slice(0, -1);
  const c = t[t.length - 1] || '';
  return c === 'ة' ? 'ه' : 'أإآ'.includes(c) ? 'ا' : c;
}
const rawiRank = (c) => {
  const i = ABJAD.indexOf(c === 'ا' ? 'ا' : c);
  return i < 0 ? 99 : i;
};

// للفهرس وحده (قاعدة العريض كما هي): نصٌّ بين علامتي تنصيص بعد «وفي حديث:» أو «في الحديث:» أو «حديث فلان:»
const HADITH_CUE = /(?:^|[\s(،.؛])(?:و|ف)?(?:في\s+)?(?:ال)?حديث(?:\s+[^\s:«"“]{1,20}){0,8}\s*:?\s*(?=[«"“])/g;
const CLOSE_Q = { '«': '»', '"': '"', '“': '”' };
/** مدى كل حديثٍ في نص الفقرة: قول النبي ﷺ (nabawiRanges) وما بعد «في حديث»، بلا تداخل */
export function hadithRanges(text) {
  const out = nabawiRanges(text).slice();
  HADITH_CUE.lastIndex = 0;
  let m;
  while ((m = HADITH_CUE.exec(text))) {
    const e = m.index + m[0].length;
    const c = text.indexOf(CLOSE_Q[text[e]], e + 1);
    if (c > e + 1 && c - e < 1200) out.push([e, c + 1]);
  }
  out.sort((a, b) => a[0] - b[0]);
  const res = [];
  for (const r of out) if (!res.length || r[0] >= res[res.length - 1][1]) res.push(r);
  return res;
}

// عنوان كتابٍ بين علامتين («صحيح ابن حبان») لا حديث
const BOOK_TITLE = /^(?:ال)?(?:صحيح|سنن|مسند|مصنف|معجم|جامع|شرح|كتاب|تاريخ|مستدرك|موطأ|مختصر|تفسير|فتح|طبقات|سير|تهذيب|الترغيب|حلية|شعب|مشكاة|بلوغ|رياض|عمدة)(?:\s|$)/;
/**
 * هل ما بين العلامتين حديث؟ نصٌّ بين علامتي تنصيص كاملتين، ثلاث كلماتٍ فأكثر، ليس عنوان كتاب،
 * ولا يليه «أي» (لفظٌ من الحديث يُشرح: «بني الإسلام» أي: أُسّس)
 */
function isHadith(said, after) {
  const t = String(said).trim();
  const open = t[0];
  if (!CLOSE_Q[open] || t[t.length - 1] !== CLOSE_Q[open]) return false;
  const inner = plain(t.slice(1, -1));
  if (inner.split(' ').length < 3 || BOOK_TITLE.test(inner)) return false;
  return !/^\s*[-–(]?\s*أي\b/.test(plain(after));
}

/** يقسم المقطع r عند الموضع k (من نصه) إلى مقطعين بخصائصه نفسها */
const splitRun = (r, k) => [
  { ...r, s: r.s.slice(0, k) },
  { ...r, s: r.s.slice(k) },
];

/**
 * يجمع مداخل الفهارس من النموذج ويعلّم مواضعها. kinds: من INDEX_KINDS.
 * @returns {{kinds:string[], entries:Object<string,{kind,key,label,sub,order}>}}
 */
export function collectIndexes(doc, kinds) {
  const want = new Set((kinds || []).filter((k) => INDEX_KINDS.includes(k)));
  const entries = {};
  if (!want.size || !doc || !Array.isArray(doc.blocks)) return { kinds: [], entries };
  const byKey = new Map();
  let n = 0;
  // مدخلٌ واحد لكل آيةٍ أو حديثٍ أو بيت (وإن تكرر في الكتاب: مواضعه أرقامٌ عدة)
  const entry = (kind, key, make) => {
    const k = kind + '|' + key;
    if (!byKey.has(k)) {
      const id = kind[0] + ++n;
      byKey.set(k, id);
      entries[id] = { kind, ...make() };
    }
    return byKey.get(k);
  };

  const runsOf = (runs, inNote) => {
    if (!Array.isArray(runs)) return runs;
    let out = runs;
    // الآيات: المقطع القرآني بعنوانه في المصحف (من المحلّل)
    if (want.has('quran')) {
      for (const r of out) {
        if (r.k !== 'q' || r.ix || !Array.isArray(r.qa) || r.qa.length !== 3 || !suraName(r.qa[0])) continue;
        const [su, from, to] = r.qa;
        r.ix = entry('quran', su + ':' + from + '-' + to, () => ({
          key: su * 10000 + from,
          label: head(r.s, 7),
          sub: suraName(su),
          num: from === to ? String(from) : from + '-' + to,
        }));
      }
    }
    // الأحاديث: قول النبي ﷺ بعد «قال ﷺ» ونحوها (قاعدة العريض نفسها)، يُقسم المقطع عند أوله فيُعلَّم موضعه بالضبط
    if (want.has('hadith') && !inNote) {
      const text = out.map((r) => (r.k === 'r' || typeof r.s !== 'string' ? '' : r.s)).join('');
      const ranges = hadithRanges(text);
      if (ranges.length) {
        const res = [];
        let at = 0;
        let ri = 0;
        for (const r of out) {
          if (r.k === 'r' || typeof r.s !== 'string') {
            res.push(r);
            continue;
          }
          let cur = r;
          let base = at;
          at += r.s.length;
          while (ri < ranges.length && ranges[ri][0] < at) {
            const [x, y] = ranges[ri++];
            const said = text.slice(x, y);
            if (!isHadith(said, text.slice(y, y + 12))) continue;
            const k = x - base;
            const id = entry('hadith', sortKey(said).split(' ').slice(0, 6).join(' '), () => ({ key: sortKey(said), label: head(said, 8) }));
            if (k > 0 && k < cur.s.length) {
              const [a, b] = splitRun(cur, k);
              res.push(a);
              cur = { ...b, ix: id };
              base = x;
            } else if (!cur.ix) cur = { ...cur, ix: id };
          }
          res.push(cur);
        }
        out = res;
      }
    }
    return out;
  };

  for (const b of doc.blocks) {
    if (b.type === 'para') b.runs = runsOf(b.runs, false);
    else if (b.type === 'verse' && want.has('poetry') && Array.isArray(b.parts) && b.parts[0]) {
      const sadr = String(b.parts[0] || '');
      const ajuz = String(b.parts[1] || b.parts[0] || '');
      const rawi = rawiOf(ajuz);
      b.ix = entry('poetry', sortKey(sadr + ' ' + ajuz), () => ({ key: sortKey(sadr), label: head(sadr, 7), rawi }));
    }
  }
  for (const nt of Object.values(doc.notes || {})) {
    if (!nt || !Array.isArray(nt.segs)) continue;
    for (const sg of nt.segs) if (sg && Array.isArray(sg.runs)) sg.runs = runsOf(sg.runs, true);
  }
  const index = { kinds: INDEX_KINDS.filter((k) => want.has(k)), entries, titles: INDEX_TITLES };
  // ترتيب كل فهرس (يكتبه المحرّك كما هو)
  index.order = Object.fromEntries(index.kinds.map((k) => [k, sortedEntries(index, k).map((e) => e.id)]));
  return index;
}

/** مداخل فهرسٍ بترتيبه: الآيات بترتيب المصحف، والأحاديث هجائياً، والأشعار على القوافي ثم هجائياً */
export function sortedEntries(index, kind) {
  const list = Object.entries(index.entries)
    .filter(([, e]) => e.kind === kind)
    .map(([id, e]) => ({ id, ...e }));
  if (kind === 'quran') list.sort((a, b) => a.key - b.key);
  else if (kind === 'poetry') list.sort((a, b) => rawiRank(a.rawi) - rawiRank(b.rawi) || a.key.localeCompare(b.key, 'ar'));
  else list.sort((a, b) => a.key.localeCompare(b.key, 'ar'));
  return list;
}
