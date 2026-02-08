#!/bin/bash

# Final Cleanup Script - إصلاح نهائي شامل case-insensitive

echo "🧹 الإصلاح النهائي الشامل..."

# Portal colors (case-insensitive)
echo "📘 إصلاح ألوان البوابات..."

# نسق
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#5[Bb]9[Bb][Dd]5/var(--nasaq-primary)/gI' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#4[Aa]8[Bb][Cc]2/var(--nasaq-primary-hover)/gI' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#4[Aa]8[Bb][Cc]4/var(--nasaq-primary-hover)/gI' {} \;

# محفل (all variations)
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#[Aa]01[Dd]42/var(--mahfal-primary)/gI' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#[Aa]91[Dd]42/var(--mahfal-primary)/gI' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#6[Dd]1[Aa]27/var(--mahfal-primary-hover)/gI' {} \;

# سوق
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#9333[Ee][Aa]/var(--souq-primary)/gI' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#[Aa]855[Ff]7/var(--souq-primary-light)/gI' {} \;

# Semantic colors (case-insensitive)
echo "🎨 إصلاح ألوان UI..."

# Success
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#10[Bb]981/var(--color-success)/gI' {} \;

# Warning
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#[Ff]59[Ee]0[Bb]/var(--color-warning)/gI' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#[Ff][Dd][Ee]68[Aa]/var(--color-warning-light)/gI' {} \;

# Danger
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#[Ee][Ff]4444/var(--color-danger)/gI' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#[Dd][Cc]2626/var(--color-danger)/gI' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#[Ff]87171/var(--color-danger-alt)/gI' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#[Ff][Ee][Cc][Aa][Cc][Aa]/var(--color-danger-light)/gI' {} \;

# Neutral/Gray
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#[Ff][Ff][Ff][Ff][Ff][Ff]/white/gI' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#111827/var(--color-text-primary)/gI' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#6[Bb]7280/var(--color-text-secondary)/gI' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#9[Cc][Aa]3[Aa][Ff]/var(--color-text-muted)/gI' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#[Ff]3[Ff]4[Ff]6/var(--color-bg-subtle)/gI' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#[Ee]5[Ee]7[Ee][Bb]/var(--color-border)/gI' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#[Dd][Bb][Ee][Aa][Ff][Ee]/var(--color-info-light)/gI' {} \;

echo "✅ تم الإصلاح النهائي بنجاح!"
echo ""
echo "📊 إحصائيات:"
REMAINING=$(grep -rl "#[0-9A-Fa-f]\{6\}" client/src --include="*.tsx" --include="*.ts" | grep -v "client/src/themes/portals" | wc -l)
echo "   الملفات المخالفة المتبقية: $REMAINING"
