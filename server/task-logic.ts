/**
 * منطق المهام - منصة محفل
 * كل مهمة = Mini-Project مستقل
 * حالة (Pending/In Progress/Done/Blocked) + ملاحظات + مسؤول + تاريخ استحقاق
 */

import { getDb } from "./db";
import { 
  clientTasks, 
  taskHistory, 
  notifications,
  users,
  bookings
} from "../drizzle/schema";
import { eq, and, desc } from "drizzle-orm";

// حالات المهمة
export type TaskStatus = "pending" | "in_progress" | "completed" | "blocked" | "cancelled";

// أنواع المسؤولين
export type TaskAssignee = "vendor" | "user" | "admin";

// واجهة المهمة الكاملة
export interface Task {
  id: number;
  bookingId: number;
  name: string;
  description: string | null;
  status: TaskStatus;
  priority: "low" | "medium" | "high" | "urgent";
  dueDate: Date | null;
  completedAt: Date | null;
  assignedTo: TaskAssignee;
  notes: string | null;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

// واجهة سجل المهمة
export interface TaskHistoryEntry {
  id: number;
  taskId: number;
  action: string;
  performedBy: number;
  performedByRole: string;
  performerName: string | null;
  previousValue: any;
  newValue: any;
  notes: string | null;
  createdAt: Date;
}

/**
 * تسجيل إجراء على المهمة في السجل
 */
export async function logTaskAction(params: {
  taskId: number;
  action: "created" | "status_changed" | "assigned" | "unassigned" | "due_date_changed" | "note_added" | "attachment_added" | "completed" | "blocked" | "unblocked";
  performedBy: number;
  performedByRole: "user" | "provider" | "admin";
  previousValue?: any;
  newValue?: any;
  notes?: string;
}): Promise<number | null> {
  const db = await getDb();
  if (!db) return null;

  const [result] = await db.insert(taskHistory).values({
    taskId: params.taskId,
    action: params.action,
    performedBy: params.performedBy,
    performedByRole: params.performedByRole,
    previousValue: params.previousValue ? JSON.stringify(params.previousValue) : null,
    newValue: params.newValue ? JSON.stringify(params.newValue) : null,
    notes: params.notes || null,
  });

  return (result as any).insertId;
}

/**
 * تحديث حالة المهمة مع التسجيل في السجل
 */
export async function updateTaskStatus(params: {
  taskId: number;
  newStatus: TaskStatus;
  performedBy: number;
  performedByRole: "user" | "provider" | "admin";
  notes?: string;
}): Promise<{ success: boolean; message: string; historyId?: number }> {
  const db = await getDb();
  if (!db) return { success: false, message: "فشل الاتصال بقاعدة البيانات" };

  // جلب المهمة الحالية
  const [task] = await db
    .select()
    .from(clientTasks)
    .where(eq(clientTasks.id, params.taskId))
    .limit(1);

  if (!task) {
    return { success: false, message: "المهمة غير موجودة" };
  }

  const previousStatus = task.status;

  // تحديث حالة المهمة
  const updateData: any = {
    status: params.newStatus,
    updatedAt: new Date(),
  };

  // إذا تم إكمال المهمة، سجل وقت الإكمال
  if (params.newStatus === "completed") {
    updateData.completedAt = new Date();
  }

  // إذا تم إلغاء الإكمال، أزل وقت الإكمال
  if (previousStatus === "completed" && params.newStatus !== "completed") {
    updateData.completedAt = null;
  }

  await db
    .update(clientTasks)
    .set(updateData)
    .where(eq(clientTasks.id, params.taskId));

  // تسجيل في السجل
  const historyId = await logTaskAction({
    taskId: params.taskId,
    action: "status_changed",
    performedBy: params.performedBy,
    performedByRole: params.performedByRole,
    previousValue: { status: previousStatus },
    newValue: { status: params.newStatus },
    notes: params.notes,
  });

  // إرسال إشعار إذا لزم الأمر
  if (task.mahfalBookingId) {
    await notifyTaskStatusChange(task.mahfalBookingId, task.id, task.name, previousStatus || "pending", params.newStatus, params.performedBy);
  }

  return { 
    success: true, 
    message: `تم تحديث حالة المهمة إلى ${getStatusLabel(params.newStatus)}`,
    historyId: historyId || undefined
  };
}

/**
 * تحديث ملاحظات المهمة
 */
export async function updateTaskNotes(params: {
  taskId: number;
  notes: string;
  performedBy: number;
  performedByRole: "user" | "provider" | "admin";
}): Promise<{ success: boolean; message: string; historyId?: number }> {
  const db = await getDb();
  if (!db) return { success: false, message: "فشل الاتصال بقاعدة البيانات" };

  // جلب المهمة الحالية
  const [task] = await db
    .select()
    .from(clientTasks)
    .where(eq(clientTasks.id, params.taskId))
    .limit(1);

  if (!task) {
    return { success: false, message: "المهمة غير موجودة" };
  }

  const previousNotes = task.notes;

  // تحديث الملاحظات
  await db
    .update(clientTasks)
    .set({
      notes: params.notes,
      updatedAt: new Date(),
    })
    .where(eq(clientTasks.id, params.taskId));

  // تسجيل في السجل
  const historyId = await logTaskAction({
    taskId: params.taskId,
    action: "note_added",
    performedBy: params.performedBy,
    performedByRole: params.performedByRole,
    previousValue: { notes: previousNotes },
    newValue: { notes: params.notes },
  });

  return { 
    success: true, 
    message: "تم تحديث ملاحظات المهمة",
    historyId: historyId || undefined
  };
}

/**
 * تحديث تاريخ استحقاق المهمة
 */
export async function updateTaskDueDate(params: {
  taskId: number;
  dueDate: Date | null;
  performedBy: number;
  performedByRole: "user" | "provider" | "admin";
}): Promise<{ success: boolean; message: string; historyId?: number }> {
  const db = await getDb();
  if (!db) return { success: false, message: "فشل الاتصال بقاعدة البيانات" };

  // جلب المهمة الحالية
  const [task] = await db
    .select()
    .from(clientTasks)
    .where(eq(clientTasks.id, params.taskId))
    .limit(1);

  if (!task) {
    return { success: false, message: "المهمة غير موجودة" };
  }

  const previousDueDate = task.dueDate;

  // تحديث تاريخ الاستحقاق
  await db
    .update(clientTasks)
    .set({
      dueDate: params.dueDate,
      updatedAt: new Date(),
    })
    .where(eq(clientTasks.id, params.taskId));

  // تسجيل في السجل
  const historyId = await logTaskAction({
    taskId: params.taskId,
    action: "due_date_changed",
    performedBy: params.performedBy,
    performedByRole: params.performedByRole,
    previousValue: { dueDate: previousDueDate?.toISOString() },
    newValue: { dueDate: params.dueDate?.toISOString() },
  });

  return { 
    success: true, 
    message: "تم تحديث تاريخ استحقاق المهمة",
    historyId: historyId || undefined
  };
}

/**
 * تحديث أولوية المهمة
 */
export async function updateTaskPriority(params: {
  taskId: number;
  priority: "low" | "medium" | "high" | "urgent";
  performedBy: number;
  performedByRole: "user" | "provider" | "admin";
}): Promise<{ success: boolean; message: string; historyId?: number }> {
  const db = await getDb();
  if (!db) return { success: false, message: "فشل الاتصال بقاعدة البيانات" };

  // جلب المهمة الحالية
  const [task] = await db
    .select()
    .from(clientTasks)
    .where(eq(clientTasks.id, params.taskId))
    .limit(1);

  if (!task) {
    return { success: false, message: "المهمة غير موجودة" };
  }

  const previousPriority = task.priority;

  // تحديث الأولوية
  await db
    .update(clientTasks)
    .set({
      priority: params.priority,
      updatedAt: new Date(),
    })
    .where(eq(clientTasks.id, params.taskId));

  // تسجيل في السجل
  const historyId = await logTaskAction({
    taskId: params.taskId,
    action: "status_changed",
    performedBy: params.performedBy,
    performedByRole: params.performedByRole,
    previousValue: { priority: previousPriority },
    newValue: { priority: params.priority },
  });

  return { 
    success: true, 
    message: "تم تحديث أولوية المهمة",
    historyId: historyId || undefined
  };
}

/**
 * جلب سجل المهمة
 */
export async function getTaskHistory(taskId: number): Promise<TaskHistoryEntry[]> {
  const db = await getDb();
  if (!db) return [];

  const history = await db
    .select({
      id: taskHistory.id,
      taskId: taskHistory.taskId,
      action: taskHistory.action,
      performedBy: taskHistory.performedBy,
      performedByRole: taskHistory.performedByRole,
      previousValue: taskHistory.previousValue,
      newValue: taskHistory.newValue,
      notes: taskHistory.notes,
      createdAt: taskHistory.createdAt,
      performerName: users.name,
    })
    .from(taskHistory)
    .leftJoin(users, eq(taskHistory.performedBy, users.id))
    .where(eq(taskHistory.taskId, taskId))
    .orderBy(desc(taskHistory.createdAt));

  return history.map(h => ({
    id: h.id,
    taskId: h.taskId,
    action: h.action,
    performedBy: h.performedBy,
    performedByRole: h.performedByRole,
    performerName: h.performerName,
    previousValue: h.previousValue ? JSON.parse(h.previousValue) : null,
    newValue: h.newValue ? JSON.parse(h.newValue) : null,
    notes: h.notes,
    createdAt: h.createdAt,
  }));
}

/**
 * إرسال إشعار عند تغيير حالة المهمة
 */
async function notifyTaskStatusChange(
  bookingId: number,
  taskId: number,
  taskName: string,
  previousStatus: string,
  newStatus: string,
  performedBy: number
): Promise<void> {
  const db = await getDb();
  if (!db) return;

  // جلب بيانات الحجز
  const [booking] = await db
    .select()
    .from(bookings)
    .where(eq(bookings.id, bookingId))
    .limit(1);

  if (!booking) return;

  // إرسال إشعار للعميل إذا كان المنفذ ليس العميل
  if (performedBy !== booking.userId) {
    await db.insert(notifications).values({
      userId: booking.userId,
      title: `تحديث على مهمة: ${taskName}`,
      message: `تم تغيير حالة المهمة من "${getStatusLabel(previousStatus as TaskStatus)}" إلى "${getStatusLabel(newStatus as TaskStatus)}"`,
      type: "custom",
      priority: newStatus === "blocked" ? "high" : "medium",
      relatedId: bookingId,
      actionUrl: `/my-projects/${bookingId}`,
      isRead: false,
    });
  }
}

/**
 * الحصول على تسمية الحالة بالعربية
 */
export function getStatusLabel(status: TaskStatus): string {
  const labels: Record<TaskStatus, string> = {
    pending: "قيد الانتظار",
    in_progress: "قيد التنفيذ",
    completed: "مكتمل",
    blocked: "متوقف",
    cancelled: "ملغي",
  };
  return labels[status] || status;
}

/**
 * الحصول على تسمية الأولوية بالعربية
 */
export function getPriorityLabel(priority: string): string {
  const labels: Record<string, string> = {
    low: "منخفضة",
    medium: "متوسطة",
    high: "عالية",
    urgent: "عاجلة",
  };
  return labels[priority] || priority;
}

/**
 * حساب الوقت المتبقي للمهمة
 */
export function calculateTaskTimeRemaining(dueDate: Date | null): {
  days: number;
  hours: number;
  isOverdue: boolean;
  label: string;
} {
  if (!dueDate) {
    return { days: 0, hours: 0, isOverdue: false, label: "بدون موعد" };
  }

  const now = new Date();
  const diff = dueDate.getTime() - now.getTime();
  const isOverdue = diff < 0;
  const absDiff = Math.abs(diff);

  const days = Math.floor(absDiff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((absDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

  let label = "";
  if (isOverdue) {
    if (days > 0) {
      label = `متأخر ${days} يوم`;
    } else {
      label = `متأخر ${hours} ساعة`;
    }
  } else {
    if (days > 0) {
      label = `متبقي ${days} يوم`;
    } else if (hours > 0) {
      label = `متبقي ${hours} ساعة`;
    } else {
      label = "اليوم";
    }
  }

  return { days, hours, isOverdue, label };
}
