// توقيع التحديثات (ed25519): البرنامج لا يثبّت تحديثاً إلا إن وقّعه المفتاح الخاص لصاحب الإصدار.
// المفتاح العام في package.json (warraq.updateKey)، والخاص عند صاحب الإصدار وحده (لا يُرفع أبداً).
//
//   node app/scripts/release-sign.mjs keygen [مسار المفتاح الخاص]   ← يصنع زوج المفاتيح ويطبع العام
//   node app/scripts/release-sign.mjs sign <المثبّت> <الإصدار> [مسار المفتاح الخاص]   ← يكتب <المثبّت>.sig.json
//   node app/scripts/release-sign.mjs verify <المثبّت> <ملف التوقيع>   ← يتحقق بالمفتاح العام في package.json
//
// المسار الأصلي للمفتاح الخاص: WARRAQ_SIGNING_KEY أو ~/.warraq/update-signing.key
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { signedText, verifyManifest } from '../../electron/update-sign.cjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const DEF_KEY = process.env.WARRAQ_SIGNING_KEY || path.join(os.homedir(), '.warraq', 'update-signing.key');
const die = (m) => (console.error(m), process.exit(1));
const sha256 = (f) => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');

const [cmd, a, b, c] = process.argv.slice(2);
if (cmd === 'keygen') {
  const keyFile = a || DEF_KEY;
  if (fs.existsSync(keyFile)) die(`يوجد مفتاحٌ في ${keyFile}: لن يُكتب فوقه (الإصدارات المنشورة تعتمد عليه)`);
  const { publicKey, privateKey } = crypto.generateKeyPairSync('ed25519');
  fs.mkdirSync(path.dirname(keyFile), { recursive: true, mode: 0o700 });
  fs.writeFileSync(keyFile, privateKey.export({ type: 'pkcs8', format: 'pem' }), { mode: 0o600 });
  const pub = publicKey.export({ type: 'spki', format: 'der' }).toString('base64');
  console.log(`المفتاح الخاص: ${keyFile}  ← احفظ نسخةً منه في مكانٍ آمن؛ من دونه لا تُنشر تحديثات`);
  console.log(`المفتاح العام (ضعه في package.json ← warraq.updateKey):\n${pub}`);
} else if (cmd === 'sign') {
  if (!a || !b) die('الاستعمال: sign <المثبّت> <الإصدار> [المفتاح الخاص]');
  if (!/^\d+\.\d+\.\d+$/.test(b)) die('الإصدار مثل 1.0.2');
  const key = crypto.createPrivateKey(fs.readFileSync(c || DEF_KEY));
  const m = { version: b, file: path.basename(a), sha256: sha256(a), size: fs.statSync(a).size };
  m.sig = crypto.sign(null, Buffer.from(signedText(m)), key).toString('base64');
  fs.writeFileSync(a + '.sig.json', JSON.stringify(m, null, 1));
  console.log(`وُقِّع: ${a}.sig.json  sha256:${m.sha256}`);
} else if (cmd === 'verify') {
  if (!a || !b) die('الاستعمال: verify <المثبّت> <ملف التوقيع>');
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  const m = JSON.parse(fs.readFileSync(b, 'utf8'));
  const err = verifyManifest(m, pkg.warraq && pkg.warraq.updateKey);
  if (err) die('التوقيع غير صحيح: ' + err);
  if (sha256(a) !== m.sha256) die('الملف لا يطابق بصمته الموقَّعة');
  console.log(`سليم: ${m.file} ${m.version}`);
} else die('الأوامر: keygen | sign | verify');
