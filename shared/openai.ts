export const OPENAI_MODELS = [
  "gpt-4o-mini",
  "gpt-4o",
  "gpt-4.1-mini",
  "gpt-4.1",
  "gpt-3.5-turbo",
  "claude-3-5-sonnet",
  "claude-3-5-haiku",
  "gemini-1.5-pro",
  "gemini-1.5-flash",
  "llama-3.1-70b",
] as const;

export type LlmModel = (typeof OPENAI_MODELS)[number];
export type LlmProvider = "openai" | "anthropic" | "google" | "openrouter";

// Input token pricing in USD per 1K tokens (estimation table).
export const OPENAI_INPUT_PRICE_PER_1K: Record<LlmModel, number> = {
  "gpt-4o-mini": 0.00015,
  "gpt-4o": 0.005,
  "gpt-4.1-mini": 0.0004,
  "gpt-4.1": 0.002,
  "gpt-3.5-turbo": 0.0005,
  "claude-3-5-sonnet": 0.003,
  "claude-3-5-haiku": 0.0008,
  "gemini-1.5-pro": 0.00125,
  "gemini-1.5-flash": 0.00035,
  "llama-3.1-70b": 0.0009,
};

// Output token pricing in USD per 1K tokens (estimation table).
export const OPENAI_OUTPUT_PRICE_PER_1K: Record<LlmModel, number> = {
  "gpt-4o-mini": 0.0006,
  "gpt-4o": 0.015,
  "gpt-4.1-mini": 0.0016,
  "gpt-4.1": 0.008,
  "gpt-3.5-turbo": 0.0015,
  "claude-3-5-sonnet": 0.015,
  "claude-3-5-haiku": 0.004,
  "gemini-1.5-pro": 0.005,
  "gemini-1.5-flash": 0.00105,
  "llama-3.1-70b": 0.0009,
};

export const MODEL_PROVIDER: Record<LlmModel, LlmProvider> = {
  "gpt-4o-mini": "openai",
  "gpt-4o": "openai",
  "gpt-4.1-mini": "openai",
  "gpt-4.1": "openai",
  "gpt-3.5-turbo": "openai",
  "claude-3-5-sonnet": "anthropic",
  "claude-3-5-haiku": "anthropic",
  "gemini-1.5-pro": "google",
  "gemini-1.5-flash": "google",
  "llama-3.1-70b": "openrouter",
};

export const O200K_MODELS: ReadonlySet<LlmModel> = new Set<LlmModel>([
  "gpt-4o-mini",
  "gpt-4o",
  "gpt-4.1-mini",
  "gpt-4.1",
]);

export function estimateInputCost(tokens: number, model: LlmModel): number {
  return (tokens / 1000) * OPENAI_INPUT_PRICE_PER_1K[model];
}

export function estimateOutputCost(tokens: number, model: LlmModel): number {
  return (tokens / 1000) * OPENAI_OUTPUT_PRICE_PER_1K[model];
}
