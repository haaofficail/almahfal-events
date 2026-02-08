#!/bin/bash

# Cleanup Colors Script - استبدال الألوان الصريحة بـ CSS Variables

echo "🧹 بدء الإصلاح الجماعي للألوان..."

# نسق Colors
echo "📘 إصلاح ألوان نسق..."
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#5B9BD5/var(--nasaq-primary)/g' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#4A8AC5/var(--nasaq-primary-hover)/g' {} \;

# محفل Colors
echo "🔴 إصلاح ألوان محفل..."
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#7e001c/var(--mahfal-primary)/g' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#6d1029/var(--mahfal-primary-hover)/g' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#722F37/var(--mahfal-gradient-end)/g' {} \;

# سوق Colors  
echo "🟣 إصلاح ألوان سوق..."
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#b57edc/var(--souq-primary)/g' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) ! -path "*/themes/portals/*" -exec sed -i 's/#a060cc/var(--souq-primary-hover)/g' {} \;

echo "✅ تم الإصلاح الجماعي بنجاح!"
echo "📊 تحقق من النتائج باستخدام: grep -r '#[0-9A-Fa-f]\{6\}' client/src | grep -v 'themes/portals'"
