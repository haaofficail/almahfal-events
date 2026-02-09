/**
 * اختبارات النموذج المؤسسي — Institutional Page Model Tests
 * يتحقق من:
 * 1. وجود المكونات المؤسسية وتصديرها بشكل صحيح
 * 2. سلامة بنية الملفات
 * 3. تطابق الصفحة المرجعية مع النموذج المؤسسي
 */
import { describe, expect, it } from "vitest";
import * as fs from "fs";
import * as path from "path";

const CLIENT_SRC = path.resolve(__dirname, "../client/src");
const INSTITUTIONAL_DIR = path.join(CLIENT_SRC, "components/institutional");
const VENDOR_ADD_SERVICE = path.join(CLIENT_SRC, "pages/vendor/VendorAddService.tsx");
const MODEL_DOC = path.resolve(__dirname, "../InstitutionalPageModel.md");

describe("Institutional Page Model — بنية الملفات", () => {
  it("يجب أن يوجد مجلد المكونات المؤسسية", () => {
    expect(fs.existsSync(INSTITUTIONAL_DIR)).toBe(true);
  });

  it("يجب أن يوجد ملف InstitutionalPage.tsx", () => {
    expect(fs.existsSync(path.join(INSTITUTIONAL_DIR, "InstitutionalPage.tsx"))).toBe(true);
  });

  it("يجب أن يوجد ملف index.ts للتصدير", () => {
    expect(fs.existsSync(path.join(INSTITUTIONAL_DIR, "index.ts"))).toBe(true);
  });

  it("يجب أن يوجد ملف التوثيق InstitutionalPageModel.md", () => {
    expect(fs.existsSync(MODEL_DOC)).toBe(true);
  });

  it("يجب أن توجد الصفحة المرجعية VendorAddService.tsx", () => {
    expect(fs.existsSync(VENDOR_ADD_SERVICE)).toBe(true);
  });
});

describe("Institutional Page Model — المكونات المطلوبة", () => {
  let componentSource: string;

  it("يجب قراءة ملف InstitutionalPage.tsx بنجاح", () => {
    componentSource = fs.readFileSync(
      path.join(INSTITUTIONAL_DIR, "InstitutionalPage.tsx"),
      "utf-8"
    );
    expect(componentSource.length).toBeGreaterThan(100);
  });

  it("يجب أن يصدّر InstitutionalHeader (هيدر ثابت)", () => {
    expect(componentSource).toContain("export function InstitutionalHeader");
  });

  it("يجب أن يصدّر StepProgress (شريط التقدم)", () => {
    expect(componentSource).toContain("export function StepProgress");
  });

  it("يجب أن يصدّر StickyFooterAction (CTA أساسي)", () => {
    expect(componentSource).toContain("export function StickyFooterAction");
  });

  it("يجب أن يصدّر SectionCard (بطاقة القسم)", () => {
    expect(componentSource).toContain("export function SectionCard");
  });

  it("يجب أن يصدّر FormField (حقل النموذج مع validation)", () => {
    expect(componentSource).toContain("export function FormField");
  });

  it("يجب أن يصدّر PageLoading (حالة التحميل)", () => {
    expect(componentSource).toContain("export function PageLoading");
  });

  it("يجب أن يصدّر PageEmpty (حالة الفراغ)", () => {
    expect(componentSource).toContain("export function PageEmpty");
  });

  it("يجب أن يصدّر PageError (حالة الخطأ)", () => {
    expect(componentSource).toContain("export function PageError");
  });

  it("يجب أن يصدّر InstitutionalPage (الغلاف الرئيسي)", () => {
    expect(componentSource).toContain("export function InstitutionalPage");
  });
});

describe("Institutional Page Model — barrel export", () => {
  let indexSource: string;

  it("يجب قراءة ملف index.ts بنجاح", () => {
    indexSource = fs.readFileSync(path.join(INSTITUTIONAL_DIR, "index.ts"), "utf-8");
    expect(indexSource.length).toBeGreaterThan(10);
  });

  it("يجب أن يعيد تصدير من InstitutionalPage", () => {
    expect(indexSource).toContain("InstitutionalPage");
  });
});

describe("Institutional Page Model — الصفحة المرجعية (VendorAddService)", () => {
  let pageSource: string;

  it("يجب قراءة الصفحة المرجعية بنجاح", () => {
    pageSource = fs.readFileSync(VENDOR_ADD_SERVICE, "utf-8");
    expect(pageSource.length).toBeGreaterThan(500);
  });

  // ① الهيدر الثابت — زر رجوع واحد فقط
  it("يجب أن تستخدم InstitutionalHeader (هيدر ثابت)", () => {
    expect(pageSource).toContain("<InstitutionalHeader");
  });

  it("يجب أن لا تحتوي على أكثر من هيدر واحد", () => {
    const headerCount = (pageSource.match(/<InstitutionalHeader/g) || []).length;
    expect(headerCount).toBe(1);
  });

  // ② تسلسل خطوات واضح
  it("يجب أن تستخدم StepProgress (شريط التقدم)", () => {
    expect(pageSource).toContain("<StepProgress");
  });

  it("يجب أن تحتوي على 3 خطوات", () => {
    expect(pageSource).toContain("totalSteps = 3");
  });

  it("يجب أن تحتوي على تسميات الخطوات", () => {
    expect(pageSource).toContain("المعلومات الأساسية");
    expect(pageSource).toContain("مقدمي الخدمة");
    expect(pageSource).toContain("التخصيص");
  });

  // ③ CTA أساسي واحد
  it("يجب أن تستخدم StickyFooterAction (CTA ثابت)", () => {
    expect(pageSource).toContain("<StickyFooterAction");
  });

  it("يجب أن لا تحتوي على أكثر من CTA واحد", () => {
    const ctaCount = (pageSource.match(/<StickyFooterAction/g) || []).length;
    expect(ctaCount).toBe(1);
  });

  // ④ استخدام SectionCard
  it("يجب أن تستخدم SectionCard لتنظيم الأقسام", () => {
    const sectionCount = (pageSource.match(/<SectionCard/g) || []).length;
    expect(sectionCount).toBeGreaterThanOrEqual(3);
  });

  // ⑤ استخدام FormField مع validation ذكي
  it("يجب أن تستخدم FormField مع خاصية touched", () => {
    expect(pageSource).toContain("touched={");
  });

  it("يجب أن تحتوي على نظام markTouched", () => {
    expect(pageSource).toContain("markTouched");
  });

  it("يجب أن لا تظهر الأخطاء قبل تفاعل المستخدم (validation ذكي)", () => {
    // التحقق من أن الأخطاء مشروطة بـ touched
    expect(pageSource).toContain("touched.name && getFieldError");
  });

  // ⑥ استخدام InstitutionalPage wrapper
  it("يجب أن تكون ملفوفة بـ InstitutionalPage", () => {
    expect(pageSource).toContain("<InstitutionalPage");
    expect(pageSource).toContain("</InstitutionalPage>");
  });

  // ⑦ ملخص قبل الحفظ
  it("يجب أن تحتوي على ملخص الخدمة في الخطوة الأخيرة", () => {
    expect(pageSource).toContain("ملخص الخدمة");
  });

  // ⑧ لا يوجد أكثر من زر رجوع
  it("يجب أن لا تحتوي على أزرار رجوع متعددة مستقلة", () => {
    // فقط InstitutionalHeader يحتوي على زر رجوع + زر السابق في الفوتر
    // لا يوجد أزرار رجوع إضافية
    const backButtons = (pageSource.match(/window\.history\.back/g) || []).length;
    expect(backButtons).toBeLessThanOrEqual(1); // فقط في InstitutionalHeader
  });

  // ⑨ استخدام ألوان النسق
  it("يجب أن تستخدم ألوان النسق (nasaq-primary)", () => {
    expect(pageSource).toContain("var(--nasaq-primary)");
  });

  // ⑩ لا يوجد أحمر افتراضي للأخطاء
  it("يجب أن لا تستخدم اللون الأحمر الافتراضي للأخطاء (تستخدم amber بدلاً)", () => {
    // التحقق من أن validation errors تستخدم amber وليس red
    // amber-400 موجود في الصفحة (border-amber-400)
    expect(pageSource).toContain("amber-400");
    // amber-600 موجود في المكون المشترك FormField (InstitutionalPage.tsx)
    const componentSource = fs.readFileSync(
      path.join(INSTITUTIONAL_DIR, "InstitutionalPage.tsx"),
      "utf-8"
    );
    expect(componentSource).toContain("amber-600");
    // لا يوجد text-red للأخطاء في الصفحة
    const redErrorUsage = (pageSource.match(/text-red-\d+/g) || []).length;
    expect(redErrorUsage).toBe(0);
  });
});

describe("Institutional Page Model — التوثيق", () => {
  let docSource: string;

  it("يجب قراءة ملف التوثيق بنجاح", () => {
    docSource = fs.readFileSync(MODEL_DOC, "utf-8");
    expect(docSource.length).toBeGreaterThan(500);
  });

  it("يجب أن يحتوي على قسم الهيدر", () => {
    expect(docSource).toContain("Header");
  });

  it("يجب أن يحتوي على قسم الخطوات", () => {
    expect(docSource).toContain("Step");
  });

  it("يجب أن يحتوي على قسم الحالات (Loading/Empty/Error)", () => {
    expect(docSource).toContain("Loading");
    expect(docSource).toContain("Empty");
    expect(docSource).toContain("Error");
  });

  it("يجب أن يحتوي على قسم Validation", () => {
    expect(docSource).toContain("Validation");
  });
});
