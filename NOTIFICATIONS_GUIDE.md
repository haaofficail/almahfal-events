# دليل نظام الإشعارات الشامل

## نظرة عامة

تم إضافة نظام إشعارات شامل ومتكامل في منصة المحفل يدعم عدة قنوات للتواصل مع العملاء:

- ✅ **إشعارات داخل التطبيق** (In-App Notifications)
- ✅ **إشعارات البريد الإلكتروني** (Email Notifications)
- ✅ **إشعارات الواتساب** (WhatsApp Notifications)
- ✅ **إشعارات المالك** (Owner Notifications)

---

## الميزات الرئيسية

### 1. إشعارات داخل التطبيق

- **أيقونة الجرس**: تظهر في الهيدر للمستخدمين المسجلين
- **عداد الإشعارات**: يعرض عدد الإشعارات غير المقروءة
- **قائمة منسدلة**: تعرض آخر الإشعارات مع إمكانية تحديدها كمقروءة
- **أنواع الإشعارات**: حجوزات، مدفوعات، تقييمات، تذكيرات، نظام
- **الوقت النسبي**: يعرض متى تم إرسال الإشعار (منذ X دقيقة/ساعة/يوم)

### 2. إشعارات البريد الإلكتروني

- إرسال رسائل بريد إلكتروني للعملاء عند الأحداث المهمة
- قوالب بريد إلكتروني قابلة للتخصيص
- دعم HTML للتنسيق الجميل

**للتفعيل:**
- قم بتكامل خدمة البريد الإلكتروني (SendGrid, AWS SES, إلخ)
- أضف مفاتيح API في ملف `.env`
- قم بتحديث دالة `sendEmailNotification()` في `server/notifications.ts`

### 3. إشعارات الواتساب

- إرسال رسائل واتساب مباشرة للعملاء
- روابط واتساب سريعة للتواصل
- دعم WhatsApp Business API

**للتفعيل:**
- قم بإنشاء حساب WhatsApp Business API
- احصل على رقم هاتف معتمد ومفتاح API
- أضف المفاتيح في ملف `.env`:
  ```
  WHATSAPP_ACCESS_TOKEN=your_token_here
  WHATSAPP_PHONE_NUMBER_ID=your_phone_number_id
  ```
- قم بتحديث دالة `sendWhatsAppNotification()` في `server/notifications.ts`

### 4. إشعارات المالك

- إشعارات خاصة لمالك المشروع عن الحجوزات والمدفوعات الجديدة
- تظهر في لوحة تحكم Manus
- تستخدم دالة `notifyOwner()` المدمجة

---

## أنواع الإشعارات التلقائية

### 1. إشعارات الحجز

#### عند إنشاء حجز جديد
```typescript
await notifyNewBooking(userId, bookingId, serviceName);
```
- **للعميل**: تأكيد إنشاء الحجز
- **للمالك**: تنبيه بحجز جديد
- **القنوات**: التطبيق + البريد + الواتساب

#### عند تأكيد الحجز
```typescript
await notifyBookingConfirmed(userId, bookingId, serviceName, startDate);
```
- **للعميل**: تأكيد الحجز مع التاريخ
- **القنوات**: التطبيق + البريد + الواتساب

#### عند إلغاء الحجز
```typescript
await notifyBookingCancelled(userId, bookingId, serviceName, reason);
```
- **للعميل**: إشعار بالإلغاء مع السبب
- **القنوات**: التطبيق + البريد + الواتساب

### 2. إشعارات الدفع

#### عند نجاح الدفع
```typescript
await notifyPaymentSuccess(userId, bookingId, amount, serviceName);
```
- **للعميل**: تأكيد استلام الدفع
- **للمالك**: تنبيه بدفعة جديدة
- **القنوات**: التطبيق + البريد + الواتساب

### 3. التذكيرات

#### قبل موعد الحجز
```typescript
await notifyBookingReminder(userId, bookingId, serviceName, startDate, hoursBeforeEvent);
```
- **للعميل**: تذكير بموعد الحجز القادم
- **القنوات**: التطبيق + الواتساب
- **التوقيت**: 24 ساعة أو X ساعات قبل الحدث

### 4. إشعارات التقييمات

#### عند إضافة تقييم
```typescript
await notifyNewReview(userId, serviceId, serviceName, rating);
```
- **للعميل**: شكر على التقييم
- **القنوات**: التطبيق فقط

---

## صفحة إعدادات الإشعارات

تم إضافة صفحة `/notifications/settings` تتيح للمستخدمين:

### تخصيص قنوات الإشعارات
- تفعيل/تعطيل البريد الإلكتروني
- تفعيل/تعطيل الواتساب
- إدخال رقم الواتساب

### اختيار أنواع الإشعارات
- إشعارات الحجوزات
- إشعارات المدفوعات
- التذكيرات
- العروض والتسويق

---

## استخدام روابط الواتساب

### إنشاء رابط واتساب مباشر
```typescript
const whatsappLink = createWhatsAppLink(
  '+966501234567',
  'مرحباً! أريد الاستفسار عن خدمة...'
);
```

### رسالة واتساب لتأكيد الحجز
```typescript
const message = createBookingWhatsAppMessage(
  bookingId,
  serviceName,
  startDate,
  totalPrice
);
```

---

## البنية التقنية

### ملفات النظام

```
server/
  notifications.ts          # خدمات الإشعارات الرئيسية
  routers.ts               # تكامل الإشعارات مع الـ procedures

client/src/
  components/
    NotificationBell.tsx   # مكون أيقونة الجرس
  pages/
    NotificationSettings.tsx  # صفحة إعدادات الإشعارات
    Dashboard.tsx          # لوحة التحكم مع الإشعارات

drizzle/
  schema.ts               # جدول notifications في قاعدة البيانات
```

### جدول قاعدة البيانات

```sql
CREATE TABLE notifications (
  id INT PRIMARY KEY AUTO_INCREMENT,
  userId INT NOT NULL,
  type ENUM('booking', 'payment', 'review', 'reminder', 'system'),
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  relatedId INT,
  isRead BOOLEAN DEFAULT FALSE,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## خطوات التفعيل الكامل

### 1. تفعيل البريد الإلكتروني

1. اختر خدمة بريد إلكتروني (مثل SendGrid)
2. احصل على مفتاح API
3. أضف في `.env`:
   ```
   EMAIL_API_KEY=your_key_here
   EMAIL_FROM=noreply@almahfal.com
   ```
4. حدّث `sendEmailNotification()` في `server/notifications.ts`

### 2. تفعيل الواتساب

1. سجل في WhatsApp Business API
2. احصل على رقم معتمد ومفتاح API
3. أضف في `.env`:
   ```
   WHATSAPP_ACCESS_TOKEN=your_token
   WHATSAPP_PHONE_NUMBER_ID=your_id
   ```
4. حدّث `sendWhatsAppNotification()` في `server/notifications.ts`

### 3. إضافة إشعارات تلقائية

في `server/routers.ts`، أضف استدعاءات الإشعارات في الأماكن المناسبة:

```typescript
// عند إنشاء حجز
await notificationService.notifyNewBooking(userId, bookingId, serviceName);

// عند تأكيد الدفع
await notificationService.notifyPaymentSuccess(userId, bookingId, amount, serviceName);
```

### 4. إعداد التذكيرات المجدولة

استخدم Cron Jobs أو مهام مجدولة لإرسال التذكيرات:

```typescript
// مثال: كل ساعة، تحقق من الحجوزات القادمة
cron.schedule('0 * * * *', async () => {
  const upcomingBookings = await getBookingsIn24Hours();
  for (const booking of upcomingBookings) {
    await notifyBookingReminder(
      booking.userId,
      booking.id,
      booking.serviceName,
      booking.startDate,
      24
    );
  }
});
```

---

## أمثلة الاستخدام

### إرسال إشعار مخصص

```typescript
import { createNotification } from './server/notifications';

await createNotification({
  userId: 123,
  type: 'system',
  title: 'عرض خاص',
  message: 'احصل على خصم 20% على جميع الخدمات هذا الأسبوع!',
  channels: ['app', 'email'],
});
```

### إنشاء رابط واتساب للدعم

```typescript
const supportLink = createWhatsAppLink(
  '+966501234567',
  'مرحباً، أحتاج مساعدة في...'
);

// استخدمه في الواجهة
<a href={supportLink} target="_blank">
  تواصل معنا عبر الواتساب
</a>
```

---

## الخطوات التالية

1. ✅ **تم**: نظام الإشعارات الداخلي
2. ✅ **تم**: مكون NotificationBell
3. ✅ **تم**: صفحة إعدادات الإشعارات
4. ✅ **تم**: دوال الإشعارات الشاملة
5. ⏳ **قيد الانتظار**: تكامل البريد الإلكتروني (يحتاج مفاتيح API)
6. ⏳ **قيد الانتظار**: تكامل الواتساب (يحتاج WhatsApp Business API)
7. ⏳ **قيد الانتظار**: إضافة الإشعارات التلقائية في procedures
8. ⏳ **قيد الانتظار**: إعداد Cron Jobs للتذكيرات

---

## الدعم والمساعدة

للمزيد من المعلومات أو المساعدة في التكامل:

- **WhatsApp Business API**: https://developers.facebook.com/docs/whatsapp
- **SendGrid**: https://sendgrid.com/docs/
- **AWS SES**: https://docs.aws.amazon.com/ses/

---

## ملاحظات مهمة

⚠️ **خصوصية البيانات**: تأكد من الحصول على موافقة المستخدمين قبل إرسال إشعارات تسويقية

⚠️ **معدل الإرسال**: احترم حدود API للخدمات الخارجية لتجنب الحظر

⚠️ **التكاليف**: بعض خدمات البريد والواتساب لها تكاليف حسب الاستخدام

✅ **الاختبار**: اختبر جميع أنواع الإشعارات في بيئة التطوير قبل النشر
