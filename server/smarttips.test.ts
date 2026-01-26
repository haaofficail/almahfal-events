import { describe, it, expect } from "vitest";

// اختبارات بسيطة للتحقق من بنية النصائح الذكية
describe("Smart Tips System", () => {
  // تعريف أنواع النصائح
  const tipCategories = [
    "budget",
    "planning", 
    "venue",
    "catering",
    "photography",
    "decoration",
    "general",
    "wedding",
    "graduation",
    "birthday",
    "ramadan"
  ];

  // قاعدة بيانات النصائح (نسخة مبسطة للاختبار)
  const tipsDatabase = [
    {
      id: "budget-1",
      category: "budget",
      title: "وفّر في الميزانية",
      content: "احجز مبكراً للحصول على أسعار أفضل",
      priority: 5,
    },
    {
      id: "planning-1",
      category: "planning",
      title: "ابدأ مبكراً",
      content: "ابدأ التخطيط قبل 6 أشهر على الأقل",
      priority: 5,
    },
    {
      id: "wedding-1",
      category: "wedding",
      title: "الكوشة مهمة",
      content: "الكوشة هي محور الصور، استثمر فيها جيداً",
      priority: 4,
    },
    {
      id: "general-1",
      category: "general",
      title: "خطة بديلة",
      content: "جهز خطة بديلة للأماكن المفتوحة",
      priority: 4,
    },
  ];

  it("should have valid tip categories", () => {
    expect(tipCategories).toContain("budget");
    expect(tipCategories).toContain("planning");
    expect(tipCategories).toContain("wedding");
    expect(tipCategories).toContain("general");
    expect(tipCategories.length).toBeGreaterThan(5);
  });

  it("should have tips with required fields", () => {
    tipsDatabase.forEach(tip => {
      expect(tip).toHaveProperty("id");
      expect(tip).toHaveProperty("category");
      expect(tip).toHaveProperty("title");
      expect(tip).toHaveProperty("content");
      expect(tip).toHaveProperty("priority");
    });
  });

  it("should have valid priority values (1-5)", () => {
    tipsDatabase.forEach(tip => {
      expect(tip.priority).toBeGreaterThanOrEqual(1);
      expect(tip.priority).toBeLessThanOrEqual(5);
    });
  });

  it("should have tips for budget category", () => {
    const budgetTips = tipsDatabase.filter(t => t.category === "budget");
    expect(budgetTips.length).toBeGreaterThan(0);
  });

  it("should have tips for wedding category", () => {
    const weddingTips = tipsDatabase.filter(t => t.category === "wedding");
    expect(weddingTips.length).toBeGreaterThan(0);
  });

  it("should have general tips as fallback", () => {
    const generalTips = tipsDatabase.filter(t => t.category === "general");
    expect(generalTips.length).toBeGreaterThan(0);
  });

  it("should filter tips by category correctly", () => {
    const filterByCategory = (categories: string[]) => {
      return tipsDatabase.filter(tip => 
        categories.includes(tip.category) || tip.category === "general"
      );
    };

    const budgetTips = filterByCategory(["budget"]);
    expect(budgetTips.length).toBeGreaterThan(0);
    
    const weddingTips = filterByCategory(["wedding"]);
    expect(weddingTips.length).toBeGreaterThan(0);
  });

  it("should sort tips by priority", () => {
    const sortedTips = [...tipsDatabase].sort((a, b) => b.priority - a.priority);
    
    for (let i = 0; i < sortedTips.length - 1; i++) {
      expect(sortedTips[i].priority).toBeGreaterThanOrEqual(sortedTips[i + 1].priority);
    }
  });

  it("should have unique tip IDs", () => {
    const ids = tipsDatabase.map(t => t.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(ids.length);
  });

  it("should have Arabic content in tips", () => {
    tipsDatabase.forEach(tip => {
      // التحقق من وجود أحرف عربية
      const arabicRegex = /[\u0600-\u06FF]/;
      expect(arabicRegex.test(tip.title)).toBe(true);
      expect(arabicRegex.test(tip.content)).toBe(true);
    });
  });
});
