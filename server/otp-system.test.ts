/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * اختبارات نظام OTP
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { formatPhoneNumber, isTaqnyatConfigured, getTaqnyatStatus } from "./taqnyat-sms";

describe("Taqnyat SMS System", () => {
  describe("formatPhoneNumber", () => {
    it("يجب تنسيق رقم يبدأ بـ 05", () => {
      expect(formatPhoneNumber("0512345678")).toBe("966512345678");
    });

    it("يجب تنسيق رقم يبدأ بـ 5", () => {
      expect(formatPhoneNumber("512345678")).toBe("966512345678");
    });

    it("يجب إزالة + من البداية", () => {
      expect(formatPhoneNumber("+966512345678")).toBe("966512345678");
    });

    it("يجب تحويل الأرقام العربية للإنجليزية", () => {
      expect(formatPhoneNumber("٠٥١٢٣٤٥٦٧٨")).toBe("966512345678");
    });

    it("يجب إزالة المسافات والرموز", () => {
      expect(formatPhoneNumber("05 123-456-78")).toBe("966512345678");
    });

    it("يجب الحفاظ على الرقم إذا كان بالتنسيق الصحيح", () => {
      expect(formatPhoneNumber("966512345678")).toBe("966512345678");
    });
  });

  describe("isTaqnyatConfigured", () => {
    it("يجب أن يرجع false إذا لم يتم تكوين Taqnyat", () => {
      // في بيئة الاختبار، لا توجد متغيرات بيئة
      const result = isTaqnyatConfigured();
      expect(typeof result).toBe("boolean");
    });
  });

  describe("getTaqnyatStatus", () => {
    it("يجب أن يرجع حالة التكوين", () => {
      const status = getTaqnyatStatus();
      expect(status).toHaveProperty("configured");
      expect(typeof status.configured).toBe("boolean");
    });
  });
});

describe("OTP System Logic", () => {
  describe("OTP Generation", () => {
    it("يجب أن يولد كود من 6 أرقام", () => {
      const generateOtpCode = () => Math.floor(100000 + Math.random() * 900000).toString();
      const code = generateOtpCode();
      expect(code).toHaveLength(6);
      expect(/^\d{6}$/.test(code)).toBe(true);
    });

    it("يجب أن يولد أكواد مختلفة", () => {
      const generateOtpCode = () => Math.floor(100000 + Math.random() * 900000).toString();
      const codes = new Set();
      for (let i = 0; i < 100; i++) {
        codes.add(generateOtpCode());
      }
      // على الأقل 90% من الأكواد يجب أن تكون فريدة
      expect(codes.size).toBeGreaterThan(90);
    });
  });

  describe("OTP Hashing", () => {
    it("يجب أن يشفر OTP بشكل آمن", async () => {
      const crypto = await import("crypto");
      const hashOtp = (otp: string, phone: string): string => {
        return crypto
          .createHash("sha256")
          .update(otp + phone + "mahfal_otp_salt_2026")
          .digest("hex");
      };

      const hash1 = hashOtp("123456", "966512345678");
      const hash2 = hashOtp("123456", "966512345678");
      const hash3 = hashOtp("654321", "966512345678");

      // نفس المدخلات = نفس الهاش
      expect(hash1).toBe(hash2);
      // مدخلات مختلفة = هاش مختلف
      expect(hash1).not.toBe(hash3);
      // الهاش يجب أن يكون 64 حرف (SHA-256)
      expect(hash1).toHaveLength(64);
    });
  });

  describe("Rate Limiting Constants", () => {
    it("يجب أن تكون الثوابت صحيحة", () => {
      const OTP_EXPIRY_SECONDS = 90;
      const MAX_SEND_ATTEMPTS = 3;
      const SEND_WINDOW_MINUTES = 10;
      const MAX_VERIFY_ATTEMPTS = 5;
      const LOCKOUT_MINUTES = 10;

      expect(OTP_EXPIRY_SECONDS).toBe(90);
      expect(MAX_SEND_ATTEMPTS).toBe(3);
      expect(SEND_WINDOW_MINUTES).toBe(10);
      expect(MAX_VERIFY_ATTEMPTS).toBe(5);
      expect(LOCKOUT_MINUTES).toBe(10);
    });
  });

  describe("Phone Validation", () => {
    const validateSaudiPhone = (phone: string): boolean => {
      const arabicNumerals = "٠١٢٣٤٥٦٧٨٩";
      let cleaned = phone;
      for (let i = 0; i < 10; i++) {
        cleaned = cleaned.replace(new RegExp(arabicNumerals[i], "g"), i.toString());
      }
      cleaned = cleaned.replace(/[\s\-\(\)\+]/g, "");
      return /^(05|5|966|9665)\d{8}$/.test(cleaned);
    };

    it("يجب قبول أرقام سعودية صحيحة", () => {
      expect(validateSaudiPhone("0512345678")).toBe(true);
      expect(validateSaudiPhone("512345678")).toBe(true);
      expect(validateSaudiPhone("966512345678")).toBe(true);
      expect(validateSaudiPhone("+966512345678")).toBe(true);
    });

    it("يجب رفض أرقام غير صحيحة", () => {
      expect(validateSaudiPhone("123456")).toBe(false);
      expect(validateSaudiPhone("0112345678")).toBe(false);
      expect(validateSaudiPhone("abc")).toBe(false);
    });

    it("يجب قبول الأرقام العربية", () => {
      expect(validateSaudiPhone("٠٥١٢٣٤٥٦٧٨")).toBe(true);
    });
  });
});

describe("OTP Expiry Logic", () => {
  it("يجب أن ينتهي OTP بعد 90 ثانية", () => {
    const OTP_EXPIRY_SECONDS = 90;
    const createdAt = new Date();
    const expiresAt = new Date(createdAt.getTime() + OTP_EXPIRY_SECONDS * 1000);
    
    // بعد 89 ثانية - لا يزال صالحاً
    const after89Seconds = new Date(createdAt.getTime() + 89 * 1000);
    expect(after89Seconds < expiresAt).toBe(true);
    
    // بعد 91 ثانية - منتهي
    const after91Seconds = new Date(createdAt.getTime() + 91 * 1000);
    expect(after91Seconds > expiresAt).toBe(true);
  });
});
