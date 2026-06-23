"use client";

import type { TradeAnalysis } from "@/lib/types";

function biasTone(bias: string): string {
  const b = bias.toLowerCase();
  if (b.includes("bull")) return "text-bull";
  if (b.includes("bear")) return "text-bear";
  return "text-muted";
}

function actionStyles(action: string): { box: string; label: string } {
  switch (action) {
    case "Long":
      return { box: "bg-bull/15 border-bull/40", label: "text-bull" };
    case "Short":
      return { box: "bg-bear/15 border-bear/40", label: "text-bear" };
    default:
      return { box: "bg-panel-2 border-border", label: "text-muted" };
  }
}

function Card({
  title,
  badge,
  children,
}: {
  title: string;
  badge?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-border bg-panel p-5">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-xs uppercase tracking-widest text-muted">{title}</h3>
        {badge && (
          <span className="text-[10px] uppercase tracking-wider text-muted/70">
            {badge}
          </span>
        )}
      </div>
      {children}
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="mb-3 last:mb-0">
      <div className="text-[11px] uppercase tracking-wider text-muted mb-0.5">
        {label}
      </div>
      <div className="text-sm text-gray-100 leading-relaxed">{value}</div>
    </div>
  );
}

export default function ResultsDashboard({
  analysis,
}: {
  analysis: TradeAnalysis;
}) {
  const action = actionStyles(analysis.trade_setup.action);

  return (
    <div className="space-y-4">
      {/* Bias + Action banner */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card title="Directional Bias" badge="Liquidity + Quarter Theory">
          <div className={`text-2xl font-bold ${biasTone(analysis.bias)}`}>
            {analysis.bias}
          </div>
        </Card>

        <div
          className={`rounded-xl border p-5 flex flex-col justify-center ${action.box}`}
        >
          <div className="text-xs uppercase tracking-widest text-muted mb-1">
            Action
          </div>
          <div className={`text-2xl font-bold ${action.label}`}>
            {analysis.trade_setup.action}
          </div>
        </div>
      </div>

      {/* POI */}
      <Card title="Area of Interest (POI)">
        <p className="text-sm text-gray-100 leading-relaxed">{analysis.poi}</p>
      </Card>

      {/* Execution + Risk */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card title="Trade Execution">
          <Field label="Entry Zone" value={analysis.trade_setup.entry_zone} />
          <Field
            label="Confirmation Needed"
            value={analysis.trade_setup.confirmation_needed}
          />
        </Card>

        <Card title="Risk Management">
          <Field label="Stop Loss" value={analysis.risk_management.stop_loss} />
          <Field
            label="Take Profit"
            value={analysis.risk_management.take_profit}
          />
          <Field
            label="Risk : Reward"
            value={analysis.risk_management.risk_reward_ratio}
          />
        </Card>
      </div>

      {/* Notes */}
      <Card title="Analysis Notes">
        <p className="text-sm text-muted leading-relaxed whitespace-pre-line">
          {analysis.analysis_notes}
        </p>
      </Card>
    </div>
  );
}
