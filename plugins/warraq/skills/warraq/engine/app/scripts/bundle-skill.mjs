// يبني مستودع مهارة ورّاق العام (إضافة Claude Code): المهارة من skill/warraq، والمحرّك من app بلا ما لا يلزم التنضيد
// ولا ما لا يجوز نشره (خط «أضواء السلف» مشتقٌّ من Lotus التجاري).
//   node app/scripts/bundle-skill.mjs [مجلد الإخراج]     (الأصل: ../warraq-skill بجانب المستودع)
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const APP = path.join(ROOT, 'app');
const OUT = path.resolve(process.argv[2] || path.join(ROOT, '..', 'warraq-skill'));
const PLUGIN = path.join(OUT, 'plugins', 'warraq');
const SKILL = path.join(PLUGIN, 'skills', 'warraq');
const ENGINE = path.join(SKILL, 'engine');

// ما لا يدخل المحرّك المنشور (بالنسبة إلى app/)
const EXCLUDE = [
  'node_modules',
  'test',
  'test-output',
  'data',
  'docs',
  'book-dump.bat',
  'public/covers/builtin', // صور الأغلفة الجاهزة لاستوديو الأغلفة (١٦٠ م.ب)
  'public/covers/demo',
  'public/books',
  'public/admin',
  'public/muharrir',
  'public/fonts/AdwaAssalaf-Regular.ttf', // مشتقٌّ من Lotus (Linotype): لا يُعاد توزيعه
  'public/fonts/AdwaAssalaf-Bold.ttf',
];
const skip = (rel) => EXCLUDE.some((e) => rel === e || rel.startsWith(e + '/'));

function copyTree(src, dst, rel = '') {
  for (const ent of fs.readdirSync(src, { withFileTypes: true })) {
    const r = rel ? rel + '/' + ent.name : ent.name;
    if (skip(r)) continue;
    const s = path.join(src, ent.name);
    const d = path.join(dst, ent.name);
    if (ent.isDirectory()) {
      fs.mkdirSync(d, { recursive: true });
      copyTree(s, d, r);
    } else if (ent.isFile()) fs.copyFileSync(s, d);
  }
}

const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const sha = execSync('git rev-parse --short HEAD', { cwd: ROOT }).toString().trim();
// (نسخةٌ من تعديلاتٍ لم تُحفظ: بختمٍ زمني، فيُعيد setup نسخها)
const dirty = execSync('git status --porcelain -- app skill', { cwd: ROOT }).toString().trim() ? '+' + new Date().toISOString().replace(/\D/g, '').slice(0, 14) : '';
const VERSION = `${pkg.version}-${sha}${dirty}`;
// رقم إصدار الإضافة يزيد مع كل إيداع (1.0.<عدد الإيداعات>)، فيصل التحديث إلى من ثبّتها
const count = execSync('git rev-list --count HEAD', { cwd: ROOT }).toString().trim();
const PLUGIN_VERSION = pkg.version.split('.').slice(0, 2).join('.') + '.' + count;

// ١) المهارة (يُبقى .git في مجلد الإخراج إن كان مستودعاً)
fs.rmSync(path.join(OUT, 'plugins'), { recursive: true, force: true });
fs.mkdirSync(SKILL, { recursive: true });
copyTree(path.join(ROOT, 'skill', 'warraq'), SKILL);

// ٢) المحرّك
fs.mkdirSync(path.join(ENGINE, 'app'), { recursive: true });
copyTree(APP, path.join(ENGINE, 'app'));
fs.writeFileSync(path.join(ENGINE, 'VERSION'), VERSION + '\n');

// ٣) مرجع الأساليب من المحرّك نفسه (فلا يتخلّف عنه)
const { publicStyles } = await import(path.join(APP, 'lib', 'styles.js'));
const { DEFAULT_BOOK_STYLE } = await import(path.join(APP, 'shared', 'presets.js'));
let md = '# الأساليب (`--style <id>`)\n\nمولَّدٌ من المحرّك. لكل أسلوبٍ إعداداته وزخارفه؛ و`--set` يغيّر ما شئت فوقه.\n\n';
for (const s of publicStyles()) {
  const t = s.settings || {};
  const f = t.fonts || {};
  const p = t.page || {};
  md += `## ${s.name} — \`${s.id}\`${s.id === DEFAULT_BOOK_STYLE ? ' (الأصل)' : ''}${t.kind === 'research' ? ' [بحث]' : ''}\n\n${s.desc || ''}\n\n`;
  md += `- الصفحة ${p.w || 170}×${p.h || 240} مم · الخط ${f.body || 'Amiri'}${f.heading && f.heading !== f.body ? ' والعناوين ' + f.heading : ''} · المتن ${(t.sizes && t.sizes.body) || 16} والحواشي ${(t.sizes && t.sizes.note) || 12}\n`;
  md += `- زخارف: ${t.ornaments === false ? 'لا' : 'نعم'} · إطار صفحات المتن: ${t.frame ? 'نعم' : 'لا'} (وللغلاف زخرفته) · كشيدة: ${t.kashida === false ? 'لا' : 'نعم'}\n\n`;
}
fs.mkdirSync(path.join(SKILL, 'references'), { recursive: true });
fs.writeFileSync(path.join(SKILL, 'references', 'styles.md'), md);

// ٤) الإضافة وسوقها
const meta = {
  name: 'warraq',
  description: 'ورّاق: إخراج كتب التراث العربي والإسلامي PDF وWord بأساليب دور النشر — Typeset Arabic heritage books into print-ready PDF and Word',
  version: PLUGIN_VERSION,
  author: { name: 'Yahya Aljudiey' },
  homepage: 'https://github.com/yahyaaljudiey-rgb/warraq-skill',
  license: 'MIT',
  keywords: ['arabic', 'typesetting', 'turath', 'islamic', 'pdf', 'docx', 'kashida'],
};
fs.mkdirSync(path.join(PLUGIN, '.claude-plugin'), { recursive: true });
fs.writeFileSync(path.join(PLUGIN, '.claude-plugin', 'plugin.json'), JSON.stringify(meta, null, 2) + '\n');
fs.mkdirSync(path.join(OUT, '.claude-plugin'), { recursive: true });
fs.writeFileSync(
  path.join(OUT, '.claude-plugin', 'marketplace.json'),
  JSON.stringify({ name: 'warraq', owner: { name: 'Yahya Aljudiey' }, metadata: { description: meta.description }, plugins: [{ name: 'warraq', source: './plugins/warraq', description: meta.description, version: PLUGIN_VERSION }] }, null, 2) + '\n',
);
if (fs.existsSync(path.join(ROOT, 'skill', 'media'))) {
  fs.rmSync(path.join(OUT, 'media'), { recursive: true, force: true });
  fs.mkdirSync(path.join(OUT, 'media'), { recursive: true });
  copyTree(path.join(ROOT, 'skill', 'media'), path.join(OUT, 'media'));
}
for (const f of ['README.md', 'LICENSE']) {
  const src = path.join(ROOT, 'skill', f);
  if (fs.existsSync(src)) fs.copyFileSync(src, path.join(OUT, f));
}

const size = execSync(`du -sh "${OUT}" --exclude=.git`).toString().split('\t')[0];
console.log(`✓ ${OUT}  (الإضافة ${PLUGIN_VERSION}، المحرّك ${VERSION}، ${size})`);
