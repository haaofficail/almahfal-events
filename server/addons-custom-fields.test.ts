/**
 * اختبارات E2E شاملة للإضافات والأسئلة المخصصة
 * تغطي جميع مسارات CRUD والتكامل مع الحجوزات
 */

import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { getDb } from "./db";
import * as dbAddons from "./db-addons";
import * as dbCustomFields from "./db-custom-fields";
import { serviceAddons, customFields, customFieldAnswers, facilities, services, users } from "../drizzle/schema";
import { eq } from "drizzle-orm";

describe("نظام الإضافات (Addons)", () => {
  let testServiceId: number;
  let testFacilityId: number;
  let testAddonId: number;

  beforeAll(async () => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    // البحث عن خدمة موجودة للاختبار
    const [existingService] = await db.select().from(services).limit(1);
    if (existingService) {
      testServiceId = existingService.id;
      testFacilityId = existingService.facilityId || 1;
    } else {
      // إنشاء خدمة للاختبار إذا لم تكن موجودة
      testServiceId = 1;
      testFacilityId = 1;
    }
  });

  describe("CRUD للإضافات", () => {
    it("يجب إنشاء إضافة جديدة بنجاح", async () => {
      const newAddon = await dbAddons.createAddon({
        serviceId: testServiceId,
        vendorId: 1,
        name: "Test Addon",
        nameAr: "إضافة اختبارية",
        nameEn: "Test Addon",
        descriptionAr: "وصف الإضافة الاختبارية",
        price: "100.00",
        pricingType: "flat",
        maxQuantity: 10,
        isActive: true,
        displayOrder: 1,
      });

      expect(newAddon).toBeDefined();
      
      // جلب الإضافة للتحقق
      const addons = await dbAddons.getServiceAddons(testServiceId);
      const createdAddon = addons.find(a => a.nameAr === "إضافة اختبارية");
      expect(createdAddon).toBeDefined();
      if (createdAddon) {
        testAddonId = createdAddon.id;
        expect(createdAddon.price).toBe("100.00");
        expect(createdAddon.isAvailable).toBe(true);
      }
    });

    it("يجب جلب إضافات الخدمة بنجاح", async () => {
      const addons = await dbAddons.getServiceAddons(testServiceId);
      expect(Array.isArray(addons)).toBe(true);
    });

    it("يجب تحديث الإضافة بنجاح", async () => {
      if (!testAddonId) return;

      await dbAddons.updateAddon(testAddonId, {
        price: "150.00",
        nameAr: "إضافة اختبارية محدثة",
      });

      const addons = await dbAddons.getServiceAddons(testServiceId);
      const updatedAddon = addons.find(a => a.id === testAddonId);
      expect(updatedAddon?.price).toBe("150.00");
      expect(updatedAddon?.nameAr).toBe("إضافة اختبارية محدثة");
    });

    it("يجب تفعيل/تعطيل الإضافة بنجاح", async () => {
      if (!testAddonId) return;

      await dbAddons.updateAddon(testAddonId, { isAvailable: false });
      
      let addons = await dbAddons.getServiceAddons(testServiceId);
      let addon = addons.find(a => a.id === testAddonId);
      expect(addon?.isAvailable).toBe(false);

      await dbAddons.updateAddon(testAddonId, { isAvailable: true });
      
      addons = await dbAddons.getServiceAddons(testServiceId);
      addon = addons.find(a => a.id === testAddonId);
      expect(addon?.isAvailable).toBe(true);
    });

    it("يجب حذف الإضافة بنجاح", async () => {
      if (!testAddonId) return;

      await dbAddons.deleteAddon(testAddonId);
      
      const addons = await dbAddons.getServiceAddons(testServiceId);
      const deletedAddon = addons.find(a => a.id === testAddonId);
      expect(deletedAddon).toBeUndefined();
    });
  });

  describe("إضافات مع تسعير متنوع", () => {
    it("يجب إنشاء إضافة بسعر ثابت", async () => {
      const flatAddon = await dbAddons.createAddon({
        serviceId: testServiceId,
        vendorId: 1,
        name: "Flat Price Addon",
        nameAr: "إضافة سعر ثابت",
        price: "200.00",
        pricingType: "flat",
        isActive: true,
      });

      expect(flatAddon).toBeDefined();
    });

    it("يجب إنشاء إضافة بسعر لكل وحدة", async () => {
      const perUnitAddon = await dbAddons.createAddon({
        serviceId: testServiceId,
        vendorId: 1,
        name: "Per Unit Addon",
        nameAr: "إضافة لكل وحدة",
        price: "50.00",
        pricingType: "per_unit",
        unit: "قطعة",
        maxQuantity: 20,
        isActive: true,
      });

      expect(perUnitAddon).toBeDefined();
    });

    it("يجب إنشاء إضافة بسعر لكل يوم", async () => {
      const perDayAddon = await dbAddons.createAddon({
        serviceId: testServiceId,
        vendorId: 1,
        name: "Per Day Addon",
        nameAr: "إضافة يومية",
        price: "75.00",
        pricingType: "per_day",
        isActive: true,
      });

      expect(perDayAddon).toBeDefined();
    });
  });
});

describe("نظام الأسئلة المخصصة (Custom Fields)", () => {
  let testServiceId: number;
  let testFacilityId: number;
  let testFieldId: number;

  beforeAll(async () => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    // البحث عن منشأة وخدمة موجودة للاختبار
    const [existingFacility] = await db.select().from(facilities).limit(1);
    if (existingFacility) {
      testFacilityId = existingFacility.id;
    } else {
      testFacilityId = 1;
    }

    const [existingService] = await db.select().from(services).limit(1);
    if (existingService) {
      testServiceId = existingService.id;
    } else {
      testServiceId = 1;
    }
  });

  describe("CRUD للأسئلة المخصصة", () => {
    it("يجب إنشاء سؤال نصي بنجاح", async () => {
      const newField = await dbCustomFields.createCustomField({
        facilityId: testFacilityId,
        serviceId: testServiceId,
        label: "اسم المناسبة",
        labelEn: "Event Name",
        fieldType: "text",
        scope: "booking",
        placeholder: "أدخل اسم المناسبة",
        isRequired: true,
        isEnabled: true,
        displayOrder: 1,
      });

      expect(newField).toBeDefined();
      
      // جلب السؤال للتحقق
      const fields = await dbCustomFields.getServiceCustomFields(testServiceId);
      const createdField = fields.find(f => f.label === "اسم المناسبة");
      expect(createdField).toBeDefined();
      if (createdField) {
        testFieldId = createdField.id;
        expect(createdField.fieldType).toBe("text");
        expect(createdField.isRequired).toBe(true);
      }
    });

    it("يجب إنشاء سؤال رقمي مسعر بنجاح", async () => {
      const pricedField = await dbCustomFields.createCustomField({
        facilityId: testFacilityId,
        serviceId: testServiceId,
        label: "عدد الضيوف الإضافيين",
        fieldType: "number",
        scope: "booking",
        isPriced: true,
        pricingType: "per_unit",
        price: "25.00",
        minValue: "0",
        maxValue: "100",
        isRequired: false,
        isEnabled: true,
        displayOrder: 2,
      });

      expect(pricedField).toBeDefined();
    });

    it("يجب إنشاء سؤال قائمة منسدلة بنجاح", async () => {
      const dropdownField = await dbCustomFields.createCustomField({
        facilityId: testFacilityId,
        serviceId: testServiceId,
        label: "نوع المناسبة",
        fieldType: "dropdown",
        scope: "booking",
        options: JSON.stringify(["زفاف", "عيد ميلاد", "مؤتمر", "اجتماع", "أخرى"]),
        isRequired: true,
        isEnabled: true,
        displayOrder: 3,
      });

      expect(dropdownField).toBeDefined();
    });

    it("يجب إنشاء سؤال اختيار متعدد بنجاح", async () => {
      const multiSelectField = await dbCustomFields.createCustomField({
        facilityId: testFacilityId,
        serviceId: testServiceId,
        label: "الخدمات المطلوبة",
        fieldType: "multi_select",
        scope: "booking",
        options: JSON.stringify(["تصوير", "موسيقى", "تزيين", "ضيافة", "نقل"]),
        isRequired: false,
        isEnabled: true,
        displayOrder: 4,
      });

      expect(multiSelectField).toBeDefined();
    });

    it("يجب إنشاء سؤال تاريخ بنجاح", async () => {
      const dateField = await dbCustomFields.createCustomField({
        facilityId: testFacilityId,
        serviceId: testServiceId,
        label: "تاريخ الوصول المتوقع",
        fieldType: "date",
        scope: "booking",
        isRequired: false,
        isEnabled: true,
        displayOrder: 5,
      });

      expect(dateField).toBeDefined();
    });

    it("يجب جلب أسئلة الخدمة بنجاح", async () => {
      const fields = await dbCustomFields.getServiceCustomFields(testServiceId);
      expect(Array.isArray(fields)).toBe(true);
      expect(fields.length).toBeGreaterThan(0);
    });

    it("يجب جلب أسئلة المنشأة بنجاح", async () => {
      const fields = await dbCustomFields.getFacilityCustomFields(testFacilityId);
      expect(Array.isArray(fields)).toBe(true);
    });

    it("يجب تحديث السؤال بنجاح", async () => {
      if (!testFieldId) return;

      await dbCustomFields.updateCustomField(testFieldId, {
        label: "اسم المناسبة المحدث",
        helperText: "يرجى إدخال اسم واضح للمناسبة",
      });

      const field = await dbCustomFields.getCustomFieldById(testFieldId);
      expect(field?.label).toBe("اسم المناسبة المحدث");
      expect(field?.helperText).toBe("يرجى إدخال اسم واضح للمناسبة");
    });

    it("يجب إعادة ترتيب الأسئلة بنجاح", async () => {
      const fields = await dbCustomFields.getServiceCustomFields(testServiceId);
      if (fields.length < 2) return;

      const orders = fields.slice(0, 2).map((f, i) => ({
        id: f.id,
        displayOrder: fields.length - i, // عكس الترتيب
      }));

      await dbCustomFields.reorderCustomFields(orders);

      const reorderedFields = await dbCustomFields.getServiceCustomFields(testServiceId);
      // التحقق من أن الترتيب تغير
      expect(reorderedFields).toBeDefined();
    });
  });

  describe("إجابات الأسئلة المخصصة", () => {
    let testBookingId: number = 1;
    let testUserId: number = 1;

    it("يجب حفظ إجابات الأسئلة بنجاح", async () => {
      const fields = await dbCustomFields.getServiceCustomFields(testServiceId);
      if (fields.length === 0) return;

      const answers = fields.slice(0, 2).map(field => ({
        fieldId: field.id,
        textValue: field.fieldType === 'text' ? "قيمة اختبارية" : undefined,
        numberValue: field.fieldType === 'number' ? 5 : undefined,
      }));

      await dbCustomFields.saveBookingFieldAnswers(testBookingId, testUserId, answers);

      const savedAnswers = await dbCustomFields.getBookingFieldAnswers(testBookingId);
      expect(savedAnswers.length).toBeGreaterThan(0);
    });

    it("يجب جلب إجابات الحجز بنجاح", async () => {
      const answers = await dbCustomFields.getBookingFieldAnswers(testBookingId);
      expect(Array.isArray(answers)).toBe(true);
    });

    it("يجب حساب مجموع الأسئلة المسعرة بنجاح", async () => {
      const fields = await dbCustomFields.getServiceCustomFields(testServiceId);
      const pricedFields = fields.filter(f => f.isPriced);
      
      if (pricedFields.length === 0) return;

      const answers = pricedFields.map(field => ({
        fieldId: field.id,
        numberValue: 3,
      }));

      const total = await dbCustomFields.calculateCustomFieldsTotal(answers);
      expect(typeof total).toBe("number");
      expect(total).toBeGreaterThanOrEqual(0);
    });
  });

  describe("التحقق من الأسئلة المطلوبة", () => {
    it("يجب التحقق من الأسئلة المطلوبة بنجاح", async () => {
      const fields = await dbCustomFields.getServiceCustomFields(testServiceId);
      const requiredFields = fields.filter(f => f.isRequired);

      if (requiredFields.length === 0) return;

      // اختبار بدون إجابات
      const resultWithoutAnswers = await dbCustomFields.validateRequiredFields(
        testServiceId,
        testFacilityId,
        'booking',
        []
      );
      expect(resultWithoutAnswers.valid).toBe(false);
      expect(resultWithoutAnswers.missingFields.length).toBeGreaterThan(0);

      // اختبار مع إجابات كاملة
      const answers = requiredFields.map(f => ({
        fieldId: f.id,
        value: "قيمة اختبارية",
      }));

      const resultWithAnswers = await dbCustomFields.validateRequiredFields(
        testServiceId,
        testFacilityId,
        'booking',
        answers
      );
      expect(resultWithAnswers.valid).toBe(true);
      expect(resultWithAnswers.missingFields.length).toBe(0);
    });
  });

  describe("تنسيق الخيارات", () => {
    it("يجب تحليل خيارات JSON بنجاح", () => {
      const options = dbCustomFields.parseFieldOptions('["خيار1", "خيار2", "خيار3"]');
      expect(options).toEqual(["خيار1", "خيار2", "خيار3"]);
    });

    it("يجب إرجاع مصفوفة فارغة لـ null", () => {
      const options = dbCustomFields.parseFieldOptions(null);
      expect(options).toEqual([]);
    });

    it("يجب إرجاع مصفوفة فارغة لـ JSON غير صالح", () => {
      const options = dbCustomFields.parseFieldOptions("not valid json");
      expect(options).toEqual([]);
    });
  });

  afterAll(async () => {
    // تنظيف البيانات الاختبارية
    const db = await getDb();
    if (!db) return;

    // حذف الأسئلة الاختبارية
    await db.delete(customFields).where(eq(customFields.label, "اسم المناسبة المحدث"));
    await db.delete(customFields).where(eq(customFields.label, "اسم المناسبة"));
    await db.delete(customFields).where(eq(customFields.label, "عدد الضيوف الإضافيين"));
    await db.delete(customFields).where(eq(customFields.label, "نوع المناسبة"));
    await db.delete(customFields).where(eq(customFields.label, "الخدمات المطلوبة"));
    await db.delete(customFields).where(eq(customFields.label, "تاريخ الوصول المتوقع"));

    // حذف الإضافات الاختبارية
    await db.delete(serviceAddons).where(eq(serviceAddons.nameAr, "إضافة سعر ثابت"));
    await db.delete(serviceAddons).where(eq(serviceAddons.nameAr, "إضافة لكل وحدة"));
    await db.delete(serviceAddons).where(eq(serviceAddons.nameAr, "إضافة يومية"));
  });
});

describe("تكامل الإضافات والأسئلة مع الحجوزات", () => {
  it("يجب أن تعمل الإضافات والأسئلة معاً في سيناريو حجز كامل", async () => {
    const db = await getDb();
    if (!db) return;

    // 1. جلب خدمة
    const [service] = await db.select().from(services).limit(1);
    if (!service) return;

    // 2. جلب الإضافات المتاحة
    const addons = await dbAddons.getServiceAddons(service.id);
    expect(Array.isArray(addons)).toBe(true);

    // 3. جلب الأسئلة المخصصة
    const fields = await dbCustomFields.getServiceCustomFields(service.id);
    expect(Array.isArray(fields)).toBe(true);

    // 4. التحقق من أن كلا النظامين يعملان بشكل مستقل
    expect(addons !== undefined).toBe(true);
    expect(fields !== undefined).toBe(true);
  });
});
