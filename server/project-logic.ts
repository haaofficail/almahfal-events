/**
 * منطق المشروع - منصة محفل
 * كل حجز = Project مستقل داخل النظام
 * لكل Project: حالة مستقلة، Timeline مستقل، مهام مستقلة، إشعارات مستقلة، سجل تعديلات مستقل
 */

import { getDb } from "./db";
import { 
  bookings, 
  bookingHistory,
  clientTasks,
  taskHistory,
  invoices,
  notifications,
  services,
  users
} from "../drizzle/schema";
import { eq, and, desc } from "drizzle-orm";

// واجهة المشروع الكاملة
export interface Project {
  // بيانات الحجز الأساسية
  id: number;
  serviceId: number;
  userId: number;
  startDate: number;
  endDate: number;
  totalPrice: string;
  deposit: string | null;
  
  // الحالات
  status: "pending" | "confirmed" | "cancelled" | "completed";
  paymentStatus: "pending" | "deposit_paid" | "paid" | "refunded";
  
  // معلومات إضافية
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
  
  // البيانات المرتبطة
  service?: {
    id: number;
    title: string;
    supplierName: string;
    supplierPhone: string;
  };
  customer?: {
    id: number;
    name: string | null;
    phone: string | null;
  };
  
  // Timeline والسجل
  timeline: TimelineEntry[];
  tasks: ProjectTask[];
  invoice: ProjectInvoice | null;
}

// واجهة عنصر Timeline
export interface TimelineEntry {
  id: number;
  action: string;
  performedBy: number;
  performedByRole: string;
  performerName: string | null;
  previousValue: any;
  newValue: any;
  notes: string | null;
  createdAt: Date;
}

// واجهة مهمة المشروع
export interface ProjectTask {
  id: number;
  name: string;
  description: string | null;
  status: string;
  priority: string;
  dueDate: Date | null;
  completedAt: Date | null;
  assignedTo: string | null; // vendor/user/admin
  notes: string | null;
  history: TaskHistoryEntry[];
}

// واجهة سجل المهمة
export interface TaskHistoryEntry {
  id: number;
  action: string;
  performedBy: number;
  performerName: string | null;
  previousValue: any;
  newValue: any;
  notes: string | null;
  createdAt: Date;
}

// واجهة فاتورة المشروع
export interface ProjectInvoice {
  id: number;
  invoiceNumber: string;
  totalAmount: string;
  paidAmount: string;
  status: string;
  dueDate: Date | null;
  createdAt: Date;
}

/**
 * جلب مشروع كامل مع جميع البيانات المرتبطة
 */
export async function getProjectById(bookingId: number): Promise<Project | null> {
  const db = await getDb();
  if (!db) return null;

  // جلب الحجز مع الخدمة والعميل
  const [bookingData] = await db
    .select({
      booking: bookings,
      service: {
        id: services.id,
        title: services.title,
        supplierName: services.supplierName,
        supplierPhone: services.supplierPhone,
      },
      customer: {
        id: users.id,
        name: users.name,
        phone: users.phone,
      },
    })
    .from(bookings)
    .innerJoin(services, eq(bookings.serviceId, services.id))
    .innerJoin(users, eq(bookings.userId, users.id))
    .where(eq(bookings.id, bookingId))
    .limit(1);

  if (!bookingData) return null;

  // جلب Timeline (سجل التعديلات)
  const timeline = await getProjectTimeline(bookingId);

  // جلب المهام
  const tasks = await getProjectTasks(bookingId);

  // جلب الفاتورة
  const invoice = await getProjectInvoice(bookingId);

  return {
    id: bookingData.booking.id,
    serviceId: bookingData.booking.serviceId,
    userId: bookingData.booking.userId,
    startDate: bookingData.booking.startDate,
    endDate: bookingData.booking.endDate,
    totalPrice: bookingData.booking.totalPrice,
    deposit: bookingData.booking.deposit,
    status: bookingData.booking.status,
    paymentStatus: bookingData.booking.paymentStatus,
    notes: bookingData.booking.notes,
    createdAt: bookingData.booking.createdAt,
    updatedAt: bookingData.booking.updatedAt,
    service: bookingData.service,
    customer: bookingData.customer,
    timeline,
    tasks,
    invoice,
  };
}

/**
 * جلب Timeline المشروع
 */
export async function getProjectTimeline(bookingId: number): Promise<TimelineEntry[]> {
  const db = await getDb();
  if (!db) return [];

  const history = await db
    .select({
      id: bookingHistory.id,
      action: bookingHistory.action,
      performedBy: bookingHistory.performedBy,
      performedByRole: bookingHistory.performedByRole,
      previousValue: bookingHistory.previousValue,
      newValue: bookingHistory.newValue,
      notes: bookingHistory.notes,
      createdAt: bookingHistory.createdAt,
      performerName: users.name,
    })
    .from(bookingHistory)
    .leftJoin(users, eq(bookingHistory.performedBy, users.id))
    .where(eq(bookingHistory.bookingId, bookingId))
    .orderBy(desc(bookingHistory.createdAt));

  return history.map(h => ({
    id: h.id,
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
 * جلب مهام المشروع مع سجلها
 */
export async function getProjectTasks(bookingId: number): Promise<ProjectTask[]> {
  const db = await getDb();
  if (!db) return [];

  // جلب المهام المرتبطة بالحجز
  const tasks = await db
    .select()
    .from(clientTasks)
    .where(eq(clientTasks.mahfalBookingId, bookingId))
    .orderBy(clientTasks.sortOrder);

  // جلب سجل كل مهمة
  const tasksWithHistory: ProjectTask[] = [];
  
  for (const task of tasks) {
    const history = await db
      .select({
        id: taskHistory.id,
        action: taskHistory.action,
        performedBy: taskHistory.performedBy,
        previousValue: taskHistory.previousValue,
        newValue: taskHistory.newValue,
        notes: taskHistory.notes,
        createdAt: taskHistory.createdAt,
        performerName: users.name,
      })
      .from(taskHistory)
      .leftJoin(users, eq(taskHistory.performedBy, users.id))
      .where(eq(taskHistory.taskId, task.id))
      .orderBy(desc(taskHistory.createdAt));

    tasksWithHistory.push({
      id: task.id,
      name: task.name,
      description: task.description,
      status: task.status || "pending",
      priority: task.priority || "medium",
      dueDate: task.dueDate,
      completedAt: task.completedAt,
      assignedTo: task.executionType, // vendor/user/admin
      notes: task.notes,
      history: history.map(h => ({
        id: h.id,
        action: h.action,
        performedBy: h.performedBy,
        performerName: h.performerName,
        previousValue: h.previousValue ? JSON.parse(h.previousValue) : null,
        newValue: h.newValue ? JSON.parse(h.newValue) : null,
        notes: h.notes,
        createdAt: h.createdAt,
      })),
    });
  }

  return tasksWithHistory;
}

/**
 * جلب فاتورة المشروع
 */
export async function getProjectInvoice(bookingId: number): Promise<ProjectInvoice | null> {
  const db = await getDb();
  if (!db) return null;

  const [invoice] = await db
    .select()
    .from(invoices)
    .where(eq(invoices.bookingId, bookingId))
    .limit(1);

  if (!invoice) return null;

  return {
    id: invoice.id,
    invoiceNumber: invoice.invoiceNumber,
    totalAmount: invoice.total,
    paidAmount: invoice.paidAmount || "0",
    status: invoice.status,
    dueDate: invoice.dueDate,
    createdAt: invoice.createdAt,
  };
}

/**
 * جلب جميع مشاريع العميل
 */
export async function getClientProjects(userId: number): Promise<Project[]> {
  const db = await getDb();
  if (!db) return [];

  const bookingsData = await db
    .select({
      booking: bookings,
      service: {
        id: services.id,
        title: services.title,
        supplierName: services.supplierName,
        supplierPhone: services.supplierPhone,
      },
    })
    .from(bookings)
    .innerJoin(services, eq(bookings.serviceId, services.id))
    .where(eq(bookings.userId, userId))
    .orderBy(desc(bookings.createdAt));

  const projects: Project[] = [];

  for (const data of bookingsData) {
    const timeline = await getProjectTimeline(data.booking.id);
    const tasks = await getProjectTasks(data.booking.id);
    const invoice = await getProjectInvoice(data.booking.id);

    projects.push({
      id: data.booking.id,
      serviceId: data.booking.serviceId,
      userId: data.booking.userId,
      startDate: data.booking.startDate,
      endDate: data.booking.endDate,
      totalPrice: data.booking.totalPrice,
      deposit: data.booking.deposit,
      status: data.booking.status,
      paymentStatus: data.booking.paymentStatus,
      notes: data.booking.notes,
      createdAt: data.booking.createdAt,
      updatedAt: data.booking.updatedAt,
      service: data.service,
      timeline,
      tasks,
      invoice,
    });
  }

  return projects;
}

/**
 * جلب جميع مشاريع المورد
 */
export async function getVendorProjects(vendorId: number, serviceIds: number[]): Promise<Project[]> {
  const db = await getDb();
  if (!db) return [];

  if (serviceIds.length === 0) return [];

  const { inArray } = await import("drizzle-orm");

  const bookingsData = await db
    .select({
      booking: bookings,
      service: {
        id: services.id,
        title: services.title,
        supplierName: services.supplierName,
        supplierPhone: services.supplierPhone,
      },
      customer: {
        id: users.id,
        name: users.name,
        phone: users.phone,
      },
    })
    .from(bookings)
    .innerJoin(services, eq(bookings.serviceId, services.id))
    .innerJoin(users, eq(bookings.userId, users.id))
    .where(inArray(bookings.serviceId, serviceIds))
    .orderBy(desc(bookings.createdAt));

  const projects: Project[] = [];

  for (const data of bookingsData) {
    const timeline = await getProjectTimeline(data.booking.id);
    const tasks = await getProjectTasks(data.booking.id);
    const invoice = await getProjectInvoice(data.booking.id);

    projects.push({
      id: data.booking.id,
      serviceId: data.booking.serviceId,
      userId: data.booking.userId,
      startDate: data.booking.startDate,
      endDate: data.booking.endDate,
      totalPrice: data.booking.totalPrice,
      deposit: data.booking.deposit,
      status: data.booking.status,
      paymentStatus: data.booking.paymentStatus,
      notes: data.booking.notes,
      createdAt: data.booking.createdAt,
      updatedAt: data.booking.updatedAt,
      service: data.service,
      customer: data.customer,
      timeline,
      tasks,
      invoice,
    });
  }

  return projects;
}

/**
 * حساب إحصائيات المشروع
 */
export function calculateProjectStats(project: Project) {
  const totalTasks = project.tasks.length;
  const completedTasks = project.tasks.filter(t => t.status === "completed").length;
  const pendingTasks = project.tasks.filter(t => t.status === "pending").length;
  const inProgressTasks = project.tasks.filter(t => t.status === "in_progress").length;
  const blockedTasks = project.tasks.filter(t => t.status === "blocked").length;

  const progressPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // حساب الوقت المتبقي
  const now = Date.now();
  const daysUntilStart = Math.ceil((project.startDate - now) / (1000 * 60 * 60 * 24));
  const daysUntilEnd = Math.ceil((project.endDate - now) / (1000 * 60 * 60 * 24));

  return {
    totalTasks,
    completedTasks,
    pendingTasks,
    inProgressTasks,
    blockedTasks,
    progressPercentage,
    daysUntilStart,
    daysUntilEnd,
    isUpcoming: daysUntilStart > 0,
    isOngoing: daysUntilStart <= 0 && daysUntilEnd > 0,
    isPast: daysUntilEnd <= 0,
  };
}
