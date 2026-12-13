<p align="center">
  <img src="assets/banner.jpg" alt="NexusLink Banner" width="100%" />
</p>

<div dir="rtl" align="center">

# نيكسوس لينك (`NexusLink v1.0.2`)

**منصة اتصال آمنة وموحدة بزمن استجابة مستقر وتثبيت تلقائي بالكامل**

[![Release](https://img.shields.io/badge/الإصدار-v1.0.2-10B981?style=flat-square)](https://github.com/sami001230/nexus/releases/tag/v1.0.2)
[![License](https://img.shields.io/badge/License-Closed%20Source%20%7C%20EULA-1E293B?style=flat-square)](LICENSE)
[![Platforms](https://img.shields.io/badge/المنصات-Windows%20%7C%20Android%20%7C%20Linux-0EA5E9?style=flat-square)](https://github.com/sami001230/nexus/releases/latest)

**اللغة:** [فارسی](README.md) · [English](README.en.md) · [Русский](README.ru.md) · [简体中文](README.zh.md) · **العربية**

</div>

---

<div dir="rtl">

## لماذا NexusLink؟

**NexusLink** هو نظام اتصال خاص ومغلق المصدر يجمع بين خادم عالي الأداء، ولوحة تحكم ويب ذكية، وتطبيقات أصلية لأنظمة Windows و Android في تجربة واحدة متناسقة وسهلة الاستخدام.

- **ثبات عالٍ لزمن الاستجابة (مناسب للألعاب)**: تقليل التذبذب (Jitter) لضمان أداء مستقر للألعاب والمكالمات الصوتية.
- **تثبيت تلقائي بسطر واحد**: فحص وتثبيت أحدث إصدار تلقائياً مع إعداد Caddy و HTTPS وجدار الحماية دون خطوات يدوية معقدة.
- **دعم كامل لـ SSH والأنفاق السحابية**: دعم كلمة المرور، المفتاح الخاص، المصادقة المزدوجة، والتكامل مع Cloudflare Zero Trust.
- **استوديو إعدادات مرئي وحديث**: واجهة مرتبة وواضحة لإدارة وتعديل الملفات الشخصية بكل سهولة.

---

## مخطط استقرار زمن الاستجابة (مللي ثانية — الأقل والأكثر ثباتاً أفضل)

</div>

```mermaid
xychart-beta
    title "استقرار البنغ خلال 60 ثانية (ms)"
    x-axis ["0s", "10s", "20s", "30s", "40s", "50s", "60s"]
    y-axis "Latency (ms)" 0 --> 220
    line "NexusLink v1.0.2" [44, 46, 45, 47, 45, 46, 44]
    line "الحلول التقليدية" [52, 138, 64, 192, 78, 155, 68]
```

<div dir="rtl">

---

## جدول المقارنة والتقييم

| المعيار | NexusLink v1.0.2 | الحلول التقليدية | التقييم |
| :--- | :--- | :--- | :---: |
| **ثبات البنغ وتقليل التذبذب** | اختيار ذكي لأكثر المسارات استقراراً للألعاب | تذبذب وارتفاع مفاجئ أثناء الضغط | **9.4 / 10** |
| **سهولة التثبيت والتحديث** | تثبيت وتحديث تلقائي + إعداد Caddy تلقائياً | إعداد يدوي معقد للخادم والشهادات | **9.6 / 10** |
| **واجهة المستخدم وتعديل الإعدادات** | استوديو مرئي موحد وواضح | قوائم متفرقة وتعديل يدوي للملفات | **9.2 / 10** |
| **دعم SSH و Zero Trust** | كلمة مرور، مفتاح، مصادقة مزدوجة و Zero Trust | يتطلب أدوات خارجية منفصلة | **9.3 / 10** |

> **التقييم العام لتجربة المستخدم:** **9.3 / 10**

---

## التثبيت التلقائي لخادم Linux

</div>

```bash
bash <(curl -fsSL https://raw.githubusercontent.com/sami001230/nexus/main/install.sh)
```

<div dir="rtl">

جميع الإصدارات الرسمية متوفرة في **[GitHub Releases](https://github.com/sami001230/nexus/releases/tag/v1.0.2)**.
**NexusLink** برنامج **مغلق المصدر (Closed-Source)** وجميع الحقوق محفوظة وفقاً لملف [LICENSE](LICENSE).

</div>
