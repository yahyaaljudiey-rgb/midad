#!/usr/bin/env node
// تثبيت محرّك ورّاق لمهارة «المِداد»: يُنسخ من مجلد المهارة (engine/) إلى ‎~/.midad/engine‎،
// ويُثبَّت ما يلزمه (playwright-core وChromium بلا واجهة)، ثم يُفحص بـ«midad doctor».
// يُعاد تشغيله بأمان: لا يُنسخ ولا يُثبَّت إلا ما تغيّر.
//   node scripts/setup.mjs            التثبيت أو التحديث
//   node scripts/setup.mjs --force    إعادة النسخ والتثبيت
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(HERE, '..', 'engine');
const HOME = process.env.MIDAD_HOME || path.join(os.homedir(), '.midad');
const DEST = path.join(HOME, 'engine');
const FORCE = process.argv.includes('--force');
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const npx = process.platform === 'win32' ? 'npx.cmd' : 'npx';

const run = (bin, args, cwd) => {
  const r = spawnSync(bin, args, { cwd, stdio: 'inherit', shell: process.platform === 'win32' });
  return r.status === 0;
};
const ver = (dir) => {
  try {
    return fs.readFileSync(path.join(dir, 'VERSION'), 'utf8').trim();
  } catch {
    return '';
  }
};

if (+process.versions.node.split('.')[0] < 18) {
  console.error('✗ المِداد يحتاج Node.js 18.17 فأحدث (https://nodejs.org)');
  process.exit(1);
}
if (!fs.existsSync(path.join(SRC, 'app', 'cli', 'midad.mjs'))) {
  console.error('✗ لم أجد المحرّك في ' + SRC);
  process.exit(1);
}

// ١) نسخ المحرّك (مع إبقاء ما ثُبّت من قبل إن لم تتغير التبعيات)
const want = ver(SRC);
const have = ver(DEST);
if (FORCE || want !== have) {
  console.log(have ? `تحديث المحرّك: ${have} ← ${want}` : `تثبيت المحرّك ${want} في ${DEST}`);
  const keep = path.join(DEST, 'app', 'node_modules');
  const tmpKeep = path.join(HOME, '.node_modules.keep');
  const oldLock = fs.existsSync(path.join(DEST, 'app', 'package-lock.json')) ? fs.readFileSync(path.join(DEST, 'app', 'package-lock.json'), 'utf8') : '';
  const newLock = fs.readFileSync(path.join(SRC, 'app', 'package-lock.json'), 'utf8');
  const reuse = !FORCE && oldLock === newLock && fs.existsSync(keep);
  fs.mkdirSync(HOME, { recursive: true });
  if (reuse) fs.renameSync(keep, tmpKeep);
  // بيانات المستخدم (الأساليب المحفوظة، ومفتاح تشفيرها، والخطوط المرفوعة…) تبقى بعد التحديث
  const data = path.join(DEST, 'app', 'data');
  const tmpData = path.join(HOME, '.data.keep');
  const hasData = fs.existsSync(data);
  if (hasData) {
    fs.rmSync(tmpData, { recursive: true, force: true });
    fs.renameSync(data, tmpData);
  }
  fs.rmSync(DEST, { recursive: true, force: true });
  fs.cpSync(SRC, DEST, { recursive: true });
  if (reuse) fs.renameSync(tmpKeep, keep);
  if (hasData) {
    fs.rmSync(data, { recursive: true, force: true });
    fs.renameSync(tmpData, data);
  }
} else console.log(`المحرّك ${have} مثبّت في ${DEST}`);

// ٢) التبعيات
const appDir = path.join(DEST, 'app');
if (!fs.existsSync(path.join(appDir, 'node_modules', 'playwright-core'))) {
  console.log('تثبيت playwright-core…');
  if (!run(npm, ['ci', '--omit=dev', '--no-audit', '--no-fund'], appDir)) {
    console.error('✗ فشل npm ci');
    process.exit(1);
  }
}

// ٣) Chromium بلا واجهة (الإصدار الذي تطلبه playwright-core بالضبط)
console.log('التأكد من Chromium…');
if (!run(npx, ['playwright-core', 'install', 'chromium-headless-shell'], appDir)) {
  console.error('✗ فشل تنزيل Chromium. جرّب يدوياً:\n  cd "' + appDir + '" && npx playwright-core install --with-deps chromium-headless-shell');
}

// ٤) الفحص
const ok = run(process.execPath, [path.join(appDir, 'cli', 'midad.mjs'), 'doctor'], appDir);
console.log(ok ? `\n✓ جاهز. الأداة: node "${path.join(appDir, 'cli', 'midad.mjs')}"` : '\nبقي ما يحتاج علاجاً (انظر أعلاه).');
process.exit(ok ? 0 : 1);
