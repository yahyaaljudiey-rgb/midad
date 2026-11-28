<div dir="rtl">

# المِداد — مهارة Claude لإخراج كتب التراث

تقول لـClaude: «أخرج لي الفتح المبين بشرح الأربعين بأسلوب حِبر، PDF وWord»، فيبحث عن الكتاب في
[تراث](https://turath.io) (أكثر من ٨٥٠٠ كتاب)، ويختار الطبعة، وينضّده كما تنضّد دور النشر، ثم يفحص صفحاته قبل أن يسلّمك
الملف.

## ما يفعله المحرّك
- يميّز **المتن والشرح والحاشية**، ويقسم الحواشي بين الصفحات بعلامة «=»، ويرقّمها من (١) في كل صفحة.
- يطابق **الآيات** بنص المصحف، ويساوي **شطري البيت** بالكشيدة.
- يضبط أسطر النثر **بالكشيدة** في مواضعها ثم بالمسافات، دون أن يغيّر كسر سطر أو صفحة.
- يمنع **الأرامل واليتامى والأقزام**، ولا يترك صفحةً لسطرٍ واحد أو لتتمة حاشية.
- **الأعداد العربية** على وثيقة W3C (alreq): «٢٫٥»، «١٬٢٥٠»، «١٣/٩٠».
- **فهارس فنية**: الآيات بترتيب المصحف، وأطراف الأحاديث، والأشعار على القوافي، وفهرس الموضوعات، كلها بأرقام الصفحات الحقيقية.
- **Word** بحواشٍ حقيقية وأرقامٍ هندية، وفهارسه تحيل إلى مواضعها فيحسب Word أرقامها.
- **أغلفة خارجية مولَّدة** للمطبعة بثماني عائلاتٍ من تراث الكتاب الإسلامي واليمني (تجليد، طبق نجمي، كوفي مربع، زليج، سرلوح، حبر، صنعاء، ومسندٌ يكتب العنوان بحروف سبأ)، لكل كتابٍ تنويعه، والكعب بعرضٍ من عدد صفحاته.
- ثمانية **أساليب** جاهزة: المُذهَّب، الزمرّدي، البستان، حِبر، نجد، سمرقند، الثريّا، والأكاديمي للبحوث.

![أغلفة مولَّدة لكتاب «الفتح المبين» بتصاميمها](media/covers.jpg)

## التثبيت في Claude Code
```
/plugin marketplace add yahyaaljudiey-rgb/midad
/plugin install midad@midad
```
في أول استعمالٍ يثبّت Claude المحرّك وحده (يحتاج [Node.js](https://nodejs.org) 18.17 فأحدث، واتصالاً بالإنترنت لتنزيل
Chromium بلا واجهة ولجلب الكتب). وفي لينكس قد يطلب Chromium مكتبات نظامٍ تحتاج صلاحية المدير، فيعرض عليك الأمر.

## الاستعمال
تكلّم بما تريد:
- «أخرج المجلد الثاني من شرح رياض الصالحين لابن عثيمين، نسخة طباعة A5 بالأسود»
- «أريد متن الآجرومية وحده بخط كبير، Word»
- «نضّد لي أول أربعين صفحة من فتح الباري بأسلوب المذهّب لأرى شكله»
- «هذه رسالتي للماجستير (ملف Word)، أخرجها بالأسلوب الأكاديمي PDF»

أو استعمل الأداة مباشرة:
```bash
node ~/.midad/engine/app/cli/midad.mjs search الفتح المبين
node ~/.midad/engine/app/cli/midad.mjs info 8889
node ~/.midad/engine/app/cli/midad.mjs render 8889 --style hibr --pdf --docx --cover --out ~/كتب
```

## الخطوط
الخطوط المضمّنة كلها مرخّصة بـ[SIL Open Font License](https://openfontlicense.org): أميري، وشهرزاد الجديد، ونوتو نسخ،
ومركزي، ولطيف، ورقعة عارف، وريم كوفي، والمسيري، وتجوّل، و«Warraq Signs» (رموز الترضّي، مقتطعٌ من شهرزاد الجديد).
خط «أضواء السلف» الذي يستعمله برنامج ورّاق المكتبي مشتقٌّ من خطٍّ تجاري فلا يُوزَّع هنا؛ ومن يملك ترخيصه يضع ملفيه
(`AdwaAssalaf-Regular.ttf` و`AdwaAssalaf-Bold.ttf`) في `~/.midad/engine/app/public/fonts/`، وإلا حلّ أميري محلّه.

## المصدر والترخيص
المحرّك هو [ورّاق](https://github.com/UNTURKI/warraq) (MIT)، والمِداد مهارةٌ تشغّله، مع إصلاحاتٍ وتطويرٍ في التنضيد والأمن والاختبارات.
النصوص من «تراث» كما هي، بحقوق أصحابها.

</div>

---

# Midad — a Claude skill for typesetting Arabic heritage books

Ask Claude for a classical Arabic book from [turath.io](https://turath.io) and get a publication-quality PDF and a Word
file with real footnotes: matn/sharh/hashia structure, Quranic verses matched to the mushaf, balanced verse hemistichs,
kashida justification that never changes line breaks, widow/orphan/runt control, Arabic number rules (W3C alreq), and an
automated per-page quality check that Claude follows with its own visual review.

Midad (المِداد, "ink") drives the Warraq typesetting engine. Install in Claude Code: `/plugin marketplace add yahyaaljudiey-rgb/midad`, then `/plugin install midad@midad`.
Requires Node.js ≥ 18.17. Engine based on [UNTURKI/warraq](https://github.com/UNTURKI/warraq) (MIT).
