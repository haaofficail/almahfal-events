# توثيق API - منصة محفل

## نظرة عامة

منصة محفل توفر API شامل لإدارة حجوزات الفعاليات والمناسبات. يستخدم النظام tRPC للاتصال الآمن مع دعم كامل للأنواع (TypeScript).

**Base URL**: `https://your-domain.com/api/trpc`

---

## المصادقة

### 1. تسجيل الدخول عبر OTP

#### إرسال رمز OTP
```typescript
// POST /api/trpc/mahfalAuth.sendOTP
{
  "phone": "+966501234567"
}

// Response
{
  "success": true,
  "message": "تم إرسال رمز التحقق"
}
```

#### التحقق من OTP
```typescript
// POST /api/trpc/mahfalAuth.verifyOTP
{
  "phone": "+966501234567",
  "code": "123456"
}

// Response
{
  "valid": true,
  "token": "jwt_token_here"
}
```

### 2. مصادقة API Key

للتكامل الخارجي، استخدم API Key في الـ Header:

```
Authorization: Bearer mhfl_xxxxxxxxxxxxxxxxxxxx
```

---

## الحجوزات (Bookings)

### إنشاء حجز جديد
```typescript
// POST /api/trpc/booking.create
{
  "serviceId": 1,
  "eventId": 5,
  "startDate": 1706400000000,  // Unix timestamp (ms)
  "endDate": 1706486400000,
  "notes": "ملاحظات إضافية"
}

// Response
{
  "id": 123,
  "status": "pending",
  "paymentStatus": "pending",
  "createdAt": "2024-01-28T10:00:00Z"
}
```

**Headers للـ Idempotency:**
```
Idempotency-Key: unique_request_id_123
```

### جلب حجوزاتي
```typescript
// GET /api/trpc/booking.myBookings

// Response
{
  "bookings": [
    {
      "id": 123,
      "service": { "id": 1, "name": "قاعة الأفراح" },
      "event": { "id": 5, "name": "حفل زفاف" },
      "status": "confirmed",
      "paymentStatus": "paid",
      "startDate": "2024-02-15",
      "endDate": "2024-02-15"
    }
  ]
}
```

### جلب تفاصيل حجز
```typescript
// GET /api/trpc/booking.getById?input={"id":123}

// Response
{
  "id": 123,
  "service": { ... },
  "event": { ... },
  "tasks": [ ... ],
  "invoice": { ... },
  "timeline": [ ... ],
  "status": "confirmed"
}
```

### حالات الحجز
| الحالة | الوصف |
|--------|-------|
| `pending` | في انتظار تأكيد المورد |
| `confirmed` | مؤكد من المورد |
| `rejected` | مرفوض |
| `completed` | مكتمل |
| `cancelled` | ملغي |

---

## المشاريع (Projects)

كل حجز يُعامل كمشروع مستقل.

### جلب مشاريعي
```typescript
// GET /api/trpc/project.myProjects

// Response
{
  "projects": [
    {
      "id": 123,
      "name": "حفل زفاف - قاعة الورد",
      "status": "confirmed",
      "progress": 60,
      "daysUntilEvent": 15,
      "tasks": {
        "total": 5,
        "completed": 3
      }
    }
  ]
}
```

### جلب تفاصيل مشروع
```typescript
// GET /api/trpc/project.getDetails?input={"bookingId":123}

// Response
{
  "booking": { ... },
  "event": { ... },
  "tasks": [ ... ],
  "timeline": [ ... ],
  "invoice": { ... },
  "notifications": [ ... ]
}
```

---

## المهام (Tasks)

### جلب مهام حجز
```typescript
// GET /api/trpc/task.getByBooking?input={"bookingId":123}

// Response
{
  "tasks": [
    {
      "id": 1,
      "name": "تأكيد الحجز",
      "status": "done",
      "assignedTo": "vendor",
      "dueDate": "2024-02-10"
    }
  ]
}
```

### تحديث حالة مهمة
```typescript
// POST /api/trpc/task.updateStatus
{
  "taskId": 1,
  "status": "done",
  "notes": "تم التنفيذ"
}

// Response
{
  "success": true,
  "task": { ... }
}
```

### حالات المهام
| الحالة | الوصف |
|--------|-------|
| `pending` | في الانتظار |
| `in_progress` | قيد التنفيذ |
| `done` | مكتمل |
| `blocked` | معلق |

---

## الفواتير (Invoices)

### جلب فاتورة حجز
```typescript
// GET /api/trpc/invoicePdf.getInvoice?input={"bookingId":123}

// Response
{
  "id": 456,
  "invoiceNumber": "INV-2024-0001",
  "total": 5000,
  "status": "pending",
  "items": [
    {
      "name": "حجز قاعة",
      "quantity": 1,
      "price": 5000
    }
  ]
}
```

### تحميل PDF
```typescript
// GET /api/trpc/invoicePdf.generatePdf?input={"bookingId":123}

// Response
{
  "pdfUrl": "https://storage.../invoice.pdf",
  "qrCode": "data:image/png;base64,..."
}
```

---

## الإشعارات (Notifications)

### جلب إشعاراتي
```typescript
// GET /api/trpc/notifications.getMyNotifications

// Response
{
  "notifications": [
    {
      "id": 1,
      "type": "booking_confirmed",
      "title": "تم تأكيد حجزك",
      "message": "تم تأكيد حجزك لقاعة الورد",
      "isRead": false,
      "createdAt": "2024-01-28T10:00:00Z"
    }
  ],
  "unreadCount": 5
}
```

### تحديد كمقروء
```typescript
// POST /api/trpc/notifications.markAsRead
{
  "notificationId": 1
}
```

---

## واجهات المورد (Vendor)

### جلب حجوزاتي (كمورد)
```typescript
// GET /api/trpc/vendorBooking.myBookings

// Response
{
  "bookings": [
    {
      "id": 123,
      "client": { "name": "أحمد", "phone": "+966501234567" },
      "service": { ... },
      "status": "pending",
      "startDate": "2024-02-15"
    }
  ]
}
```

### تأكيد حجز
```typescript
// POST /api/trpc/vendorBooking.confirmBooking
{
  "bookingId": 123,
  "notes": "تم التأكيد"
}

// Response
{
  "success": true,
  "booking": { "status": "confirmed" }
}
```

### رفض حجز
```typescript
// POST /api/trpc/vendorBooking.rejectBooking
{
  "bookingId": 123,
  "reason": "التاريخ غير متاح"
}
```

### إكمال حجز
```typescript
// POST /api/trpc/vendorBooking.completeBooking
{
  "bookingId": 123,
  "notes": "تم التسليم بنجاح"
}
```

### التشغيل اليومي
```typescript
// GET /api/trpc/vendorBooking.getByDateRange
{
  "startDate": 1706400000000,
  "endDate": 1706486400000
}

// Response
{
  "bookings": [ ... ],
  "tasks": [ ... ]
}
```

---

## Webhooks

### تسجيل Webhook
```typescript
// POST /api/trpc/webhook.create
{
  "url": "https://your-server.com/webhook",
  "events": ["booking.created", "booking.updated", "payment.updated"],
  "secret": "your_webhook_secret"
}

// Response
{
  "id": 1,
  "url": "https://your-server.com/webhook",
  "events": ["booking.created", "booking.updated", "payment.updated"]
}
```

### أحداث Webhook المتاحة
| الحدث | الوصف |
|-------|-------|
| `booking.created` | إنشاء حجز جديد |
| `booking.updated` | تحديث حجز |
| `vendor.confirmed` | تأكيد المورد |
| `payment.updated` | تحديث حالة الدفع |
| `task.updated` | تحديث مهمة |
| `reminder.sent` | إرسال تذكير |

### بنية Payload
```json
{
  "id": "evt_123456",
  "type": "booking.created",
  "data": {
    "bookingId": 123,
    "status": "pending",
    ...
  },
  "timestamp": "2024-01-28T10:00:00Z"
}
```

### التحقق من التوقيع
```typescript
const crypto = require('crypto');

function verifyWebhook(payload, signature, secret) {
  const expected = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex');
  return signature === expected;
}
```

---

## Rate Limiting

| النقطة | الحد | النافذة |
|--------|------|---------|
| OTP إرسال | 3 طلبات | دقيقة |
| OTP تحقق | 5 طلبات | دقيقة |
| تسجيل دخول | 10 طلبات | 15 دقيقة |
| API عام | 100 طلب | دقيقة |
| API كتابة | 30 طلب | دقيقة |

### Headers الاستجابة
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 2024-01-28T10:01:00Z
```

### استجابة تجاوز الحد
```json
{
  "error": "تم تجاوز الحد الأقصى للطلبات",
  "code": "RATE_LIMIT_EXCEEDED",
  "retryAfter": 60,
  "resetAt": "2024-01-28T10:01:00Z"
}
```

---

## رموز الأخطاء

| الرمز | الوصف |
|-------|-------|
| `UNAUTHORIZED` | غير مصرح |
| `FORBIDDEN` | ممنوع الوصول |
| `NOT_FOUND` | غير موجود |
| `BAD_REQUEST` | طلب غير صالح |
| `CONFLICT` | تعارض (مثل تاريخ محجوز) |
| `RATE_LIMIT_EXCEEDED` | تجاوز حد الطلبات |
| `INTERNAL_ERROR` | خطأ داخلي |

---

## أمثلة عملية

### مثال: إنشاء حجز كامل

```typescript
// 1. تسجيل الدخول
const { token } = await trpc.mahfalAuth.loginWithOTP.mutate({
  phone: "+966501234567",
  code: "123456"
});

// 2. إنشاء مناسبة
const event = await trpc.events.create.mutate({
  name: "حفل زفاف",
  date: new Date("2024-02-15"),
  guestCount: 200
});

// 3. إنشاء حجز
const booking = await trpc.booking.create.mutate({
  serviceId: 1,
  eventId: event.id,
  startDate: Date.now(),
  endDate: Date.now() + 86400000
}, {
  headers: {
    "Idempotency-Key": "booking_" + Date.now()
  }
});

// 4. متابعة الحالة
const details = await trpc.project.getDetails.query({
  bookingId: booking.id
});
```

### مثال: تكامل Webhook

```javascript
// Express webhook handler
app.post('/webhook', express.raw({ type: 'application/json' }), (req, res) => {
  const signature = req.headers['x-mahfal-signature'];
  const payload = req.body.toString();
  
  if (!verifyWebhook(payload, signature, process.env.WEBHOOK_SECRET)) {
    return res.status(401).send('Invalid signature');
  }
  
  const event = JSON.parse(payload);
  
  switch (event.type) {
    case 'booking.created':
      // معالجة الحجز الجديد
      break;
    case 'payment.updated':
      // تحديث حالة الدفع
      break;
  }
  
  res.json({ received: true });
});
```

---

## الدعم

للمساعدة أو الاستفسارات:
- البريد: support@mahfal.sa
- التوثيق: https://docs.mahfal.sa
