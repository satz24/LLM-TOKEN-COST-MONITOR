import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useStats, useAnalyze } from "@/hooks/use-analyze";
import { StatCard } from "@/components/StatCard";
import { BudgetProgress } from "@/components/BudgetProgress";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Coins, FileText, BarChart3, Calculator, Sparkles, AlertTriangle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  text: z.string().min(1, "Please enter some text to analyze"),
});

type FormData = z.infer<typeof formSchema>;

export default function Dashboard() {
  const { toast } = useToast();
  const { data: stats, isLoading: isLoadingStats } = useStats();
  const analyzeMutation = useAnalyze();
  const [lastRequest, setLastRequest] = useState<{ tokens: number; cost: number } | null>(null);

  const { register, handleSubmit, formState: { errors }, reset } = useForm<FormData>({
    resolver: zodResolver(formSchema),
  });

  const onSubmit = (data: FormData) => {
    analyzeMutation.mutate(data, {
      onSuccess: (result) => {
        setLastRequest({
          tokens: result.tokens,
          cost: result.cost,
        });
        toast({
          title: "Analysis Complete",
          description: `Processed ${result.tokens} tokens for $${result.cost.toFixed(5)}`,
        });
        // We could reset the form here, but keeping the text might be useful for editing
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
    <div className="min-h-screen bg-gray-50/50 pb-20">
      {/* Header */}
      <header className="bg-white border-b border-border sticky top-0 z-10 backdrop-blur-xl bg-white/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center shadow-lg shadow-primary/25 text-white">
              <Calculator className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-gray-900 font-display">TokenMonitor</h1>
              <p className="text-xs text-muted-foreground font-medium">LLM Cost Estimator</p>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary/50 text-xs font-medium text-muted-foreground border border-border/50">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            System Operational
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Intro Section */}
        <div className="mb-10 text-center max-w-2xl mx-auto">
          <h2 className="text-3xl font-bold tracking-tight text-gray-900 mb-4 font-display">
            Monitor Your LLM Usage
          </h2>
          <p className="text-lg text-muted-foreground leading-relaxed">
            Estimate token costs in real-time before you send requests. Track your monthly budget and optimize your spending with precision.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Input */}
          <div className="lg:col-span-7 space-y-6">
            <Card className="shadow-lg border-border/60 hover:border-primary/20 transition-colors">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-primary" />
                  Request Analyzer
                </CardTitle>
                <CardDescription>
                  Enter your prompt below to calculate token count and estimated cost.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                  <div className="space-y-2">
                    <Textarea
                      {...register("text")}
                      placeholder="Paste your prompt here to analyze..."
                      className="min-h-[200px] text-base resize-y font-mono bg-secondary/20 focus:bg-background transition-colors p-4 rounded-xl border-2 focus:ring-4 focus:ring-primary/10"
                    />
                    {errors.text && (
                      <p className="text-sm text-destructive font-medium animate-in fade-in slide-in-from-top-1">
                        {errors.text.message}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <p className="text-xs text-muted-foreground italic">
                      Based on standard pricing: $0.002 per 1k tokens
                    </p>
                    <Button
                      type="submit"
                      disabled={analyzeMutation.isPending}
                      className="px-8 h-12 rounded-xl text-base font-semibold shadow-lg shadow-primary/20 hover:shadow-primary/30 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200"
                    >
                      {analyzeMutation.isPending ? (
                        <>
                          <span className="animate-spin mr-2">⏳</span>
                          Analyzing...
                        </>
                      ) : (
                        <>
                          Calculate Cost
                          <Calculator className="ml-2 w-4 h-4" />
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>

            {/* Current Request Result */}
            <AnimatePresence>
              {lastRequest && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.4, type: "spring" }}
                >
                  <Card className="bg-gradient-to-br from-gray-900 to-gray-800 text-white border-none shadow-xl">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg font-medium text-gray-200 flex items-center gap-2">
                        <FileText className="w-5 h-5 text-blue-400" />
                        Last Request Analysis
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 gap-8 py-2">
                        <div>
                          <p className="text-sm text-gray-400 mb-1">Tokens Detected</p>
                          <p className="text-4xl font-bold font-mono text-blue-400">
                            {lastRequest.tokens.toLocaleString()}
                          </p>
                        </div>
                        <div className="relative">
                          <div className="absolute left-0 top-0 bottom-0 w-px bg-white/10" />
                          <div className="pl-8">
                            <p className="text-sm text-gray-400 mb-1">Estimated Cost</p>
                            <p className="text-4xl font-bold font-mono text-green-400">
                              ${lastRequest.cost.toFixed(5)}
                            </p>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right Column: Dashboard Stats */}
          <div className="lg:col-span-5 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <StatCard
                title="Total Tokens"
                value={isLoadingStats ? "..." : currentStats.totalTokens.toLocaleString()}
                icon={<BarChart3 className="w-5 h-5" />}
                className="bg-white"
              />
              <StatCard
                title="Total Requests"
                value={isLoadingStats ? "..." : currentStats.requestCount.toLocaleString()}
                icon={<FileText className="w-5 h-5" />}
                className="bg-white"
              />
            </div>

            <StatCard
              title="Total Cost Incurred"
              value={isLoadingStats ? "..." : `$${currentStats.totalCost.toFixed(4)}`}
              description="Cumulative cost across all sessions"
              icon={<Coins className="w-5 h-5" />}
              className="bg-gradient-to-br from-white to-gray-50 border-primary/20"
            />

            <Card className="shadow-md border-border/60">
              <CardHeader>
                <CardTitle className="text-base font-semibold flex items-center justify-between">
                  Budget Usage
                  <span className="text-xs font-normal px-2 py-1 bg-secondary rounded-md text-muted-foreground">
                    Monthly Limit: ${currentStats.budgetLimit.toFixed(2)}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isLoadingStats ? (
                  <div className="space-y-3 animate-pulse">
                    <div className="h-4 w-full bg-secondary rounded-full" />
                    <div className="h-20 w-full bg-secondary rounded-xl" />
                  </div>
                ) : (
                  <BudgetProgress
                    current={currentStats.totalCost}
                    limit={currentStats.budgetLimit}
                  />
                )}
              </CardContent>
            </Card>

            {/* Helper Info */}
            <div className="rounded-xl bg-blue-50/50 p-4 border border-blue-100 text-sm text-blue-800">
              <div className="flex items-start gap-3">
                <div className="p-1.5 bg-blue-100 rounded-lg shrink-0">
                  <Calculator className="w-4 h-4 text-blue-600" />
                </div>
                <div>
                  <p className="font-semibold mb-1">How is this calculated?</p>
                  <p className="text-blue-700/80 leading-relaxed">
                    We use a simple approximation where 1 word equals 1 token.
                    Cost is calculated at a standard rate of $0.002 per 1,000 tokens (similar to GPT-3.5 Turbo input pricing).
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
