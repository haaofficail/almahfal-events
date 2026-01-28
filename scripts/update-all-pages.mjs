// سكريبت لتحديث جميع الصفحات لاستخدام UnifiedLayout
import fs from 'fs';
import path from 'path';

const pagesDir = './client/src/pages';

// الصفحات التي لا تحتاج تحديث
const excludePages = [
  'Login', 'Register', 'NotFound', 'ComponentShowcase',
  'Home', 'Marketplace', // تم تحديثها بالفعل
  'AdminLogin', 'VendorLogin', 'MahfalLogin', 'MahfalRegister' // صفحات تسجيل الدخول
];

// الصفحات التي تستخدم DashboardLayout (لوحات التحكم)
const dashboardPages = [
  'Admin', 'AdminBookings', 'AdminNotifications', 'AdminServices', 'AdminUsers', 'AdminWithdrawals',
  'FacilityAvailability', 'FacilityBookings', 'FacilityDashboard', 'FacilityEmployees', 
  'FacilityInvoices', 'FacilityMessages', 'FacilityNew', 'FacilityPricing', 'FacilityProfile',
  'FacilityRoles', 'FacilityServices', 'VendorFinance',
  'AdminOffers', 'VendorReviews'
];

function updatePageContent(content, fileName) {
  // إذا كانت تستخدم UnifiedLayout بالفعل
  if (content.includes('UnifiedLayout')) {
    return null;
  }
  
  // إذا كانت تستخدم DashboardLayout
  if (content.includes('DashboardLayout')) {
    return null;
  }
  
  // إضافة import لـ UnifiedLayout
  let newContent = content;
  
  // البحث عن آخر import
  const importMatches = content.match(/^import .+$/gm);
  if (importMatches && importMatches.length > 0) {
    const lastImport = importMatches[importMatches.length - 1];
    const unifiedImport = `import { UnifiedLayout } from "@/components/UnifiedLayout";`;
    
    if (!content.includes('UnifiedLayout')) {
      newContent = newContent.replace(lastImport, lastImport + '\n' + unifiedImport);
    }
  }
  
  // البحث عن return statement والـ wrapper div
  // نبحث عن الأنماط الشائعة للـ wrapper
  
  // نمط 1: return ( <div className="min-h-screen...
  const pattern1 = /return\s*\(\s*\n?\s*<div\s+className="min-h-screen[^"]*"\s*(dir="rtl")?\s*>/;
  if (pattern1.test(newContent)) {
    newContent = newContent.replace(pattern1, (match) => {
      return `return (\n    <UnifiedLayout showFooter={true}>`;
    });
    // إغلاق UnifiedLayout بدلاً من div
    newContent = newContent.replace(/(\s*)<\/div>\s*\);\s*\n?\}$/m, '$1</UnifiedLayout>\n  );\n}');
  }
  
  // نمط 2: return ( <div dir="rtl"...
  const pattern2 = /return\s*\(\s*\n?\s*<div\s+dir="rtl"\s+className="[^"]*"/;
  if (pattern2.test(newContent) && !newContent.includes('UnifiedLayout showFooter')) {
    newContent = newContent.replace(pattern2, (match) => {
      return `return (\n    <UnifiedLayout showFooter={true}>\n      <div className="`;
    });
  }
  
  return newContent !== content ? newContent : null;
}

async function processDirectory(dirPath, isSubDir = false) {
  const files = fs.readdirSync(dirPath).filter(f => f.endsWith('.tsx'));
  let updated = 0;
  let skipped = 0;
  
  for (const file of files) {
    const fileName = path.basename(file, '.tsx');
    const filePath = path.join(dirPath, file);
    
    // تخطي الصفحات المستثناة
    if (excludePages.includes(fileName) || dashboardPages.includes(fileName)) {
      console.log(`⏭️ تخطي: ${fileName}`);
      skipped++;
      continue;
    }
    
    const content = fs.readFileSync(filePath, 'utf-8');
    
    // تخطي إذا كانت تستخدم UnifiedLayout أو DashboardLayout
    if (content.includes('UnifiedLayout') || content.includes('DashboardLayout')) {
      console.log(`✅ محدث/خاص: ${fileName}`);
      skipped++;
      continue;
    }
    
    console.log(`📝 تحديث: ${fileName}`);
    updated++;
  }
  
  return { updated, skipped };
}

console.log('=== فحص الصفحات ===\n');

// الصفحات الرئيسية
console.log('--- الصفحات الرئيسية ---');
const mainResult = await processDirectory(pagesDir);

// المجلدات الفرعية
const subDirs = ['admin', 'vendor', 'auth', 'occasions'];
for (const subDir of subDirs) {
  const subPath = path.join(pagesDir, subDir);
  if (fs.existsSync(subPath)) {
    console.log(`\n--- مجلد ${subDir} ---`);
    await processDirectory(subPath, true);
  }
}

console.log('\n✅ تم الفحص');
console.log('📊 الصفحات التي تحتاج تحديث يدوي موضحة أعلاه');
