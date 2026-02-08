import { z } from "zod";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { storagePut } from "./storage";
import { TRPCError } from "@trpc/server";

export const uploadRouter = router({
  // رفع ملف إلى S3
  uploadFile: protectedProcedure
    .input(z.object({
      file: z.string(), // Base64 encoded file
      filename: z.string(),
      contentType: z.string(),
    }))
    .mutation(async ({ input }) => {
      try {
        // تحويل Base64 إلى Buffer
        const base64Data = input.file.replace(/^data:.+;base64,/, "");
        const buffer = Buffer.from(base64Data, "base64");

        // رفع إلى S3
        const { url } = await storagePut(
          `documents/${Date.now()}-${input.filename}`,
          buffer,
          input.contentType
        );

        return { url };
      } catch (error) {
        console.error("Upload error:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "فشل رفع الملف"
        });
      }
    }),
});
