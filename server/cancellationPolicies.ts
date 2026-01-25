/**
 * سياسات الإلغاء والاسترداد المرنة
 * 
 * هذا الملف يحدد سياسات الإلغاء والاسترداد للحجوزات
 * يمكن تخصيص السياسات حسب نوع الخدمة أو الفترة الزمنية
 */

export interface CancellationPolicy {
  // نسبة الاسترداد (0-100)
  refundPercentage: number;
  // الحد الأدنى للمدة قبل الحجز (بالساعات)
  minHoursBeforeBooking: number;
  // وصف السياسة
  description: string;
}

/**
 * السياسات الافتراضية للإلغاء
 * يمكن تخصيصها لكل خدمة في المستقبل
 */
export const DEFAULT_CANCELLATION_POLICIES: CancellationPolicy[] = [
  {
    refundPercentage: 100,
    minHoursBeforeBooking: 72, // 3 أيام
    description: "استرداد كامل عند الإلغاء قبل 3 أيام أو أكثر من موعد الحجز"
  },
  {
    refundPercentage: 50,
    minHoursBeforeBooking: 24, // يوم واحد
    description: "استرداد 50% عند الإلغاء قبل 24 ساعة من موعد الحجز"
  },
  {
    refundPercentage: 0,
    minHoursBeforeBooking: 0,
    description: "لا يوجد استرداد عند الإلغاء خلال 24 ساعة من موعد الحجز"
  }
];

/**
 * حساب نسبة الاسترداد بناءً على المدة المتبقية
 */
export function calculateRefundPercentage(
  bookingStartDate: Date,
  cancellationDate: Date = new Date()
): {
  refundPercentage: number;
  refundAmount: number;
  totalAmount: number;
  policy: CancellationPolicy;
  hoursUntilBooking: number;
} {
  // حساب الفرق بالساعات
  const diffMs = bookingStartDate.getTime() - cancellationDate.getTime();
  const hoursUntilBooking = diffMs / (1000 * 60 * 60);

  // إيجاد السياسة المناسبة
  let applicablePolicy = DEFAULT_CANCELLATION_POLICIES[DEFAULT_CANCELLATION_POLICIES.length - 1];
  
  for (const policy of DEFAULT_CANCELLATION_POLICIES) {
    if (hoursUntilBooking >= policy.minHoursBeforeBooking) {
      applicablePolicy = policy;
      break;
    }
  }

  return {
    refundPercentage: applicablePolicy.refundPercentage,
    refundAmount: 0, // سيتم حسابه في الدالة المستدعية
    totalAmount: 0, // سيتم حسابه في الدالة المستدعية
    policy: applicablePolicy,
    hoursUntilBooking: Math.max(0, hoursUntilBooking)
  };
}

/**
 * التحقق من إمكانية الإلغاء
 */
export function canCancelBooking(
  bookingStartDate: Date,
  bookingStatus: string
): {
  canCancel: boolean;
  reason?: string;
} {
  // لا يمكن إلغاء الحجوزات المكتملة أو الملغاة بالفعل
  if (bookingStatus === 'cancelled') {
    return {
      canCancel: false,
      reason: 'الحجز ملغى بالفعل'
    };
  }

  if (bookingStatus === 'completed') {
    return {
      canCancel: false,
      reason: 'لا يمكن إلغاء حجز مكتمل'
    };
  }

  // التحقق من أن الحجز لم يبدأ بعد
  const now = new Date();
  if (bookingStartDate <= now) {
    return {
      canCancel: false,
      reason: 'لا يمكن إلغاء حجز بدأ بالفعل'
    };
  }

  return {
    canCancel: true
  };
}

/**
 * التحقق من إمكانية تعديل الحجز
 */
export function canModifyBooking(
  bookingStartDate: Date,
  bookingStatus: string
): {
  canModify: boolean;
  reason?: string;
} {
  // لا يمكن تعديل الحجوزات الملغاة أو المكتملة
  if (bookingStatus === 'cancelled') {
    return {
      canModify: false,
      reason: 'لا يمكن تعديل حجز ملغى'
    };
  }

  if (bookingStatus === 'completed') {
    return {
      canModify: false,
      reason: 'لا يمكن تعديل حجز مكتمل'
    };
  }

  // يجب أن يكون هناك 24 ساعة على الأقل قبل بداية الحجز
  const now = new Date();
  const diffMs = bookingStartDate.getTime() - now.getTime();
  const hoursUntilBooking = diffMs / (1000 * 60 * 60);

  if (hoursUntilBooking < 24) {
    return {
      canModify: false,
      reason: 'يجب أن يكون هناك 24 ساعة على الأقل قبل موعد الحجز للتعديل'
    };
  }

  return {
    canModify: true
  };
}

/**
 * إضافة سجل تعديل إلى تاريخ التعديلات
 */
export interface ModificationRecord {
  timestamp: number;
  userId: number;
  type: 'created' | 'modified' | 'cancelled' | 'status_changed';
  changes: {
    field: string;
    oldValue: any;
    newValue: any;
  }[];
  reason?: string;
}

export function addModificationRecord(
  existingHistory: string | null,
  record: ModificationRecord
): string {
  const history: ModificationRecord[] = existingHistory 
    ? JSON.parse(existingHistory) 
    : [];
  
  history.push(record);
  
  return JSON.stringify(history);
}

/**
 * الحصول على سجل التعديلات
 */
export function getModificationHistory(
  historyJson: string | null
): ModificationRecord[] {
  if (!historyJson) return [];
  
  try {
    return JSON.parse(historyJson);
  } catch {
    return [];
  }
}
