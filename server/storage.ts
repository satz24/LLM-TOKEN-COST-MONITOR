import { AnalyzeResponse, Stats } from "@shared/schema";

export interface IStorage {
  // We only need simple atomic updates for this app
  updateStats(newTokens: number, newCost: number): Promise<AnalyzeResponse>;
  getStats(): Promise<AnalyzeResponse>;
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
      cost: 0,
      totalTokens: this.stats.totalTokens || 0,
      totalCost: this.stats.totalCost || 0,
      requestCount: this.stats.requestCount || 0,
      budgetExceeded: (this.stats.totalCost || 0) > this.BUDGET_LIMIT,
      budgetLimit: this.BUDGET_LIMIT
    };
  }

  async updateStats(newTokens: number, newCost: number): Promise<AnalyzeResponse> {
    this.stats.totalTokens = (this.stats.totalTokens || 0) + newTokens;
    this.stats.totalCost = (this.stats.totalCost || 0) + newCost;
    this.stats.requestCount = (this.stats.requestCount || 0) + 1;

    return {
      tokens: newTokens,
      cost: newCost,
      totalTokens: this.stats.totalTokens,
      totalCost: this.stats.totalCost,
      requestCount: this.stats.requestCount,
      budgetExceeded: this.stats.totalCost > this.BUDGET_LIMIT,
      budgetLimit: this.BUDGET_LIMIT
    };
  }
}

export const storage = new MemStorage();
