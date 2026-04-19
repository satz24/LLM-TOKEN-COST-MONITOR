import { z } from 'zod';
import { analyzeRequestSchema, analyzeResponseSchema, stats } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  analyze: {
    process: {
      method: 'POST' as const,
      path: '/api/analyze',
      input: analyzeRequestSchema,
      responses: {
        200: analyzeResponseSchema,
        400: errorSchemas.validation,
      },
    },
  },
  stats: {
    get: {
      method: 'GET' as const,
      path: '/api/stats',
      responses: {
        200: analyzeResponseSchema,
      },
    },
    reset: {
      method: 'POST' as const,
      path: '/api/stats/reset',
      responses: {
        200: analyzeResponseSchema,
      },
    },
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}

export type AnalyzeInput = z.infer<typeof api.analyze.process.input>;
export type AnalyzeResponse = z.infer<typeof api.analyze.process.responses[200]>;
