import { ReactNode } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  description?: string;
  className?: string;
}

export function StatCard({ title, value, icon, description, className }: StatCardProps) {
  return (
    <Card className={cn("overflow-hidden border-white/5 bg-black/40 backdrop-blur-md transition-all duration-300 hover:border-white/10 group", className)}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-[10px] font-mono font-bold text-zinc-500 uppercase tracking-widest">
          {title}
        </CardTitle>
        <div className="text-cyan-400/60 group-hover:text-cyan-400 transition-colors">
          {icon}
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold font-mono text-white tracking-tighter">{value}</div>
        {description && (
          <p className="text-[10px] font-mono text-zinc-600 mt-1 uppercase tracking-tighter">
            {description}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
