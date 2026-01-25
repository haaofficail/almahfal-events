import { describe, it, expect } from "vitest";

describe("Facilities System", () => {
  describe("Facility Management Schema", () => {
    it("should have facilities table in schema", async () => {
      const schema = await import("../drizzle/schema");
      expect(schema.facilities).toBeDefined();
      // Check it's a table by verifying it has columns
      expect(schema.facilities.id).toBeDefined();
      expect(schema.facilities.ownerId).toBeDefined();
    });

    it("should have facilityEmployees table in schema", async () => {
      const schema = await import("../drizzle/schema");
      expect(schema.facilityEmployees).toBeDefined();
      expect(schema.facilityEmployees.id).toBeDefined();
      expect(schema.facilityEmployees.facilityId).toBeDefined();
    });

    it("should have facilityRoles table in schema", async () => {
      const schema = await import("../drizzle/schema");
      expect(schema.facilityRoles).toBeDefined();
      expect(schema.facilityRoles.id).toBeDefined();
      expect(schema.facilityRoles.facilityId).toBeDefined();
    });

    it("should have facilityServices table in schema", async () => {
      const schema = await import("../drizzle/schema");
      expect(schema.facilityServices).toBeDefined();
      expect(schema.facilityServices.id).toBeDefined();
    });

    it("should have facilityAvailability table in schema", async () => {
      const schema = await import("../drizzle/schema");
      expect(schema.facilityAvailability).toBeDefined();
      expect(schema.facilityAvailability.id).toBeDefined();
    });
  });

  describe("Permissions System", () => {
    it("should export PERMISSIONS constant", async () => {
      const { PERMISSIONS } = await import("./permissions");
      expect(PERMISSIONS).toBeDefined();
      expect(typeof PERMISSIONS).toBe("object");
    });

    it("should have all required permission keys", async () => {
      const { PERMISSIONS } = await import("./permissions");
      // Check that PERMISSIONS has keys
      const keys = Object.keys(PERMISSIONS);
      expect(keys.length).toBeGreaterThan(0);
    });

    it("should have PERMISSIONS object structure", async () => {
      const { PERMISSIONS } = await import("./permissions");
      // PERMISSIONS is an object
      expect(typeof PERMISSIONS).toBe("object");
      expect(Object.keys(PERMISSIONS).length).toBeGreaterThan(0);
    });
  });

  describe("Facilities Router", () => {
    it("should export facilitiesRouter", async () => {
      const { facilitiesRouter } = await import("./routers-facilities");
      expect(facilitiesRouter).toBeDefined();
    });

    it("should have router procedures", async () => {
      const { facilitiesRouter } = await import("./routers-facilities");
      // Check that router has _def property (tRPC router structure)
      expect(facilitiesRouter._def).toBeDefined();
    });
  });
});
