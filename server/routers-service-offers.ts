import { z } from "zod";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { vendorOrAdminOrgProcedure } from "./_core/procedures";
import { hasPermission } from "./_core/rbac";
import { assertServiceInOrg } from "./_core/orgGuards";
import { getDb } from "./db";
import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";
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
        minPrice: zLocalizedNumber().optional(),
        maxPrice: zLocalizedNumber().optional(),
        minRating: zLocalizedNumber().optional(),
        isActive: z.boolean().optional(),
        sortBy: z.enum(['price_asc', 'price_desc', 'rating_desc', 'reviews_desc', 'newest']).optional(),
        limit: zLocalizedNumber().optional(),
        offset: zLocalizedNumber().optional(),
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
    .input(z.object({ offerId: zLocalizedNumber() }))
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
        budget: zLocalizedNumber().optional(),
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
        serviceId: zLocalizedNumber(),
        facilityId: zLocalizedNumber(),
        title: z.string().min(5, "العنوان يجب أن يكون 5 أحرف على الأقل"),
        description: z.string().optional(),
        originalPrice: z.string().optional(),
        offerPrice: z.string(),
        discountPercentage: zLocalizedNumber().optional(),
        eventTypes: z.array(z.string()).optional(),
        minGuests: zLocalizedNumber().optional(),
        maxGuests: zLocalizedNumber().optional(),
        durationHours: zLocalizedNumber().optional(),
        includes: z.array(z.string()).optional(),
        terms: z.string().optional(),
        isActive: z.boolean().optional(),
        isFeatured: z.boolean().optional(),
        validFrom: z.date().optional(),
        validUntil: z.date().optional(),
        maxBookings: zLocalizedNumber().optional(),
        saleType: z.enum(['inside_mahfal', 'outside_mahfal']).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      
      const offerId = await createServiceOffer(input);

      return { success: true, offerId };
    }),

  /**
   * Update service offer (protected - vendors only)
   */
  updateOffer: protectedProcedure
    .input(
      z.object({
        offerId: zLocalizedNumber(),
        facilityId: zLocalizedNumber(),
        title: z.string().min(5).optional(),
        description: z.string().optional(),
        originalPrice: z.string().optional(),
        offerPrice: z.string().optional(),
        discountPercentage: zLocalizedNumber().optional(),
        eventTypes: z.array(z.string()).optional(),
        minGuests: zLocalizedNumber().optional(),
        maxGuests: zLocalizedNumber().optional(),
        durationHours: zLocalizedNumber().optional(),
        includes: z.array(z.string()).optional(),
        terms: z.string().optional(),
        isActive: z.boolean().optional(),
        isFeatured: z.boolean().optional(),
        validFrom: z.date().optional(),
        validUntil: z.date().optional(),
        maxBookings: zLocalizedNumber().optional(),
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
    .input(z.object({ offerId: zLocalizedNumber(), facilityId: zLocalizedNumber() }))
    .mutation(async ({ ctx, input }) => {
      await deleteServiceOffer(input.offerId, input.facilityId);
      return { success: true };
    }),

  /**
   * Get offers for a specific facility (public)
   */
  getFacilityOffers: publicProcedure
    .input(z.object({ facilityId: zLocalizedNumber() }))
    .query(async ({ input }) => {
      return await getFacilityOffers(input.facilityId);
    }),
});
