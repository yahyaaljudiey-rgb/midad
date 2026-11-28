// تنزيل الخطوط العربية المفتوحة (رخصة OFL) إلى public/fonts ليستعملها محرك PDF محلياً دون إنترنت
// الاستعمال: npm run fonts
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public', 'fonts');
// مثبَّت على إيداعٍ بعينه في مستودع Google Fonts، وكل ملفٍ يُطابَق ببصمته (SHA-256) قبل حفظه
const COMMIT = '5026800714d07231937d92eb4cceabf06e05d74e';
const RAW = `https://raw.githubusercontent.com/google/fonts/${COMMIT}/ofl/`;
const sha256 = (buf) => crypto.createHash('sha256').update(buf).digest('hex');

// [المسار في مستودع Google Fonts، اسم الملف المحلي (أو أسماء لنفس الملف المتغير)، البصمة]
const FILES = [
  ['amiri/Amiri-Regular.ttf', ['Amiri-Regular.ttf'], 'ab391c4147d054c48976e98322ad0eefe1427aa0e0502a12a4c75d80a70cfcd7'],
  ['amiri/Amiri-Bold.ttf', ['Amiri-Bold.ttf'], 'cfccb794268e7d573d857e6d6a67f89cf8a053e8ffd85dfa0c8ec1bb36fc4827'],
  ['scheherazadenew/ScheherazadeNew-Regular.ttf', ['ScheherazadeNew-Regular.ttf'], '794bac8dc9e83d1d620bc471ea694f5f31d0965ce8006490a79dfc51a2d283b3'],
  ['scheherazadenew/ScheherazadeNew-Bold.ttf', ['ScheherazadeNew-Bold.ttf'], '91363517a63dbc7448b5814226d33d845b26b32a461cd159ea0b3f23c7effd2d'],
  ['lateef/Lateef-Regular.ttf', ['Lateef-Regular.ttf'], 'fcbd9e0227a4d7238880defa5fd74c012d69351150709e559a8577446145c2fc'],
  ['lateef/Lateef-Bold.ttf', ['Lateef-Bold.ttf'], 'eee405eeb4e81491b0b659fb40dc016765292022d74406c616f72501e160afe2'],
  ['arefruqaa/ArefRuqaa-Regular.ttf', ['ArefRuqaa-Regular.ttf'], 'ceb786d83ba92f35e96efcd8623c2858d288e0c543c8761ba35b1020989464f9'],
  ['arefruqaa/ArefRuqaa-Bold.ttf', ['ArefRuqaa-Bold.ttf'], '247071015b7eefd63f94d6e47949c5d10294ed31bd432f809ba9a219d93f91bb'],
  ['notonaskharabic/NotoNaskhArabic%5Bwght%5D.ttf', ['NotoNaskhArabic-Regular.ttf', 'NotoNaskhArabic-Bold.ttf'], '67b5a525a661b607971fbd3f96a81b89d3a768e74534fca84f18ac97e6fab72f'],
  ['markazitext/MarkaziText%5Bwght%5D.ttf', ['MarkaziText-Regular.ttf', 'MarkaziText-Bold.ttf'], '424b7331681160ff2a4b209bfc356ea9564d429a7daea43ee4dc28de8ff4f9fe'],
  ['reemkufi/ReemKufi%5Bwght%5D.ttf', ['ReemKufi-Regular.ttf', 'ReemKufi-Bold.ttf'], '33ead1986cd48c138c4d906c9e5a6341877268461f97623409a2014de1cd4aa4'],
  ['elmessiri/ElMessiri%5Bwght%5D.ttf', ['ElMessiri-Regular.ttf', 'ElMessiri-Bold.ttf'], '5d58d5259d2accccba39cffe12e1226e88b6afc5150e3605eb2a9c2fe06ccab0'],
  // خط المسند (العربية الجنوبية القديمة): لغلاف «مسند»
  ['notosansoldsoutharabian/NotoSansOldSouthArabian-Regular.ttf', ['NotoSansOldSouthArabian-Regular.ttf'], '54df22db482aef96a0f4aa7eb9e0a7bc92f4af281dec93ca7d16d03a42ef20a5'],
];

fs.mkdirSync(DIR, { recursive: true });
let ok = 0;
const bad = [];
for (const [src, names, hash] of FILES) {
  const files = names.map((n) => path.join(DIR, n));
  // الموجود يُقبل إن طابقت بصمته، وإلا نُزّل من جديد (نسخةٌ قديمة أو تالفة)
  if (files.every((f) => fs.existsSync(f) && sha256(fs.readFileSync(f)) === hash)) {
    ok++;
    continue;
  }
  try {
    const r = await fetch(RAW + src);
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const buf = Buffer.from(await r.arrayBuffer());
    const got = sha256(buf);
    if (got !== hash) throw new Error(`البصمة لا تطابق (${got.slice(0, 12)}…)`);
    for (const f of files) fs.writeFileSync(f, buf);
    console.log('✓', names.join(', '));
    ok++;
  } catch (e) {
    bad.push(src);
    console.warn('✗', src, e.message);
  }
}
console.log(`تم: ${ok}/${FILES.length}.`);
// البناء لا يمضي بخطوطٍ ناقصة أو مُبدَّلة
if (bad.length) {
  console.error('لم تُنزَّل كل الخطوط؛ أعد المحاولة مع اتصالٍ بالإنترنت.');
  process.exit(1);
}
