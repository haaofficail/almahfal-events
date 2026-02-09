/**
 * Diagnostics Router - API لنظام التشخيص
 * 
 * يوفر endpoints لـ PageStatusBanner لتحديث todo.md
 */

import { router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { promises as fs } from "fs";
import path from "path";

export const diagnosticsRouter = router({
  /**
   * إضافة مشاكل مكتشفة إلى todo.md
   */
  addToTodo: protectedProcedure
    .input(
      z.object({
        pagePath: z.string(),
        issues: z.array(
          z.object({
            type: z.string(),
            count: z.number(),
            description: z.string(),
            solution: z.string().optional(),
          })
        ),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const todoPath = path.join(process.cwd(), "todo.md");
        const timestamp = new Date().toISOString().split("T")[0];

        // قراءة todo.md الحالي
        let todoContent = "";
        try {
          todoContent = await fs.readFile(todoPath, "utf-8");
        } catch (error) {
          // إذا لم يكن موجوداً، إنشاء ملف جديد
          todoContent = "# TODO\n\n";
        }

        // إنشاء قسم جديد للمشاكل المكتشفة
        const newSection = "\n---\n\n## 🔍 مشاكل مكتشفة تلقائياً - " + input.pagePath + "\n\n**التاريخ:** " + timestamp + "\n**المصدر:** PageStatusBanner\n\n";

        const issuesList = input.issues
          .map((issue) => {
            let line = "- [ ] **" + issue.type + "** (" + issue.count + "): " + issue.description;
            if (issue.solution) {
              line += "\n  - **الحل المقترح:** " + issue.solution;
            }
            return line;
          })
          .join("\n");

        const fullSection = newSection + issuesList + "\n";

        // إضافة القسم الجديد في نهاية الملف
        const updatedContent = todoContent + fullSection;

        // كتابة الملف المحدث
        await fs.writeFile(todoPath, updatedContent, "utf-8");

        return {
          success: true,
          message: "تم إضافة " + input.issues.length + " مشكلة إلى todo.md",
        };
      } catch (error) {
        console.error("Error adding to todo.md:", error);
        return {
          success: false,
          message: "فشل في إضافة المشاكل إلى todo.md",
        };
      }
    }),
});
