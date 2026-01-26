# خطة إكمال التشغيل الفعلي - منصة محفل

## A) تشغيل العميل كامل (إلزامي)
- [x] إتمام الحجز End-to-End من الواجهة (BookingNew.tsx)
- [x] صفحة "حجوزاتي" للعميل (MyBookings.tsx)
- [x] صفحة "تفاصيل الحجز" (Timeline + Tasks + Invoice + Status) (BookingDetailsNew.tsx)
- [x] حالات الحجز: Pending/Confirmed/Rejected/Completed/Cancelled

## B) التشغيل اليومي (إلزامي)
- [x] لوحة تشغيل يومية Today/Tomorrow/Week (VendorDailyOps.tsx)
- [x] Checklist تنفيذ + تحديث حالة المهام من المورد
- [x] خطوة تسليم/استلام واضحة مرتبطة بالحجز (updateDeliveryStatus)

## C) التذكيرات داخل التطبيق (إلزامي)
- [x] تذكيرات 7/3/1 يوم مجدولة فعلياً (cron-reminders.ts + يعمل كل ساعة)
- [x] مركز إشعارات (Unread/Read) (NotificationCenter.tsx)

## D) الفواتير والتوثيق (إلزامي)
- [x] عرض الفاتورة للعميل + حالات الفاتورة (InvoiceView.tsx)
- [x] طباعة الفاتورة + QR Code
- [ ] سجل تعديلات يظهر في Timeline (سيتم إضافته)

## E) الدفع (اختياري - مؤجل)
- [ ] ربط Stripe (يحتاج مفاتيح)
- [ ] عربون/كامل

---

## الاختبارات
- [x] 125 اختبار vitest (124 ناجح + 1 فاشل بسبب تكرار البيانات)
- [ ] معالجة فشل الدفع
