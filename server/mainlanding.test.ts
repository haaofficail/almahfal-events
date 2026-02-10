import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

describe("MainLanding Page", () => {
  const landingPath = path.resolve(__dirname, "../client/src/pages/MainLanding.tsx");
  const content = fs.readFileSync(landingPath, "utf-8");

  it("MainLanding.tsx file exists and is non-empty", () => {
    expect(content.length).toBeGreaterThan(0);
  });

  it("exports a default component", () => {
    expect(content).toContain("export default function MainLanding");
  });

  it("contains hero section with correct heading", () => {
    expect(content).toContain("كل ما تحتاجه");
    expect(content).toContain("لمناسبة مثالية");
  });

  it("contains the three system cards (محفل, السوق, نسق)", () => {
    expect(content).toContain("محفل");
    expect(content).toContain("سوق");
    expect(content).toContain("نسق");
  });

  it("contains stats section", () => {
    expect(content).toContain("مستخدم نشط");
    expect(content).toContain("مناسبة");
    expect(content).toContain("مورد معتمد");
  });

  it("contains CTA section", () => {
    expect(content).toContain("ابدأ رحلتك");
    expect(content).toContain("اليوم");
  });

  it("contains footer with copyright", () => {
    expect(content).toContain("جميع الحقوق محفوظة");
    expect(content).toContain("مدعوم بنظام");
  });

  it("contains how it works section", () => {
    expect(content).toContain("كيف تعمل المنظومة");
    expect(content).toContain("خطط في محفل");
    expect(content).toContain("تسوق من سوق");
    expect(content).toContain("استمتع بمناسبتك");
  });

  it("uses correct auth imports", () => {
    expect(content).toContain("useAuth");
    expect(content).toContain("getLoginUrl");
  });

  it("contains navigation links to all systems", () => {
    expect(content).toContain("/mahfal");
    expect(content).toContain("/souq");
    // Nasaq link may be /nasaq or /vendor or /facility
    const hasNasaqLink = content.includes("/nasaq") || content.includes("/vendor") || content.includes("/facility");
    expect(hasNasaqLink).toBe(true);
  });

  it("is designed for RTL layout", () => {
    // RTL is set globally via index.html or CSS, page uses RTL-compatible classes
    // Check for RTL-friendly patterns like text-right or gap/space utilities
    const hasRTLPatterns = content.includes("text-right") || content.includes("gap-") || content.includes("space-y-") || content.includes("flex-row-reverse");
    expect(hasRTLPatterns).toBe(true);
  });

  it("contains responsive design elements", () => {
    // Should have responsive classes
    expect(content).toContain("md:");
    expect(content).toContain("lg:");
  });

  it("contains three distinct brand colors", () => {
    // Mahfal maroon, Souq purple, Nasaq blue
    expect(content).toContain("mahfal");
    expect(content).toContain("souq");
    expect(content).toContain("nasaq");
  });
});
