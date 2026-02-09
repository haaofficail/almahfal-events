import { useState, useEffect } from "react";
import { Copy, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

/**
 * Theme Diagnostics Page
 * 
 * Purpose: إثبات المشكلة وتشخيص حالة الثيم الفعلية
 * Path: /admin/diagnostics/theme
 */

interface DiagnosticsData {
  portalKey: string;
  layoutName: string;
  themeName: string;
  cssVariables: Record<string, string>;
  timestamp: string;
  url: string;
  userAgent: string;
}

export default function ThemeDiagnostics() {
  const [diagnostics, setDiagnostics] = useState<DiagnosticsData | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // جمع البيانات التشخيصية
    const data: DiagnosticsData = {
      portalKey: detectPortalKey(),
      layoutName: detectLayoutName(),
      themeName: detectThemeName(),
      cssVariables: extractCSSVariables(),
      timestamp: new Date().toISOString(),
      url: window.location.href,
      userAgent: navigator.userAgent,
    };
    setDiagnostics(data);
  }, []);

  const detectPortalKey = (): string => {
    // من data-portal attribute
    const portalAttr = document.documentElement.getAttribute("data-portal");
    if (portalAttr) return portalAttr;

    // من URL
    const path = window.location.pathname;
    if (path.startsWith("/admin")) return "admin";
    if (path.startsWith("/vendor") || path.startsWith("/nasaq")) return "vendor/nasaq";
    if (path.startsWith("/souq") || path.startsWith("/marketplace")) return "souq";
    if (path.startsWith("/mahfal")) return "mahfal";
    
    return "unknown";
  };

  const detectLayoutName = (): string => {
    // محاولة الكشف عن Layout من DOM structure
    const layoutClasses = [
      "admin-layout",
      "vendor-layout", 
      "nasaq-layout",
      "souq-layout",
      "mahfal-layout"
    ];

    for (const cls of layoutClasses) {
      if (document.querySelector(`.${cls}`)) {
        return cls;
      }
    }

    // فحص من data attributes
    const layoutAttr = document.body.getAttribute("data-layout");
    if (layoutAttr) return layoutAttr;

    return "unknown";
  };

  const detectThemeName = (): string => {
    // من data-theme attribute
    const themeAttr = document.documentElement.getAttribute("data-theme");
    if (themeAttr) return themeAttr;

    // استنتاج من portalKey
    const portal = detectPortalKey();
    if (portal === "admin" || portal === "vendor/nasaq") return "nasaq (expected)";
    if (portal === "souq") return "souq (expected)";
    if (portal === "mahfal") return "mahfal (expected)";

    return "unknown";
  };

  const extractCSSVariables = (): Record<string, string> => {
    const vars = [
      "--nasaq-primary",
      "--nasaq-primary-dark",
      "--nasaq-primary-light",
      "--nasaq-primary-lighter",
      "--souq-primary",
      "--mahfal-primary",
      "--bg",
      "--fg",
      "--primary",
      "--card",
      "--border",
      "--muted",
      "--shadow",
      "--gray-50",
      "--gray-100",
      "--gray-200",
      "--gray-500",
      "--status-success",
      "--status-warning",
      "--status-error",
    ];

    const computedStyle = getComputedStyle(document.documentElement);
    const result: Record<string, string> = {};

    vars.forEach(varName => {
      const value = computedStyle.getPropertyValue(varName).trim();
      result[varName] = value || "(not defined)";
    });

    return result;
  };

  const copySnapshot = () => {
    if (!diagnostics) return;
    
    const snapshot = JSON.stringify(diagnostics, null, 2);
    navigator.clipboard.writeText(snapshot);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!diagnostics) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <p className="text-gray-600">جارٍ تحميل البيانات التشخيصية...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Theme Diagnostics</h1>
            <p className="text-gray-600 mt-1">تشخيص شامل لحالة الثيم الفعلية</p>
          </div>
          <Button onClick={copySnapshot} className="gap-2">
            {copied ? (
              <>
                <CheckCircle2 className="w-4 h-4" />
                تم النسخ!
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                Copy Debug Snapshot
              </>
            )}
          </Button>
        </div>

        {/* Portal & Theme Info */}
        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-4">معلومات البوابة والثيم</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-600">Portal Key</label>
              <div className="mt-1">
                <Badge variant={diagnostics.portalKey === "admin" ? "default" : "secondary"}>
                  {diagnostics.portalKey}
                </Badge>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-600">Layout Name</label>
              <div className="mt-1">
                <Badge variant="outline">{diagnostics.layoutName}</Badge>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-600">Theme Name</label>
              <div className="mt-1">
                <Badge variant={diagnostics.themeName.includes("nasaq") ? "default" : "secondary"}>
                  {diagnostics.themeName}
                </Badge>
              </div>
            </div>
          </div>
        </Card>

        {/* CSS Variables Table */}
        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-4">CSS Variables الفعلية</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-right py-2 px-4 font-semibold">Variable Name</th>
                  <th className="text-right py-2 px-4 font-semibold">Current Value</th>
                  <th className="text-center py-2 px-4 font-semibold">Preview</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(diagnostics.cssVariables).map(([varName, value]) => (
                  <tr key={varName} className="border-b hover:bg-gray-50">
                    <td className="py-2 px-4 font-mono text-xs">{varName}</td>
                    <td className="py-2 px-4 font-mono text-xs">{value}</td>
                    <td className="py-2 px-4 text-center">
                      {value !== "(not defined)" && (
                        <div
                          className="w-8 h-8 rounded border mx-auto"
                          style={{ backgroundColor: value }}
                          title={value}
                        />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* UI Samples */}
        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-4">عيّنات UI (من Tokens فقط)</h2>
          <div className="space-y-4">
            {/* Card Sample */}
            <div>
              <label className="text-sm font-medium text-gray-600 block mb-2">Card</label>
              <div 
                className="p-4 rounded-lg border"
                style={{
                  backgroundColor: "var(--card, white)",
                  borderColor: "var(--border, #e5e7eb)",
                  color: "var(--fg, black)"
                }}
              >
                <h3 className="font-semibold mb-2">Sample Card Title</h3>
                <p className="text-sm">This card uses CSS variables for all colors.</p>
              </div>
            </div>

            {/* Button Sample */}
            <div>
              <label className="text-sm font-medium text-gray-600 block mb-2">Button</label>
              <button
                className="px-4 py-2 rounded-lg font-medium"
                style={{
                  backgroundColor: "var(--nasaq-primary, #5B9BD5)",
                  color: "white"
                }}
              >
                Primary Button (Nasaq)
              </button>
            </div>

            {/* Banner Sample */}
            <div>
              <label className="text-sm font-medium text-gray-600 block mb-2">Banner</label>
              <div
                className="p-4 rounded-lg"
                style={{
                  backgroundColor: "var(--nasaq-primary-lighter, #EBF5FB)",
                  borderLeft: "4px solid var(--nasaq-primary, #5B9BD5)",
                  color: "var(--fg, black)"
                }}
              >
                <p className="font-medium">Info Banner</p>
                <p className="text-sm mt-1">Uses nasaq-primary-lighter background</p>
              </div>
            </div>

            {/* Table Header Sample */}
            <div>
              <label className="text-sm font-medium text-gray-600 block mb-2">Table Header</label>
              <div
                className="p-3 rounded-lg font-semibold"
                style={{
                  backgroundColor: "var(--gray-50, #f9fafb)",
                  color: "var(--gray-700, #374151)"
                }}
              >
                Table Header Cell
              </div>
            </div>
          </div>
        </Card>

        {/* Meta Info */}
        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-4">معلومات إضافية</h2>
          <div className="space-y-2 text-sm">
            <div>
              <span className="font-medium">URL:</span>{" "}
              <span className="text-gray-600">{diagnostics.url}</span>
            </div>
            <div>
              <span className="font-medium">Timestamp:</span>{" "}
              <span className="text-gray-600">{new Date(diagnostics.timestamp).toLocaleString("ar-SA")}</span>
            </div>
            <div>
              <span className="font-medium">User Agent:</span>{" "}
              <span className="text-gray-600 text-xs">{diagnostics.userAgent}</span>
            </div>
          </div>
        </Card>

        {/* Expected vs Actual */}
        <Card className="p-6 bg-yellow-50 border-yellow-200">
          <h2 className="text-xl font-semibold mb-4 text-yellow-900">التحقق من التطابق</h2>
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className={`w-3 h-3 rounded-full ${
                diagnostics.portalKey === "admin" ? "bg-green-500" : "bg-red-500"
              }`} />
              <span className="text-sm">
                Portal Key = "admin": {diagnostics.portalKey === "admin" ? "✅ صحيح" : "❌ خطأ"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className={`w-3 h-3 rounded-full ${
                diagnostics.themeName.includes("nasaq") ? "bg-green-500" : "bg-red-500"
              }`} />
              <span className="text-sm">
                Theme Name = "nasaq": {diagnostics.themeName.includes("nasaq") ? "✅ صحيح" : "❌ خطأ"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className={`w-3 h-3 rounded-full ${
                diagnostics.cssVariables["--nasaq-primary"] !== "(not defined)" ? "bg-green-500" : "bg-red-500"
              }`} />
              <span className="text-sm">
                --nasaq-primary defined: {diagnostics.cssVariables["--nasaq-primary"] !== "(not defined)" ? "✅ صحيح" : "❌ خطأ"}
              </span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
