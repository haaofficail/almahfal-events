import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";
/**
 * Diagnostics Router
 * API endpoints for PageStatusBanner to update todo.md
 */

import { z } from "zod";
import { publicProcedure, router } from "./_core/trpc";
import * as fs from "fs/promises";
import * as path from "path";

const issueSchema = z.object({
  type: z.string(),
  count: zLocalizedNumber(),
  description: z.string(),
  solution: z.string().optional(),
});

const addToTodoInputSchema = z.object({
  pagePath: z.string(),
  issues: z.array(issueSchema),
});

export const diagnosticsRouter = router({
  addToTodo: publicProcedure
    .input(addToTodoInputSchema)
    .mutation(async ({ input }) => {
      try {
        const todoPath = path.join(process.cwd(), "todo.md");
        const timestamp = new Date().toISOString().split("T")[0];

        // Read existing todo.md
        let todoContent = "";
        try {
          todoContent = await fs.readFile(todoPath, "utf-8");
        } catch (error) {
          todoContent = "# TODO\n\n";
        }

        // Create new section
        const newSection = [
          "",
          "---",
          "",
          "## Auto-detected Issues - " + input.pagePath,
          "",
          "**Date:** " + timestamp,
          "**Source:** PageStatusBanner",
          "",
        ].join("\n");

        const issuesList = input.issues
          .map((issue) => {
            let line = "- [ ] **" + issue.type + "** (" + issue.count + "): " + issue.description;
            if (issue.solution) {
              line += "\n  - Solution: " + issue.solution;
            }
            return line;
          })
          .join("\n");

        // Append to todo.md
        const updatedContent = todoContent + newSection + issuesList + "\n";
        await fs.writeFile(todoPath, updatedContent, "utf-8");

        return {
          success: true,
          message: "Issues added to todo.md successfully",
        };
      } catch (error) {
        console.error("[diagnosticsRouter] Error adding to todo:", error);
        return {
          success: false,
          message: "Failed to add issues to todo.md",
        };
      }
    }),
});
