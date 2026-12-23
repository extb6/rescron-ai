import { PauseCircle } from "lucide-react";

export function PausedNotice({ feature }: { feature: string }) {
  return (
    <div className="flex items-center gap-2.5 rounded-xl border border-neon-amber/30 bg-neon-amber/10 px-4 py-3 text-xs text-neon-amber">
      <PauseCircle className="h-4 w-4 shrink-0" />
      <span>{feature} are temporarily paused by the platform administrator. Existing records remain available.</span>
    </div>
  );
}
