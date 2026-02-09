#!/bin/bash
#
# Nasaq Design System Guardrails
# يفحص ملفات Admin للتأكد من عدم استخدام hex colors أو inline styles
# 
# ⚠️ CRITICAL: هذا Script إجباري - يفشل البناء إذا وجد مخالفات

set -e

echo "🎨 Nasaq Design System Guardrails - فحص المخالفات..."

# البحث عن hex colors في ملفات Admin (باستثناء tokens/theme/diagnostics)
HEX_VIOLATIONS=$(grep -rn '#[0-9A-Fa-f]\{3,6\}' client/src/pages/admin client/src/layouts/AdminLayout.tsx 2>/dev/null | grep -v 'tokens' | grep -v 'theme.css' | grep -v 'nasaq-theme' | grep -v 'ThemeDiagnostics' || true)

if [ -n "$HEX_VIOLATIONS" ]; then
  echo ""
  echo "❌ خطأ: تم العثور على hex colors مباشرة في ملفات Admin:"
  echo ""
  echo "$HEX_VIOLATIONS"
  echo ""
  echo "⚠️  يجب استخدام CSS variables من Nasaq Design Tokens فقط:"
  echo "   - --primary, --primary-hover, --primary-light"
  echo "   - --background, --surface, --muted"
  echo "   - --foreground, --text-muted"
  echo "   - --border, --border-muted"
  echo "   - --success, --warning, --danger, --info"
  echo ""
  echo "مثال صحيح:"
  echo "  ❌ className=\"text-[#5B9BD5]\""
  echo "  ✅ className=\"text-[var(--primary)]\""
  echo ""
  exit 1
fi

# البحث عن inline color styles مع hex colors (باستثناء CSS Variables)
# السماح بـ var(--nasaq-*) و var(--mahfal-*) و var(--souq-*)
INLINE_VIOLATIONS=$(grep -rn 'style={{.*color.*:' client/src/pages/admin client/src/layouts/AdminLayout.tsx 2>/dev/null | grep -v 'AdminThemeSettings' | grep -v "var(--" || true)

if [ -n "$INLINE_VIOLATIONS" ]; then
  echo ""
  echo "❌ خطأ: تم العثور على inline color styles مع hex colors في ملفات Admin:"
  echo ""
  echo "$INLINE_VIOLATIONS"
  echo ""
  echo "⚠️  يجب استخدام CSS variables فقط (var(--nasaq-primary), var(--nasaq-text-secondary), إلخ)"
  echo ""
  exit 1
fi

echo "✅ لا توجد مخالفات - جميع الألوان تستخدم Design Tokens"
echo ""
