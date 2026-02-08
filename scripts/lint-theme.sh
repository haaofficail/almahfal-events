#!/bin/bash

# Theme Linter - التحقق من المخالفات الدستورية

echo "🔍 Theme Linter - التحقق من المخالفات..."
echo ""

VIOLATIONS=0

# Test 1: No Hex colors outside /themes/portals
echo "📋 Test 1: No Hex colors outside /themes/portals"
HEX_COUNT=$(grep -rl "#[0-9A-Fa-f]\{6\}" client/src --include="*.tsx" --include="*.ts" | grep -v "client/src/themes/portals" | grep -v "node_modules" | wc -l)

if [ "$HEX_COUNT" -eq 0 ]; then
  echo "   ✅ PASS - لا توجد ألوان Hex خارج /themes/portals"
else
  echo "   ❌ FAIL - وجدت $HEX_COUNT ملف يحتوي ألوان Hex"
  VIOLATIONS=$((VIOLATIONS + HEX_COUNT))
  echo "   📝 الملفات المخالفة:"
  grep -rl "#[0-9A-Fa-f]\{6\}" client/src --include="*.tsx" --include="*.ts" | grep -v "client/src/themes/portals" | head -10
fi

echo ""

# Test 2: No rgb() colors outside /themes/portals
echo "📋 Test 2: No rgb() colors outside /themes/portals"
RGB_COUNT=$(grep -rl "rgb(" client/src --include="*.tsx" --include="*.ts" | grep -v "client/src/themes/portals" | grep -v "node_modules" | wc -l)

if [ "$RGB_COUNT" -eq 0 ]; then
  echo "   ✅ PASS - لا توجد ألوان rgb() خارج /themes/portals"
else
  echo "   ⚠️  WARN - وجدت $RGB_COUNT ملف يحتوي rgb()"
fi

echo ""

# Test 3: No deprecated theme files
echo "📋 Test 3: No deprecated theme files"
DEPRECATED_FILES=(
  "client/src/lib/nasaq.theme.ts"
  "client/src/styles/themes.ts"
  "client/src/hooks/usePortalTheme.ts"
)

DEPRECATED_COUNT=0
for file in "${DEPRECATED_FILES[@]}"; do
  if [ -f "$file" ]; then
    echo "   ❌ FAIL - ملف قديم موجود: $file"
    DEPRECATED_COUNT=$((DEPRECATED_COUNT + 1))
    VIOLATIONS=$((VIOLATIONS + 1))
  fi
done

if [ "$DEPRECATED_COUNT" -eq 0 ]; then
  echo "   ✅ PASS - لا توجد ملفات قديمة"
fi

echo ""

# Test 4: Theme Engine is the single source
echo "📋 Test 4: Theme Engine is the single source"
if [ -d "client/src/themes" ] && [ -f "client/src/themes/index.ts" ]; then
  echo "   ✅ PASS - Theme Engine موجود"
else
  echo "   ❌ FAIL - Theme Engine غير موجود"
  VIOLATIONS=$((VIOLATIONS + 1))
fi

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

if [ "$VIOLATIONS" -eq 0 ]; then
  echo "✅ SUCCESS - النظام نظيف 100%"
  echo ""
  exit 0
else
  echo "❌ FAILED - وجدت $VIOLATIONS مخالفة"
  echo ""
  echo "🔧 لإصلاح المخالفات:"
  echo "   bash scripts/cleanup-colors-comprehensive.sh"
  echo ""
  exit 1
fi
