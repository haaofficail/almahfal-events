#!/bin/bash

# Comprehensive Cleanup Colors Script - استبدال شامل للألوان الصريحة

echo "🧹 بدء الإصلاح الشامل للألوان..."

# Portal-specific colors
echo "📘 إصلاح ألوان البوابات..."

# نسق
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#5B9BD5/var(--nasaq-primary)/g' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#4A8BC4/var(--nasaq-primary-hover)/g' {} \;

# محفل
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#7c1d47/var(--mahfal-primary)/g' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#8B1538/var(--mahfal-primary)/g' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#6B1028/var(--mahfal-primary-hover)/g' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#6B102B/var(--mahfal-primary-hover)/g' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#6d102c/var(--mahfal-primary-hover)/g' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#8B2131/var(--mahfal-primary-hover)/g' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#5a0014/var(--mahfal-primary-dark)/g' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#5c1535/var(--mahfal-primary-dark)/g' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#8B0000/var(--mahfal-primary-dark)/g' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#7F011A/var(--mahfal-primary-dark)/g' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#b91d47/var(--mahfal-primary)/g' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#A01D48/var(--mahfal-primary)/g' {} \;

# سوق
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#b57edc/var(--souq-primary)/g' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#a060cc/var(--souq-primary-hover)/g' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#9333EA/var(--souq-primary)/g' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#A855F7/var(--souq-primary-light)/g' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#D946EF/var(--souq-accent)/g' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#E9D5FF/var(--souq-bg-light)/g' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#A78BFA/var(--souq-accent-light)/g' {} \;

# Semantic UI colors
echo "🎨 إصلاح ألوان UI..."

# Info/Primary
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#0891B2/var(--color-info)/g' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#0369A1/var(--color-info-dark)/g' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#3B82F6/var(--color-primary)/g' {} \;

# Warning
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#F59E0B/var(--color-warning)/gi' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#FEF3C7/var(--color-warning-light)/g' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#FBBF24/var(--color-warning-alt)/g' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#D97706/var(--color-warning-dark)/g' {} \;

# Success
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#10B981/var(--color-success)/gi' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#D1FAE5/var(--color-success-light)/g' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#059669/var(--color-success-dark)/g' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#14B8A6/var(--color-success-alt)/g' {} \;

# Danger/Error
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#EF4444/var(--color-danger)/g' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#EC4899/var(--color-danger)/g' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#FEE2E2/var(--color-danger-light)/g' {} \;

# Purple/Accent
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#8B5CF6/var(--color-accent)/g' {} \;

# Neutral colors
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#FFFFFF/white/g' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#000000/black/g' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#1A1A1A/var(--color-bg-dark)/g' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#1F2937/var(--color-text-primary)/g' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#6B7280/var(--color-text-secondary)/g' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#57534E/var(--color-text-muted)/g' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#F5F5F5/var(--color-bg-light)/g' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#F5F5F4/var(--color-bg-subtle)/g' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#F3F4F6/var(--color-bg-subtle-2)/g' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#D1D5DB/var(--color-border)/g' {} \;

# Payment methods
echo "💳 إصلاح ألوان طرق الدفع..."
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#1A1F71/var(--payment-visa)/g' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#EB001B/var(--payment-mastercard)/g' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#00A651/var(--payment-mada)/g' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#4B0082/var(--payment-stc)/g' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#3EBDB6/var(--payment-tabby)/g' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#00D09C/var(--payment-tamara)/g' {} \;

# Charts (common colors)
echo "📊 إصلاح ألوان المخططات..."
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#9CC5E8/var(--chart-quaternary)/g' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#3A7AB3/var(--chart-quinary)/g' {} \;

# Status indicators (already covered by semantic colors, but add specific ones)
echo "🚦 إصلاح مؤشرات الحالة..."
# Most status colors are already covered by success/warning/danger

echo "✅ تم الإصلاح الشامل بنجاح!"
echo ""
echo "📊 إحصائيات:"
REMAINING=$(grep -rl "#[0-9A-Fa-f]\{6\}" client/src --include="*.tsx" --include="*.ts" | grep -v "client/src/themes/portals" | wc -l)
echo "   الملفات المخالفة المتبقية: $REMAINING"
echo ""
echo "🔍 للتحقق التفصيلي:"
echo "   grep -r '#[0-9A-Fa-f]\{6\}' client/src | grep -v 'themes/portals' | head -20"
