import { z } from "zod";
import { publicProcedure, router } from "./_core/trpc";
import {
  getMarketplaceFacilities,
  getMarketplaceFacilityById,
  getMarketplaceFacilityBySlug,
  getFeaturedFacilities,
  getFacilityReviews,
} from "./db";

export const marketplaceFacilitiesRouter = router({
  /**
   * Get all facilities for marketplace (public)
   */
  list: publicProcedure
    .input(
      z.object({
        categoryId: z.number().optional(),
        city: z.string().optional(),
        region: z.string().optional(),
        search: z.string().optional(),
        minRating: z.number().optional(),
        isVerified: z.boolean().optional(),
        isFeatured: z.boolean().optional(),
        limit: z.number().default(12),
        offset: z.number().default(0),
      })
    )
    .query(async ({ input }) => {
      return await getMarketplaceFacilities(input);
    }),

  /**
   * Get facility by ID (public)
   */
  getById: publicProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const facility = await getMarketplaceFacilityById(input.id);
      if (!facility) {
        throw new Error("Facility not found or not available in marketplace");
      }
      return facility;
    }),

  /**
   * Get facility by slug (public)
   */
  getBySlug: publicProcedure
    .input(z.object({ slug: z.string() }))
    .query(async ({ input }) => {
      const facility = await getMarketplaceFacilityBySlug(input.slug);
      if (!facility) {
        throw new Error("Facility not found or not available in marketplace");
      }
      return facility;
    }),

  /**
   * Get featured facilities (public)
   */
  featured: publicProcedure
    .input(z.object({ limit: z.number().default(6) }))
    .query(async ({ input }) => {
      return await getFeaturedFacilities(input.limit);
    }),

  /**
   * Get facility reviews (public)
   */
  reviews: publicProcedure
    .input(
      z.object({
        facilityId: z.number(),
        limit: z.number().default(10),
        offset: z.number().default(0),
      })
    )
    .query(async ({ input }) => {
      return await getFacilityReviews(input.facilityId, input.limit, input.offset);
    }),
});
