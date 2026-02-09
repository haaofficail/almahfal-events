/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * Diagnostics Router — API لإدارة التشخيص وتحديث todo.md تلقائياً
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { z } from "zod";
import { publicProcedure, router } from "./_core/trpc";
import { promises as fs } from "fs";
import path from "path";

const TODO_PATH = path.join(process.cwd(), "todo.md");

export const diagnosticsRouter = router({
  /**
   * إضافة مهام تلقائية إلى todo.md من العيوب المكتشفة
   */
  addTasksFromIssues: publicProcedure
    .input(
      z.object({
        issues: z.array(
          z.object({
            type: z.enum(["error", "warning", "info"]),
            category: z.string(),
            message: z.string(),
            solution: z.string().optional(),
            page: z.string().optional(),
          })
        ),
      })
    )
    .mutation(async ({ input }) => {
      try {
        // قراءة todo.md الحالي
        let todoContent = "";
        try {
          todoContent = await fs.readFile(TODO_PATH, "utf-8");
        } catch (error) {
          // إذا لم يكن الملف موجوداً، سننشئه
          todoContent = "# TODO\n\n";
        }

        // إنشاء قسم جديد للمهام المولدة تلقائياً
        const timestamp = new Date().toISOString().split("T")[0];
        let newSection = `\n---\n\n## 🤖 مهام مولدة تلقائياً من PageStatusBanner - ${timestamp}\n\n`;

        // تجميع المهام حسب الصفحة
        const tasksByPage: Record<string, typeof input.issues> = {};
        input.issues.forEach((issue) => {
          const page = issue.page || "عام";
          if (!tasksByPage[page]) {
            tasksByPage[page] = [];
          }
          tasksByPage[page].push(issue);
        });

        // إضافة المهام لكل صفحة
        Object.entries(tasksByPage).forEach(([page, issues]) => {
          newSection += `### ${page}\n\n`;
          issues.forEach((issue) => {
            const priority = issue.type === "error" ? "🔴" : issue.type === "warning" ? "🟡" : "🔵";
            newSection += `- [ ] ${priority} **[${issue.category}]** ${issue.message}\n`;
            if (issue.solution) {
              newSection += `  - **الحل:** ${issue.solution}\n`;
            }
          });
          newSection += `\n`;
        });

        // إضافة القسم الجديد إلى todo.md
        const updatedContent = todoContent + newSection;
        await fs.writeFile(TODO_PATH, updatedContent, "utf-8");

        return {
          success: true,
          tasksAdded: input.issues.length,
          message: `تم إضافة ${input.issues.length} مهمة إلى todo.md`,
        };
      } catch (error) {
        console.error("[Diagnostics] خطأ في إضافة المهام:", error);
        throw new Error("فشل في إضافة المهام إلى todo.md");
      }
    }),

  /**
   * قراءة todo.md
   */
  getTodoContent: publicProcedure.query(async () => {
    try {
      const content = await fs.readFile(TODO_PATH, "utf-8");
      return { content };
    } catch (error) {
      return { content: "# TODO\n\n" };
    }
  }),

  /**
   * تحديث حالة مهمة في todo.md
   */
  updateTaskStatus: publicProcedure
    .input(
      z.object({
        taskText: z.string(),
        completed: z.boolean(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const content = await fs.readFile(TODO_PATH, "utf-8");
        
        // البحث عن المهمة وتحديث حالتها
        const taskPattern = input.completed
          ? `- [ ] ${input.taskText}`
          : `- [x] ${input.taskText}`;
        
        const replacement = input.completed
          ? `- [x] ${input.taskText}`
          : `- [ ] ${input.taskText}`;

        const updatedContent = content.replace(taskPattern, replacement);
        
        if (updatedContent === content) {
          throw new Error("المهمة غير موجودة");
        }

        await fs.writeFile(TODO_PATH, updatedContent, "utf-8");

        return {
          success: true,
          message: "تم تحديث حالة المهمة",
        };
      } catch (error) {
        console.error("[Diagnostics] خطأ في تحديث المهمة:", error);
        throw new Error("فشل في تحديث حالة المهمة");
      }
    }),

  /**
   * إحصائيات todo.md
   */
  getTodoStats: publicProcedure.query(async () => {
    try {
      const content = await fs.readFile(TODO_PATH, "utf-8");
      
      // عد المهام المكتملة وغير المكتملة
      const completedTasks = (content.match(/- \[x\]/g) || []).length;
      const incompleteTasks = (content.match(/- \[ \]/g) || []).length;
      const totalTasks = completedTasks + incompleteTasks;
      const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

      return {
        completedTasks,
        incompleteTasks,
        totalTasks,
        completionRate,
      };
    } catch (error) {
      return {
        completedTasks: 0,
        incompleteTasks: 0,
        totalTasks: 0,
        completionRate: 0,
      };
    }
  }),
});
