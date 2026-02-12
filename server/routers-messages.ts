import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";
/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * نظام المحادثات - Messages Router
 * محادثات كاملة بين العملاء والموردين
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { getDb } from "./db";
import { conversations, messages, users, facilities } from "../drizzle/schema";
import { eq, and, desc, sql, asc } from "drizzle-orm";

export const messagesRouter = router({
  /**
   * إنشاء محادثة جديدة أو الحصول على محادثة موجودة
   */
  getOrCreateConversation: protectedProcedure
    .input(z.object({
      vendorId: zLocalizedNumber(),
      serviceId: zLocalizedNumber().optional(),
      bookingId: zLocalizedNumber().optional(),
      subject: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("قاعدة البيانات غير متاحة");
      
      const customerId = ctx.user.id;
      
      // البحث عن محادثة موجودة
      const existingConversation = await db
        .select()
        .from(conversations)
        .where(
          and(
            eq(conversations.customerId, customerId),
            eq(conversations.vendorId, input.vendorId)
          )
        )
        .limit(1);
      
      if (existingConversation.length > 0) {
        return existingConversation[0];
      }
      
      // إنشاء محادثة جديدة
      const [newConversation] = await db
        .insert(conversations)
        .values({
          customerId,
          vendorId: input.vendorId,
          serviceId: input.serviceId,
          bookingId: input.bookingId,
          subject: input.subject || "محادثة جديدة",
          lastMessageAt: new Date(),
        })
        .$returningId();
      
      const [created] = await db
        .select()
        .from(conversations)
        .where(eq(conversations.id, newConversation.id));
      
      return created;
    }),

  /**
   * جلب محادثات العميل
   */
  getCustomerConversations: protectedProcedure
    .query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("قاعدة البيانات غير متاحة");
      
      const customerId = ctx.user.id;
      
      const result = await db
        .select({
          conversation: conversations,
          vendor: {
            id: users.id,
            name: users.name,
            avatar: users.avatar,
          },
        })
        .from(conversations)
        .leftJoin(users, eq(conversations.vendorId, users.id))
        .where(eq(conversations.customerId, customerId))
        .orderBy(desc(conversations.lastMessageAt));
      
      const conversationsWithLastMessage = await Promise.all(
        result.map(async (item: { conversation: typeof conversations.$inferSelect; vendor: { id: number | null; name: string | null; avatar: string | null } | null }) => {
          const [lastMessage] = await db
            .select()
            .from(messages)
            .where(eq(messages.conversationId, item.conversation.id))
            .orderBy(desc(messages.createdAt))
            .limit(1);
          
          return {
            ...item.conversation,
            vendor: item.vendor,
            lastMessage: lastMessage || null,
          };
        })
      );
      
      return conversationsWithLastMessage;
    }),

  /**
   * جلب محادثات المورد
   */
  getVendorConversations: protectedProcedure
    .query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("قاعدة البيانات غير متاحة");
      
      const vendorId = ctx.user.id;
      
      const result = await db
        .select({
          conversation: conversations,
          customer: {
            id: users.id,
            name: users.name,
            avatar: users.avatar,
            phone: users.phone,
          },
        })
        .from(conversations)
        .leftJoin(users, eq(conversations.customerId, users.id))
        .where(eq(conversations.vendorId, vendorId))
        .orderBy(desc(conversations.lastMessageAt));
      
      const conversationsWithLastMessage = await Promise.all(
        result.map(async (item: { conversation: typeof conversations.$inferSelect; customer: { id: number | null; name: string | null; avatar: string | null; phone: string | null } | null }) => {
          const [lastMessage] = await db
            .select()
            .from(messages)
            .where(eq(messages.conversationId, item.conversation.id))
            .orderBy(desc(messages.createdAt))
            .limit(1);
          
          return {
            ...item.conversation,
            customer: item.customer,
            lastMessage: lastMessage || null,
          };
        })
      );
      
      return conversationsWithLastMessage;
    }),

  /**
   * جلب رسائل محادثة معينة
   */
  getMessages: protectedProcedure
    .input(z.object({
      conversationId: zLocalizedNumber(),
      limit: zLocalizedNumber().default(50),
    }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("قاعدة البيانات غير متاحة");
      
      const userId = ctx.user.id;
      
      const [conversation] = await db
        .select()
        .from(conversations)
        .where(eq(conversations.id, input.conversationId));
      
      if (!conversation) {
        throw new Error("المحادثة غير موجودة");
      }
      
      if (conversation.customerId !== userId && conversation.vendorId !== userId) {
        throw new Error("غير مصرح لك بالوصول لهذه المحادثة");
      }
      
      const msgs = await db
        .select()
        .from(messages)
        .where(
          and(
            eq(messages.conversationId, input.conversationId),
            eq(messages.isDeleted, false)
          )
        )
        .orderBy(asc(messages.createdAt))
        .limit(input.limit);
      
      return msgs;
    }),

  /**
   * إرسال رسالة جديدة
   */
  sendMessage: protectedProcedure
    .input(z.object({
      conversationId: zLocalizedNumber(),
      content: z.string().min(1),
      messageType: z.enum(["text", "image", "file"]).default("text"),
      fileUrl: z.string().optional(),
      fileName: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("قاعدة البيانات غير متاحة");
      
      const senderId = ctx.user.id;
      
      const [conversation] = await db
        .select()
        .from(conversations)
        .where(eq(conversations.id, input.conversationId));
      
      if (!conversation) {
        throw new Error("المحادثة غير موجودة");
      }
      
      if (conversation.customerId !== senderId && conversation.vendorId !== senderId) {
        throw new Error("غير مصرح لك بالوصول لهذه المحادثة");
      }
      
      const senderType = conversation.customerId === senderId ? "customer" : "vendor";
      
      const [newMessage] = await db
        .insert(messages)
        .values({
          conversationId: input.conversationId,
          senderId,
          senderType,
          content: input.content,
          messageType: input.messageType,
          fileUrl: input.fileUrl,
          fileName: input.fileName,
          isRead: false,
          isDeleted: false,
        })
        .$returningId();
      
      // تحديث المحادثة
      if (senderType === "customer") {
        await db
          .update(conversations)
          .set({
            lastMessageAt: new Date(),
            vendorUnreadCount: sql`${conversations.vendorUnreadCount} + 1`,
          })
          .where(eq(conversations.id, input.conversationId));
      } else {
        await db
          .update(conversations)
          .set({
            lastMessageAt: new Date(),
            customerUnreadCount: sql`${conversations.customerUnreadCount} + 1`,
          })
          .where(eq(conversations.id, input.conversationId));
      }
      
      const [created] = await db
        .select()
        .from(messages)
        .where(eq(messages.id, newMessage.id));
      
      return created;
    }),

  /**
   * تحديث حالة القراءة
   */
  markAsRead: protectedProcedure
    .input(z.object({
      conversationId: zLocalizedNumber(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("قاعدة البيانات غير متاحة");
      
      const userId = ctx.user.id;
      
      const [conversation] = await db
        .select()
        .from(conversations)
        .where(eq(conversations.id, input.conversationId));
      
      if (!conversation) {
        throw new Error("المحادثة غير موجودة");
      }
      
      if (conversation.customerId !== userId && conversation.vendorId !== userId) {
        throw new Error("غير مصرح لك بالوصول لهذه المحادثة");
      }
      
      const isCustomer = conversation.customerId === userId;
      
      await db
        .update(messages)
        .set({
          isRead: true,
          readAt: new Date(),
        })
        .where(
          and(
            eq(messages.conversationId, input.conversationId),
            eq(messages.isRead, false),
            isCustomer 
              ? eq(messages.senderType, "vendor")
              : eq(messages.senderType, "customer")
          )
        );
      
      await db
        .update(conversations)
        .set(isCustomer 
          ? { customerUnreadCount: 0 }
          : { vendorUnreadCount: 0 }
        )
        .where(eq(conversations.id, input.conversationId));
      
      return { success: true };
    }),

  /**
   * جلب عدد الرسائل غير المقروءة
   */
  getUnreadCount: protectedProcedure
    .query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("قاعدة البيانات غير متاحة");
      
      const userId = ctx.user.id;
      const userRole = ctx.user.role;
      
      if (userRole === "provider") {
        const result = await db
          .select({
            total: sql<number>`COALESCE(SUM(${conversations.vendorUnreadCount}), 0)`,
          })
          .from(conversations)
          .where(eq(conversations.vendorId, userId));
        
        return result[0]?.total || 0;
      } else {
        const result = await db
          .select({
            total: sql<number>`COALESCE(SUM(${conversations.customerUnreadCount}), 0)`,
          })
          .from(conversations)
          .where(eq(conversations.customerId, userId));
        
        return result[0]?.total || 0;
      }
    }),

  /**
   * حذف رسالة
   */
  deleteMessage: protectedProcedure
    .input(z.object({
      messageId: zLocalizedNumber(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("قاعدة البيانات غير متاحة");
      
      const userId = ctx.user.id;
      
      const [message] = await db
        .select()
        .from(messages)
        .where(eq(messages.id, input.messageId));
      
      if (!message) {
        throw new Error("الرسالة غير موجودة");
      }
      
      if (message.senderId !== userId) {
        throw new Error("لا يمكنك حذف هذه الرسالة");
      }
      
      await db
        .update(messages)
        .set({ isDeleted: true })
        .where(eq(messages.id, input.messageId));
      
      return { success: true };
    }),

  /**
   * جلب معلومات المحادثة
   */
  getConversationInfo: protectedProcedure
    .input(z.object({
      conversationId: zLocalizedNumber(),
    }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("قاعدة البيانات غير متاحة");
      
      const userId = ctx.user.id;
      
      const [conversation] = await db
        .select()
        .from(conversations)
        .where(eq(conversations.id, input.conversationId));
      
      if (!conversation) {
        throw new Error("المحادثة غير موجودة");
      }
      
      if (conversation.customerId !== userId && conversation.vendorId !== userId) {
        throw new Error("غير مصرح لك بالوصول لهذه المحادثة");
      }
      
      const isCustomer = conversation.customerId === userId;
      const otherUserId = isCustomer ? conversation.vendorId : conversation.customerId;
      
      const [otherUser] = await db
        .select({
          id: users.id,
          name: users.name,
          avatar: users.avatar,
          phone: users.phone,
        })
        .from(users)
        .where(eq(users.id, otherUserId));
      
      let facility = null;
      if (isCustomer) {
        const [f] = await db
          .select()
          .from(facilities)
          .where(eq(facilities.ownerId, conversation.vendorId))
          .limit(1);
        facility = f;
      }
      
      return {
        conversation,
        otherUser,
        facility,
        isCustomer,
      };
    }),
});

export type MessagesRouter = typeof messagesRouter;
