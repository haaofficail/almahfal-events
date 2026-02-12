import { adminProcedure } from "./_core/procedures";
import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";
/**
 * ═══════════════════════════════════════════════════════════════
 * 📱 WhatsApp Router — إجراءات واتساب المؤسسية
 * ═══════════════════════════════════════════════════════════════
 */

import { z } from "zod";
import { router, protectedProcedure } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import { getDb } from "./db";
import {
  whatsappAccounts, whatsappMessages, whatsappTemplates,
  whatsappNotificationSettings, whatsappCampaigns,
  whatsappContacts, whatsappContactGroups,
} from "../drizzle/schema";
import { eq, and, desc, asc, sql, count } from "drizzle-orm";
import {
  sendWhatsappMessage, renderTemplate,
  TEMPLATE_VARIABLES, SYSTEM_TEMPLATES,
  getGreenApiAccountState, getGreenApiQRCode,
  rebootGreenApiInstance, logoutGreenApiInstance,
  sendTestMessage, validateGreenApiCredentials,
} from "./whatsapp-service";

// Admin-only middleware
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") throw new TRPCError({ code: "FORBIDDEN", message: "صلاحيات الأدمن مطلوبة" });
  return next({ ctx });
});

export const whatsappRouter = router({
  // ══════════════════════════════════════════════════════════════
  // 📊 لوحة التحكم
  // ══════════════════════════════════════════════════════════════
  dashboard: adminProcedure.query(async () => {
    const db = (await getDb())!;
    const [accountsCount] = await db.select({ count: count() }).from(whatsappAccounts);
    const [activeAccounts] = await db.select({ count: count() }).from(whatsappAccounts).where(eq(whatsappAccounts.status, "active"));
    const [messagesCount] = await db.select({ count: count() }).from(whatsappMessages);
    const [sentMessages] = await db.select({ count: count() }).from(whatsappMessages).where(eq(whatsappMessages.status, "sent"));
    const [failedMessages] = await db.select({ count: count() }).from(whatsappMessages).where(eq(whatsappMessages.status, "failed"));
    const [templatesCount] = await db.select({ count: count() }).from(whatsappTemplates);
    const [campaignsCount] = await db.select({ count: count() }).from(whatsappCampaigns);
    const [contactsCount] = await db.select({ count: count() }).from(whatsappContacts);
    const recentMessages = await db.select().from(whatsappMessages).orderBy(desc(whatsappMessages.createdAt)).limit(10);
    return {
      stats: {
        totalAccounts: accountsCount.count,
        activeAccounts: activeAccounts.count,
        totalMessages: messagesCount.count,
        sentMessages: sentMessages.count,
        failedMessages: failedMessages.count,
        totalTemplates: templatesCount.count,
        totalCampaigns: campaignsCount.count,
        totalContacts: contactsCount.count,
      },
      recentMessages,
    };
  }),

  // ══════════════════════════════════════════════════════════════
  // 🔗 إدارة الحسابات
  // ══════════════════════════════════════════════════════════════
  accounts: router({
    list: adminProcedure.query(async () => {
      const db = (await getDb())!;
      return db.select().from(whatsappAccounts).orderBy(desc(whatsappAccounts.createdAt));
    }),

    getById: adminProcedure
      .input(z.object({ id: zLocalizedNumber() }))
      .query(async ({ input }) => {
        const db = (await getDb())!;
        const [account] = await db.select().from(whatsappAccounts).where(eq(whatsappAccounts.id, input.id));
        if (!account) throw new TRPCError({ code: "NOT_FOUND", message: "الحساب غير موجود" });
        return account;
      }),

    create: adminProcedure
      .input(z.object({
        accountName: z.string().min(1),
        phoneNumber: z.string().min(10),
        countryCode: z.string().optional(),
        provider: z.enum(["whatsapp_cloud", "360dialog", "twilio", "wati", "ultramsg", "green_api", "custom"]),
        facilityId: zLocalizedNumber().optional(),
        apiKey: z.string().optional(),
        apiSecret: z.string().optional(),
        accessToken: z.string().optional(),
        businessAccountId: z.string().optional(),
        phoneNumberId: z.string().optional(),
        instanceId: z.string().optional(),
        apiBaseUrl: z.string().optional(),
        isDefault: z.boolean().optional(),
        dailyLimit: zLocalizedNumber().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const db = (await getDb())!;
        const [result] = await db.insert(whatsappAccounts).values({
          userId: ctx.user.id,
          accountName: input.accountName,
          phoneNumber: input.phoneNumber,
          countryCode: input.countryCode || "+966",
          provider: input.provider,
          facilityId: input.facilityId,
          apiKey: input.apiKey,
          apiSecret: input.apiSecret,
          accessToken: input.accessToken,
          businessAccountId: input.businessAccountId,
          phoneNumberId: input.phoneNumberId,
          instanceId: input.instanceId,
          apiBaseUrl: input.apiBaseUrl,
          status: "pending",
          isDefault: input.isDefault ?? false,
          dailyLimit: input.dailyLimit ?? 1000,
        }).$returningId();
        return { id: result.id, success: true };
      }),

    update: adminProcedure
      .input(z.object({
        id: zLocalizedNumber(),
        accountName: z.string().optional(),
        phoneNumber: z.string().optional(),
        provider: z.enum(["whatsapp_cloud", "360dialog", "twilio", "wati", "ultramsg", "green_api", "custom"]).optional(),
        status: z.enum(["active", "inactive", "pending", "error", "suspended"]).optional(),
        apiKey: z.string().optional(),
        apiSecret: z.string().optional(),
        accessToken: z.string().optional(),
        businessAccountId: z.string().optional(),
        phoneNumberId: z.string().optional(),
        instanceId: z.string().optional(),
        apiBaseUrl: z.string().optional(),
        isDefault: z.boolean().optional(),
        dailyLimit: zLocalizedNumber().optional(),
      }))
      .mutation(async ({ input }) => {
        const db = (await getDb())!;
        const { id, ...data } = input;
        const cleanData: Record<string, any> = {};
        for (const [k, v] of Object.entries(data)) { if (v !== undefined) cleanData[k] = v; }
        await db.update(whatsappAccounts).set(cleanData).where(eq(whatsappAccounts.id, id));
        return { success: true };
      }),

    delete: adminProcedure
      .input(z.object({ id: zLocalizedNumber() }))
      .mutation(async ({ input }) => {
        const db = (await getDb())!;
        await db.delete(whatsappAccounts).where(eq(whatsappAccounts.id, input.id));
        return { success: true };
      }),

    // فحص حالة حساب Green API (مربوط/غير مربوط/محظور)
    getState: adminProcedure
      .input(z.object({ id: zLocalizedNumber() }))
      .query(async ({ input }) => {
        return getGreenApiAccountState(input.id);
      }),
    // جلب رمز QR لربط الحساب
    getQRCode: adminProcedure
      .input(z.object({ id: zLocalizedNumber() }))
      .query(async ({ input }) => {
        return getGreenApiQRCode(input.id);
      }),
    // إرسال رسالة اختبار
    sendTestMessage: adminProcedure
      .input(z.object({ id: zLocalizedNumber(), phone: z.string().min(10) }))
      .mutation(async ({ input }) => {
        return sendTestMessage(input.id, input.phone);
      }),
    // إعادة تشغيل الحساب
    reboot: adminProcedure
      .input(z.object({ id: zLocalizedNumber() }))
      .mutation(async ({ input }) => {
        return rebootGreenApiInstance(input.id);
      }),
    // تسجيل خروج (لإعادة ربط حساب جديد)
    logout: adminProcedure
      .input(z.object({ id: zLocalizedNumber() }))
      .mutation(async ({ input }) => {
        return logoutGreenApiInstance(input.id);
      }),
    // فحص صلاحية بيانات Green API قبل الحفظ
    validateCredentials: adminProcedure
      .input(z.object({
        instanceId: z.string().min(1),
        apiToken: z.string().min(1),
        apiBaseUrl: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        return validateGreenApiCredentials(input.instanceId, input.apiToken, input.apiBaseUrl);
      }),
    // فحص اتصال عام (للتوافق مع الواجهة الحالية)
    testConnection: adminProcedure
      .input(z.object({ id: zLocalizedNumber() }))
      .mutation(async ({ input }) => {
        const result = await getGreenApiAccountState(input.id);
        if (result.success && result.state?.stateInstance === "authorized") {
          return { success: true, message: "تم الاتصال بنجاح - الحساب مربوط" };
        }
        return { success: false, message: result.error || `الحالة: ${result.state?.stateInstance || "غير معروفة"}` };
      }),
  }),

  // ══════════════════════════════════════════════════════════════
  // 📝 القوالب
  // ══════════════════════════════════════════════════════════════
  templates: router({
    list: protectedProcedure
      .input(z.object({
        facilityId: zLocalizedNumber().optional(),
        category: z.string().optional(),
        isSystem: z.boolean().optional(),
      }).optional())
      .query(async ({ input }) => {
        const db = (await getDb())!;
        const conditions: any[] = [];
        if (input?.facilityId) conditions.push(eq(whatsappTemplates.facilityId, input.facilityId));
        if (input?.isSystem !== undefined) conditions.push(eq(whatsappTemplates.isSystem, input.isSystem));
        return conditions.length > 0
          ? await db.select().from(whatsappTemplates).where(and(...conditions)).orderBy(asc(whatsappTemplates.name))
          : await db.select().from(whatsappTemplates).orderBy(asc(whatsappTemplates.name));
      }),

    getById: protectedProcedure
      .input(z.object({ id: zLocalizedNumber() }))
      .query(async ({ input }) => {
        const db = (await getDb())!;
        const [template] = await db.select().from(whatsappTemplates).where(eq(whatsappTemplates.id, input.id));
        if (!template) throw new TRPCError({ code: "NOT_FOUND" });
        return template;
      }),

    create: protectedProcedure
      .input(z.object({
        name: z.string().min(1),
        slug: z.string().min(1),
        category: z.enum([
          "booking_created", "booking_confirmed", "booking_cancelled", "booking_completed",
          "booking_reminder", "payment_received", "payment_reminder",
          "welcome", "follow_up", "promotion", "custom", "review_request",
        ]),
        bodyTemplate: z.string().min(1),
        headerTemplate: z.string().optional(),
        footerTemplate: z.string().optional(),
        facilityId: zLocalizedNumber().optional(),
        isSystem: z.boolean().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const db = (await getDb())!;
        const vars = (input.bodyTemplate.match(/\{\{(\w+)\}\}/g) || []).map(v => v.replace(/\{\{|\}\}/g, ""));
        const [result] = await db.insert(whatsappTemplates).values({
          userId: ctx.user.id,
          name: input.name,
          slug: input.slug,
          category: input.category,
          bodyTemplate: input.bodyTemplate,
          headerTemplate: input.headerTemplate,
          footerTemplate: input.footerTemplate,
          availableVariables: vars.map(k => ({ key: k, label: k })),
          facilityId: input.facilityId,
          isSystem: input.isSystem ?? false,
          isActive: true,
        }).$returningId();
        return { id: result.id, success: true };
      }),

    update: protectedProcedure
      .input(z.object({
        id: zLocalizedNumber(),
        name: z.string().optional(),
        category: z.enum([
          "booking_created", "booking_confirmed", "booking_cancelled", "booking_completed",
          "booking_reminder", "payment_received", "payment_reminder",
          "welcome", "follow_up", "promotion", "custom", "review_request",
        ]).optional(),
        bodyTemplate: z.string().optional(),
        headerTemplate: z.string().optional(),
        footerTemplate: z.string().optional(),
        isActive: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        const db = (await getDb())!;
        const { id, bodyTemplate, ...data } = input;
        const updateData: Record<string, any> = {};
        for (const [k, v] of Object.entries(data)) { if (v !== undefined) updateData[k] = v; }
        if (bodyTemplate) {
          updateData.bodyTemplate = bodyTemplate;
          const vars = (bodyTemplate.match(/\{\{(\w+)\}\}/g) || []).map((v: string) => v.replace(/\{\{|\}\}/g, ""));
          updateData.availableVariables = vars.map((k: string) => ({ key: k, label: k }));
        }
        await db.update(whatsappTemplates).set(updateData).where(eq(whatsappTemplates.id, id));
        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ id: zLocalizedNumber() }))
      .mutation(async ({ input }) => {
        const db = (await getDb())!;
        await db.delete(whatsappTemplates).where(eq(whatsappTemplates.id, input.id));
        return { success: true };
      }),

    getVariables: protectedProcedure.query(() => TEMPLATE_VARIABLES),

    preview: protectedProcedure
      .input(z.object({ bodyTemplate: z.string() }))
      .mutation(({ input }) => {
        const exampleVars: Record<string, string> = {};
        TEMPLATE_VARIABLES.forEach(v => { exampleVars[v.key] = v.example; });
        return { preview: renderTemplate(input.bodyTemplate, exampleVars) };
      }),

    installDefaults: adminProcedure
      .input(z.object({ facilityId: zLocalizedNumber().optional() }).optional())
      .mutation(async ({ input, ctx }) => {
        const db = (await getDb())!;
        let installed = 0;
        for (const tmpl of SYSTEM_TEMPLATES) {
          const vars = (tmpl.bodyTemplate.match(/\{\{(\w+)\}\}/g) || []).map(v => v.replace(/\{\{|\}\}/g, ""));
          const [existing] = await db.select().from(whatsappTemplates).where(eq(whatsappTemplates.slug, tmpl.slug));
          if (!existing) {
            await db.insert(whatsappTemplates).values({
              userId: ctx.user.id,
              name: tmpl.name,
              slug: tmpl.slug,
              category: tmpl.category,
              bodyTemplate: tmpl.bodyTemplate,
              availableVariables: vars.map(k => ({ key: k, label: k })),
              isSystem: true,
              isActive: true,
              facilityId: input?.facilityId,
            });
            installed++;
          }
        }
        return { success: true, installed };
      }),
  }),

  // ══════════════════════════════════════════════════════════════
  // 🔔 إعدادات الإشعارات التلقائية
  // ══════════════════════════════════════════════════════════════
  notificationSettings: router({
    list: protectedProcedure
      .input(z.object({ facilityId: zLocalizedNumber().optional() }).optional())
      .query(async ({ input }) => {
        const db = (await getDb())!;
        const conditions: any[] = [];
        if (input?.facilityId) conditions.push(eq(whatsappNotificationSettings.facilityId, input.facilityId));
        return conditions.length > 0
          ? await db.select().from(whatsappNotificationSettings).where(and(...conditions))
          : await db.select().from(whatsappNotificationSettings);
      }),

    upsert: protectedProcedure
      .input(z.object({
        eventType: z.enum([
          "client_booking_created", "client_booking_confirmed", "client_booking_cancelled",
          "client_booking_completed", "client_booking_reminder", "client_cancellation_rejected",
          "client_multi_booking_confirmed",
          "provider_booking_created", "provider_booking_confirmed", "provider_booking_completed",
          "provider_booking_cancelled", "provider_booking_reminder",
          "admin_booking_created", "admin_booking_confirmed", "admin_booking_completed",
          "admin_booking_cancelled", "admin_cancellation_request",
        ]),
        targetRole: z.enum(["client", "provider", "admin"]),
        isEnabled: z.boolean(),
        templateId: zLocalizedNumber().optional(),
        accountId: zLocalizedNumber().optional(),
        facilityId: zLocalizedNumber().optional(),
        reminderHours: zLocalizedNumber().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const db = (await getDb())!;
        const conditions = [
          eq(whatsappNotificationSettings.eventType, input.eventType),
          eq(whatsappNotificationSettings.targetRole, input.targetRole),
        ];
        if (input.facilityId) conditions.push(eq(whatsappNotificationSettings.facilityId, input.facilityId));
        
        const [existing] = await db.select().from(whatsappNotificationSettings).where(and(...conditions));
        if (existing) {
          await db.update(whatsappNotificationSettings)
            .set({
              isEnabled: input.isEnabled,
              templateId: input.templateId,
              accountId: input.accountId,
              reminderHours: input.reminderHours,
            })
            .where(eq(whatsappNotificationSettings.id, existing.id));
          return { id: existing.id, success: true };
        } else {
          const [result] = await db.insert(whatsappNotificationSettings).values({
            userId: ctx.user.id,
            eventType: input.eventType,
            targetRole: input.targetRole,
            isEnabled: input.isEnabled,
            templateId: input.templateId,
            accountId: input.accountId,
            facilityId: input.facilityId,
            reminderHours: input.reminderHours,
          }).$returningId();
          return { id: result.id, success: true };
        }
      }),
  }),

  // ══════════════════════════════════════════════════════════════
  // 📢 الحملات
  // ══════════════════════════════════════════════════════════════
  campaigns: router({
    list: protectedProcedure
      .input(z.object({ facilityId: zLocalizedNumber().optional() }).optional())
      .query(async ({ input }) => {
        const db = (await getDb())!;
        const conditions: any[] = [];
        if (input?.facilityId) conditions.push(eq(whatsappCampaigns.facilityId, input.facilityId));
        return conditions.length > 0
          ? await db.select().from(whatsappCampaigns).where(and(...conditions)).orderBy(desc(whatsappCampaigns.createdAt))
          : await db.select().from(whatsappCampaigns).orderBy(desc(whatsappCampaigns.createdAt));
      }),

    create: protectedProcedure
      .input(z.object({
        name: z.string().min(1),
        messageBody: z.string().min(1),
        templateId: zLocalizedNumber().optional(),
        accountId: zLocalizedNumber().optional(),
        facilityId: zLocalizedNumber().optional(),
        targetAudience: z.enum(["all", "customers", "vendors", "custom", "group"]).optional(),
        targetGroupId: zLocalizedNumber().optional(),
        targetFilters: z.any().optional(),
        scheduledAt: z.date().optional(),
        attachmentUrl: z.string().optional(),
        attachmentType: z.enum(["image", "video", "document", "audio"]).optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const db = (await getDb())!;
        const [result] = await db.insert(whatsappCampaigns).values({
          userId: ctx.user.id,
          name: input.name,
          messageBody: input.messageBody,
          templateId: input.templateId,
          accountId: input.accountId,
          facilityId: input.facilityId,
          targetAudience: input.targetAudience || "all",
          targetGroupId: input.targetGroupId,
          targetFilters: input.targetFilters,
          scheduledAt: input.scheduledAt,
          attachmentUrl: input.attachmentUrl,
          attachmentType: input.attachmentType,
          status: input.scheduledAt ? "scheduled" : "draft",
        }).$returningId();
        return { id: result.id, success: true };
      }),

    send: protectedProcedure
      .input(z.object({ id: zLocalizedNumber() }))
      .mutation(async ({ input, ctx }) => {
        const db = (await getDb())!;
        const [campaign] = await db.select().from(whatsappCampaigns).where(eq(whatsappCampaigns.id, input.id));
        if (!campaign) throw new TRPCError({ code: "NOT_FOUND" });
        
        await db.update(whatsappCampaigns)
          .set({ status: "sending" })
          .where(eq(whatsappCampaigns.id, input.id));
        
        // جلب جهات الاتصال حسب الفئة المستهدفة
        let contacts: { phone: string; firstName: string | null }[] = [];
        if (campaign.targetGroupId) {
          contacts = await db.select({ phone: whatsappContacts.phone, firstName: whatsappContacts.firstName })
            .from(whatsappContacts)
            .where(eq(whatsappContacts.groupId, campaign.targetGroupId));
        } else {
          contacts = await db.select({ phone: whatsappContacts.phone, firstName: whatsappContacts.firstName })
            .from(whatsappContacts)
            .where(campaign.facilityId ? eq(whatsappContacts.facilityId, campaign.facilityId) : sql`1=1`);
        }
        
        let sent = 0, failed = 0;
        for (const contact of contacts) {
          const result = await sendWhatsappMessage({
            accountId: campaign.accountId || 0,
            recipientPhone: contact.phone,
            recipientName: contact.firstName || undefined,
            messageBody: campaign.messageBody,
            templateId: campaign.templateId || undefined,
            campaignId: campaign.id,
            context: "campaign",
            senderUserId: ctx.user.id,
          });
          if (result.success) sent++; else failed++;
        }
        
        await db.update(whatsappCampaigns)
          .set({
            status: "sent",
            sentAt: new Date(),
            completedAt: new Date(),
            sentCount: sent,
            failedCount: failed,
            totalRecipients: contacts.length,
          })
          .where(eq(whatsappCampaigns.id, input.id));
        
        return { success: true, sent, failed };
      }),

    delete: protectedProcedure
      .input(z.object({ id: zLocalizedNumber() }))
      .mutation(async ({ input }) => {
        const db = (await getDb())!;
        await db.delete(whatsappCampaigns).where(eq(whatsappCampaigns.id, input.id));
        return { success: true };
      }),
  }),

  // ══════════════════════════════════════════════════════════════
  // 👥 جهات الاتصال
  // ══════════════════════════════════════════════════════════════
  contacts: router({
    list: protectedProcedure
      .input(z.object({
        facilityId: zLocalizedNumber().optional(),
        groupId: zLocalizedNumber().optional(),
        search: z.string().optional(),
        limit: zLocalizedNumber().optional(),
        offset: zLocalizedNumber().optional(),
      }).optional())
      .query(async ({ input }) => {
        const db = (await getDb())!;
        const conditions: any[] = [];
        if (input?.facilityId) conditions.push(eq(whatsappContacts.facilityId, input.facilityId));
        if (input?.groupId) conditions.push(eq(whatsappContacts.groupId, input.groupId));
        if (input?.search) {
          conditions.push(sql`(${whatsappContacts.firstName} LIKE ${'%' + input.search + '%'} OR ${whatsappContacts.lastName} LIKE ${'%' + input.search + '%'} OR ${whatsappContacts.phone} LIKE ${'%' + input.search + '%'})`);
        }
        const query = conditions.length > 0
          ? db.select().from(whatsappContacts).where(and(...conditions))
          : db.select().from(whatsappContacts);
        return query.orderBy(asc(whatsappContacts.firstName)).limit(input?.limit || 50).offset(input?.offset || 0);
      }),

    create: protectedProcedure
      .input(z.object({
        phone: z.string().min(10),
        firstName: z.string().optional(),
        lastName: z.string().optional(),
        whatsappName: z.string().optional(),
        facilityId: zLocalizedNumber().optional(),
        groupId: zLocalizedNumber().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const db = (await getDb())!;
        const [result] = await db.insert(whatsappContacts).values({
          userId: ctx.user.id,
          phone: input.phone,
          firstName: input.firstName,
          lastName: input.lastName,
          whatsappName: input.whatsappName,
          facilityId: input.facilityId,
          groupId: input.groupId,
        }).$returningId();
        return { id: result.id, success: true };
      }),

    bulkCreate: protectedProcedure
      .input(z.object({
        contacts: z.array(z.object({
          phone: z.string(),
          firstName: z.string().optional(),
          lastName: z.string().optional(),
        })),
        facilityId: zLocalizedNumber().optional(),
        groupId: zLocalizedNumber().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const db = (await getDb())!;
        let created = 0;
        for (const contact of input.contacts) {
          try {
            await db.insert(whatsappContacts).values({
              userId: ctx.user.id,
              phone: contact.phone,
              firstName: contact.firstName,
              lastName: contact.lastName,
              facilityId: input.facilityId,
              groupId: input.groupId,
            });
            created++;
          } catch { /* skip duplicates */ }
        }
        return { success: true, created };
      }),

    delete: protectedProcedure
      .input(z.object({ id: zLocalizedNumber() }))
      .mutation(async ({ input }) => {
        const db = (await getDb())!;
        await db.delete(whatsappContacts).where(eq(whatsappContacts.id, input.id));
        return { success: true };
      }),
  }),

  // ══════════════════════════════════════════════════════════════
  // 📁 مجموعات جهات الاتصال
  // ══════════════════════════════════════════════════════════════
  contactGroups: router({
    list: protectedProcedure
      .input(z.object({ facilityId: zLocalizedNumber().optional() }).optional())
      .query(async ({ input }) => {
        const db = (await getDb())!;
        const conditions: any[] = [];
        if (input?.facilityId) conditions.push(eq(whatsappContactGroups.facilityId, input.facilityId));
        return conditions.length > 0
          ? await db.select().from(whatsappContactGroups).where(and(...conditions))
          : await db.select().from(whatsappContactGroups);
      }),

    create: protectedProcedure
      .input(z.object({
        name: z.string().min(1),
        description: z.string().optional(),
        color: z.string().optional(),
        facilityId: zLocalizedNumber().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const db = (await getDb())!;
        const [result] = await db.insert(whatsappContactGroups).values({
          userId: ctx.user.id,
          name: input.name,
          description: input.description,
          color: input.color,
          facilityId: input.facilityId,
        }).$returningId();
        return { id: result.id, success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ id: zLocalizedNumber() }))
      .mutation(async ({ input }) => {
        const db = (await getDb())!;
        await db.delete(whatsappContactGroups).where(eq(whatsappContactGroups.id, input.id));
        return { success: true };
      }),
  }),

  // ══════════════════════════════════════════════════════════════
  // 📋 سجل الرسائل
  // ══════════════════════════════════════════════════════════════
  messages: router({
    list: protectedProcedure
      .input(z.object({
        accountId: zLocalizedNumber().optional(),
        status: z.enum(["queued", "sent", "delivered", "read", "failed", "rejected"]).optional(),
        context: z.enum(["manual", "auto_notification", "campaign", "reminder", "system"]).optional(),
        search: z.string().optional(),
        limit: zLocalizedNumber().optional(),
        offset: zLocalizedNumber().optional(),
      }).optional())
      .query(async ({ input }) => {
        const db = (await getDb())!;
        const conditions: any[] = [];
        if (input?.accountId) conditions.push(eq(whatsappMessages.accountId, input.accountId));
        if (input?.status) conditions.push(eq(whatsappMessages.status, input.status));
        if (input?.context) conditions.push(eq(whatsappMessages.context, input.context));
        if (input?.search) {
          conditions.push(sql`(${whatsappMessages.recipientPhone} LIKE ${'%' + input.search + '%'} OR ${whatsappMessages.recipientName} LIKE ${'%' + input.search + '%'})`);
        }
        const query = conditions.length > 0
          ? db.select().from(whatsappMessages).where(and(...conditions))
          : db.select().from(whatsappMessages);
        return query.orderBy(desc(whatsappMessages.createdAt)).limit(input?.limit || 50).offset(input?.offset || 0);
      }),

    stats: protectedProcedure
      .input(z.object({ accountId: zLocalizedNumber().optional() }).optional())
      .query(async ({ input }) => {
        const db = (await getDb())!;
        const conditions: any[] = [];
        if (input?.accountId) conditions.push(eq(whatsappMessages.accountId, input.accountId));
        const baseQuery = conditions.length > 0
          ? db.select({ status: whatsappMessages.status, count: count() }).from(whatsappMessages).where(and(...conditions))
          : db.select({ status: whatsappMessages.status, count: count() }).from(whatsappMessages);
        return baseQuery.groupBy(whatsappMessages.status);
      }),
  }),

  // ══════════════════════════════════════════════════════════════
  // 📤 إرسال رسالة مباشرة
  // ══════════════════════════════════════════════════════════════
  sendMessage: protectedProcedure
    .input(z.object({
      accountId: zLocalizedNumber(),
      recipientPhone: z.string().min(10),
      recipientName: z.string().optional(),
      messageBody: z.string().min(1),
      templateId: zLocalizedNumber().optional(),
      bookingId: zLocalizedNumber().optional(),
      mediaUrl: z.string().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      return sendWhatsappMessage({
        ...input,
        context: "manual",
        senderUserId: ctx.user.id,
      });
    }),

  // ══════════════════════════════════════════════════════════════
  // 🔗 حسابات المورد في نسق
  // ══════════════════════════════════════════════════════════════
  vendorAccounts: router({
    list: protectedProcedure
      .input(z.object({ facilityId: zLocalizedNumber() }))
      .query(async ({ input }) => {
        const db = (await getDb())!;
        return db.select().from(whatsappAccounts)
          .where(eq(whatsappAccounts.facilityId, input.facilityId))
          .orderBy(desc(whatsappAccounts.createdAt));
      }),

    create: protectedProcedure
      .input(z.object({
        accountName: z.string().min(1),
        phoneNumber: z.string().min(10),
        countryCode: z.string().optional(),
        provider: z.enum(["whatsapp_cloud", "360dialog", "twilio", "wati", "ultramsg", "green_api", "custom"]),
        facilityId: zLocalizedNumber(),
        apiKey: z.string().optional(),
        apiSecret: z.string().optional(),
        accessToken: z.string().optional(),
        businessAccountId: z.string().optional(),
        phoneNumberId: z.string().optional(),
        instanceId: z.string().optional(),
        apiBaseUrl: z.string().optional(),
        isDefault: z.boolean().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const db = (await getDb())!;
        const [result] = await db.insert(whatsappAccounts).values({
          userId: ctx.user.id,
          accountName: input.accountName,
          phoneNumber: input.phoneNumber,
          countryCode: input.countryCode || "+966",
          provider: input.provider,
          facilityId: input.facilityId,
          apiKey: input.apiKey,
          apiSecret: input.apiSecret,
          accessToken: input.accessToken,
          businessAccountId: input.businessAccountId,
          phoneNumberId: input.phoneNumberId,
          instanceId: input.instanceId,
          apiBaseUrl: input.apiBaseUrl,
          status: "pending",
          isDefault: input.isDefault ?? false,
          dailyLimit: 500,
        }).$returningId();
        return { id: result.id, success: true };
      }),

    update: protectedProcedure
      .input(z.object({
        id: zLocalizedNumber(),
        accountName: z.string().optional(),
        status: z.enum(["active", "inactive"]).optional(),
        apiKey: z.string().optional(),
        apiSecret: z.string().optional(),
        accessToken: z.string().optional(),
        instanceId: z.string().optional(),
        apiBaseUrl: z.string().optional(),
        isDefault: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        const db = (await getDb())!;
        const { id, ...data } = input;
        const cleanData: Record<string, any> = {};
        for (const [k, v] of Object.entries(data)) { if (v !== undefined) cleanData[k] = v; }
        await db.update(whatsappAccounts).set(cleanData).where(eq(whatsappAccounts.id, id));
        return { success: true };
      }),

    disconnect: protectedProcedure
      .input(z.object({ id: zLocalizedNumber() }))
      .mutation(async ({ input }) => {
        const db = (await getDb())!;
        await db.update(whatsappAccounts)
          .set({ status: "inactive", accessToken: null, apiKey: null })
          .where(eq(whatsappAccounts.id, input.id));
        return { success: true };
      }),

    sync: protectedProcedure
      .input(z.object({ id: zLocalizedNumber() }))
      .mutation(async ({ input }) => {
        const db = (await getDb())!;
        await db.update(whatsappAccounts)
          .set({ lastSyncAt: new Date() })
          .where(eq(whatsappAccounts.id, input.id));
        return { success: true };
      }),

    // فحص حالة حساب Green API للمنشأة
    getState: protectedProcedure
      .input(z.object({ id: zLocalizedNumber() }))
      .query(async ({ input }) => {
        return getGreenApiAccountState(input.id);
      }),
    // جلب رمز QR لربط حساب المنشأة
    getQRCode: protectedProcedure
      .input(z.object({ id: zLocalizedNumber() }))
      .query(async ({ input }) => {
        return getGreenApiQRCode(input.id);
      }),
    // إرسال رسالة اختبار للمنشأة
    sendTestMessage: protectedProcedure
      .input(z.object({ id: zLocalizedNumber(), phone: z.string().min(10) }))
      .mutation(async ({ input }) => {
        return sendTestMessage(input.id, input.phone);
      }),
    // إعادة تشغيل حساب المنشأة
    reboot: protectedProcedure
      .input(z.object({ id: zLocalizedNumber() }))
      .mutation(async ({ input }) => {
        return rebootGreenApiInstance(input.id);
      }),
    // تسجيل خروج حساب المنشأة
    logout: protectedProcedure
      .input(z.object({ id: zLocalizedNumber() }))
      .mutation(async ({ input }) => {
        return logoutGreenApiInstance(input.id);
      }),
    // فحص صلاحية بيانات Green API للمنشأة
    validateCredentials: protectedProcedure
      .input(z.object({
        instanceId: z.string().min(1),
        apiToken: z.string().min(1),
        apiBaseUrl: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        return validateGreenApiCredentials(input.instanceId, input.apiToken, input.apiBaseUrl);
      }),
  }),
});
