/**
 * Security Features Tests - منصة محفل
 * اختبارات الميزات الأمنية الجديدة
 */

import { describe, it, expect } from "vitest";
import {
  hashOTP,
  verifyOTP,
  generateSessionId,
  generateTokenPair,
  verifyToken,
  validatePasswordStrength,
  calculateBackoffTime,
} from "./auth-security";
import {
  getUserSubscriptionStatus,
  canAddService,
  canAddOffer,
  canReceiveBooking,
} from "./feature-gating";

describe("OTP Security", () => {
  it("should hash OTP correctly", async () => {
    const otp = "123456";
    const hashed = await hashOTP(otp);
    
    expect(hashed).not.toBe(otp);
    expect(hashed.length).toBeGreaterThan(20);
  });

  it("should verify correct OTP", async () => {
    const otp = "654321";
    const hashed = await hashOTP(otp);
    
    const isValid = await verifyOTP(otp, hashed);
    expect(isValid).toBe(true);
  });

  it("should reject incorrect OTP", async () => {
    const otp = "123456";
    const wrongOtp = "654321";
    const hashed = await hashOTP(otp);
    
    const isValid = await verifyOTP(wrongOtp, hashed);
    expect(isValid).toBe(false);
  });
});

describe("Session Management", () => {
  it("should generate unique session IDs", () => {
    const session1 = generateSessionId();
    const session2 = generateSessionId();
    
    expect(session1).not.toBe(session2);
    expect(session1.length).toBe(64); // 32 bytes hex = 64 chars
  });
});

describe("JWT Token System", () => {
  it("should generate token pair with correct structure", () => {
    const payload = {
      userId: 1,
      phone: "966500000001",
      role: "user",
    };
    
    const tokens = generateTokenPair(payload);
    
    expect(tokens.accessToken).toBeDefined();
    expect(tokens.refreshToken).toBeDefined();
    expect(tokens.accessExpiresIn).toBe(15 * 60); // 15 minutes
    expect(tokens.refreshExpiresIn).toBe(30 * 24 * 60 * 60); // 30 days
  });

  it("should verify valid access token", () => {
    const payload = {
      userId: 2,
      phone: "966500000002",
      role: "provider",
    };
    
    const tokens = generateTokenPair(payload);
    const decoded = verifyToken(tokens.accessToken);
    
    expect(decoded).not.toBeNull();
    expect(decoded?.userId).toBe(2);
    expect(decoded?.type).toBe("access");
  });

  it("should verify valid refresh token", () => {
    const payload = {
      userId: 3,
      phone: "966500000003",
      role: "admin",
    };
    
    const tokens = generateTokenPair(payload);
    const decoded = verifyToken(tokens.refreshToken);
    
    expect(decoded).not.toBeNull();
    expect(decoded?.userId).toBe(3);
    expect(decoded?.type).toBe("refresh");
  });

  it("should reject invalid token", () => {
    const decoded = verifyToken("invalid.token.here");
    expect(decoded).toBeNull();
  });

  it("should include sessionId in tokens", () => {
    const payload = {
      userId: 4,
      phone: "966500000004",
      role: "user",
    };
    
    const tokens = generateTokenPair(payload);
    const accessDecoded = verifyToken(tokens.accessToken);
    const refreshDecoded = verifyToken(tokens.refreshToken);
    
    expect(accessDecoded?.sessionId).toBeDefined();
    expect(refreshDecoded?.sessionId).toBeDefined();
    expect(accessDecoded?.sessionId).toBe(refreshDecoded?.sessionId);
  });
});

describe("Password Validation", () => {
  it("should accept strong password", () => {
    const result = validatePasswordStrength("MyPassword123");
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it("should reject short password", () => {
    const result = validatePasswordStrength("Pass1");
    expect(result.valid).toBe(false);
    expect(result.errors).toContain("كلمة المرور يجب أن تكون 8 أحرف على الأقل");
  });

  it("should reject password without numbers", () => {
    const result = validatePasswordStrength("MyPassword");
    expect(result.valid).toBe(false);
    expect(result.errors).toContain("كلمة المرور يجب أن تحتوي على رقم واحد على الأقل");
  });

  it("should accept Arabic password with numbers", () => {
    const result = validatePasswordStrength("كلمة_سر123");
    expect(result.valid).toBe(true);
  });
});

describe("Exponential Backoff", () => {
  it("should calculate correct backoff times", () => {
    expect(calculateBackoffTime(1)).toBe(60 * 1000); // 1 minute
    expect(calculateBackoffTime(2)).toBe(2 * 60 * 1000); // 2 minutes
    expect(calculateBackoffTime(3)).toBe(4 * 60 * 1000); // 4 minutes
    expect(calculateBackoffTime(4)).toBe(8 * 60 * 1000); // 8 minutes
    expect(calculateBackoffTime(5)).toBe(16 * 60 * 1000); // 16 minutes (max)
    expect(calculateBackoffTime(10)).toBe(16 * 60 * 1000); // still max
  });
});

describe("Feature Gating", () => {
  it("should return default limits for non-existent user", async () => {
    const status = await getUserSubscriptionStatus(999999);
    
    expect(status.hasActiveSubscription).toBe(false);
    expect(status.limits.maxServices).toBe(0);
    expect(status.limits.canAccessMarketplace).toBe(false);
  });

  it("should deny service creation without subscription", async () => {
    const result = await canAddService(999999);
    
    expect(result.allowed).toBe(false);
    expect(result.reason).toContain("الاشتراك");
  });

  it("should deny offer creation without subscription", async () => {
    const result = await canAddOffer(999999);
    
    expect(result.allowed).toBe(false);
    expect(result.reason).toContain("الاشتراك");
  });

  it("should deny booking reception without subscription", async () => {
    const result = await canReceiveBooking(999999);
    
    expect(result.allowed).toBe(false);
    expect(result.reason).toContain("تجديد الاشتراك");
  });
});
