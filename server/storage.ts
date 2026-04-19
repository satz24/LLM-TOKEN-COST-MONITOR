import { AnalyzeResponse, Stats } from "@shared/schema";

export interface IStorage {
  // We only need simple atomic updates for this app
  updateStats(
    inputTokens: number,
    outputTokens: number,
    inputCost: number,
    outputCost: number,
    mode: "estimated" | "live",
  ): Promise<AnalyzeResponse>;
  getStats(): Promise<AnalyzeResponse>;
  resetStats(): Promise<AnalyzeResponse>;
}

export class MemStorage implements IStorage {
  private stats: Stats;
  private readonly BUDGET_LIMIT = 1.00;

  constructor() {
    this.stats = {
      id: 1,
      totalTokens: 0,
      totalCost: 0,
      requestCount: 0
    };
  }

  async getStats(): Promise<AnalyzeResponse> {
    return {
      tokens: 0,
      inputTokens: 0,
      outputTokens: 0,
      cost: 0,
      inputCost: 0,
      outputCost: 0,
      mode: "estimated",
      totalTokens: this.stats.totalTokens || 0,
      totalCost: this.stats.totalCost || 0,
      requestCount: this.stats.requestCount || 0,
      budgetExceeded: (this.stats.totalCost || 0) > this.BUDGET_LIMIT,
      budgetLimit: this.BUDGET_LIMIT
    };
  }

  async updateStats(
    inputTokens: number,
    outputTokens: number,
    inputCost: number,
    outputCost: number,
    mode: "estimated" | "live",
  ): Promise<AnalyzeResponse> {
    const totalTokensForRequest = inputTokens + outputTokens;
    const totalCostForRequest = inputCost + outputCost;

    this.stats.totalTokens = (this.stats.totalTokens || 0) + totalTokensForRequest;
    this.stats.totalCost = (this.stats.totalCost || 0) + totalCostForRequest;
    this.stats.requestCount = (this.stats.requestCount || 0) + 1;

    return {
      tokens: totalTokensForRequest,
      inputTokens,
      outputTokens,
      cost: totalCostForRequest,
      inputCost,
      outputCost,
      mode,
      totalTokens: this.stats.totalTokens,
      totalCost: this.stats.totalCost,
      requestCount: this.stats.requestCount,
      budgetExceeded: this.stats.totalCost > this.BUDGET_LIMIT,
      budgetLimit: this.BUDGET_LIMIT
    };
  }

  async resetStats(): Promise<AnalyzeResponse> {
    this.stats.totalTokens = 0;
    this.stats.totalCost = 0;
    this.stats.requestCount = 0;

    return {
      tokens: 0,
      inputTokens: 0,
      outputTokens: 0,
      cost: 0,
      inputCost: 0,
      outputCost: 0,
      mode: "estimated",
      totalTokens: 0,
      totalCost: 0,
      requestCount: 0,
      budgetExceeded: false,
      budgetLimit: this.BUDGET_LIMIT,
    };
  }
}

export const storage = new MemStorage();
