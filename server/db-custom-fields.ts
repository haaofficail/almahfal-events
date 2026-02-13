import { eq, and, desc, or, isNull } from "drizzle-orm";
import { getDb, isMemoryDb } from "./db";
import { customFields, customFieldAnswers, InsertCustomField, InsertCustomFieldAnswer } from "../drizzle/schema";

/**
 * Get all custom fields for a service
 */
export async function getServiceCustomFields(serviceId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .select()
    .from(customFields)
    .where(
      and(
        eq(customFields.serviceId, serviceId),
        eq(customFields.isEnabled, true)
      )
    )
    .orderBy(customFields.displayOrder, customFields.id);
}

/**
 * Get all custom fields for a facility
 */
export async function getFacilityCustomFields(facilityId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .select()
    .from(customFields)
    .where(eq(customFields.facilityId, facilityId))
    .orderBy(customFields.displayOrder, customFields.id);
}

/**
 * Get custom fields by scope (booking, event, service)
 */
export async function getCustomFieldsByScope(
  scope: 'booking' | 'event' | 'service',
  serviceId?: number,
  facilityId?: number
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const conditions = [eq(customFields.scope, scope), eq(customFields.isEnabled, true)];
  
  if (serviceId) {
    conditions.push(
      or(
        eq(customFields.serviceId, serviceId),
        and(isNull(customFields.serviceId), eq(customFields.facilityId, facilityId || 0))
      )!
    );
  } else if (facilityId) {
    conditions.push(eq(customFields.facilityId, facilityId));
  }

  return await db
    .select()
    .from(customFields)
    .where(and(...conditions))
    .orderBy(customFields.displayOrder, customFields.id);
}

/**
 * Get custom field by ID
 */
export async function getCustomFieldById(fieldId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const [field] = await db
    .select()
    .from(customFields)
    .where(eq(customFields.id, fieldId))
    .limit(1);

  return field;
}

/**
 * Create a new custom field
 */
export async function createCustomField(data: InsertCustomField) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.insert(customFields).values(data);
}

/**
 * Update a custom field
 */
export async function updateCustomField(fieldId: number, data: Partial<InsertCustomField>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .update(customFields)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(customFields.id, fieldId));
}

/**
 * Delete a custom field
 */
export async function deleteCustomField(fieldId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .delete(customFields)
    .where(eq(customFields.id, fieldId));
}

/**
 * Reorder custom fields
 */
export async function reorderCustomFields(fieldOrders: Array<{ id: number; displayOrder: number }>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  for (const order of fieldOrders) {
    await db
      .update(customFields)
      .set({ displayOrder: order.displayOrder })
      .where(eq(customFields.id, order.id));
  }
}

/**
 * Get answers for a booking
 */
export async function getBookingFieldAnswers(bookingId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  if (isMemoryDb(db)) {
    const answersTable = (db as any).tables.get(customFieldAnswers[Symbol.for("drizzle:Name") as any]) ?? { rows: [] };
    const fieldsTable = (db as any).tables.get(customFields[Symbol.for("drizzle:Name") as any]) ?? { rows: [] };
    return answersTable.rows
      .filter((row: any) => row.bookingId === bookingId || row.booking_id === bookingId)
      .map((row: any) => {
        const field = fieldsTable.rows.find((f: any) => f.id === row.fieldId || f.id === row.field_id);
        return {
          ...row,
          fieldLabel: field?.label,
          fieldLabelEn: field?.labelEn,
          fieldType: field?.fieldType,
          isPriced: field?.isPriced,
        };
      });
  }

  return await db
    .select({
      id: customFieldAnswers.id,
      fieldId: customFieldAnswers.fieldId,
      bookingId: customFieldAnswers.bookingId,
      textValue: customFieldAnswers.textValue,
      numberValue: customFieldAnswers.numberValue,
      dateValue: customFieldAnswers.dateValue,
      selectedOptions: customFieldAnswers.selectedOptions,
      locationValue: customFieldAnswers.locationValue,
      fileUrl: customFieldAnswers.fileUrl,
      fileName: customFieldAnswers.fileName,
      calculatedPrice: customFieldAnswers.calculatedPrice,
      createdAt: customFieldAnswers.createdAt,
      // Field info
      fieldLabel: customFields.label,
      fieldLabelEn: customFields.labelEn,
      fieldType: customFields.fieldType,
      isPriced: customFields.isPriced,
    })
    .from(customFieldAnswers)
    .innerJoin(customFields, eq(customFieldAnswers.fieldId, customFields.id))
    .where(eq(customFieldAnswers.bookingId, bookingId));
}

/**
 * Save field answers for a booking
 */
export async function saveBookingFieldAnswers(
  bookingId: number,
  userId: number,
  answers: Array<{
    fieldId: number;
    textValue?: string;
    numberValue?: number;
    dateValue?: Date;
    selectedOptions?: string[];
    locationValue?: { lat: number; lng: number; address: string };
    fileUrl?: string;
    fileName?: string;
  }>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const answerData = await Promise.all(
    answers.map(async (answer) => {
      const field = await getCustomFieldById(answer.fieldId);
      if (!field) {
        throw new Error(`Custom field ${answer.fieldId} not found`);
      }

      // Calculate price if field is priced
      let calculatedPrice: string | null = null;
      if (field.isPriced && field.price) {
        const price = Number(field.price);
        if (field.pricingType === 'per_unit' && answer.numberValue) {
          calculatedPrice = (price * answer.numberValue).toFixed(2);
        } else {
          calculatedPrice = price.toFixed(2);
        }
      }

      return {
        fieldId: answer.fieldId,
        bookingId,
        userId,
        textValue: answer.textValue || null,
        numberValue: answer.numberValue?.toString() || null,
        dateValue: answer.dateValue || null,
        selectedOptions: answer.selectedOptions ? JSON.stringify(answer.selectedOptions) : null,
        locationValue: answer.locationValue ? JSON.stringify(answer.locationValue) : null,
        fileUrl: answer.fileUrl || null,
        fileName: answer.fileName || null,
        calculatedPrice,
      };
    })
  );

  return await db.insert(customFieldAnswers).values(answerData);
}

/**
 * Calculate total price for priced custom fields
 */
export async function calculateCustomFieldsTotal(
  answers: Array<{
    fieldId: number;
    numberValue?: number;
  }>
) {
  let total = 0;

  for (const answer of answers) {
    const field = await getCustomFieldById(answer.fieldId);
    if (field && field.isPriced && field.price) {
      const price = Number(field.price);
      if (field.pricingType === 'per_unit' && answer.numberValue) {
        total += price * answer.numberValue;
      } else {
        total += price;
      }
    }
  }

  return total;
}

/**
 * Validate required fields are answered
 */
export async function validateRequiredFields(
  serviceId: number,
  facilityId: number,
  scope: 'booking' | 'event' | 'service',
  answers: Array<{ fieldId: number; value: any }>
): Promise<{ valid: boolean; missingFields: string[] }> {
  const fields = await getCustomFieldsByScope(scope, serviceId, facilityId);
  const requiredFields = fields.filter(f => f.isRequired);
  const answeredFieldIds = new Set(answers.map(a => a.fieldId));
  
  const missingFields: string[] = [];
  
  for (const field of requiredFields) {
    if (!answeredFieldIds.has(field.id)) {
      missingFields.push(field.label);
    } else {
      const answer = answers.find(a => a.fieldId === field.id);
      if (!answer?.value || (Array.isArray(answer.value) && answer.value.length === 0)) {
        missingFields.push(field.label);
      }
    }
  }
  
  return {
    valid: missingFields.length === 0,
    missingFields,
  };
}

/**
 * Get field options parsed from JSON
 */
export function parseFieldOptions(optionsJson: string | null): string[] {
  if (!optionsJson) return [];
  try {
    return JSON.parse(optionsJson);
  } catch {
    return [];
  }
}

/**
 * Format answer for display
 */
export function formatAnswerForDisplay(
  fieldType: string,
  answer: {
    textValue?: string | null;
    numberValue?: string | null;
    dateValue?: Date | null;
    selectedOptions?: string | null;
    locationValue?: string | null;
    fileUrl?: string | null;
    fileName?: string | null;
  }
): string {
  switch (fieldType) {
    case 'text':
      return answer.textValue || '-';
    case 'number':
      return answer.numberValue || '-';
    case 'date':
      return answer.dateValue ? new Date(answer.dateValue).toLocaleDateString('ar-SA') : '-';
    case 'dropdown':
      return answer.selectedOptions ? JSON.parse(answer.selectedOptions)[0] || '-' : '-';
    case 'multi_select':
      return answer.selectedOptions ? JSON.parse(answer.selectedOptions).join('، ') : '-';
    case 'location':
      if (answer.locationValue) {
        const loc = JSON.parse(answer.locationValue);
        return loc.address || `${loc.lat}, ${loc.lng}`;
      }
      return '-';
    case 'image':
    case 'file':
      return answer.fileName || answer.fileUrl || '-';
    default:
      return '-';
  }
}
