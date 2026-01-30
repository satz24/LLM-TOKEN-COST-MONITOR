import { motion } from "framer-motion";
import { AlertCircle, CheckCircle2, ShieldAlert } from "lucide-react";

interface BudgetProgressProps {
  current: number;
  limit: number;
}

export function BudgetProgress({ current, limit }: BudgetProgressProps) {
  const percentage = Math.min((current / limit) * 100, 100);
  const isExceeded = current > limit;
  const isWarning = current > limit * 0.8 && !isExceeded;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between font-mono text-[10px]">
        <span className="text-zinc-500 uppercase tracking-widest">Utilization Index</span>
        <span className={`font-bold tracking-tighter text-sm ${isExceeded ? 'text-red-400' : 'text-cyan-400'}`}>
          ${current.toFixed(4)} <span className="text-zinc-700">/</span> ${limit.toFixed(2)}
        </span>
      </div>

      <div className="h-3 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
        <motion.div
          className={`h-full rounded-full ${
            isExceeded 
              ? 'bg-gradient-to-r from-red-500 to-orange-600 shadow-[0_0_15px_rgba(239,68,68,0.4)]' 
              : isWarning 
                ? 'bg-gradient-to-r from-orange-500 to-yellow-500 shadow-[0_0_15px_rgba(249,115,22,0.4)]'
                : 'bg-gradient-to-r from-cyan-500 to-blue-600 shadow-[0_0_15px_rgba(6,182,212,0.4)]'
          }`}
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>

      <div className={`mt-6 p-5 rounded-xl border flex items-start gap-4 transition-colors ${
        isExceeded 
          ? 'bg-red-500/5 border-red-500/20 shadow-[0_0_20px_rgba(239,68,68,0.05)]' 
          : 'bg-cyan-500/5 border-cyan-500/20 shadow-[0_0_20px_rgba(6,182,212,0.05)]'
      }`}>
        {isExceeded ? (
          <>
            <div className="p-2 bg-red-500/20 rounded-lg">
              <ShieldAlert className="w-5 h-5 text-red-400 shrink-0" />
            </div>
            <div>
              <p className="font-bold text-red-400 text-xs uppercase tracking-widest font-display">System Integrity Compromised</p>
              <p className="text-[10px] font-mono text-zinc-500 mt-2 leading-relaxed">
                QUOTA_OVERFLOW: Budget allocation of ${limit.toFixed(2)} exceeded. Cease operations or increase monthly limit.
              </p>
            </div>
          </>
        ) : (
          <>
            <div className="p-2 bg-cyan-500/20 rounded-lg">
              <CheckCircle2 className="w-5 h-5 text-cyan-400 shrink-0" />
            </div>
            <div>
              <p className="font-bold text-white text-xs uppercase tracking-widest font-display">Resource Optimal</p>
              <p className="text-[10px] font-mono text-zinc-500 mt-2 leading-relaxed">
                REMAINING_CAPACITY: ${Math.max(0, limit - current).toFixed(4)} // Nominal status.
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
