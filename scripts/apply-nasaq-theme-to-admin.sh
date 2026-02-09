#!/bin/bash

# Script to apply Nasaq theme to all admin pages
# Replaces all hardcoded colors with --nasaq-primary CSS variable

ADMIN_DIR="/home/ubuntu/almahfal-events/client/src/pages/admin"

echo "🎨 تطبيق هوية نسق الزرقاء على جميع صفحات الأدمن..."
echo ""

# Colors to replace
declare -A COLORS=(
  ["text-red-500"]="text-[var(--nasaq-primary)]"
  ["text-red-600"]="text-[var(--nasaq-primary)]"
  ["text-orange-500"]="text-[var(--nasaq-primary)]"
  ["text-orange-600"]="text-[var(--nasaq-primary)]"
  ["text-yellow-500"]="text-[var(--nasaq-primary)]"
  ["text-yellow-600"]="text-[var(--nasaq-primary)]"
  ["text-blue-500"]="text-[var(--nasaq-primary)]"
  ["text-blue-600"]="text-[var(--nasaq-primary)]"
  ["text-green-500"]="text-[var(--nasaq-primary)]"
  ["text-green-600"]="text-[var(--nasaq-primary)]"
  ["text-purple-500"]="text-[var(--nasaq-primary)]"
  ["text-purple-600"]="text-[var(--nasaq-primary)]"
  ["text-indigo-500"]="text-[var(--nasaq-primary)]"
  ["text-indigo-600"]="text-[var(--nasaq-primary)]"
  ["text-pink-500"]="text-[var(--nasaq-primary)]"
  ["text-pink-600"]="text-[var(--nasaq-primary)]"
  ["text-emerald-500"]="text-[var(--nasaq-primary)]"
  ["text-emerald-600"]="text-[var(--nasaq-primary)]"
  ["bg-red-500"]="bg-[var(--nasaq-primary)]"
  ["bg-blue-500"]="bg-[var(--nasaq-primary)]"
  ["bg-green-500"]="bg-[var(--nasaq-primary)]"
  ["bg-orange-500"]="bg-[var(--nasaq-primary)]"
  ["bg-yellow-500"]="bg-[var(--nasaq-primary)]"
  ["bg-purple-500"]="bg-[var(--nasaq-primary)]"
  ["bg-indigo-500"]="bg-[var(--nasaq-primary)]"
  ["bg-pink-500"]="bg-[var(--nasaq-primary)]"
  ["bg-emerald-500"]="bg-[var(--nasaq-primary)]"
  ["bg-gray-500"]="bg-[var(--nasaq-primary)]"
)

# Count files
TOTAL_FILES=$(find "$ADMIN_DIR" -name "*.tsx" -type f | wc -l)
PROCESSED=0
MODIFIED=0

echo "📁 وجدت $TOTAL_FILES ملف في $ADMIN_DIR"
echo ""

# Process each file
find "$ADMIN_DIR" -name "*.tsx" -type f | while read -r file; do
  PROCESSED=$((PROCESSED + 1))
  FILENAME=$(basename "$file")
  CHANGED=false
  
  # Create backup
  cp "$file" "$file.backup"
  
  # Apply replacements
  for OLD_COLOR in "${!COLORS[@]}"; do
    NEW_COLOR="${COLORS[$OLD_COLOR]}"
    
    if grep -q "$OLD_COLOR" "$file"; then
      sed -i "s/$OLD_COLOR/$NEW_COLOR/g" "$file"
      CHANGED=true
    fi
  done
  
  if [ "$CHANGED" = true ]; then
    MODIFIED=$((MODIFIED + 1))
    echo "✅ $FILENAME - تم التعديل"
  else
    echo "⏭️  $FILENAME - لا يحتاج تعديل"
    # Restore from backup if no changes
    mv "$file.backup" "$file"
  fi
done

echo ""
echo "✅ اكتمل! تم تعديل $MODIFIED من $TOTAL_FILES ملف"
echo ""
echo "📝 ملاحظة: تم إنشاء نسخ احتياطية (.backup) لجميع الملفات المعدلة"
