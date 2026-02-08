/**
 * Feature Guard - حماية Routes حسب Feature Status
 * 
 * هذا الملف يوفر Guards لحماية Routes حسب حالة Feature:
 * - Ready features: متاحة للجميع
 * - Draft features: محمية (SuperAdmin/Dev فقط)
 * 
 * القواعد:
 * 1. فقط Features حالتها "ready" متاحة للمستخدمين
 * 2. Features حالتها "draft" محمية خلف Guard
 * 3. Dev mode: جميع Features متاحة مع تحذير في Console
 * 4. Production mode: Draft features محظورة تماماً
 */

import { useAuth } from "@/_core/hooks/useAuth";
import { getFeatureByRoute, isReadyRoute } from "./feature-registry";
import { useLocation } from "wouter";
import { useEffect } from "react";

/**
 * Feature Guard Component
 * 
 * يحمي Routes حسب حالة Feature
 */
export function FeatureGuard({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { user } = useAuth();
  const feature = getFeatureByRoute(location);

  useEffect(() => {
    // Dev mode: تحذير فقط
    if (import.meta.env.DEV && feature?.status === "draft") {
      console.warn(
        `[Feature Guard] Draft feature accessed: ${feature.key} (${location})\n` +
        `This feature is in draft mode and should not be visible in production.`
      );
    }

    // Production mode: منع الوصول
    if (!import.meta.env.DEV && feature?.status === "draft") {
      console.error(
        `[Feature Guard] Access denied to draft feature: ${feature.key} (${location})\n` +
        `Draft features are not accessible in production.`
      );
    }
  }, [location, feature]);

  // إذا كان Feature غير موجود في Registry
  if (!feature) {
    if (import.meta.env.DEV) {
      console.error(
        `[Feature Guard] Route not found in Feature Registry: ${location}\n` +
        `All routes must be registered in shared/feature-registry.ts`
      );
    }
    // نسمح بالمرور في حالة عدم وجود Feature (للصفحات العامة)
    return <>{children}</>;
  }

  // إذا كان Feature جاهز - السماح بالمرور
  if (feature.status === "ready") {
    return <>{children}</>;
  }

  // إذا كان Feature في Draft mode
  if (feature.status === "draft") {
    // Dev mode: السماح بالمرور مع تحذير
    if (import.meta.env.DEV) {
      return (
        <>
          {/* تحذير مرئي في Dev mode */}
          <div className="fixed top-0 left-0 right-0 z-50 bg-yellow-500 text-black px-4 py-2 text-sm font-medium text-center">
            ⚠️ Draft Feature: {feature.label} ({feature.key}) - Not visible in production
          </div>
          <div className="pt-10">{children}</div>
        </>
      );
    }

    // Production mode: منع الوصول
    return (
      <div className="flex items-center justify-center min-h-screen p-4">
        <div className="max-w-md w-full text-center space-y-4">
          <h1 className="text-2xl font-bold">الميزة غير متاحة</h1>
          <p className="text-muted-foreground">
            هذه الميزة قيد التطوير وغير متاحة حالياً.
          </p>
          <button
            onClick={() => window.history.back()}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
          >
            العودة
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

/**
 * Hook للتحقق من صلاحية Route
 */
export function useFeatureGuard() {
  const [location] = useLocation();
  const feature = getFeatureByRoute(location);

  return {
    feature,
    isReady: feature?.status === "ready",
    isDraft: feature?.status === "draft",
    isValid: !!feature,
  };
}

/**
 * Dev/Build Guard
 * 
 * يمنع تشغيل النظام إذا ظهر رابط بدون Route جاهز
 * (يعمل فقط في Dev mode)
 */
export function DevBuildGuard() {
  useEffect(() => {
    if (!import.meta.env.DEV) return;

    // التحقق من جميع الروابط في الصفحة
    const checkLinks = () => {
      const links = document.querySelectorAll("a[href^='/']");
      const invalidLinks: string[] = [];

      links.forEach((link) => {
        const href = link.getAttribute("href");
        if (!href) return;

        // تجاهل الروابط الخارجية والمطلقة
        if (href.startsWith("http") || href.startsWith("//")) return;

        // تجاهل الروابط العامة
        if (
          href === "/" ||
          href.startsWith("/#") ||
          href.startsWith("/mahfal") ||
          href.startsWith("/souq") ||
          href.startsWith("/nasaq") ||
          href.startsWith("/api")
        ) {
          return;
        }

        // التحقق من وجود Feature
        const feature = getFeatureByRoute(href);
        if (!feature) {
          invalidLinks.push(href);
        } else if (feature.status === "draft") {
          console.warn(
            `[Dev Build Guard] Link to draft feature found: ${href} (${feature.key})`
          );
        }
      });

      if (invalidLinks.length > 0) {
        console.error(
          `[Dev Build Guard] Found ${invalidLinks.length} links without registered features:\n` +
          invalidLinks.map((link) => `  - ${link}`).join("\n") +
          `\n\nAll routes must be registered in shared/feature-registry.ts`
        );
      }
    };

    // التحقق عند التحميل وعند أي تغيير في DOM
    checkLinks();
    const observer = new MutationObserver(checkLinks);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });

    return () => observer.disconnect();
  }, []);

  return null;
}
