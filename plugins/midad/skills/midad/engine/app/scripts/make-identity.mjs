// هوية «المِداد»: الأيقونة بكل مقاساتها، وأيقونة ملف الكتاب، والشعار النصي، وشعار الواجهة (SVG)، من مصدرٍ واحد.
// الميم من خط «رقعة عارف» (OFL) مسارٌ متجهٌ هنا (لا يحتاج الخط)، ونقطة القلم المعيّنة بجانب رأسها، ذهباً على لوح الحبر.
//   node app/scripts/make-identity.mjs        يكتب الملفات في electron/ وbuild/ وapp/public/img/
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const APP = path.join(ROOT, 'app');
const { chromium } = await import(path.join(APP, 'node_modules', 'playwright-core', 'index.mjs'));
const { fontFaceCss } = await import(path.join(APP, 'lib', 'fonts.js'));

// الميم المفردة من ArefRuqaa-Bold (وحدات الخط، أعلاه عند 0)
const MIM = { d: 'M483 53Q488 24 472.0 12.0Q456 0 423 0Q419 0 417.5 0.0Q416 0 412 0Q385 0 368 5Q350 7 337 21Q330 28 323.0 39.0Q316 50 309 65L275 141Q246 150 216.0 158.0Q186 166 158 176Q119 189 91.0 204.5Q63 220 41 253Q24 293 12.0 344.0Q0 395 0 451Q1 507 7.5 557.0Q14 607 25 654Q36 700 45.5 748.5Q55 797 62 848Q63 858 72.5 858.0Q82 858 85 850Q94 819 98.0 787.5Q102 756 102 722Q102 705 101.0 687.5Q100 670 98 654L58 401Q57 398 57 395Q57 393 57.0 391.5Q57 390 57 389Q57 374 66 365Q92 342 127.5 327.0Q163 312 203 304Q269 290 327.5 259.5Q386 229 424 187Q447 161 460.5 127.5Q474 94 483 53Z', w: 484, h: 858 };
export const COLORS = {
  day: { tile: '#17140f', gold: '#c9a253' },
  night: { tile: '#0f1b2d', gold: '#d4b06a' },
  ink: '#17140f',
  paper: '#f6f1e7',
};

/** معيّنٌ (مربعٌ قائمٌ على رأسه) ضلعه d ومركزه (cx,cy)، برؤوسٍ صريحة لا بتدوير */
const diamond = (cx, cy, d) => {
  const r = (d * Math.SQRT2) / 2;
  return `M${cx.toFixed(1)} ${(cy - r).toFixed(1)}L${(cx + r).toFixed(1)} ${cy.toFixed(1)}L${cx.toFixed(1)} ${(cy + r).toFixed(1)}L${(cx - r).toFixed(1)} ${cy.toFixed(1)}Z`;
};

/** ملف ICO من صور PNG بمقاساتٍ مختلفة (يقبل ويندوز PNG داخله منذ فيستا) */
function ico(pngs) {
  const head = Buffer.alloc(6 + 16 * pngs.length);
  head.writeUInt16LE(0, 0);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(pngs.length, 4);
  let off = head.length;
  pngs.forEach(({ size, buf }, i) => {
    const e = 6 + 16 * i;
    head.writeUInt8(size >= 256 ? 0 : size, e);
    head.writeUInt8(size >= 256 ? 0 : size, e + 1);
    head.writeUInt16LE(1, e + 4);
    head.writeUInt16LE(32, e + 6);
    head.writeUInt32LE(buf.length, e + 8);
    head.writeUInt32LE(off, e + 12);
    off += buf.length;
  });
  return Buffer.concat([head, ...pngs.map((p) => p.buf)]);
}

const b = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
const page = await b.newPage();
await page.setContent(`<html><head><style>${fontFaceCss(['Aref Ruqaa'], { inline: true }).css}</style></head><body><span style="font-family:'Aref Ruqaa';font-weight:700">المِداد</span></body></html>`);
await page.evaluate(() => document.fonts.load('700 100px "Aref Ruqaa"'));

/** يرسم في المتصفح ويعيد PNG */
const draw = (kind, size, opts) =>
  page.evaluate(
    ([kind, size, MIM, o]) => {
      const c = document.createElement('canvas');
      const g = c.getContext('2d');
      const mim = new Path2D(MIM.d);
      const rr = (x, y, w, h, r) => {
        g.beginPath();
        g.moveTo(x + r, y);
        g.arcTo(x + w, y, x + w, y + h, r);
        g.arcTo(x + w, y + h, x, y + h, r);
        g.arcTo(x, y + h, x, y, r);
        g.arcTo(x, y, x + w, y, r);
        g.closePath();
      };
      // الميم في صندوقٍ مربعٍ ضلعه box ومركزه (cx,cy)، والنقطة بجانب رأسها
      const mark = (cx, cy, box, color, dotColor) => {
        const k = box / Math.max(MIM.w, MIM.h);
        const w = MIM.w * k, h = MIM.h * k;
        const left = cx - w / 2, top = cy - h / 2;
        g.save();
        g.translate(left, top);
        g.scale(k, k);
        g.fillStyle = color;
        g.fill(mim);
        g.restore();
        const d = box * 0.12;
        g.save();
        g.translate(left - d * 0.9, top + h * 0.2);
        g.rotate(Math.PI / 4);
        g.fillStyle = dotColor;
        g.fillRect(-d / 2, -d / 2, d, d);
        g.restore();
      };
      if (kind === 'icon') {
        c.width = c.height = size;
        const s = size / 512;
        g.scale(s, s);
        rr(16, 16, 480, 480, 104);
        g.fillStyle = o.tile;
        g.fill();
        // الإطار الداخلي الرقيق لا يُرسم في المقاسات الصغيرة (يصير غبشاً)
        if (size >= 48) {
          rr(34, 34, 444, 444, 88);
          g.strokeStyle = o.gold;
          g.globalAlpha = 0.5;
          g.lineWidth = 2;
          g.stroke();
          g.globalAlpha = 1;
        }
        // المقاسات الصغيرة: الميم أكبر قليلاً لتُقرأ
        mark(282, 262, size <= 32 ? 340 : 300, o.gold, o.gold);
      } else if (kind === 'file') {
        // ملف الكتاب (.waraq): ورقةٌ بزاويةٍ مطويّة، وعليها الميم بالحبر والنقطة بالذهب
        c.width = c.height = size;
        const s = size / 256;
        g.scale(s, s);
        g.beginPath();
        g.moveTo(52, 16);
        g.lineTo(168, 16);
        g.lineTo(212, 60);
        g.lineTo(212, 240);
        g.lineTo(52, 240);
        g.closePath();
        g.fillStyle = o.paper;
        g.fill();
        g.lineWidth = 6;
        g.strokeStyle = o.ink;
        g.stroke();
        g.beginPath();
        g.moveTo(168, 16);
        g.lineTo(168, 60);
        g.lineTo(212, 60);
        g.fillStyle = '#e2d6c0';
        g.fill();
        g.stroke();
        mark(136, 146, 132, o.ink, o.gold);
      } else if (kind === 'word') {
        // الشعار النصي: «المِداد» بالرقعة، أسود على شفاف (يُستعمل قناعاً فيُلوَّن بلون النص)
        const H = size;
        g.font = `700 ${H}px "Aref Ruqaa"`;
        g.direction = 'ltr';
        g.textAlign = 'left';
        const m = g.measureText('المِداد');
        const w = Math.ceil(m.actualBoundingBoxLeft + m.actualBoundingBoxRight) + 8;
        const h = Math.ceil(m.actualBoundingBoxAscent + m.actualBoundingBoxDescent) + 8;
        c.width = w;
        c.height = h;
        g.font = `700 ${H}px "Aref Ruqaa"`;
        g.fillStyle = '#000';
        g.fillText('المِداد', 4 + m.actualBoundingBoxLeft, 4 + m.actualBoundingBoxAscent);
      }
      return c.toDataURL('image/png').split(',')[1];
    },
    [kind, size, MIM, opts],
  ).then((b64) => Buffer.from(b64, 'base64'));

const out = (rel, buf) => {
  fs.writeFileSync(path.join(ROOT, rel), buf);
  console.log('  ' + rel + '  (' + buf.length + ' بايت)');
};
const SIZES = [16, 24, 32, 48, 64, 128, 256];
for (const [name, o] of [['icon', COLORS.day], ['icon-night', COLORS.night]]) {
  out(`electron/${name}.png`, await draw('icon', 512, o));
  const set = [];
  for (const s of SIZES) set.push({ size: s, buf: await draw('icon', s, o) });
  out(`electron/${name}.ico`, ico(set));
  if (name === 'icon') out('build/icon.ico', ico(set));
}
const fset = [];
for (const s of SIZES) fset.push({ size: s, buf: await draw('file', s, { ink: COLORS.ink, paper: COLORS.paper, gold: COLORS.day.gold }) });
out('electron/waraq-file.ico', ico(fset));
out('build/waraq.ico', ico(fset));
const word = await draw('word', 164, {});
out('electron/waraq-word.png', word);
out('app/public/img/waraq-word.png', word);
const dim = await page.evaluate((b64) => new Promise((r) => { const i = new Image(); i.onload = () => r([i.width, i.height]); i.src = 'data:image/png;base64,' + b64; }), word.toString('base64'));
console.log('  نسبة الشعار النصي: ' + dim.join(' / '));
// شعار الواجهة (SVG متجه): الميم بالحبر والنقطة بالذهب، بلا لوح
{
  const pad = MIM.w * 0.4;
  const d = MIM.h * 0.12;
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-pad} -10 ${MIM.w + pad + 10} ${MIM.h + 20}" role="img" aria-label="المِداد">\n` +
    `  <path d="${MIM.d}" fill="${COLORS.ink}"/>\n` +
    `  <path class="d" d="${diamond(-d * 0.9, MIM.h * 0.2, d)}" fill="${COLORS.day.gold}"/>\n` + +
    `</svg>\n`;
  out('app/public/img/logo.svg', Buffer.from(svg));
}
// أيقونة ملف الكتاب في الواجهة (SVG): ورقةٌ مطويّة الزاوية، والميم بالحبر والنقطة بالذهب
{
  const k = 64 / MIM.h;
  const w = MIM.w * k;
  const left = 48 - w / 2 + 4;
  const top = 34;
  const d = 7.5;
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 120">\n` +
    `  <!-- «كتاب المِداد» (ملف ‎.waraq‎): ورقةٌ مطويّة الزاوية، وفيها ميم المِداد ونقطة القلم (app/scripts/make-identity.mjs) -->\n` +
    `  <path d="M8 4h58l26 26v82a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4z" fill="${COLORS.paper}" stroke="${COLORS.ink}" stroke-width="4" stroke-linejoin="round"/>\n` +
    `  <path d="M66 4v22a4 4 0 0 0 4 4h22" fill="#e2d6c0" stroke="${COLORS.ink}" stroke-width="4" stroke-linejoin="round"/>\n` +
    `  <path d="${MIM.d}" transform="translate(${left.toFixed(2)} ${top}) scale(${k.toFixed(5)})" fill="${COLORS.ink}"/>\n` +
    `  <path d="${diamond(left - d * 0.9, top + 64 * 0.2, d)}" fill="${COLORS.day.gold}"/>\n` + +
    `</svg>\n`;
  out('app/public/img/waraq-file.svg', Buffer.from(svg));
}
await b.close();
