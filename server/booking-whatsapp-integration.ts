/**
 * booking-whatsapp-integration.ts
 * ربط نظام واتساب بنظام الحجوزات
 * يتم استدعاء هذه الدوال عند أحداث الحجوزات لإرسال إشعارات واتساب تلقائية
 */

import { sendAutoNotification } from "./whatsapp-service";
import * as db from "./db";

/**
 * إرسال إشعار واتساب عند إنشاء حجز جديد
 */
export async function onBookingCreated(params: {
  bookingId: number;
  userId: number;
  serviceId: number;
  facilityId?: number;
  totalPrice: string;
  startDate: number;
  endDate: number;
}): Promise<void> {
  try {
    const user = await db.getUserById(params.userId);
    const service = await db.getServiceById(params.serviceId);
    
    if (!user?.phone || !service) {
      console.log("[WhatsApp Integration] Missing user phone or service for booking #" + params.bookingId);
      return;
    }

    const facilityId = params.facilityId || service.facilityId || undefined;
    
    const variables: Record<string, string> = {
      customer_name: user.name || "عزيزي العميل",
      booking_id: params.bookingId.toString(),
      service_name: service.title,
      facility_name: service.supplierName || "المنشأة",
      booking_date: new Date(params.startDate).toLocaleDateString("ar-SA"),
      booking_time: new Date(params.startDate).toLocaleTimeString("ar-SA", { hour: "2-digit", minute: "2-digit" }),
      end_date: new Date(params.endDate).toLocaleDateString("ar-SA"),
      total_amount: `${params.totalPrice} ر.س`,
    };

    // إشعار للعميل
    const customerResult = await sendAutoNotification(
      "booking_created",
      user.phone,
      user.name || "عميل",
      variables,
      facilityId || undefined,
      params.bookingId,
    );

    if (customerResult.success) {
      console.log(`[WhatsApp Integration] Booking created notification sent to customer for booking #${params.bookingId}`);
    } else {
      console.log(`[WhatsApp Integration] Booking created notification skipped: ${customerResult.error}`);
    }

    // إشعار للمورد (إذا كان لديه هاتف)
    if (service.supplierPhone) {
      const vendorVariables = {
        ...variables,
        customer_name: user.name || "عميل",
        customer_phone: user.phone,
      };
      
      await sendAutoNotification(
        "booking_created",
        service.supplierPhone,
        service.supplierName || "المورد",
        vendorVariables,
        facilityId || undefined,
        params.bookingId,
      );
    }
  } catch (error) {
    console.error("[WhatsApp Integration] Error sending booking created notification:", error);
  }
}

/**
 * إرسال إشعار واتساب عند تأكيد الحجز
 */
export async function onBookingConfirmed(params: {
  bookingId: number;
  userId: number;
  serviceId: number;
  facilityId?: number;
  totalPrice: string;
  startDate: number;
  endDate: number;
}): Promise<void> {
  try {
    const user = await db.getUserById(params.userId);
    const service = await db.getServiceById(params.serviceId);
    
    if (!user?.phone || !service) return;

    const facilityId = params.facilityId || service.facilityId || undefined;

    const variables: Record<string, string> = {
      customer_name: user.name || "عزيزي العميل",
      booking_id: params.bookingId.toString(),
      service_name: service.title,
      facility_name: service.supplierName || "المنشأة",
      booking_date: new Date(params.startDate).toLocaleDateString("ar-SA"),
      booking_time: new Date(params.startDate).toLocaleTimeString("ar-SA", { hour: "2-digit", minute: "2-digit" }),
      end_date: new Date(params.endDate).toLocaleDateString("ar-SA"),
      total_amount: `${params.totalPrice} ر.س`,
    };

    const result = await sendAutoNotification(
      "booking_confirmed",
      user.phone,
      user.name || "عميل",
      variables,
      facilityId || undefined,
      params.bookingId,
    );

    if (result.success) {
      console.log(`[WhatsApp Integration] Booking confirmed notification sent for booking #${params.bookingId}`);
    }
  } catch (error) {
    console.error("[WhatsApp Integration] Error sending booking confirmed notification:", error);
  }
}

/**
 * إرسال إشعار واتساب عند إلغاء الحجز
 */
export async function onBookingCancelled(params: {
  bookingId: number;
  userId: number;
  serviceId: number;
  facilityId?: number;
  reason?: string;
  refundAmount?: number;
  refundPercentage?: number;
}): Promise<void> {
  try {
    const user = await db.getUserById(params.userId);
    const service = await db.getServiceById(params.serviceId);
    
    if (!user?.phone || !service) return;

    const facilityId = params.facilityId || service.facilityId || undefined;

    const refundMessage = params.refundAmount && params.refundAmount > 0
      ? `سيتم استرداد ${params.refundPercentage || 0}% من المبلغ (${params.refundAmount.toFixed(2)} ر.س)`
      : "لا يوجد استرداد";

    const variables: Record<string, string> = {
      customer_name: user.name || "عزيزي العميل",
      booking_id: params.bookingId.toString(),
      service_name: service.title,
      facility_name: service.supplierName || "المنشأة",
      cancellation_reason: params.reason || "غير محدد",
      refund_info: refundMessage,
    };

    const result = await sendAutoNotification(
      "booking_cancelled",
      user.phone,
      user.name || "عميل",
      variables,
      facilityId || undefined,
      params.bookingId,
    );

    if (result.success) {
      console.log(`[WhatsApp Integration] Booking cancelled notification sent for booking #${params.bookingId}`);
    }

    // إشعار للمورد
    if (service.supplierPhone) {
      await sendAutoNotification(
        "booking_cancelled",
        service.supplierPhone,
        service.supplierName || "المورد",
        { ...variables, customer_name: user.name || "عميل", customer_phone: user.phone },
        facilityId || undefined,
        params.bookingId,
      );
    }
  } catch (error) {
    console.error("[WhatsApp Integration] Error sending booking cancelled notification:", error);
  }
}

/**
 * إرسال إشعار واتساب عند اكتمال الحجز
 */
export async function onBookingCompleted(params: {
  bookingId: number;
  userId: number;
  serviceId: number;
  facilityId?: number;
}): Promise<void> {
  try {
    const user = await db.getUserById(params.userId);
    const service = await db.getServiceById(params.serviceId);
    
    if (!user?.phone || !service) return;

    const facilityId = params.facilityId || service.facilityId || undefined;

    const variables: Record<string, string> = {
      customer_name: user.name || "عزيزي العميل",
      booking_id: params.bookingId.toString(),
      service_name: service.title,
      facility_name: service.supplierName || "المنشأة",
    };

    await sendAutoNotification(
      "booking_completed",
      user.phone,
      user.name || "عميل",
      variables,
      facilityId || undefined,
      params.bookingId,
    );
  } catch (error) {
    console.error("[WhatsApp Integration] Error sending booking completed notification:", error);
  }
}

/**
 * إرسال تذكير بالحجز قبل الموعد
 */
export async function sendBookingReminder(params: {
  bookingId: number;
  userId: number;
  serviceId: number;
  facilityId?: number;
  startDate: number;
}): Promise<void> {
  try {
    const user = await db.getUserById(params.userId);
    const service = await db.getServiceById(params.serviceId);
    
    if (!user?.phone || !service) return;

    const facilityId = params.facilityId || service.facilityId || undefined;

    const variables: Record<string, string> = {
      customer_name: user.name || "عزيزي العميل",
      booking_id: params.bookingId.toString(),
      service_name: service.title,
      facility_name: service.supplierName || "المنشأة",
      booking_date: new Date(params.startDate).toLocaleDateString("ar-SA"),
      booking_time: new Date(params.startDate).toLocaleTimeString("ar-SA", { hour: "2-digit", minute: "2-digit" }),
    };

    await sendAutoNotification(
      "booking_reminder",
      user.phone,
      user.name || "عميل",
      variables,
      facilityId || undefined,
      params.bookingId,
    );
  } catch (error) {
    console.error("[WhatsApp Integration] Error sending booking reminder:", error);
  }
}

/**
 * إرسال إشعار واتساب عند استلام دفعة
 */
export async function onPaymentReceived(params: {
  bookingId: number;
  userId: number;
  serviceId: number;
  facilityId?: number;
  amount: string;
  paymentType: "deposit" | "full" | "remaining";
}): Promise<void> {
  try {
    const user = await db.getUserById(params.userId);
    const service = await db.getServiceById(params.serviceId);
    
    if (!user?.phone || !service) return;

    const facilityId = params.facilityId || service.facilityId || undefined;

    const paymentTypeLabel = params.paymentType === "deposit" ? "عربون" 
      : params.paymentType === "remaining" ? "المبلغ المتبقي" 
      : "الدفع الكامل";

    const variables: Record<string, string> = {
      customer_name: user.name || "عزيزي العميل",
      booking_id: params.bookingId.toString(),
      service_name: service.title,
      facility_name: service.supplierName || "المنشأة",
      payment_amount: `${params.amount} ر.س`,
      payment_type: paymentTypeLabel,
    };

    await sendAutoNotification(
      "payment_received",
      user.phone,
      user.name || "عميل",
      variables,
      facilityId || undefined,
      params.bookingId,
    );
  } catch (error) {
    console.error("[WhatsApp Integration] Error sending payment notification:", error);
  }
}
