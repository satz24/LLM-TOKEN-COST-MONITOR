import { pgTable, text, serial, integer, boolean, timestamp, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// We are using in-memory storage as requested, but we define the shape here for consistency
// and to satisfy the template requirements.

export const stats = pgTable("stats", {
  id: serial("id").primaryKey(),
  totalTokens: integer("total_tokens").default(0),
  totalCost: real("total_cost").default(0),
  requestCount: integer("request_count").default(0),
});

export const insertStatsSchema = createInsertSchema(stats);
export type Stats = typeof stats.$inferSelect;
export type InsertStats = z.infer<typeof insertStatsSchema>;

// Request/Response schemas for the logic
export const analyzeRequestSchema = z.object({
  text: z.string().min(1, "Text is required"),
});

export const analyzeResponseSchema = z.object({
  tokens: z.number(),
  cost: z.number(),
  totalTokens: z.number(),
  totalCost: z.number(),
  requestCount: z.number(),
  budgetExceeded: z.boolean(),
  budgetLimit: z.number(),
});

export type AnalyzeRequest = z.infer<typeof analyzeRequestSchema>;
export type AnalyzeResponse = z.infer<typeof analyzeResponseSchema>;
