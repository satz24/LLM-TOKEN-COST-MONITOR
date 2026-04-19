import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useStats, useAnalyze, useResetStats } from "@/hooks/use-analyze";
import { StatCard } from "@/components/StatCard";
import { BudgetProgress } from "@/components/BudgetProgress";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Coins, FileText, BarChart3, Sparkles, Terminal, Activity, Zap } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import {
  OPENAI_INPUT_PRICE_PER_1K,
  OPENAI_MODELS,
  OPENAI_OUTPUT_PRICE_PER_1K,
} from "@shared/openai";

const formSchema = z.object({
  text: z.string().min(1, "Please enter some text to analyze"),
  model: z.enum(OPENAI_MODELS),
  useLive: z.boolean(),
  maxOutputTokens: z.coerce.number().int().min(1).max(1024),
});

type FormData = z.infer<typeof formSchema>;

export default function Dashboard() {
  const { toast } = useToast();
  const { data: stats, isLoading: isLoadingStats } = useStats();
  const analyzeMutation = useAnalyze();
  const resetStatsMutation = useResetStats();
  const [lastRequest, setLastRequest] = useState<{
    tokens: number;
    cost: number;
    inputTokens: number;
    outputTokens: number;
    inputCost: number;
    outputCost: number;
    mode: "estimated" | "live";
  } | null>(null);

  const { register, handleSubmit, watch, formState: { errors }, reset } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      model: "gpt-4o-mini",
      useLive: false,
      maxOutputTokens: 120,
    },
  });
  const selectedModel = watch("model") || "gpt-4o-mini";
  const useLive = watch("useLive");
  const maxOutputTokens = watch("maxOutputTokens");

  const handleReset = () => {
    reset({
      text: "",
      model: selectedModel,
      useLive: useLive ?? false,
      maxOutputTokens: maxOutputTokens ?? 120,
    });
    setLastRequest(null);
  };

  const handleResetAll = () => {
    resetStatsMutation.mutate(undefined, {
      onSuccess: () => {
        handleReset();
        toast({
          title: "Reset Complete",
          description: "All stats cleared. Starting fresh.",
        });
      },
      onError: (error) => {
        toast({
          title: "Reset Failed",
          description: error.message,
          variant: "destructive",
        });
      },
    });
  };

  const onSubmit = (data: FormData) => {
    analyzeMutation.mutate(data, {
      onSuccess: (result) => {
        setLastRequest({
          tokens: result.tokens,
          cost: result.cost,
          inputTokens: result.inputTokens,
          outputTokens: result.outputTokens,
          inputCost: result.inputCost,
          outputCost: result.outputCost,
          mode: result.mode,
        });
        toast({
          title: "Analysis Complete",
          description: `${result.mode === "live" ? "Live usage" : "Estimated usage"}: ${result.tokens} tokens for $${result.cost.toFixed(5)}`,
        });
      },
      onError: (error) => {
        toast({
          title: "Error",
          description: error.message,
          variant: "destructive",
        });
      },
    });
  };

  const currentStats = stats || {
    totalTokens: 0,
    totalCost: 0,
    requestCount: 0,
    budgetExceeded: false,
    budgetLimit: 1.0,
  };

  return (
    <div className="min-h-screen pb-20 selection:bg-cyan-500/30">
      {/* Header */}
      <header className="border-b border-white/5 sticky top-0 z-20 glass-panel">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3 group cursor-pointer">
            <div className="w-10 h-10 rounded-xl tech-gradient-primary flex items-center justify-center shadow-lg shadow-cyan-500/20 group-hover:scale-110 transition-transform">
              <Terminal className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white font-display">
                Token<span className="text-cyan-400">Monitor</span>
              </h1>
              <p className="text-[10px] text-cyan-500/60 font-mono uppercase tracking-widest">v1.0.4 // REALTIME_STATS</p>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-3 px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-[10px] font-mono text-cyan-400/80">
            <Activity className="w-3 h-3 animate-pulse" />
            <span className="uppercase tracking-widest">Network Protocol Active</span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Intro Section */}
        <div className="mb-16 text-center max-w-3xl mx-auto space-y-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-mono mb-4"
          >
            <Zap className="w-3 h-3" />
            NEW: MULTI-MODEL ESTIMATION ENGINE
          </motion.div>
          <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tighter text-white font-display leading-tight">
            High-Precision <span className="text-transparent bg-clip-text tech-gradient-primary">Token Metrics</span>
          </h2>
          <p className="text-lg text-zinc-400 max-w-2xl mx-auto">
            Industrial-grade cost estimation for your LLM workloads. Monitor word-to-token conversions and maintain strict budget compliance.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left Column: Input */}
          <div className="lg:col-span-7 space-y-8">
            <Card className="glass-panel tech-card-glow overflow-hidden relative group">
              <div className="absolute top-0 left-0 w-full h-1 tech-gradient-primary opacity-50" />
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-white">
                  <Sparkles className="w-5 h-5 text-cyan-400" />
                  Request Buffer
                </CardTitle>
                <CardDescription className="text-zinc-500">
                  Input raw data for immediate tokenization and cost derivation.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                  <div className="space-y-2 relative">
                    <select
                      {...register("model")}
                      className="w-full h-11 rounded-lg bg-black/40 border border-white/10 px-3 text-xs font-mono text-zinc-300 focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/10 outline-none"
                    >
                      {OPENAI_MODELS.map((model) => (
                        <option key={model} value={model}>
                          {model}
                        </option>
                      ))}
                    </select>
                    <label className="flex items-center gap-2 text-xs font-mono text-zinc-400">
                      <input
                        type="checkbox"
                        {...register("useLive")}
                        className="accent-cyan-500"
                      />
                      Use live provider API usage when key is configured
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={1024}
                      {...register("maxOutputTokens")}
                      className="w-full h-11 rounded-lg bg-black/40 border border-white/10 px-3 text-xs font-mono text-zinc-300 focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/10 outline-none"
                      placeholder="Max output tokens (for live mode)"
                    />
                    <Textarea
                      {...register("text")}
                      placeholder="root@tokenmonitor:~# paste input data here..."
                      className="min-h-[250px] text-sm resize-y font-mono bg-black/40 border-white/5 focus:border-cyan-500/50 focus:ring-4 focus:ring-cyan-500/5 transition-all p-5 rounded-xl placeholder:text-zinc-700"
                    />
                    {errors.text && (
                      <p className="text-xs text-red-400 font-mono mt-2 flex items-center gap-2">
                        <span className="w-1 h-1 bg-red-400 rounded-full animate-ping" />
                        ERROR: {errors.text.message}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-4">
                    <div className="space-y-1">
                      <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-tighter">
                        Pricing Tier: {selectedModel}
                      </p>
                      <p className="text-[10px] font-mono text-cyan-500/40 uppercase tracking-tighter">
                        Input: ${OPENAI_INPUT_PRICE_PER_1K[selectedModel].toFixed(5)} / 1k, Output: ${OPENAI_OUTPUT_PRICE_PER_1K[selectedModel].toFixed(5)} / 1k
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={handleResetAll}
                        disabled={resetStatsMutation.isPending}
                        className="border-red-500/30 text-red-300 hover:bg-red-500/10 hover:text-red-200 px-6 h-12 rounded-lg text-[10px] font-mono uppercase tracking-widest"
                      >
                        {resetStatsMutation.isPending ? "Resetting..." : "Reset"}
                      </Button>
                      <Button
                        type="submit"
                        disabled={analyzeMutation.isPending}
                        className="tech-gradient-primary border-0 px-10 h-12 rounded-lg text-sm font-bold text-white shadow-xl shadow-cyan-500/20 hover:shadow-cyan-500/40 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300"
                      >
                        {analyzeMutation.isPending ? (
                          <div className="flex items-center gap-2">
                            <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                            PROCESSING...
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 uppercase tracking-widest">
                            Execute Analysis
                            <Activity className="w-4 h-4" />
                          </div>
                        )}
                      </Button>
                    </div>
                  </div>
                </form>
              </CardContent>
            </Card>

            {/* Current Request Result */}
            <AnimatePresence>
              {lastRequest && (
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                >
                  <Card className="glass-panel border-cyan-500/30 overflow-hidden">
                    <div className="flex">
                      <div className="w-1 tech-gradient-primary" />
                      <div className="flex-1 p-6 flex flex-col sm:flex-row gap-8">
                        <div className="flex-1">
                          <p className="text-[10px] font-mono text-cyan-500/60 uppercase tracking-widest mb-1">Tokens Identified</p>
                          <p className="text-4xl font-bold font-mono text-white tracking-tighter">
                            {lastRequest.tokens.toLocaleString()}
                          </p>
                          <p className="text-[10px] font-mono text-zinc-500 mt-2 uppercase tracking-widest">
                            In {lastRequest.inputTokens} / Out {lastRequest.outputTokens} ({lastRequest.mode})
                          </p>
                        </div>
                        <div className="w-px bg-white/5 hidden sm:block" />
                        <div className="flex-1">
                          <p className="text-[10px] font-mono text-purple-400/60 uppercase tracking-widest mb-1">Delta Cost</p>
                          <p className="text-4xl font-bold font-mono text-white tracking-tighter">
                            ${lastRequest.cost.toFixed(5)}
                          </p>
                          <p className="text-[10px] font-mono text-zinc-500 mt-2 uppercase tracking-widest">
                            In ${lastRequest.inputCost.toFixed(5)} / Out ${lastRequest.outputCost.toFixed(5)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right Column: Dashboard Stats */}
          <div className="lg:col-span-5 space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <StatCard
                title="Cumulative Tokens"
                value={isLoadingStats ? "..." : currentStats.totalTokens.toLocaleString()}
                icon={<BarChart3 className="w-5 h-5" />}
                className="glass-panel"
              />
              <StatCard
                title="Network Calls"
                value={isLoadingStats ? "..." : currentStats.requestCount.toLocaleString()}
                icon={<FileText className="w-5 h-5" />}
                className="glass-panel"
              />
            </div>

            <Card className="glass-panel relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 tech-gradient-accent opacity-5 blur-[80px] group-hover:opacity-10 transition-opacity" />
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-mono text-zinc-500 flex items-center gap-2 uppercase tracking-widest">
                  <Coins className="w-4 h-4 text-purple-400" />
                  Total Burn Rate
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-5xl font-bold font-mono text-white tracking-tighter">
                  {isLoadingStats ? "..." : `$${currentStats.totalCost.toFixed(4)}`}
                </div>
                <p className="text-[10px] font-mono text-zinc-600 mt-2 uppercase tracking-widest">Aggregate across all instances</p>
              </CardContent>
            </Card>

            <Card className="glass-panel border-white/5">
              <CardHeader>
                <CardTitle className="text-sm font-mono flex items-center justify-between text-zinc-400 uppercase tracking-widest">
                  Quota Allocation
                  <span className="text-[10px] px-2 py-0.5 bg-white/5 border border-white/10 rounded-md text-zinc-500">
                    LIMIT: ${currentStats.budgetLimit.toFixed(2)}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isLoadingStats ? (
                  <div className="space-y-4 animate-pulse">
                    <div className="h-4 w-full bg-white/5 rounded-full" />
                    <div className="h-24 w-full bg-white/5 rounded-xl" />
                  </div>
                ) : (
                  <BudgetProgress
                    current={currentStats.totalCost}
                    limit={currentStats.budgetLimit}
                  />
                )}
              </CardContent>
            </Card>

          </div>
        </div>
      </main>
    </div>
  );
}
