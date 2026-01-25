/**
 * قائمة الصلاحيات الأساسية في النظام
 * يمكن لصاحب المنشأة تعيين أي مجموعة من هذه الصلاحيات لأي دور
 */

export const PERMISSIONS = {
  // إدارة المنشأة
  FACILITY_VIEW: { code: "facility_view", name: "View Facility", nameAr: "عرض المنشأة", category: "facility" },
  FACILITY_EDIT: { code: "facility_edit", name: "Edit Facility", nameAr: "تعديل المنشأة", category: "facility" },
  
  // إدارة الموظفين
  EMPLOYEES_VIEW: { code: "employees_view", name: "View Employees", nameAr: "عرض الموظفين", category: "employees" },
  EMPLOYEES_ADD: { code: "employees_add", name: "Add Employees", nameAr: "إضافة موظفين", category: "employees" },
  EMPLOYEES_EDIT: { code: "employees_edit", name: "Edit Employees", nameAr: "تعديل الموظفين", category: "employees" },
  EMPLOYEES_DELETE: { code: "employees_delete", name: "Delete Employees", nameAr: "حذف الموظفين", category: "employees" },
  
  // إدارة الأدوار
  ROLES_VIEW: { code: "roles_view", name: "View Roles", nameAr: "عرض الأدوار", category: "roles" },
  ROLES_MANAGE: { code: "roles_manage", name: "Manage Roles", nameAr: "إدارة الأدوار", category: "roles" },
  
  // إدارة الخدمات/المنتجات
  SERVICES_VIEW: { code: "services_view", name: "View Services", nameAr: "عرض الخدمات", category: "services" },
  SERVICES_ADD: { code: "services_add", name: "Add Services", nameAr: "إضافة خدمات", category: "services" },
  SERVICES_EDIT: { code: "services_edit", name: "Edit Services", nameAr: "تعديل الخدمات", category: "services" },
  SERVICES_DELETE: { code: "services_delete", name: "Delete Services", nameAr: "حذف الخدمات", category: "services" },
  
  // إدارة الأسعار
  PRICES_VIEW: { code: "prices_view", name: "View Prices", nameAr: "عرض الأسعار", category: "prices" },
  PRICES_EDIT: { code: "prices_edit", name: "Edit Prices", nameAr: "تعديل الأسعار", category: "prices" },
  
  // إدارة التوفر
  AVAILABILITY_VIEW: { code: "availability_view", name: "View Availability", nameAr: "عرض التوفر", category: "availability" },
  AVAILABILITY_MANAGE: { code: "availability_manage", name: "Manage Availability", nameAr: "إدارة التوفر", category: "availability" },
  
  // إدارة الحجوزات
  BOOKINGS_VIEW: { code: "bookings_view", name: "View Bookings", nameAr: "عرض الحجوزات", category: "bookings" },
  BOOKINGS_ADD: { code: "bookings_add", name: "Add Bookings", nameAr: "إضافة حجوزات", category: "bookings" },
  BOOKINGS_EDIT: { code: "bookings_edit", name: "Edit Bookings", nameAr: "تعديل الحجوزات", category: "bookings" },
  BOOKINGS_CANCEL: { code: "bookings_cancel", name: "Cancel Bookings", nameAr: "إلغاء الحجوزات", category: "bookings" },
  
  // إدارة الفواتير
  INVOICES_VIEW: { code: "invoices_view", name: "View Invoices", nameAr: "عرض الفواتير", category: "invoices" },
  INVOICES_CREATE: { code: "invoices_create", name: "Create Invoices", nameAr: "إنشاء فواتير", category: "invoices" },
  INVOICES_EDIT: { code: "invoices_edit", name: "Edit Invoices", nameAr: "تعديل الفواتير", category: "invoices" },
  INVOICES_DELETE: { code: "invoices_delete", name: "Delete Invoices", nameAr: "حذف الفواتير", category: "invoices" },
  
  // إدارة عروض الأسعار
  QUOTES_VIEW: { code: "quotes_view", name: "View Quotes", nameAr: "عرض عروض الأسعار", category: "quotes" },
  QUOTES_CREATE: { code: "quotes_create", name: "Create Quotes", nameAr: "إنشاء عروض أسعار", category: "quotes" },
  QUOTES_EDIT: { code: "quotes_edit", name: "Edit Quotes", nameAr: "تعديل عروض الأسعار", category: "quotes" },
  QUOTES_DELETE: { code: "quotes_delete", name: "Delete Quotes", nameAr: "حذف عروض الأسعار", category: "quotes" },
  
  // إدارة العملاء
  CUSTOMERS_VIEW: { code: "customers_view", name: "View Customers", nameAr: "عرض العملاء", category: "customers" },
  CUSTOMERS_MANAGE: { code: "customers_manage", name: "Manage Customers", nameAr: "إدارة العملاء", category: "customers" },
  
  // إدارة التقارير
  REPORTS_VIEW: { code: "reports_view", name: "View Reports", nameAr: "عرض التقارير", category: "reports" },
  REPORTS_EXPORT: { code: "reports_export", name: "Export Reports", nameAr: "تصدير التقارير", category: "reports" },
  
  // إدارة الرسائل
  MESSAGES_VIEW: { code: "messages_view", name: "View Messages", nameAr: "عرض الرسائل", category: "messages" },
  MESSAGES_SEND: { code: "messages_send", name: "Send Messages", nameAr: "إرسال الرسائل", category: "messages" },
  TEMPLATES_MANAGE: { code: "templates_manage", name: "Manage Templates", nameAr: "إدارة القوالب", category: "messages" },
} as const;

// تصنيفات الصلاحيات
export const PERMISSION_CATEGORIES = {
  facility: { name: "Facility", nameAr: "المنشأة" },
  employees: { name: "Employees", nameAr: "الموظفين" },
  roles: { name: "Roles", nameAr: "الأدوار" },
  services: { name: "Services", nameAr: "الخدمات" },
  prices: { name: "Prices", nameAr: "الأسعار" },
  availability: { name: "Availability", nameAr: "التوفر" },
  bookings: { name: "Bookings", nameAr: "الحجوزات" },
  invoices: { name: "Invoices", nameAr: "الفواتير" },
  quotes: { name: "Quotes", nameAr: "عروض الأسعار" },
  customers: { name: "Customers", nameAr: "العملاء" },
  reports: { name: "Reports", nameAr: "التقارير" },
  messages: { name: "Messages", nameAr: "الرسائل" },
} as const;

// الحصول على جميع الصلاحيات كمصفوفة
export function getAllPermissions() {
  return Object.values(PERMISSIONS);
}

// الحصول على الصلاحيات حسب التصنيف
export function getPermissionsByCategory(category: string) {
  return Object.values(PERMISSIONS).filter(p => p.category === category);
}
