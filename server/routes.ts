import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { getEncoding } from "js-tiktoken";
import {
  estimateInputCost,
  estimateOutputCost,
  O200K_MODELS,
  type LlmModel,
} from "@shared/openai";
import { getLiveUsageFromProvider } from "./provider-usage";

const cl100k = getEncoding("cl100k_base");
const o200k = getEncoding("o200k_base");

function countTokensForModel(text: string, model: LlmModel): number {
  if (O200K_MODELS.has(model)) {
    return o200k.encode(text).length;
  }
  return cl100k.encode(text).length;
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.post(api.analyze.process.path, async (req, res) => {
    try {
      const input = api.analyze.process.input.parse(req.body);

      let inputTokens = countTokensForModel(input.text, input.model);
      let outputTokens = Math.min(input.maxOutputTokens, Math.ceil(inputTokens * 0.35));
      let mode: "estimated" | "live" = "estimated";

      if (input.useLive) {
        const liveUsage = await getLiveUsageFromProvider(
          input.model,
          input.text,
          input.maxOutputTokens,
        );
        if (liveUsage) {
          inputTokens = liveUsage.inputTokens;
          outputTokens = liveUsage.outputTokens;
          mode = "live";
        }
      }

      const inputCost = estimateInputCost(inputTokens, input.model);
      const outputCost = estimateOutputCost(outputTokens, input.model);

      const stats = await storage.updateStats(
        inputTokens,
        outputTokens,
        inputCost,
        outputCost,
        mode,
      );
      
      res.json(stats);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.get(api.stats.get.path, async (req, res) => {
    const stats = await storage.getStats();
    res.json(stats);
  });

  app.post(api.stats.reset.path, async (req, res) => {
    const stats = await storage.resetStats();
    res.json(stats);
  });

  return httpServer;
}
