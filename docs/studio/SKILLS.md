# خريطة المهارات 🧰

> **هولمارك إلزامي ويتحمّل الأول (أمر المالك، ٢٠٢٦-١١-٠٩):** أي تطبيق أو موقع أو صفحة أو واجهة من الريبو ده لازم يحمّل اسكيل `hallmark` ويتبعها قبل أي اسكيل تصميم تانية. الباقي بس مكمّل؛ لو اختلفوا، هولمارك تكسب.
>
> **Hallmark is mandatory and loads first (owner order, 2026-11-09):** any app, website, page or UI work from this repo MUST load skill `hallmark` (`.claude/skills/hallmark/` → `studio/toolkit/hallmark/`) and follow it before any other design skill. Other design skills only supplement it; where they conflict, Hallmark wins. Never invent metrics/testimonials/logos; no secrets in the repo; company name must not appear in public-facing content.


اختَر مهارة تقود المشروع، وافتح مهارات التنفيذ حسب اللقطة أو المشكلة. [فهرس الاستوديو الكامل](../../studio/SKILLS.md) فيه الأدوات والوصفات المرتبطة.

| المرحلة | المهارات اللي تبدأ بيها |
| --- | --- |
| توجيه الموقع وتصميمه ومراجعته | **[هولمارك إلزامي أولاً](../../.claude/skills/hallmark/SKILL.md)** · [إخراج المواقع](../../.claude/skills/web-director/SKILL.md) · [تصميم التجربة](../../.claude/skills/ui-ux-pro-max/SKILL.md) · [نقد التصميم](../../.claude/skills/impeccable/SKILL.md) |
| فكرة الفيلم والسيناريو وتوزيع اللقطات | [إخراج الفيلم](../../.claude/skills/film-director/SKILL.md) · [لوحة المشاهد](../../.claude/skills/storyboard-writer/SKILL.md) · [توجيه الكاميرا](../../.claude/skills/camera-director/SKILL.md) |
| الحركة ثنائية وثلاثية الأبعاد | [مبادئ الحركة](../../.claude/skills/animation-principles/SKILL.md) · [تركيب الحركة](../../.claude/skills/motion-composer/SKILL.md) · [ربط بلندر](../../.claude/skills/blender-mcp/SKILL.md) |
| مونتاج وتصوير شاشة | [مونتاج تصوير حقيقي](../../.claude/skills/live-action-editor/SKILL.md) · [إيقاع المونتاج](../../.claude/skills/edit-rhythm/SKILL.md) · [تسجيل التطبيق](../../.claude/skills/cdp-capture/SKILL.md) |
| التعليق والصوت والترجمة | [إخراج الصوت](../../.claude/skills/voice-director/SKILL.md) · [تصميم الصوت](../../.claude/skills/sound-designer/SKILL.md) · [الترجمة العربية](../../.claude/skills/subtitles-rtl/SKILL.md) |
| الجودة والتسليم والتعلّم | [مراجعة الجودة](../../.claude/skills/qa-judge/SKILL.md) · [تسليم المنصات](../../.claude/skills/platform-delivery/SKILL.md) · [مراجعة ما بعد المشروع](../../.claude/skills/post-mortem/SKILL.md) |

النسخة الأصلية للمهارات في `.claude/skills/`. لو اتغيّر سلوك مهارة، حدّث الأصل والفهرس واعمل مزامنة من جذر المستودع:

```sh
node studio/studio.mjs agents --sync
```

راجع [سجل التقنيات](../../studio/TECH_RADAR.md) و[كتالوج الأدوات](../../studio/toolkit/README.md) قبل الاعتماد على أداة خارجية. حالة كل قدرة في [السجل](../../studio/capabilities.json)، واختبار الجهاز هو دليل توفرها عليه.

## أداة جديدة: قصص قصيرة كرتون ثلاثي الأبعاد 🎬

**الاسم:** [claude-animated-shorts](../../.claude/skills/claude-animated-shorts/SKILL.md) (مهارة مجانية من «Mr omi»، رخصة MIT). المصدر: github.com/mromidev/claude-animated-shorts

**بتعمل إيه؟** بتساعد Claude يعمل فيديو قصير طولي (٥٥ إلى ٧٠ ثانية) بشخصيات كرتون ثنائية الأبعاد جوه عالم ثلاثي الأبعاد ملوّن. الخطوات: حقائق القصة، السيناريو، الصوت، خطة اللقطات، صور تجريبية، ثم الرندر والفحص. معاها سبعة تقارير قياس للشكل، وكود الفيديو التجريبي كامل، وسكربتات صوت (مؤثرات وموسيقى ومكس).

**إزاي تستخدمها؟**
1. قول للمساعد: «استخدم مهارة claude-animated-shorts واعمل قصة قصيرة عن …».
2. هيقرأ `studio/toolkit/claude-animated-shorts/SKILL.md` ويمشي على خطواتها.
3. القصة والشخصيات والصوت لازم تكون من عندنا، والمراجع للشكل بس.

**تنبيهات مهمة:**
- صور المراجع (٣٨ صورة و٢٠ ورقة لقطات) **مش منسوخة** هنا، لأنها من فيديوهات قناة تانية ومسموحة للدراسة بس.
- المهارة بترندر بـ Remotion، وهو مش MIT ومحتاج رخصة شركة لو الفريق أكتر من ٣ أفراد. استخدم الأرقام والكود جوه محرك الاستوديو، وما تشغّلش Remotion إلا بعد موافقة المالك.
- محتاجة جهاز بكارت شاشة، و ffmpeg، و Python ٣. وما فيش حاجة بتتثبّت لوحدها.
- لو عايز شكل مرسوم باليد، استخدم `story.mjs` بدل دي.
