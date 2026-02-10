/**
 * Admin Theme Settings - لوحة تحكم الثيم الشاملة
 * 3 تبويبات مستقلة: محفل | السوق | نسق
 * كل تبويب يتحكم في: الهوية + الألوان + التدرجات + الخطوط + الحدود + الظلال + متقدم
 */
import { useState, useCallback, useRef, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/contexts/ToastContext";
import { 
  Palette, Type, Image, Settings2, RotateCcw, Save, Upload, 
  Layers, Sun, Moon, Eye, Sparkles, Shield, Store, CalendarDays,
  ChevronDown, ChevronUp, Loader2, Check, X
} from "lucide-react";
import { Link } from "wouter";

type Portal = "mahfal" | "souq" | "nasaq";

interface ThemeSetting {
  id: number;
  settingKey: string;
  settingValue: string;
  valueType: string;
  labelAr: string | null;
  labelEn: string | null;
  defaultValue: string | null;
  category: string;
  portal: string;
  sortOrder: number;
}

const PORTAL_META: Record<Portal, { name: string; nameEn: string; icon: any; desc: string; color: string }> = {
  mahfal: { name: "محفل", nameEn: "Mahfal", icon: CalendarDays, desc: "بوابة العملاء والمناسبات", color: "var(--mahfal-primary)" },
  souq: { name: "السوق", nameEn: "Souq", icon: Store, desc: "بوابة التصفح والحجز", color: "var(--souq-primary)" },
  nasaq: { name: "نسق", nameEn: "Nasaq", icon: Shield, desc: "بوابة الموردين", color: "var(--admin-primary)" },
};

const CATEGORY_META: Record<string, { name: string; icon: any; desc: string }> = {
  identity: { name: "الهوية", icon: Image, desc: "الشعار والاسم والوصف والبنر" },
  branding: { name: "العلامة التجارية", icon: Image, desc: "الشعار والأيقونات والبنرات" },
  colors: { name: "الألوان", icon: Palette, desc: "الألوان الأساسية والثانوية" },
  gradients: { name: "التدرجات", icon: Layers, desc: "تدرجات الألوان والخلفيات" },
  typography: { name: "الخطوط", icon: Type, desc: "عائلة الخط وأحجامه" },
  borders: { name: "الحدود والظلال", icon: Settings2, desc: "الحدود والزوايا والظلال" },
  layout: { name: "التخطيط", icon: Settings2, desc: "الأبعاد والمسافات والأحجام" },
  shadows: { name: "الظلال", icon: Layers, desc: "ظلال العناصر والبطاقات" },
  misc: { name: "إعدادات عامة", icon: Sparkles, desc: "الحركات والشفافية وإعدادات متنوعة" },
  advanced: { name: "متقدم", icon: Sparkles, desc: "CSS مخصص وإعدادات متقدمة" },
};

/** تحويل oklch إلى hex تقريبي للـ color picker */
function oklchToHex(oklch: string): string {
  try {
    if (oklch.startsWith('#')) return oklch;
    if (oklch.startsWith('rgb')) return 'black';
    const match = oklch.match(/oklch\(([\d.]+)\s+([\d.]+)\s+([\d.]+)/);
    if (!match) return 'black';
    const [, L, C, H] = match.map(Number);
    // Simplified oklch → sRGB approximation
    const hRad = (H * Math.PI) / 180;
    const a = C * Math.cos(hRad);
    const b = C * Math.sin(hRad);
    // oklch → linear sRGB (simplified)
    const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
    const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
    const s_ = L - 0.0894841775 * a - 1.2914855480 * b;
    const l3 = l_ * l_ * l_;
    const m3 = m_ * m_ * m_;
    const s3 = s_ * s_ * s_;
    const r = 4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3;
    const g = -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3;
    const bv = -0.0041960863 * l3 - 0.7034186147 * m3 + 1.7076147010 * s3;
    const toSRGB = (x: number) => {
      const c = Math.max(0, Math.min(1, x));
      return c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
    };
    const toHex = (x: number) => Math.round(Math.max(0, Math.min(255, toSRGB(x) * 255))).toString(16).padStart(2, '0');
    return `#${toHex(r)}${toHex(g)}${toHex(bv)}`;
  } catch { return 'black'; }
}

function ColorInput({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  const isVar = value?.startsWith("var(") || value?.startsWith("linear-gradient") || value?.startsWith("0 ");
  const hexValue = useMemo(() => oklchToHex(value || ''), [value]);
  return (
    <div className="flex items-center gap-2">
      {!isVar && (
        <div className="relative shrink-0">
          <input
            type="color"
            value={hexValue}
            onChange={(e) => onChange(e.target.value)}
            className="w-8 h-8 rounded-lg border border-border cursor-pointer"
          />
        </div>
      )}
      <Input
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder={label}
        className="text-xs font-mono"
        dir="ltr"
      />
    </div>
  );
}

function ImageUpload({ settingId, portal, currentUrl, onUploaded }: { settingId: number; portal: Portal; currentUrl: string; onUploaded: (url: string) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const uploadMutation = trpc.theme.uploadImage.useMutation();

  const handleFile = useCallback(async (file: File) => {
    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = (reader.result as string).split(",")[1];
      try {
        const result = await uploadMutation.mutateAsync({
          portal,
          settingId,
          fileName: file.name,
          base64Data: base64,
          mimeType: file.type,
        });
        onUploaded(result.url);
      } catch (e) {
        console.error("Upload failed", e);
      }
    };
    reader.readAsDataURL(file);
  }, [portal, settingId, onUploaded, uploadMutation]);

  return (
    <div className="space-y-2">
      {currentUrl && (
        <div className="relative w-full h-20 rounded-lg border border-border overflow-hidden bg-muted">
          <img src={currentUrl} alt="" className="w-full h-full object-contain" />
        </div>
      )}
      <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} />
      <Button variant="outline" size="sm" className="w-full text-xs gap-1" onClick={() => inputRef.current?.click()} disabled={uploadMutation.isPending}>
        {uploadMutation.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : <Upload className="w-3 h-3" />}
        {uploadMutation.isPending ? "جاري الرفع..." : "رفع صورة"}
      </Button>
    </div>
  );
}

function SettingField({ setting, value, onChange }: { setting: ThemeSetting; value: string; onChange: (v: string) => void }) {
  const label = setting.labelAr || setting.settingKey;
  const isDimension = setting.settingKey.includes("width") || setting.settingKey.includes("height");
  const isImage = !isDimension && (setting.valueType === "image" || setting.settingKey.includes("logo") || setting.settingKey.includes("banner") || setting.settingKey.includes("favicon"));
  const isColor = setting.valueType === "color" || setting.settingKey.includes("color") || setting.settingKey.includes("primary") || setting.settingKey.includes("accent");
  const isGradient = setting.valueType === "gradient" || setting.settingKey.includes("gradient");
  const isShadow = setting.valueType === "shadow" || setting.settingKey.includes("shadow");
  const isText = setting.valueType === "text" || setting.valueType === "textarea";
  const isCSS = setting.settingKey.includes("css") || setting.settingKey.includes("custom");

  if (isImage) {
    return (
      <div className="space-y-1">
        <Label className="text-xs font-medium">{label}</Label>
        <ImageUpload
          settingId={setting.id}
          portal={setting.portal as Portal}
          currentUrl={value}
          onUploaded={onChange}
        />
      </div>
    );
  }

  if (isCSS) {
    return (
      <div className="space-y-1 col-span-2">
        <Label className="text-xs font-medium">{label}</Label>
        <Textarea value={value} onChange={(e) => onChange(e.target.value)} className="text-xs font-mono min-h-[80px]" dir="ltr" placeholder="CSS مخصص..." />
      </div>
    );
  }

  if (isColor) {
    return (
      <div className="space-y-1">
        <Label className="text-xs font-medium">{label}</Label>
        <ColorInput value={value} onChange={onChange} label={label} />
      </div>
    );
  }

  if (isGradient || isShadow) {
    return (
      <div className="space-y-1 col-span-2">
        <Label className="text-xs font-medium">{label}</Label>
        <Input value={value} onChange={(e) => onChange(e.target.value)} className="text-xs font-mono" dir="ltr" />
      </div>
    );
  }

  return (
    <div className="space-y-1">
      <Label className="text-xs font-medium">{label}</Label>
      <Input value={value} onChange={(e) => onChange(e.target.value)} className="text-xs" dir={isText ? "rtl" : "ltr"} />
    </div>
  );
}

function CategorySection({ category, settings, changes, onChangeValue, onResetCategory, portal }: {
  category: string;
  settings: ThemeSetting[];
  changes: Record<number, string>;
  onChangeValue: (id: number, value: string) => void;
  onResetCategory: () => void;
  portal: Portal;
}) {
  const [expanded, setExpanded] = useState(true);
  const meta = CATEGORY_META[category] || { name: category, icon: Settings2, desc: "" };
  const Icon = meta.icon;
  const hasChanges = settings.some(s => changes[s.id] !== undefined);

  return (
    <Card className="border-border/50">
      <CardHeader className="pb-2 cursor-pointer" onClick={() => setExpanded(!expanded)}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: `color-mix(in srgb, ${PORTAL_META[portal].color} 12%, transparent)` }}>
              <Icon className="w-3.5 h-3.5" style={{ color: PORTAL_META[portal].color }} />
            </div>
            <div>
              <CardTitle className="text-sm">{meta.name}</CardTitle>
              <p className="text-[10px] text-[var(--admin-text-muted)]">{meta.desc}</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            {hasChanges && <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />}
            <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={(e) => { e.stopPropagation(); onResetCategory(); }}>
              <RotateCcw className="w-3 h-3" />
            </Button>
            {expanded ? <ChevronUp className="w-4 h-4 text-[var(--admin-text-muted)]" /> : <ChevronDown className="w-4 h-4 text-[var(--admin-text-muted)]" />}
          </div>
        </div>
      </CardHeader>
      {expanded && (
        <CardContent className="pt-2">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {settings.sort((a, b) => a.sortOrder - b.sortOrder).map(setting => (
              <SettingField
                key={setting.id}
                setting={setting}
                value={changes[setting.id] !== undefined ? changes[setting.id] : setting.settingValue}
                onChange={(v) => onChangeValue(setting.id, v)}
              />
            ))}
          </div>
        </CardContent>
      )}
    </Card>
  );
}

function PortalPanel({ portal }: { portal: Portal }) {
  const toast = useToast();
  const utils = trpc.useUtils();
  const { data: allThemes, isLoading } = trpc.theme.getAllThemes.useQuery();
  const updateBatch = trpc.theme.updateBatch.useMutation();
  const resetPortalMutation = trpc.theme.resetPortal.useMutation();
  const resetCategoryMutation = trpc.theme.resetCategory.useMutation();

  const [changes, setChanges] = useState<Record<number, string>>({});

  const portalData = useMemo(() => {
    if (!allThemes || !allThemes[portal]) return {};
    return allThemes[portal] as Record<string, ThemeSetting[]>;
  }, [allThemes, portal]);

  const categories = useMemo(() => Object.keys(portalData), [portalData]);
  const changeCount = Object.keys(changes).length;

  const handleSave = useCallback(async () => {
    if (changeCount === 0) return;
    try {
      await updateBatch.mutateAsync({
        updates: Object.entries(changes).map(([id, value]) => ({ id: Number(id), value })),
      });
      toast.success(`تم حفظ ${changeCount} تغيير بنجاح`);
      setChanges({});
      utils.theme.getAllThemes.invalidate();
      utils.theme.getPublicTheme.invalidate();
    } catch (e: any) {
      toast.error(e.message || "فشل الحفظ");
    }
  }, [changes, changeCount, updateBatch, toast, utils]);

  const handleResetPortal = useCallback(async () => {
    if (!confirm(`هل تريد إعادة تعيين كل إعدادات ${PORTAL_META[portal].name} للقيم الافتراضية؟`)) return;
    try {
      const result = await resetPortalMutation.mutateAsync({ portal });
      toast.success(`تم إعادة تعيين ${result.resetCount} إعداد`);
      setChanges({});
      utils.theme.getAllThemes.invalidate();
      utils.theme.getPublicTheme.invalidate();
    } catch (e: any) {
      toast.error(e.message || "فشل إعادة التعيين");
    }
  }, [portal, resetPortalMutation, toast, utils]);

  const handleResetCategory = useCallback(async (category: string) => {
    try {
      const result = await resetCategoryMutation.mutateAsync({ portal, category });
      toast.success(`تم إعادة تعيين ${result.resetCount} إعداد`);
      // Remove changes for this category
      const catIds = new Set((portalData[category] || []).map(s => s.id));
      setChanges(prev => {
        const next = { ...prev };
        for (const id of Object.keys(next)) {
          if (catIds.has(Number(id))) delete next[Number(id)];
        }
        return next;
      });
      utils.theme.getAllThemes.invalidate();
    } catch (e: any) {
      toast.error(e.message || "فشل إعادة التعيين");
    }
  }, [portal, portalData, resetCategoryMutation, toast, utils]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="w-6 h-6 animate-spin text-[var(--admin-text-muted)]" />
      </div>
    );
  }

  const meta = PORTAL_META[portal];

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `color-mix(in srgb, ${meta.color} 15%, transparent)` }}>
            <meta.icon className="w-5 h-5" style={{ color: meta.color }} />
          </div>
          <div>
            <h3 className="text-base font-bold">{meta.name}</h3>
            <p className="text-xs text-[var(--admin-text-muted)]">{meta.desc}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="text-xs gap-1" onClick={handleResetPortal} disabled={resetPortalMutation.isPending}>
            <RotateCcw className="w-3 h-3" />
            إعادة تعيين الكل
          </Button>
          <Button size="sm" className="text-xs gap-1" onClick={handleSave} disabled={changeCount === 0 || updateBatch.isPending}
            style={{ background: meta.color }}>
            {updateBatch.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />}
            حفظ {changeCount > 0 && `(${changeCount})`}
          </Button>
        </div>
      </div>

      {/* Categories */}
      <div className="space-y-3">
        {categories.map(cat => (
          <CategorySection
            key={cat}
            category={cat}
            settings={portalData[cat]}
            changes={changes}
            onChangeValue={(id, value) => setChanges(prev => ({ ...prev, [id]: value }))}
            onResetCategory={() => handleResetCategory(cat)}
            portal={portal}
          />
        ))}
      </div>

      {/* Floating save bar */}
      {changeCount > 0 && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 bg-card border border-border rounded-xl shadow-lg px-4 py-2.5 flex items-center gap-3">
          <span className="text-xs text-[var(--admin-text-muted)]">{changeCount} تغيير غير محفوظ</span>
          <Button variant="outline" size="sm" className="text-xs h-7" onClick={() => setChanges({})}>
            <X className="w-3 h-3 ml-1" />
            تجاهل
          </Button>
          <Button size="sm" className="text-xs h-7 gap-1" onClick={handleSave} disabled={updateBatch.isPending}
            style={{ background: meta.color }}>
            {updateBatch.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : <Check className="w-3 h-3" />}
            حفظ الكل
          </Button>
        </div>
      )}
    </div>
  );
}

export default function AdminThemeSettings() {
  const [activePortal, setActivePortal] = useState<Portal>("mahfal");

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      {/* Top bar */}
      <div className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/admin" className="text-[var(--admin-text-muted)] hover:text-foreground transition-colors">
              <Settings2 className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="text-base font-bold">إدارة الثيم</h1>
              <p className="text-[10px] text-[var(--admin-text-muted)]">تحكم شامل في مظهر الأنظمة الثلاثة</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="text-xs gap-1">
              <Eye className="w-3 h-3" />
              معاينة
            </Button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-5xl mx-auto px-4 py-6">
        <Tabs value={activePortal} onValueChange={(v) => setActivePortal(v as Portal)}>
          <TabsList className="w-full grid grid-cols-3 mb-6">
            {(["mahfal", "souq", "nasaq"] as Portal[]).map(p => {
              const meta = PORTAL_META[p];
              const Icon = meta.icon;
              return (
                <TabsTrigger key={p} value={p} className="gap-1.5 text-xs data-[state=active]:shadow-sm">
                  <Icon className="w-3.5 h-3.5" />
                  {meta.name}
                </TabsTrigger>
              );
            })}
          </TabsList>

          {(["mahfal", "souq", "nasaq"] as Portal[]).map(p => (
            <TabsContent key={p} value={p}>
              <PortalPanel portal={p} />
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </div>
  );
}
