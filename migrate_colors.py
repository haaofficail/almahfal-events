#!/usr/bin/env python3
"""
Color Migration Script - استبدال الألوان الثابتة بـ design tokens
يستبدل 2097+ لون HEX ثابت بـ design system tokens في جميع ملفات المشروع
"""

import os
import re
from pathlib import Path
from typing import Dict, List, Tuple

# خريطة الألوان: HEX → Design Token
COLOR_MAP = {
    # Mahfal Colors (عنابي + ذهبي)
    '#8B1538': 'var(--mahfal-primary)',
    '#8b1538': 'var(--mahfal-primary)',
    '#7A1230': 'var(--mahfal-primary-dark)',
    '#7a1230': 'var(--mahfal-primary-dark)',
    '#A01A42': 'var(--mahfal-primary-light)',
    '#a01a42': 'var(--mahfal-primary-light)',
    '#F59E0B': 'var(--mahfal-accent)',
    '#f59e0b': 'var(--mahfal-accent)',
    '#D4AF37': 'var(--mahfal-gold)',
    '#d4af37': 'var(--mahfal-gold)',
    '#EAB308': 'var(--mahfal-accent)',
    '#eab308': 'var(--mahfal-accent)',
    
    # Souq Colors (بنفسجي)
    '#7C3AED': 'var(--souq-primary)',
    '#7c3aed': 'var(--souq-primary)',
    '#6D28D9': 'var(--souq-primary-dark)',
    '#6d28d9': 'var(--souq-primary-dark)',
    '#8B5CF6': 'var(--souq-primary-light)',
    '#8b5cf6': 'var(--souq-primary-light)',
    '#A78BFA': 'var(--souq-accent)',
    '#a78bfa': 'var(--souq-accent)',
    
    # Nasaq Colors (أزرق)
    '#3B82F6': 'var(--nasaq-primary)',
    '#3b82f6': 'var(--nasaq-primary)',
    '#2563EB': 'var(--nasaq-primary-dark)',
    '#2563eb': 'var(--nasaq-primary-dark)',
    '#60A5FA': 'var(--nasaq-primary-light)',
    '#60a5fa': 'var(--nasaq-primary-light)',
    '#93C5FD': 'var(--nasaq-accent)',
    '#93c5fd': 'var(--nasaq-accent)',
    '#1E40AF': 'var(--nasaq-primary-dark)',
    '#1e40af': 'var(--nasaq-primary-dark)',
    
    # Gray Colors
    '#1F2937': 'var(--gray-800)',
    '#1f2937': 'var(--gray-800)',
    '#374151': 'var(--gray-700)',
    '#4B5563': 'var(--gray-600)',
    '#4b5563': 'var(--gray-600)',
    '#6B7280': 'var(--gray-500)',
    '#6b7280': 'var(--gray-500)',
    '#9CA3AF': 'var(--gray-400)',
    '#9ca3af': 'var(--gray-400)',
    '#D1D5DB': 'var(--gray-300)',
    '#d1d5db': 'var(--gray-300)',
    '#E5E7EB': 'var(--gray-200)',
    '#e5e7eb': 'var(--gray-200)',
    '#F3F4F6': 'var(--gray-100)',
    '#f3f4f6': 'var(--gray-100)',
    '#F9FAFB': 'var(--gray-50)',
    '#f9fafb': 'var(--gray-50)',
    '#64748B': 'var(--gray-500)',
    '#64748b': 'var(--gray-500)',
    
    # Common Colors
    '#FFFFFF': 'var(--white)',
    '#ffffff': 'var(--white)',
    '#000000': 'var(--black)',
    '#000': 'var(--black)',
    '#EF4444': 'var(--red-500)',
    '#ef4444': 'var(--red-500)',
    '#10B981': 'var(--green-500)',
    '#10b981': 'var(--green-500)',
    '#F59E0B': 'var(--yellow-500)',
    '#f59e0b': 'var(--yellow-500)',
}

# الملفات والمجلدات المستثناة
EXCLUDE_DIRS = {
    'node_modules',
    '.git',
    'dist',
    'build',
    '.manus-logs',
    'screenshots',
    'page_texts',
}

EXCLUDE_FILES = {
    'migrate_colors.py',
    'package-lock.json',
    'pnpm-lock.yaml',
}

# امتدادات الملفات المستهدفة
TARGET_EXTENSIONS = {'.tsx', '.ts', '.jsx', '.js', '.css'}


def should_process_file(file_path: Path) -> bool:
    """تحقق من أن الملف يجب معالجته"""
    # تجاهل المجلدات المستثناة
    for exclude_dir in EXCLUDE_DIRS:
        if exclude_dir in file_path.parts:
            return False
    
    # تجاهل الملفات المستثناة
    if file_path.name in EXCLUDE_FILES:
        return False
    
    # معالجة فقط الامتدادات المستهدفة
    return file_path.suffix in TARGET_EXTENSIONS


def migrate_colors_in_file(file_path: Path, color_map: Dict[str, str]) -> Tuple[int, List[str]]:
    """استبدال الألوان في ملف واحد"""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()
        
        original_content = content
        replacements = []
        
        # استبدال كل لون في الخريطة
        for hex_color, token in color_map.items():
            # البحث عن جميع الأنماط الممكنة
            patterns = [
                # في CSS/Tailwind: bg-[#color], text-[#color], border-[#color]
                (rf'\[(#{hex_color[1:]})\]', f'[{token}]'),
                # في inline styles: color: #color, background: #color
                (rf':\s*{re.escape(hex_color)}', f': {token}'),
                # في template strings: ${#color}
                (rf'\${{\s*["\']?{re.escape(hex_color)}["\']?\s*}}', f'${{{token}}}'),
                # في strings: "#color" or '#color'
                (rf'["\']({re.escape(hex_color)})["\']', f'"{token}"'),
            ]
            
            for pattern, replacement in patterns:
                matches = re.findall(pattern, content, re.IGNORECASE)
                if matches:
                    content = re.sub(pattern, replacement, content, flags=re.IGNORECASE)
                    replacements.extend([f"{hex_color} → {token}"] * len(matches))
        
        # كتابة الملف إذا تم التعديل
        if content != original_content:
            with open(file_path, 'w', encoding='utf-8') as f:
                f.write(content)
            return len(replacements), replacements
        
        return 0, []
    
    except Exception as e:
        print(f"⚠️  خطأ في معالجة {file_path}: {e}")
        return 0, []


def main():
    """الدالة الرئيسية"""
    print("🚀 بدء Migration الجماعي للألوان...")
    print(f"📊 عدد الألوان في الخريطة: {len(COLOR_MAP)}")
    print()
    
    project_root = Path('/home/ubuntu/almahfal-events')
    total_files = 0
    total_replacements = 0
    modified_files = []
    
    # البحث عن جميع الملفات
    for file_path in project_root.rglob('*'):
        if file_path.is_file() and should_process_file(file_path):
            total_files += 1
            count, replacements = migrate_colors_in_file(file_path, COLOR_MAP)
            
            if count > 0:
                total_replacements += count
                modified_files.append((file_path, count, replacements))
                print(f"✅ {file_path.relative_to(project_root)}: {count} استبدال")
    
    print()
    print("=" * 80)
    print("📊 ملخص النتائج:")
    print(f"   - الملفات المفحوصة: {total_files}")
    print(f"   - الملفات المعدلة: {len(modified_files)}")
    print(f"   - إجمالي الاستبدالات: {total_replacements}")
    print()
    
    if modified_files:
        print("📝 الملفات المعدلة:")
        for file_path, count, _ in sorted(modified_files, key=lambda x: x[1], reverse=True)[:20]:
            print(f"   - {file_path.relative_to(project_root)}: {count} استبدال")
        
        if len(modified_files) > 20:
            print(f"   ... و {len(modified_files) - 20} ملف آخر")
    
    print()
    print("✅ Migration مكتمل!")
    print("=" * 80)


if __name__ == '__main__':
    main()
