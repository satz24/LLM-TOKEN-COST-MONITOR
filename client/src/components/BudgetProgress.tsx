import { motion } from "framer-motion";
import { AlertCircle, CheckCircle2 } from "lucide-react";

interface BudgetProgressProps {
  current: number;
  limit: number;
}

export function BudgetProgress({ current, limit }: BudgetProgressProps) {
  const percentage = Math.min((current / limit) * 100, 100);
  const isExceeded = current > limit;
  const isWarning = current > limit * 0.8 && !isExceeded;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-muted-foreground">Monthly Budget Usage</span>
        <span className={`font-bold font-mono ${isExceeded ? 'text-destructive' : 'text-primary'}`}>
          ${current.toFixed(4)} / ${limit.toFixed(2)}
        </span>
      </div>

      <div className="h-4 w-full bg-secondary rounded-full overflow-hidden shadow-inner">
        <motion.div
          className={`h-full rounded-full ${
            isExceeded ? 'bg-destructive' : isWarning ? 'bg-orange-500' : 'bg-primary'
          }`}
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        />
      </div>

      <div className="flex items-start gap-3 mt-4 p-4 rounded-xl bg-secondary/50 border border-border/50">
        {isExceeded ? (
          <>
            <AlertCircle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-destructive text-sm">Budget Limit Exceeded</p>
              <p className="text-xs text-muted-foreground mt-1">
                You have exceeded your monthly limit of ${limit.toFixed(2)}. Please review your usage to avoid overage charges.
              </p>
            </div>
          </>
        ) : (
          <>
            <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-foreground text-sm">Within Budget</p>
              <p className="text-xs text-muted-foreground mt-1">
                You have ${Math.max(0, limit - current).toFixed(4)} remaining in your monthly budget.
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
