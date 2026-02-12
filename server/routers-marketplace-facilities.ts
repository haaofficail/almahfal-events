import { z } from "zod";
import { publicProcedure, router } from "./_core/trpc";
import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";
import {
  getMarketplaceFacilities,
  getMarketplaceFacilityById,
  getMarketplaceFacilityBySlug,
  getFeaturedFacilities,
  getFacilityReviews,
} from "./db";
import { calculateDistance, sortByDistance } from "./geoUtils";

export const marketplaceFacilitiesRouter = router({
  /**
   * Get all facilities for marketplace (public)
   */
  list: publicProcedure
    .input(
      z.object({
        categoryId: zLocalizedNumber().optional(),
        city: z.string().optional(),
        region: z.string().optional(),
        search: z.string().optional(),
        minRating: zLocalizedNumber().optional(),
        isVerified: z.boolean().optional(),
        isFeatured: z.boolean().optional(),
        // معلومات الموقع الجغرافي للمستخدم
        userLatitude: zLocalizedNumber().optional(),
        userLongitude: zLocalizedNumber().optional(),
        sortByDistance: z.boolean().default(false),
        maxDistance: zLocalizedNumber().optional(), // بالكيلومترات
        limit: zLocalizedNumber().default(12),
        offset: zLocalizedNumber().default(0),
      })
    )
    .query(async ({ input }) => {
      let facilities = await getMarketplaceFacilities(input);

      // إضافة المسافة لكل منشأة
      if (input.userLatitude && input.userLongitude) {
        facilities = facilities.map((facility) => ({
          ...facility,
          distance: calculateDistance(
            input.userLatitude!,
            input.userLongitude!,
            facility.latitude,
            facility.longitude
          ),
        }));

        // فلترة حسب المسافة القصوى
        if (input.maxDistance) {
          facilities = facilities.filter(
            (f) => (f as any).distance !== null && (f as any).distance <= input.maxDistance!
          );
        }

        // ترتيب حسب المسافة
        if (input.sortByDistance) {
          facilities = sortByDistance(
            facilities,
            input.userLatitude,
            input.userLongitude,
            (f) => f.latitude,
            (f) => f.longitude
          );
        }
      }

      return facilities;
    }),

  /**
   * Get facility by ID (public)
   */
  getById: publicProcedure
    .input(z.object({ id: zLocalizedNumber() }))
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
    .input(z.object({ limit: zLocalizedNumber().default(6) }))
    .query(async ({ input }) => {
      return await getFeaturedFacilities(input.limit);
    }),

  /**
   * Get facility reviews (public)
   */
  reviews: publicProcedure
    .input(
      z.object({
        facilityId: zLocalizedNumber(),
        limit: zLocalizedNumber().default(10),
        offset: zLocalizedNumber().default(0),
      })
    )
    .query(async ({ input }) => {
      return await getFacilityReviews(input.facilityId, input.limit, input.offset);
    }),
});
