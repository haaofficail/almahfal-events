import { getDb } from "./db";
import { categories, serviceTags } from "../drizzle/schema";
import { eq, and, inArray, sql, desc } from "drizzle-orm";

/**
 * Get all active categories ordered by displayOrder
 */
export async function getAllCategories() {
  const db = await getDb();
  if (!db) throw new Error("Database connection failed");
  return await db
    .select()
    .from(categories)
    .where(eq(categories.isActive, true))
    .orderBy(categories.displayOrder, categories.nameAr);
}

/**
 * Get category by ID
 */
export async function getCategoryById(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database connection failed");
  const [category] = await db
    .select()
    .from(categories)
    .where(eq(categories.id, id))
    .limit(1);
  return category;
}

/**
 * Get category by slug
 */
export async function getCategoryBySlug(slug: string) {
  const db = await getDb();
  if (!db) throw new Error("Database connection failed");
  const [category] = await db
    .select()
    .from(categories)
    .where(eq(categories.slug, slug))
    .limit(1);
  return category;
}

/**
 * Create new category
 */
export async function createCategory(data: {
  name: string;
  nameAr: string;
  slug: string;
  description?: string;
  icon?: string;
  image?: string;
  displayOrder?: number;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database connection failed");
  const [result] = await db.insert(categories).values(data);
  return result.insertId;
}

/**
 * Update category
 */
export async function updateCategory(
  id: number,
  data: Partial<{
    name: string;
    nameAr: string;
    slug: string;
    description: string;
    icon: string;
    image: string;
    displayOrder: number;
    isActive: boolean;
  }>
) {
  const db = await getDb();
  if (!db) throw new Error("Database connection failed");
  await db.update(categories).set(data).where(eq(categories.id, id));
}

/**
 * Delete category
 */
export async function deleteCategory(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database connection failed");
  await db.delete(categories).where(eq(categories.id, id));
}

/**
 * Get categories for a service
 */
export async function getServiceCategories(serviceId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database connection failed");
  return await db
    .select({
      id: categories.id,
      name: categories.name,
      nameAr: categories.nameAr,
      slug: categories.slug,
      icon: categories.icon,
    })
    .from(serviceTags)
    .innerJoin(categories, eq(serviceTags.categoryId, categories.id))
    .where(eq(serviceTags.serviceId, serviceId));
}

/**
 * Add category to service
 */
export async function addServiceCategory(serviceId: number, categoryId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database connection failed");
  const [result] = await db.insert(serviceTags).values({
    serviceId,
    categoryId,
  });
  return result.insertId;
}

/**
 * Remove category from service
 */
export async function removeServiceCategory(serviceId: number, categoryId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database connection failed");
  await db
    .delete(serviceTags)
    .where(
      and(
        eq(serviceTags.serviceId, serviceId),
        eq(serviceTags.categoryId, categoryId)
      )
    );
}

/**
 * Set service categories (replace all)
 */
export async function setServiceCategories(
  serviceId: number,
  categoryIds: number[]
) {
  const db = await getDb();
  if (!db) throw new Error("Database connection failed");
  
  // Delete existing tags
  await db.delete(serviceTags).where(eq(serviceTags.serviceId, serviceId));
  
  // Insert new tags
  if (categoryIds.length > 0) {
    await db.insert(serviceTags).values(
      categoryIds.map((categoryId) => ({
        serviceId,
        categoryId,
      }))
    );
  }
}

/**
 * Get services by category
 */
export async function getServicesByCategory(categoryId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database connection failed");
  return await db
    .select({
      serviceId: serviceTags.serviceId,
    })
    .from(serviceTags)
    .where(eq(serviceTags.categoryId, categoryId));
}

/**
 * Get category statistics
 */
export async function getCategoryStats(categoryId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database connection failed");
  
  const [stats] = await db
    .select({
      serviceCount: sql<number>`COUNT(DISTINCT ${serviceTags.serviceId})`,
    })
    .from(serviceTags)
    .where(eq(serviceTags.categoryId, categoryId));
  
  return stats;
}
