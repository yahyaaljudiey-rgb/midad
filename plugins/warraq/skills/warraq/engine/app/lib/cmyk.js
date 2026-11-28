// تحويل ملف PDF إلى ألوان المطابع (CMYK) بـGhostscript (gs، مثبّتٌ في الجهاز لا مع ورّاق)
// mono: كتابٌ بالأسود وحده — النص والخطوط بالحبر الأسود وحده (K)، لا بالألوان الأربعة فيغبش النص الدقيق إن لم تنطبق الألواح
import { spawnSync } from 'node:child_process';

export function hasGhostscript() {
  const r = spawnSync(process.platform === 'win32' ? 'gswin64c' : 'gs', ['--version'], { encoding: 'utf8' });
  return r.status === 0 ? r.stdout.trim() : '';
}

/**
 * @param {string} input  ملف PDF
 * @param {string} output ملف PDF بألوان CMYK
 * @param {{mono?: boolean}} o
 */
export function toCmyk(input, output, o = {}) {
  const gs = process.platform === 'win32' ? 'gswin64c' : 'gs';
  const args = [
    '-q', '-dSAFER', '-dBATCH', '-dNOPAUSE',
    '-sDEVICE=pdfwrite',
    '-sColorConversionStrategy=CMYK', '-dProcessColorModel=/DeviceCMYK',
    '-dPDFSETTINGS=/prepress', '-dAutoRotatePages=/None', '-dEmbedAllFonts=true',
    ...(o.mono ? ['-dBlackText', '-dBlackVector'] : []),
    '-o', output, input,
  ];
  const r = spawnSync(gs, args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (r.error) throw new Error('تحويل الألوان يحتاج Ghostscript: ثبّته (sudo apt install ghostscript، أو من ghostscript.com)');
  if (r.status !== 0) throw new Error('فشل تحويل الألوان: ' + String(r.stderr || '').trim().slice(0, 300));
  return output;
}
