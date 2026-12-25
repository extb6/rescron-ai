"use client";

import { usePathname } from "next/navigation";
import { Clock, ShieldAlert, Wrench } from "lucide-react";

export function MaintenanceGate({
  enabled,
  message,
  eta,
  companyName,
  logo,
}: {
  enabled: boolean;
  message: string;
  eta: string;
  companyName: string;
  logo: string;
}) {
  const pathname = usePathname() || "/";
  if (!enabled) return null;
  if (pathname.startsWith("/admin") || pathname.startsWith("/login")) return null;

  return (
    <div className="fixed inset-0 z-[195] flex items-center justify-center bg-[#05080f] px-4 text-center">
      <div className="w-full max-w-lg">
        <img src={logo} alt={companyName} className="mx-auto h-16 w-auto object-contain" />
        <span className="mx-auto mt-8 flex h-16 w-16 items-center justify-center rounded-2xl border border-neon-amber/30 bg-neon-amber/10 text-neon-amber">
          <Wrench className="h-7 w-7" />
        </span>
        <h1 className="mt-6 text-3xl font-bold tracking-tight text-white">Scheduled maintenance</h1>
        <p className="mt-4 text-sm leading-relaxed text-slate-400">
          {message || "We are upgrading the platform and will be back shortly."}
        </p>
        {eta && (
          <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs text-slate-300">
            <Clock className="h-3.5 w-3.5 text-neon-amber" /> Expected back: {eta}
          </p>
        )}
        <div className="mt-8 flex items-center justify-center gap-2 text-[11px] uppercase tracking-[0.2em] text-slate-600">
          <ShieldAlert className="h-3.5 w-3.5" /> {companyName} · Service temporarily unavailable
        </div>
      </div>
    </div>
  );
}
