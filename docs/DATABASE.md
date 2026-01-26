# دليل قاعدة البيانات - منصة محفل

## نظرة عامة

تستخدم منصة محفل قاعدة بيانات MySQL/TiDB مع Drizzle ORM للإدارة والهجرات.

---

## أوامر الهجرة

```bash
# توليد ملفات الهجرة من schema
pnpm db:push

# تطبيق الهجرات على قاعدة البيانات
npx drizzle-kit migrate

# عرض حالة الهجرات
npx drizzle-kit status

# فتح Drizzle Studio للإدارة المرئية
npx drizzle-kit studio
```

---

## بنية الجداول الرئيسية

### جداول المستخدمين والمصادقة
| الجدول | الوصف |
|--------|-------|
| `users` | المستخدمين (عملاء، موردين، مسؤولين) |
| `otp_codes` | رموز التحقق OTP |
| `api_keys` | مفاتيح API للتكامل |

### جداول الحجوزات
| الجدول | الوصف |
|--------|-------|
| `bookings` | الحجوزات الرئيسية |
| `booking_history` | سجل تعديلات الحجوزات |
| `client_events` | مناسبات العملاء |
| `client_tasks` | مهام الحجوزات |

### جداول الخدمات
| الجدول | الوصف |
|--------|-------|
| `services` | الخدمات المتاحة |
| `categories` | تصنيفات الخدمات |
| `facilities` | المنشآت والمرافق |

### جداول المالية
| الجدول | الوصف |
|--------|-------|
| `invoices` | الفواتير |
| `invoice_items` | بنود الفواتير |
| `payments` | المدفوعات |

### جداول النظام
| الجدول | الوصف |
|--------|-------|
| `notifications` | الإشعارات |
| `audit_logs` | سجل التدقيق |
| `webhook_endpoints` | نقاط Webhook |
| `webhook_logs` | سجل Webhook |
| `rate_limit_logs` | سجل Rate Limiting |
| `idempotency_keys` | مفاتيح منع التكرار |

---

## استراتيجية النسخ الاحتياطي

### النسخ الاحتياطي التلقائي
- **يومي**: نسخة كاملة كل 24 ساعة
- **أسبوعي**: نسخة أرشيفية كل أسبوع
- **شهري**: نسخة طويلة المدى كل شهر

### خطوات النسخ الاحتياطي اليدوي

```bash
# تصدير قاعدة البيانات
mysqldump -h $DB_HOST -u $DB_USER -p$DB_PASSWORD $DB_NAME > backup_$(date +%Y%m%d).sql

# ضغط النسخة
gzip backup_$(date +%Y%m%d).sql

# رفع إلى S3
aws s3 cp backup_$(date +%Y%m%d).sql.gz s3://mahfal-backups/
```

### خطوات الاستعادة

```bash
# تحميل النسخة
aws s3 cp s3://mahfal-backups/backup_YYYYMMDD.sql.gz .

# فك الضغط
gunzip backup_YYYYMMDD.sql.gz

# استعادة قاعدة البيانات
mysql -h $DB_HOST -u $DB_USER -p$DB_PASSWORD $DB_NAME < backup_YYYYMMDD.sql
```

---

## إرشادات الهجرة

### قبل الهجرة
1. أخذ نسخة احتياطية
2. اختبار الهجرة على بيئة التطوير
3. مراجعة ملفات SQL المولدة

### أثناء الهجرة
1. إيقاف الكتابة على قاعدة البيانات (إذا لزم)
2. تنفيذ الهجرة
3. التحقق من نجاح التنفيذ

### بعد الهجرة
1. اختبار الوظائف الأساسية
2. مراقبة السجلات للأخطاء
3. التأكد من أداء الاستعلامات

---

## الفهارس الموصى بها

```sql
-- فهارس الحجوزات
CREATE INDEX idx_bookings_user ON bookings(user_id);
CREATE INDEX idx_bookings_service ON bookings(service_id);
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_bookings_date ON bookings(start_date);

-- فهارس المهام
CREATE INDEX idx_tasks_booking ON client_tasks(mahfal_booking_id);
CREATE INDEX idx_tasks_status ON client_tasks(status);

-- فهارس الإشعارات
CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(is_read);

-- فهارس التدقيق
CREATE INDEX idx_audit_user ON audit_logs(user_id);
CREATE INDEX idx_audit_resource ON audit_logs(resource, resource_id);
CREATE INDEX idx_audit_created ON audit_logs(created_at);
```

---

## الصيانة الدورية

### يومياً
- مراقبة حجم قاعدة البيانات
- فحص الاستعلامات البطيئة
- التحقق من نجاح النسخ الاحتياطي

### أسبوعياً
- تحليل الجداول (ANALYZE TABLE)
- مراجعة سجلات الأخطاء
- تنظيف البيانات المؤقتة

### شهرياً
- تحسين الجداول (OPTIMIZE TABLE)
- مراجعة الفهارس
- اختبار استعادة النسخ الاحتياطي

---

## متغيرات البيئة

```env
DATABASE_URL=mysql://user:password@host:port/database
```

---

## الاتصال الآمن

- استخدم SSL دائماً للاتصال بقاعدة البيانات
- لا تخزن كلمات المرور في الكود
- استخدم متغيرات البيئة للاعتمادات
