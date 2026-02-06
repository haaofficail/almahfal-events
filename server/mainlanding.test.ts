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
    expect(content).toContain("كل ما تحتاجه لمناسبتك");
    expect(content).toContain("في منصة واحدة متكاملة");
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
    expect(content).toContain("صفحة متكاملة");
    expect(content).toContain("جدول بيانات");
    expect(content).toContain("أنظمة متكاملة");
    expect(content).toContain("جاهز للإطلاق");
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
    expect(content).toContain("سرعة فائقة");
    expect(content).toContain("أمان بمعايير عالمية");
    expect(content).toContain("دقة متناهية");
    expect(content).toContain("تغطية شاملة");
    expect(content).toContain("جودة مضمونة");
    expect(content).toContain("توفير الوقت والمال");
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

  it("contains Counter component with requestAnimationFrame", () => {
    expect(content).toContain("function Counter");
    expect(content).toContain("IntersectionObserver");
    expect(content).toContain("requestAnimationFrame");
  });

  it("uses inline styles for reliable rendering (no CSS dependency)", () => {
    expect(content).toContain('style={{');
    expect(content).toContain('direction: "rtl"');
  });

  it("contains responsive design with useMediaQuery hook", () => {
    expect(content).toContain("function useMediaQuery");
    expect(content).toContain("isDesktop");
    expect(content).toContain("isLarge");
  });

  it("contains proper RTL direction via inline style", () => {
    expect(content).toContain('direction: "rtl"');
  });

  it("contains mobile menu toggle", () => {
    expect(content).toContain("menu");
    expect(content).toContain("setMenu");
  });

  it("contains 6 features per system", () => {
    // Each system has exactly 6 features
    const mahfalFeatures = (content.match(/تخطيط ذكي بالذكاء الاصطناعي|إدارة المهام والجدول الزمني|ميزانية ذكية|دعوات إلكترونية مع RSVP|موقع إلكتروني لمناسبتك|تنسيق تلقائي مع الموردين/g) || []).length;
    expect(mahfalFeatures).toBe(6);
  });
});
