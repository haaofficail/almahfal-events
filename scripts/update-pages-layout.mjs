// سكريبت لتحديث الصفحات لاستخدام UnifiedLayout
import fs from 'fs';
import path from 'path';

const pagesDir = './client/src/pages';

// الصفحات التي لا تحتاج تحديث (لوحات التحكم لها تصميم خاص)
const excludePages = [
  'Admin', 'AdminBookings', 'AdminNotifications', 'AdminServices', 'AdminUsers', 'AdminWithdrawals',
  'FacilityAvailability', 'FacilityBookings', 'FacilityDashboard', 'FacilityEmployees', 
  'FacilityInvoices', 'FacilityMessages', 'FacilityNew', 'FacilityPricing', 'FacilityProfile',
  'FacilityRoles', 'FacilityServices', 'VendorFinance',
  'Login', 'Register', 'NotFound', 'ComponentShowcase',
  'Home', 'Marketplace' // تم تحديثها بالفعل
];

// الصفحات في مجلدات فرعية
const subDirs = ['admin', 'vendor', 'auth', 'occasions'];

async function updatePage(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');
  const fileName = path.basename(filePath, '.tsx');
  
  // تخطي الصفحات المستثناة
  if (excludePages.includes(fileName)) {
    console.log(`⏭️ تخطي: ${fileName}`);
    return;
  }
  
  // تخطي إذا كانت تستخدم UnifiedLayout بالفعل
  if (content.includes('UnifiedLayout')) {
    console.log(`✅ محدث بالفعل: ${fileName}`);
    return;
  }
  
  // تخطي إذا كانت تستخدم DashboardLayout
  if (content.includes('DashboardLayout')) {
    console.log(`⏭️ يستخدم DashboardLayout: ${fileName}`);
    return;
  }
  
  console.log(`📝 يحتاج تحديث: ${fileName}`);
}

// فحص الصفحات الرئيسية
const files = fs.readdirSync(pagesDir).filter(f => f.endsWith('.tsx'));
console.log('\n=== الصفحات الرئيسية ===');
for (const file of files) {
  await updatePage(path.join(pagesDir, file));
}

// فحص المجلدات الفرعية
for (const subDir of subDirs) {
  const subPath = path.join(pagesDir, subDir);
  if (fs.existsSync(subPath)) {
    console.log(`\n=== مجلد ${subDir} ===`);
    const subFiles = fs.readdirSync(subPath).filter(f => f.endsWith('.tsx'));
    for (const file of subFiles) {
      await updatePage(path.join(subPath, file));
    }
  }
}

console.log('\n✅ تم الفحص');
