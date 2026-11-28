// رمز الصفحة (nonce) في سياسة المحتوى. إطارات المعاينة (srcdoc) ترث سياسة صفحتها إضافةً إلى سياستها،
// فلا يعمل نصٌّ فيها إلا برمز الصفحة: يأخذه المستند هنا بدل رمزه (في سياسته وفي نصوصه معاً).
// (في الموقع بلا سياسةٍ للصفحة: يبقى المستند كما هو)
export const pageNonce = () => (document.querySelector('meta[name="wq-nonce"]') || {}).content || '';
export function adoptNonce(html) {
  const mine = pageNonce();
  const m = /\bnonce="([^"]+)"/.exec(html);
  if (!mine || !m || m[1] === mine) return html;
  return String(html).split(m[1]).join(mine);
}
