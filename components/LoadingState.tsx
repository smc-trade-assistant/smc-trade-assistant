"use client";

import { useEffect, useState } from "react";

const PHRASES = [
  "Scanning for liquidity pools...",
  "Mapping Buy-Side & Sell-Side liquidity...",
  "Detecting Turtle Soup sweeps...",
  "Analyzing Fair Value Gaps...",
  "Prioritizing IFVGs & Balanced Price Ranges...",
  "Checking SMT divergence across assets...",
  "Hunting for PSP precision candles...",
  "Measuring price vs. the True Open (Quarter Theory)...",
  "Validating Opening Range breakouts...",
  "Calculating Risk:Reward...",
];

export default function LoadingState() {
  const [i, setI] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setI((p) => (p + 1) % PHRASES.length), 1600);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="rounded-xl border border-border bg-panel p-10 flex flex-col items-center gap-6">
      <div className="flex items-end gap-1 h-12">
        {[0, 1, 2, 3, 4, 5, 6].map((b) => (
          <span
            key={b}
            className="w-2 rounded-sm bg-accent animate-pulse-bar"
            style={{
              height: `${20 + ((b * 13) % 40)}px`,
              animationDelay: `${b * 0.12}s`,
            }}
          />
        ))}
      </div>
      <p className="text-accent text-sm tracking-wide">{PHRASES[i]}</p>
      <p className="text-muted text-xs">
        Running the algorithmic SMC playbook — this can take ~10–30s.
      </p>
    </div>
  );
}
