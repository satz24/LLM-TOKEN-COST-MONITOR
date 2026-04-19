import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type AnalyzeInput, type AnalyzeResponse } from "@shared/routes";

export function useStats() {
  return useQuery({
    queryKey: [api.stats.get.path],
    queryFn: async () => {
      const res = await fetch(api.stats.get.path);
      if (!res.ok) throw new Error("Failed to fetch stats");
      return api.stats.get.responses[200].parse(await res.json());
    },
    // Keep stats fresh
    staleTime: 0,
  });
}

export function useAnalyze() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: AnalyzeInput) => {
      const res = await fetch(api.analyze.process.path, {
        method: api.analyze.process.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        if (res.status === 400) {
          const error = api.analyze.process.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("Failed to analyze request");
      }

      return api.analyze.process.responses[200].parse(await res.json());
    },
    onSuccess: (data) => {
      // Update the stats cache with the new values returned from the analysis
      // This saves a network round-trip to GET /api/stats
      queryClient.setQueryData([api.stats.get.path], data);
    },
  });
}

export function useResetStats() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const res = await fetch(api.stats.reset.path, {
        method: api.stats.reset.method,
      });

      if (!res.ok) {
        throw new Error("Failed to reset stats");
      }
      const contentType = res.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        throw new Error("Reset endpoint returned an invalid response");
      }

      return api.stats.reset.responses[200].parse(await res.json());
    },
    onSuccess: (data) => {
      queryClient.setQueryData([api.stats.get.path], data);
    },
  });
}
