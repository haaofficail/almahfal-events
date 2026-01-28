import fs from 'fs';
import path from 'path';

const pagesDir = './client/src/pages';

// الصفحات التي لا تحتاج تحديث
const excludePages = new Set([
  'Login', 'Register', 'NotFound', 'ComponentShowcase',
  'Home', 'Marketplace', 'About', 'FAQ', // تم تحديثها
  'AdminLogin', 'VendorLogin', 'MahfalLogin', 'MahfalRegister'
]);

function updatePage(filePath) {
  let content = fs.readFileSync(filePath, 'utf-8');
  const fileName = path.basename(filePath, '.tsx');
  
  // تخطي إذا محدثة
  if (content.includes('UnifiedLayout') || content.includes('DashboardLayout')) {
    return false;
  }
  
  // إضافة import
  const importLine = `import { UnifiedLayout } from "@/components/UnifiedLayout";`;
  
  // البحث عن آخر import
  const lastImportMatch = content.match(/^import .+;$/gm);
  if (lastImportMatch) {
    const lastImport = lastImportMatch[lastImportMatch.length - 1];
    content = content.replace(lastImport, lastImport + '\n' + importLine);
  }
  
  // تغليف المحتوى بـ UnifiedLayout
  // نبحث عن return ( <div
  content = content.replace(
    /return\s*\(\s*\n?\s*<div\s+(className="[^"]*min-h-screen[^"]*"|dir="rtl"[^>]*|className="[^"]*"[^>]*)\s*>/,
    'return (\n    <UnifiedLayout showFooter={true}>\n      <div className="min-h-screen bg-[#FAFAFA]">'
  );
  
  // إغلاق
  const lastDivClose = content.lastIndexOf('</div>');
  if (lastDivClose > -1) {
    const afterClose = content.substring(lastDivClose + 6);
    if (afterClose.includes(');') && !afterClose.includes('</UnifiedLayout>')) {
      content = content.substring(0, lastDivClose + 6) + '\n    </UnifiedLayout>' + afterClose;
    }
  }
  
  fs.writeFileSync(filePath, content);
  return true;
}

// معالجة الصفحات
const files = fs.readdirSync(pagesDir).filter(f => f.endsWith('.tsx'));
let updated = 0;

for (const file of files) {
  const fileName = path.basename(file, '.tsx');
  if (excludePages.has(fileName)) continue;
  
  const filePath = path.join(pagesDir, file);
  if (updatePage(filePath)) {
    console.log('✅ ' + fileName);
    updated++;
  }
}

// المجلدات الفرعية
for (const subDir of ['admin', 'vendor', 'auth', 'occasions']) {
  const subPath = path.join(pagesDir, subDir);
  if (!fs.existsSync(subPath)) continue;
  
  const subFiles = fs.readdirSync(subPath).filter(f => f.endsWith('.tsx'));
  for (const file of subFiles) {
    const fileName = path.basename(file, '.tsx');
    if (excludePages.has(fileName)) continue;
    
    const filePath = path.join(subPath, file);
    if (updatePage(filePath)) {
      console.log('✅ ' + subDir + '/' + fileName);
      updated++;
    }
  }
}

console.log('\n📊 تم تحديث ' + updated + ' صفحة');
