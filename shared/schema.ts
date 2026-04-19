import { pgTable, text, serial, integer, boolean, timestamp, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { OPENAI_MODELS } from "./openai";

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
  model: z.enum(OPENAI_MODELS).default("gpt-4o-mini"),
  useLive: z.boolean().default(false),
  maxOutputTokens: z.number().int().min(1).max(1024).default(120),
});

export const analyzeResponseSchema = z.object({
  tokens: z.number(),
  inputTokens: z.number(),
  outputTokens: z.number(),
  cost: z.number(),
  inputCost: z.number(),
  outputCost: z.number(),
  mode: z.enum(["estimated", "live"]),
  totalTokens: z.number(),
  totalCost: z.number(),
  requestCount: z.number(),
  budgetExceeded: z.boolean(),
  budgetLimit: z.number(),
});

export type AnalyzeRequest = z.infer<typeof analyzeRequestSchema>;
export type AnalyzeResponse = z.infer<typeof analyzeResponseSchema>;
