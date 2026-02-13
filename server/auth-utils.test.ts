import { describe, expect, it } from "vitest";
import { formatSaudiPhone, generateOTP, isDemoPhone, isValidSaudiPhone } from "./_core/auth-utils";

describe("auth-utils", () => {
  describe("formatSaudiPhone", () => {
    it("converts 05X format to 9665X", () => {
      expect(formatSaudiPhone("0512345678")).toBe("966512345678");
    });

    it("converts 5X (9 digits) format to 9665X", () => {
      expect(formatSaudiPhone("512345678")).toBe("966512345678");
    });

    it("strips + from +966 prefix", () => {
      expect(formatSaudiPhone("+966512345678")).toBe("966512345678");
    });

    it("strips 00 from 00966 prefix", () => {
      expect(formatSaudiPhone("00966512345678")).toBe("966512345678");
    });

    it("removes spaces and special chars", () => {
      expect(formatSaudiPhone("05 123-456(78)")).toBe("966512345678");
    });

    it("preserves already-formatted 966 numbers", () => {
      expect(formatSaudiPhone("966512345678")).toBe("966512345678");
    });
  });

  describe("isValidSaudiPhone", () => {
    it("accepts valid Saudi phone number", () => {
      expect(isValidSaudiPhone("0512345678")).toBe(true);
    });

    it("rejects invalid numbers", () => {
      expect(isValidSaudiPhone("1234")).toBe(false);
    });

    it("rejects numbers not starting with 5", () => {
      expect(isValidSaudiPhone("0612345678")).toBe(false);
    });
  });

  describe("isDemoPhone", () => {
    it("recognizes demo phone numbers", () => {
      expect(isDemoPhone("966500000000")).toBe(true);
      expect(isDemoPhone("966555555555")).toBe(true);
      expect(isDemoPhone("966500000001")).toBe(true);
    });

    it("rejects non-demo numbers", () => {
      expect(isDemoPhone("966512345678")).toBe(false);
    });
  });

  describe("generateOTP", () => {
    it("returns 123456 for demo phones", () => {
      expect(generateOTP("966500000000")).toBe("123456");
      expect(generateOTP("966555555555")).toBe("123456");
    });

    it("returns 6-digit string for non-demo phones", () => {
      const otp = generateOTP("966512345678");
      expect(otp).toHaveLength(6);
      expect(Number(otp)).toBeGreaterThanOrEqual(100000);
      expect(Number(otp)).toBeLessThanOrEqual(999999);
    });
  });
});
