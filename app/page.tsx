"use client";

import { useState } from "react";
import UploadZone, { type PreparedImage } from "@/components/UploadZone";
import LoadingState from "@/components/LoadingState";
import ResultsDashboard from "@/components/ResultsDashboard";
import type { TradeAnalysis } from "@/lib/types";

export default function Home() {
  const [images, setImages] = useState<PreparedImage[]>([]);
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<TradeAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function analyze() {
    if (images.length === 0) return;
    setLoading(true);
    setError(null);
    setAnalysis(null);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          images: images.map(({ media_type, data }) => ({ media_type, data })),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Analysis failed.");
      setAnalysis(json.analysis as TradeAnalysis);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    setImages([]);
    setAnalysis(null);
    setError(null);
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      {/* Header */}
      <header className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight">
            <span className="text-accent">SMC</span> Trade Assistant
          </h1>
          <p className="text-muted text-xs mt-1">
            AI chart analysis · Liquidity · FVG · SMT · Quarter Theory
          </p>
        </div>
        <span className="text-[10px] uppercase tracking-widest text-muted/60 border border-border rounded-full px-3 py-1">
          NQ · ES · YM
        </span>
      </header>

      {/* Upload */}
      <section className="mb-6">
        <UploadZone
          images={images}
          setImages={setImages}
          disabled={loading}
        />
      </section>

      {/* Controls */}
      <section className="mb-8 flex items-center gap-3">
        <button
          onClick={analyze}
          disabled={loading || images.length === 0}
          className="rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-accent/90 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {loading ? "Analyzing…" : "Analyze Setup"}
        </button>
        {(images.length > 0 || analysis) && !loading && (
          <button
            onClick={reset}
            className="rounded-lg border border-border px-5 py-2.5 text-sm text-muted transition hover:text-gray-100"
          >
            Reset
          </button>
        )}
      </section>

      {/* Output */}
      <section>
        {loading && <LoadingState />}
        {error && !loading && (
          <div className="rounded-xl border border-bear/40 bg-bear/10 p-4 text-sm text-bear">
            {error}
          </div>
        )}
        {analysis && !loading && <ResultsDashboard analysis={analysis} />}
        {!loading && !analysis && !error && (
          <div className="rounded-xl border border-border bg-panel/50 p-10 text-center text-muted text-sm">
            Upload one or more chart screenshots, then run the analysis to get a
            structured setup.
          </div>
        )}
      </section>

      {/* Disclaimer */}
      <footer className="mt-12 border-t border-border pt-4">
        <p className="text-[11px] leading-relaxed text-muted/70">
          ⚠️ Educational tool only. AI-generated analysis is not financial
          advice and may be wrong. Futures trading carries substantial risk of
          loss. Always do your own analysis and manage risk.
        </p>
      </footer>
    </main>
  );
}
