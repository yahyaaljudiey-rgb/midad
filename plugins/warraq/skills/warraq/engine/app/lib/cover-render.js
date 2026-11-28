// تحويل الغلاف المولَّد (shared/cover-art.js) إلى PDF للمطبعة وصورةٍ للوجه، في Chromium
import { coverHtml } from '../shared/cover-art.js';
import { fontFaceCss } from './fonts.js';

const FAMS = ['Amiri', 'Aref Ruqaa', 'Reem Kufi', 'El Messiri', 'Rakkas', 'Kufam', 'Noto Sans Old South Arabian', 'Warraq Signs'];

/**
 * @param {object} o  خيارات coverHtml (book, design, trim, pages, paper, spineMm, bleed, marks, palette, isbn, styleId, spineDown)
 * @param {object} [x] { chromium, preview: true } — chromium من playwright-core
 * @returns {Promise<{pdf:Buffer, front:Buffer|null, sheet:Buffer|null, meta:object}>}
 */
export async function renderCover(o, x = {}) {
  const fontCss = fontFaceCss(FAMS, { inline: true }).css;
  const c = coverHtml({ ...o, fontCss });
  const chromium = x.chromium || (await import('playwright-core')).chromium;
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  try {
    const mmPx = 96 / 25.4;
    const page = await browser.newPage({ viewport: { width: Math.ceil(c.widthMm * mmPx), height: Math.ceil(c.heightMm * mmPx) }, deviceScaleFactor: 1 });
    await page.setContent(c.html, { waitUntil: 'load' });
    await page.waitForFunction(() => document.documentElement.dataset.ready === '1', null, { timeout: 30000 });
    const overflow = await page.evaluate(() => (document.documentElement.dataset.over || '').split(',').filter(Boolean));
    const pdf = await page.pdf({ width: c.widthMm + 'mm', height: c.heightMm + 'mm', printBackground: true, pageRanges: '1' });
    let front = null;
    let sheet = null;
    if (x.preview !== false) {
      sheet = await page.screenshot({ fullPage: false });
      // الوجه وحده بلا هامش القص (للمعاينة ولمتاجر الكتب الإلكترونية)
      const b = c.bleedMm * mmPx;
      const w = (o.trim && o.trim.w ? +o.trim.w : 170) * mmPx;
      const h = (o.trim && o.trim.h ? +o.trim.h : 240) * mmPx;
      front = await page.screenshot({ clip: { x: b, y: b, width: w, height: h } });
    }
    return { pdf, front, sheet, meta: { overflow, design: c.design, palette: c.palette, widthMm: c.widthMm, heightMm: c.heightMm, spineMm: c.spineMm, bleedMm: c.bleedMm } };
  } finally {
    await browser.close();
  }
}
