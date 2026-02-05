import { z } from "zod";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import {
  getServiceOffers,
  getServiceOfferById,
  matchOffersForTask,
  createServiceOffer,
  updateServiceOffer,
  deleteServiceOffer,
  getFacilityOffers,
  incrementOfferViewCount
} from "./db";

/**
 * Service Offers Router
 * Handles all marketplace offer operations with neutral, fair display
 */
export const serviceOffersRouter = router({
  /**
   * Get all service offers (public)
   * With advanced filtering and sorting options
   */
  getOffers: publicProcedure
    .input(
      z.object({
        category: z.string().optional(),
        eventType: z.string().optional(),
        minPrice: z.number().optional(),
        maxPrice: z.number().optional(),
        minRating: z.number().optional(),
        isActive: z.boolean().optional(),
        sortBy: z.enum(['price_asc', 'price_desc', 'rating_desc', 'reviews_desc', 'newest']).optional(),
        limit: z.number().optional(),
        offset: z.number().optional(),
      })
    )
    .query(async ({ input }) => {
      return await getServiceOffers(input);
    }),

  /**
   * Get offer details by ID (public)
   * Increments view count automatically
   */
  getOfferById: publicProcedure
    .input(z.object({ offerId: z.number() }))
    .query(async ({ input }) => {
      const offer = await getServiceOfferById(input.offerId);
      
      if (offer) {
        // Increment view count asynchronously
        incrementOfferViewCount(input.offerId).catch(err => 
          console.error('Failed to increment view count:', err)
        );
      }
      
      return offer;
    }),

  /**
   * Match offers for a specific task (protected)
   * Smart matching based on category, event type, budget, rating
   */
  matchOffersForTask: protectedProcedure
    .input(
      z.object({
        eventType: z.string().optional(),
        budget: z.number().optional(),
        eventDate: z.date().optional(),
      })
    )
    .query(async ({ input }) => {
      return await matchOffersForTask(input);
    }),

  /**
   * Create new service offer (protected - vendors only)
   */
  createOffer: protectedProcedure
    .input(
      z.object({
        serviceId: z.number(),
        facilityId: z.number(),
        title: z.string().min(5, "العنوان يجب أن يكون 5 أحرف على الأقل"),
        description: z.string().optional(),
        originalPrice: z.string().optional(),
        offerPrice: z.string(),
        discountPercentage: z.number().optional(),
        eventTypes: z.array(z.string()).optional(),
        minGuests: z.number().optional(),
        maxGuests: z.number().optional(),
        durationHours: z.number().optional(),
        includes: z.array(z.string()).optional(),
        terms: z.string().optional(),
        isActive: z.boolean().optional(),
        isFeatured: z.boolean().optional(),
        validFrom: z.date().optional(),
        validUntil: z.date().optional(),
        maxBookings: z.number().optional(),
        saleType: z.enum(['inside_mahfal', 'outside_mahfal']).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Verify user is a provider
      if (ctx.user.role !== 'provider') {
        throw new Error("فقط مقدمي الخدمات يمكنهم إنشاء عروض");
      }

      const offerId = await createServiceOffer(input);

      return { success: true, offerId };
    }),

  /**
   * Update service offer (protected - vendors only)
   */
  updateOffer: protectedProcedure
    .input(
      z.object({
        offerId: z.number(),
        facilityId: z.number(),
        title: z.string().min(5).optional(),
        description: z.string().optional(),
        originalPrice: z.string().optional(),
        offerPrice: z.string().optional(),
        discountPercentage: z.number().optional(),
        eventTypes: z.array(z.string()).optional(),
        minGuests: z.number().optional(),
        maxGuests: z.number().optional(),
        durationHours: z.number().optional(),
        includes: z.array(z.string()).optional(),
        terms: z.string().optional(),
        isActive: z.boolean().optional(),
        isFeatured: z.boolean().optional(),
        validFrom: z.date().optional(),
        validUntil: z.date().optional(),
        maxBookings: z.number().optional(),
        saleType: z.enum(['inside_mahfal', 'outside_mahfal']).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { offerId, facilityId, ...updates } = input;

      await updateServiceOffer(offerId, facilityId, updates);

      return { success: true };
    }),

  /**
   * Delete service offer (protected - vendors only)
   */
  deleteOffer: protectedProcedure
    .input(z.object({ offerId: z.number(), facilityId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      await deleteServiceOffer(input.offerId, input.facilityId);
      return { success: true };
    }),

  /**
   * Get offers for a specific facility (public)
   */
  getFacilityOffers: publicProcedure
    .input(z.object({ facilityId: z.number() }))
    .query(async ({ input }) => {
      return await getFacilityOffers(input.facilityId);
    }),
});
