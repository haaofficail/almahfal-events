import { describe, it, expect } from "vitest";

describe("Tasks System (B2C)", () => {
  describe("Event Templates Schema", () => {
    it("should have eventTemplates table in schema", async () => {
      const schema = await import("../drizzle/schema");
      expect(schema.eventTemplates).toBeDefined();
      expect(schema.eventTemplates.id).toBeDefined();
    });

    it("should have templateTasks table in schema", async () => {
      const schema = await import("../drizzle/schema");
      expect(schema.templateTasks).toBeDefined();
      expect(schema.templateTasks.id).toBeDefined();
      expect(schema.templateTasks.templateId).toBeDefined();
    });
  });

  describe("Client Events Schema", () => {
    it("should have clientEvents table in schema", async () => {
      const schema = await import("../drizzle/schema");
      expect(schema.clientEvents).toBeDefined();
      expect(schema.clientEvents.id).toBeDefined();
      expect(schema.clientEvents.userId).toBeDefined();
    });

    it("should have clientTasks table in schema", async () => {
      const schema = await import("../drizzle/schema");
      expect(schema.clientTasks).toBeDefined();
      expect(schema.clientTasks.id).toBeDefined();
      expect(schema.clientTasks.eventId).toBeDefined();
    });

    it("should have taskInvoices table in schema", async () => {
      const schema = await import("../drizzle/schema");
      expect(schema.taskInvoices).toBeDefined();
      expect(schema.taskInvoices.id).toBeDefined();
      expect(schema.taskInvoices.taskId).toBeDefined();
    });

    it("should have taskReminders table in schema", async () => {
      const schema = await import("../drizzle/schema");
      expect(schema.taskReminders).toBeDefined();
      expect(schema.taskReminders.id).toBeDefined();
      expect(schema.taskReminders.taskId).toBeDefined();
    });
  });

  describe("Tasks Router", () => {
    it("should export tasksRouter", async () => {
      const { tasksRouter } = await import("./routers-tasks");
      expect(tasksRouter).toBeDefined();
    });

    it("should have router procedures", async () => {
      const { tasksRouter } = await import("./routers-tasks");
      expect(tasksRouter._def).toBeDefined();
    });
  });

  describe("Task Execution Types", () => {
    it("should support all execution types in clientTasks schema", async () => {
      const schema = await import("../drizzle/schema");
      // Check that clientTasks has executionType column
      expect(schema.clientTasks.executionType).toBeDefined();
    });

    it("should have external vendor fields in clientTasks", async () => {
      const schema = await import("../drizzle/schema");
      expect(schema.clientTasks.externalVendorName).toBeDefined();
      expect(schema.clientTasks.externalVendorPhone).toBeDefined();
    });
  });
});
