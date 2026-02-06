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
    expect(content).toContain("نظّم مناسباتك");
    expect(content).toContain("بذكاء واحترافية");
  });

  it("contains the three system cards (محفل, السوق, نسق) in SYSTEMS config", () => {
    expect(content).toContain('title: "محفل"');
    expect(content).toContain('title: "السوق"');
    expect(content).toContain('title: "نسق"');
  });

  it("references all three logos", () => {
    expect(content).toContain("/mahfal-logo-color.png");
    expect(content).toContain("/souq-logo.png");
    expect(content).toContain("/nasaq-logo.png");
  });

  it("contains stats section with correct labels", () => {
    expect(content).toContain("مستخدم نشط");
    expect(content).toContain("مورد معتمد");
    expect(content).toContain("حجز ناجح");
    expect(content).toContain("رضا العملاء");
  });

  it("contains CTA section", () => {
    expect(content).toContain("جاهز لتنظيم مناسبتك القادمة");
  });

  it("contains footer with copyright and nasaq branding", () => {
    expect(content).toContain("جميع الحقوق محفوظة");
    expect(content).toContain("مدعوم بنظام");
    expect(content).toContain("nasaq-logo-white.png");
  });

  it("contains 'Why Mahfal' section features", () => {
    expect(content).toContain("تجربة لا مثيل لها");
    expect(content).toContain("سرعة وسهولة");
    expect(content).toContain("أمان وموثوقية");
    expect(content).toContain("تغطية شاملة");
    expect(content).toContain("دعم متواصل");
    expect(content).toContain("جودة مضمونة");
    expect(content).toContain("توفير الوقت");
  });

  it("uses correct auth imports", () => {
    expect(content).toContain('from "@/_core/hooks/useAuth"');
    expect(content).toContain('from "@/const"');
  });

  it("contains navigation links to all systems", () => {
    expect(content).toContain('href="/client"');
    expect(content).toContain('href="/souq"');
    expect(content).toContain('href="/facility"');
  });

  it("contains AnimatedCounter component", () => {
    expect(content).toContain("function AnimatedCounter");
    expect(content).toContain("IntersectionObserver");
  });

  it("uses inline styles for reliable rendering (no CSS dependency)", () => {
    expect(content).toContain('style={{');
    expect(content).toContain('direction: "rtl"');
  });

  it("contains responsive design with md: breakpoint classes", () => {
    expect(content).toContain("md:flex");
    expect(content).toContain("md:hidden");
  });

  it("contains proper RTL direction via inline style", () => {
    expect(content).toContain('direction: "rtl"');
  });

  it("contains mobile menu toggle", () => {
    expect(content).toContain("mobileMenu");
    expect(content).toContain("setMobileMenu");
  });
});
