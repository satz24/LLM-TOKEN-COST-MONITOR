import { MODEL_PROVIDER, type LlmModel } from "@shared/openai";

export interface ProviderUsage {
  inputTokens: number;
  outputTokens: number;
}

async function callOpenAI(
  model: LlmModel,
  text: string,
  maxOutputTokens: number,
): Promise<ProviderUsage | null> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [{ role: "user", content: text }],
      max_tokens: maxOutputTokens,
      temperature: 0,
    }),
  });

  if (!res.ok) return null;
  const data = (await res.json()) as {
    usage?: { prompt_tokens?: number; completion_tokens?: number };
  };

  return {
    inputTokens: data.usage?.prompt_tokens ?? 0,
    outputTokens: data.usage?.completion_tokens ?? 0,
  };
}

async function callAnthropic(
  model: LlmModel,
  text: string,
  maxOutputTokens: number,
): Promise<ProviderUsage | null> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return null;

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model,
      max_tokens: maxOutputTokens,
      messages: [{ role: "user", content: text }],
    }),
  });

  if (!res.ok) return null;
  const data = (await res.json()) as {
    usage?: { input_tokens?: number; output_tokens?: number };
  };

  return {
    inputTokens: data.usage?.input_tokens ?? 0,
    outputTokens: data.usage?.output_tokens ?? 0,
  };
}

async function callGemini(
  model: LlmModel,
  text: string,
  maxOutputTokens: number,
): Promise<ProviderUsage | null> {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  if (!apiKey) return null;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text }] }],
      generationConfig: { maxOutputTokens },
    }),
  });

  if (!res.ok) return null;
  const data = (await res.json()) as {
    usageMetadata?: {
      promptTokenCount?: number;
      candidatesTokenCount?: number;
    };
  };

  return {
    inputTokens: data.usageMetadata?.promptTokenCount ?? 0,
    outputTokens: data.usageMetadata?.candidatesTokenCount ?? 0,
  };
}

async function callOpenRouter(
  model: LlmModel,
  text: string,
  maxOutputTokens: number,
): Promise<ProviderUsage | null> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) return null;

  const mappedModel =
    model === "llama-3.1-70b" ? "meta-llama/llama-3.1-70b-instruct" : model;
  const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: mappedModel,
      messages: [{ role: "user", content: text }],
      max_tokens: maxOutputTokens,
      temperature: 0,
    }),
  });

  if (!res.ok) return null;
  const data = (await res.json()) as {
    usage?: { prompt_tokens?: number; completion_tokens?: number };
  };

  return {
    inputTokens: data.usage?.prompt_tokens ?? 0,
    outputTokens: data.usage?.completion_tokens ?? 0,
  };
}

export async function getLiveUsageFromProvider(
  model: LlmModel,
  text: string,
  maxOutputTokens: number,
): Promise<ProviderUsage | null> {
  const provider = MODEL_PROVIDER[model];

  if (provider === "openai") return callOpenAI(model, text, maxOutputTokens);
  if (provider === "anthropic") return callAnthropic(model, text, maxOutputTokens);
  if (provider === "google") return callGemini(model, text, maxOutputTokens);
  return callOpenRouter(model, text, maxOutputTokens);
}
