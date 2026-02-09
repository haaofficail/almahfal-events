import { z } from "zod";
import { router, protectedProcedure, publicProcedure } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import * as flowerDb from "./db-flowers";

// ═══════════════════════════════════════════════════════════════
// نظام محلات الورد — tRPC Router
// ═══════════════════════════════════════════════════════════════

export const flowersRouter = router({

  // ─── مخزون الورد ────────────────────────────────────────────
  inventory: router({
    list: protectedProcedure
      .input(z.object({ facilityId: z.number() }))
      .query(({ input }) => flowerDb.getFlowerInventory(input.facilityId)),

    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(({ input }) => flowerDb.getFlowerById(input.id)),

    add: protectedProcedure
      .input(z.object({
        facilityId: z.number(),
        name: z.string().min(1),
        nameEn: z.string().optional(),
        source: z.string().min(1),
        color: z.string().optional(),
        quantity: z.number().min(0),
        unitCost: z.string(),
        unitPrice: z.string().optional(),
        receivedAt: z.number(),
        shelfLifeHours: z.number().optional(),
        showToCustomer: z.boolean().optional(),
        image: z.string().optional(),
        notes: z.string().optional(),
      }))
      .mutation(({ input }) => flowerDb.createFlower(input)),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        nameEn: z.string().optional(),
        source: z.string().optional(),
        color: z.string().optional(),
        quantity: z.number().optional(),
        unitCost: z.string().optional(),
        unitPrice: z.string().optional(),
        shelfLifeHours: z.number().optional(),
        showToCustomer: z.boolean().optional(),
        status: z.enum(["active", "low_stock", "expired", "archived"]).optional(),
        image: z.string().optional(),
        notes: z.string().optional(),
      }))
      .mutation(({ input }) => {
        const { id, ...data } = input;
        return flowerDb.updateFlower(id, data);
      }),

    toggleActive: protectedProcedure
      .input(z.object({ id: z.number(), status: z.enum(["active", "archived"]) }))
      .mutation(({ input }) => flowerDb.updateFlower(input.id, { status: input.status })),

    archive: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(({ input }) => flowerDb.archiveFlower(input.id)),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(({ input }) => flowerDb.deleteFlowerIfUnsold(input.id)),
  }),

  // ─── الباقات ────────────────────────────────────────────────
  bouquets: router({
    list: protectedProcedure
      .input(z.object({ facilityId: z.number() }))
      .query(({ input }) => flowerDb.getBouquetTemplates(input.facilityId)),

    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(({ input }) => flowerDb.getBouquetById(input.id)),

    published: publicProcedure
      .input(z.object({ facilityId: z.number() }))
      .query(({ input }) => flowerDb.getPublishedBouquets(input.facilityId)),

    dailyOffers: publicProcedure
      .input(z.object({ facilityId: z.number() }))
      .query(({ input }) => flowerDb.getDailyOfferBouquets(input.facilityId)),

    add: protectedProcedure
      .input(z.object({
        facilityId: z.number(),
        name: z.string().min(1),
        description: z.string().optional(),
        image: z.string().optional(),
        size: z.enum(["small", "medium", "large", "xlarge"]).optional(),
        mood: z.string().optional(),
        occasion: z.string().optional(),
        recipe: z.any().optional(),
        basePrice: z.string(),
        costPrice: z.string().optional(),
        isActive: z.boolean().optional(),
        showInServices: z.boolean().optional(),
        allowCustomization: z.boolean().optional(),
        allowVase: z.boolean().optional(),
        suitableForRush: z.boolean().optional(),
        isDailyOffer: z.boolean().optional(),
        status: z.enum(["draft", "published"]).optional(),
        displayOrder: z.number().optional(),
      }))
      .mutation(({ input }) => flowerDb.createBouquet(input)),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        description: z.string().optional(),
        image: z.string().optional(),
        size: z.enum(["small", "medium", "large", "xlarge"]).optional(),
        mood: z.string().optional(),
        occasion: z.string().optional(),
        recipe: z.any().optional(),
        basePrice: z.string().optional(),
        costPrice: z.string().optional(),
        isActive: z.boolean().optional(),
        showInServices: z.boolean().optional(),
        allowCustomization: z.boolean().optional(),
        allowVase: z.boolean().optional(),
        suitableForRush: z.boolean().optional(),
        isDailyOffer: z.boolean().optional(),
        status: z.enum(["draft", "published", "archived"]).optional(),
        displayOrder: z.number().optional(),
      }))
      .mutation(({ input }) => {
        const { id, ...data } = input;
        return flowerDb.updateBouquet(id, data);
      }),

    toggleActive: protectedProcedure
      .input(z.object({ id: z.number(), isActive: z.boolean() }))
      .mutation(({ input }) => flowerDb.updateBouquet(input.id, { isActive: input.isActive })),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(({ input }) => flowerDb.archiveBouquet(input.id)),

    archive: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(({ input }) => flowerDb.archiveBouquet(input.id)),
  }),

  // ─── الفازات ────────────────────────────────────────────────
  vases: router({
    list: protectedProcedure
      .input(z.object({ facilityId: z.number() }))
      .query(({ input }) => flowerDb.getVaseTemplates(input.facilityId)),

    available: publicProcedure
      .input(z.object({ facilityId: z.number() }))
      .query(({ input }) => flowerDb.getAvailableVases(input.facilityId)),

    add: protectedProcedure
      .input(z.object({
        facilityId: z.number(),
        capacity: z.enum(["small", "medium", "large"]),
        sourceType: z.enum(["shop", "supplier"]).optional(),
        price: z.string(),
        quantity: z.number().optional(),
        isAvailableToday: z.boolean().optional(),
        substitutePolicy: z.enum(["refund", "upgrade", "none"]).optional(),
      }))
      .mutation(({ input }) => flowerDb.createVase(input)),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        capacity: z.enum(["small", "medium", "large"]).optional(),
        sourceType: z.enum(["shop", "supplier"]).optional(),
        price: z.string().optional(),
        quantity: z.number().optional(),
        isAvailableToday: z.boolean().optional(),
        isActive: z.boolean().optional(),
        substitutePolicy: z.enum(["refund", "upgrade", "none"]).optional(),
      }))
      .mutation(({ input }) => {
        const { id, ...data } = input;
        return flowerDb.updateVase(id, data);
      }),

    toggleAvailability: protectedProcedure
      .input(z.object({ id: z.number(), isAvailableToday: z.boolean() }))
      .mutation(({ input }) => flowerDb.updateVase(input.id, { isAvailableToday: input.isAvailableToday })),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(({ input }) => flowerDb.archiveVase(input.id)),

    archive: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(({ input }) => flowerDb.archiveVase(input.id)),
  }),

  // ─── الهدايا ────────────────────────────────────────────────
  gifts: router({
    list: protectedProcedure
      .input(z.object({ facilityId: z.number() }))
      .query(({ input }) => flowerDb.getGiftAddons(input.facilityId)),

    available: publicProcedure
      .input(z.object({ facilityId: z.number() }))
      .query(({ input }) => flowerDb.getAvailableGiftAddons(input.facilityId)),

    add: protectedProcedure
      .input(z.object({
        facilityId: z.number(),
        name: z.string().min(1),
        description: z.string().optional(),
        image: z.string().optional(),
        price: z.string(),
        quantity: z.number().optional(),
        isAvailableToday: z.boolean().optional(),
        hideWhenOutOfStock: z.boolean().optional(),
        displayOrder: z.number().optional(),
      }))
      .mutation(({ input }) => flowerDb.createGiftAddon(input)),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        description: z.string().optional(),
        image: z.string().optional(),
        price: z.string().optional(),
        quantity: z.number().optional(),
        isAvailableToday: z.boolean().optional(),
        isActive: z.boolean().optional(),
        hideWhenOutOfStock: z.boolean().optional(),
        displayOrder: z.number().optional(),
      }))
      .mutation(({ input }) => {
        const { id, ...data } = input;
        return flowerDb.updateGiftAddon(id, data);
      }),

    toggleAvailability: protectedProcedure
      .input(z.object({ id: z.number(), isAvailableToday: z.boolean() }))
      .mutation(({ input }) => flowerDb.updateGiftAddon(input.id, { isAvailableToday: input.isAvailableToday })),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(({ input }) => flowerDb.archiveGiftAddon(input.id)),

    archive: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(({ input }) => flowerDb.archiveGiftAddon(input.id)),
  }),

  // ─── الهدايا (alias قديم) ──────────────────────────────────
  giftAddons: router({
    list: protectedProcedure
      .input(z.object({ facilityId: z.number() }))
      .query(({ input }) => flowerDb.getGiftAddons(input.facilityId)),

    available: publicProcedure
      .input(z.object({ facilityId: z.number() }))
      .query(({ input }) => flowerDb.getAvailableGiftAddons(input.facilityId)),
  }),

  // ─── الباقات الموسمية ──────────────────────────────────────
  seasonal: router({
    list: protectedProcedure
      .input(z.object({ facilityId: z.number() }))
      .query(({ input }) => flowerDb.getSeasonalPackages(input.facilityId)),

    active: publicProcedure
      .input(z.object({ facilityId: z.number() }))
      .query(({ input }) => flowerDb.getActiveSeasonalPackages(input.facilityId)),

    add: protectedProcedure
      .input(z.object({
        facilityId: z.number(),
        name: z.string().min(1),
        description: z.string().optional(),
        image: z.string().optional(),
        components: z.any().optional(),
        price: z.string(),
        startDate: z.number().optional(),
        endDate: z.number().optional(),
        isActive: z.boolean().optional(),
        status: z.enum(["draft", "published"]).optional(),
      }))
      .mutation(({ input }) => flowerDb.createSeasonalPackage(input)),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        description: z.string().optional(),
        image: z.string().optional(),
        components: z.any().optional(),
        price: z.string().optional(),
        startDate: z.number().optional(),
        endDate: z.number().optional(),
        isActive: z.boolean().optional(),
        status: z.enum(["draft", "published", "archived"]).optional(),
      }))
      .mutation(({ input }) => {
        const { id, ...data } = input;
        return flowerDb.updateSeasonalPackage(id, data);
      }),

    toggleActive: protectedProcedure
      .input(z.object({ id: z.number(), isActive: z.boolean() }))
      .mutation(({ input }) => flowerDb.updateSeasonalPackage(input.id, { isActive: input.isActive })),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(({ input }) => flowerDb.archiveSeasonalPackage(input.id)),

    archive: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(({ input }) => flowerDb.archiveSeasonalPackage(input.id)),
  }),

  // ─── مناطق التوصيل ─────────────────────────────────────────
  delivery: router({
    list: protectedProcedure
      .input(z.object({ facilityId: z.number() }))
      .query(({ input }) => flowerDb.getDeliveryZones(input.facilityId)),

    active: publicProcedure
      .input(z.object({ facilityId: z.number() }))
      .query(({ input }) => flowerDb.getActiveDeliveryZones(input.facilityId)),

    add: protectedProcedure
      .input(z.object({
        facilityId: z.number(),
        zoneName: z.string().min(1),
        zoneType: z.enum(["near", "medium", "far"]),
        price: z.string(),
        estimatedMinutes: z.number().optional(),
        allowVase: z.boolean().optional(),
        allowCustomization: z.boolean().optional(),
        maxWeight: z.string().optional(),
      }))
      .mutation(({ input }) => flowerDb.createDeliveryZone(input)),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        zoneName: z.string().optional(),
        zoneType: z.enum(["near", "medium", "far"]).optional(),
        price: z.string().optional(),
        estimatedMinutes: z.number().optional(),
        allowVase: z.boolean().optional(),
        allowCustomization: z.boolean().optional(),
        maxWeight: z.string().optional(),
        isActive: z.boolean().optional(),
      }))
      .mutation(({ input }) => {
        const { id, ...data } = input;
        return flowerDb.updateDeliveryZone(id, data);
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(({ input }) => flowerDb.deleteDeliveryZone(input.id)),
  }),

  // ─── كروت الإهداء ──────────────────────────────────────────
  giftCards: router({
    list: protectedProcedure
      .input(z.object({ facilityId: z.number() }))
      .query(({ input }) => flowerDb.getFlowerGiftCards(input.facilityId)),

    add: protectedProcedure
      .input(z.object({
        facilityId: z.number(),
        cardType: z.enum(["general", "custom_image", "text_only"]).optional(),
        templateName: z.string().optional(),
        defaultMessage: z.string().optional(),
        backgroundImage: z.string().optional(),
        allowCustomImage: z.boolean().optional(),
        allowCustomMessage: z.boolean().optional(),
        isPrintReady: z.boolean().optional(),
      }))
      .mutation(({ input }) => flowerDb.createFlowerGiftCard(input)),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        cardType: z.enum(["general", "custom_image", "text_only"]).optional(),
        templateName: z.string().optional(),
        defaultMessage: z.string().optional(),
        backgroundImage: z.string().optional(),
        allowCustomImage: z.boolean().optional(),
        allowCustomMessage: z.boolean().optional(),
        isPrintReady: z.boolean().optional(),
        isActive: z.boolean().optional(),
      }))
      .mutation(({ input }) => {
        const { id, ...data } = input;
        return flowerDb.updateFlowerGiftCard(id, data);
      }),

    toggleActive: protectedProcedure
      .input(z.object({ id: z.number(), isActive: z.boolean() }))
      .mutation(({ input }) => flowerDb.updateFlowerGiftCard(input.id, { isActive: input.isActive })),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(({ input }) => flowerDb.archiveFlowerGiftCard(input.id)),

    archive: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(({ input }) => flowerDb.archiveFlowerGiftCard(input.id)),
  }),

  // ─── أوقات الدوام (schedule alias) ─────────────────────────
  schedule: router({
    get: protectedProcedure
      .input(z.object({ facilityId: z.number() }))
      .query(({ input }) => flowerDb.getBusinessHours(input.facilityId)),

    save: protectedProcedure
      .input(z.object({
        facilityId: z.number(),
        hours: z.array(z.object({
          facilityId: z.number(),
          dayOfWeek: z.number().min(0).max(6),
          isOpen: z.boolean(),
          openTime: z.string().optional(),
          closeTime: z.string().optional(),
          acceptFutureOrders: z.boolean().optional(),
        })),
      }))
      .mutation(({ input }) => flowerDb.upsertBusinessHours(input.facilityId, input.hours)),
  }),

  // ─── أوقات الدوام (businessHours alias) ────────────────────
  businessHours: router({
    list: protectedProcedure
      .input(z.object({ facilityId: z.number() }))
      .query(({ input }) => flowerDb.getBusinessHours(input.facilityId)),

    save: protectedProcedure
      .input(z.object({
        facilityId: z.number(),
        hours: z.array(z.object({
          facilityId: z.number(),
          dayOfWeek: z.number().min(0).max(6),
          isOpen: z.boolean(),
          openTime: z.string().optional(),
          closeTime: z.string().optional(),
          acceptFutureOrders: z.boolean().optional(),
        })),
      }))
      .mutation(({ input }) => flowerDb.upsertBusinessHours(input.facilityId, input.hours)),
  }),

  // ─── قواعد المحل ───────────────────────────────────────────
  rules: router({
    get: protectedProcedure
      .input(z.object({ facilityId: z.number() }))
      .query(({ input }) => flowerDb.getShopRules(input.facilityId)),

    save: protectedProcedure
      .input(z.object({
        facilityId: z.number(),
        rushModeEnabled: z.boolean().optional(),
        rushHideGifts: z.boolean().optional(),
        rushHideCustomization: z.boolean().optional(),
        rushOnlyQuickBouquets: z.boolean().optional(),
        dailyOfferEnabled: z.boolean().optional(),
        dailyOfferAutoGenerate: z.boolean().optional(),
        dailyOfferMaxQuantity: z.number().optional(),
        dailyOfferDiscountPercent: z.number().optional(),
        showFlowerDetails: z.boolean().optional(),
        allowCustomBouquet: z.boolean().optional(),
        maxCustomOptions: z.number().optional(),
      }))
      .mutation(({ input }) => {
        const { facilityId, ...data } = input;
        return flowerDb.upsertShopRules(facilityId, data);
      }),

    update: protectedProcedure
      .input(z.object({
        facilityId: z.number(),
        rushModeEnabled: z.boolean().optional(),
        rushHideGifts: z.boolean().optional(),
        rushHideCustomization: z.boolean().optional(),
        rushOnlyQuickBouquets: z.boolean().optional(),
        dailyOfferEnabled: z.boolean().optional(),
        dailyOfferAutoGenerate: z.boolean().optional(),
        dailyOfferMaxQuantity: z.number().optional(),
        dailyOfferDiscountPercent: z.number().optional(),
        showFlowerDetails: z.boolean().optional(),
        allowCustomBouquet: z.boolean().optional(),
        maxCustomOptions: z.number().optional(),
      }))
      .mutation(({ input }) => {
        const { facilityId, ...data } = input;
        return flowerDb.upsertShopRules(facilityId, data);
      }),
  }),

  // ─── الطلبات ───────────────────────────────────────────────
  orders: router({
    list: protectedProcedure
      .input(z.object({
        facilityId: z.number(),
        status: z.string().optional(),
      }))
      .query(({ input }) => flowerDb.getFlowerOrders(input.facilityId, input.status)),

    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(({ input }) => flowerDb.getFlowerOrderById(input.id)),

    myOrders: protectedProcedure
      .query(({ ctx }) => flowerDb.getCustomerFlowerOrders(ctx.user.id)),

    create: protectedProcedure
      .input(z.object({
        facilityId: z.number(),
        orderType: z.enum(["bouquet", "custom", "daily_offer", "seasonal"]).optional(),
        bouquetTemplateId: z.number().optional(),
        vaseTemplateId: z.number().optional(),
        seasonalPackageId: z.number().optional(),
        giftCardId: z.number().optional(),
        selectedAddons: z.any().optional(),
        customBouquetData: z.any().optional(),
        giftMessage: z.string().optional(),
        giftCardImage: z.string().optional(),
        deliveryZoneId: z.number().optional(),
        deliveryAddress: z.string().optional(),
        deliveryPhone: z.string().optional(),
        deliveryNotes: z.string().optional(),
        preferredDeliveryTime: z.number().optional(),
        bouquetPrice: z.string().optional(),
        vasePrice: z.string().optional(),
        addonsPrice: z.string().optional(),
        deliveryPrice: z.string().optional(),
        discountAmount: z.string().optional(),
        totalPrice: z.string(),
      }))
      .mutation(({ input, ctx }) => flowerDb.createFlowerOrder({
        ...input,
        customerId: ctx.user.id,
      })),

    updateStatus: protectedProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(["pending", "confirmed", "preparing", "ready", "out_for_delivery", "delivered", "cancelled"]),
        cancelReason: z.string().optional(),
      }))
      .mutation(({ input }) => flowerDb.updateFlowerOrderStatus(input.id, input.status, input.cancelReason)),
  }),

  // ─── التنبيهات الذكية ──────────────────────────────────────
  alerts: router({
    list: protectedProcedure
      .input(z.object({ facilityId: z.number() }))
      .query(({ input }) => flowerDb.getFlowerAlerts(input.facilityId)),

    check: protectedProcedure
      .input(z.object({ facilityId: z.number() }))
      .mutation(({ input }) => flowerDb.checkFlowerAges(input.facilityId)),

    takeAction: protectedProcedure
      .input(z.object({
        id: z.number(),
        action: z.enum(["none", "daily_offer", "discount", "hidden"]),
      }))
      .mutation(({ input }) => flowerDb.updateAlertAction(input.id, input.action)),

    dismiss: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(({ input }) => flowerDb.dismissAlert(input.id)),
  }),

  // ─── عرض اليوم ─────────────────────────────────────────────
  dailyOffer: router({
    generate: protectedProcedure
      .input(z.object({ facilityId: z.number() }))
      .mutation(({ input }) => flowerDb.generateDailyOffer(input.facilityId)),
  }),

  // ─── إحصائيات ──────────────────────────────────────────────
  stats: router({
    get: protectedProcedure
      .input(z.object({ facilityId: z.number() }))
      .query(({ input }) => flowerDb.getFlowerShopStats(input.facilityId)),
  }),
});
