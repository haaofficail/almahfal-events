#!/bin/bash
#
# Admin Enterprise Theme Guardrails
# 
# Gate مؤسسي: يمنع hardcoded colors داخل admin (hex/rgb/oklch) إلا في ملفات الثيم فقط
# 
# ⚠️ CRITICAL: هذا Script إجباري - يفشل البناء إذا وجد مخالفات
#
set -e

echo "🎨 Admin Enterprise Theme Guardrails - فحص المخالفات..."

# ═══════════════════════════════════════════════════════════
# 1. فحص Hex Colors في ملفات Admin
# ═══════════════════════════════════════════════════════════

# البحث عن hex colors في ملفات Admin (باستثناء theme files و diagnostics)
HEX_VIOLATIONS=$(grep -rn '#[0-9A-Fa-f]\{3,6\}' \
  client/src/pages/admin \
  client/src/layouts/AdminLayout.tsx \
  2>/dev/null | \
  grep -v 'tokens' | \
  grep -v 'theme' | \
  grep -v 'ThemeDiagnostics' | \
  grep -v 'admin-enterprise.ts' || true)

if [ -n "$HEX_VIOLATIONS" ]; then
  echo ""
  echo "❌ خطأ: تم العثور على hex colors مباشرة في ملفات Admin:"
  echo ""
  echo "$HEX_VIOLATIONS"
  echo ""
  echo "⚠️  يجب استخدام CSS variables من admin-enterprise.ts فقط:"
  echo "   - var(--color-primary)"
  echo "   - var(--color-bg)"
  echo "   - var(--color-text)"
  echo "   - var(--color-border)"
  echo "   - var(--color-success/warning/danger)"
  echo ""
  echo "مثال صحيح:"
  echo "  ❌ style={{ backgroundColor: '#5B9BD5' }}"
  echo "  ✅ style={{ backgroundColor: 'var(--color-primary)' }}"
  echo ""
  exit 1
fi

# ═══════════════════════════════════════════════════════════
# 2. فحص RGB Colors في ملفات Admin
# ═══════════════════════════════════════════════════════════

RGB_VIOLATIONS=$(grep -rn 'rgb(' \
  client/src/pages/admin \
  client/src/layouts/AdminLayout.tsx \
  2>/dev/null | \
  grep -v 'tokens' | \
  grep -v 'theme' | \
  grep -v 'ThemeDiagnostics' | \
  grep -v 'admin-enterprise.ts' || true)

if [ -n "$RGB_VIOLATIONS" ]; then
  echo ""
  echo "❌ خطأ: تم العثور على rgb() مباشرة في ملفات Admin:"
  echo ""
  echo "$RGB_VIOLATIONS"
  echo ""
  echo "⚠️  يجب استخدام CSS variables من admin-enterprise.ts فقط"
  echo ""
  exit 1
fi

# ═══════════════════════════════════════════════════════════
# 3. فحص OKLCH Colors في ملفات Admin
# ═══════════════════════════════════════════════════════════

OKLCH_VIOLATIONS=$(grep -rn 'oklch(' \
  client/src/pages/admin \
  client/src/layouts/AdminLayout.tsx \
  2>/dev/null | \
  grep -v 'tokens' | \
  grep -v 'theme' | \
  grep -v 'ThemeDiagnostics' | \
  grep -v 'admin-enterprise.ts' || true)

if [ -n "$OKLCH_VIOLATIONS" ]; then
  echo ""
  echo "❌ خطأ: تم العثور على oklch() مباشرة في ملفات Admin:"
  echo ""
  echo "$OKLCH_VIOLATIONS"
  echo ""
  echo "⚠️  يجب استخدام CSS variables من admin-enterprise.ts فقط"
  echo ""
  exit 1
fi

# ═══════════════════════════════════════════════════════════
# ✅ النجاح
# ═══════════════════════════════════════════════════════════

echo "✅ No hardcoded colors found in Admin files. All good!"
echo ""
echo "📁 Checked files:"
echo "   - client/src/pages/admin/**"
echo "   - client/src/layouts/AdminLayout.tsx"
echo ""
echo "🎨 Theme source: client/src/themes/portals/admin-enterprise.ts"
echo ""
