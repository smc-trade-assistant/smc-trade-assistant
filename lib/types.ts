// Shared types + the strict JSON schema the vision model is forced to return.
// The schema is enforced server-side via `output_config.format` (structured
// outputs), so the frontend can parse `TradeAnalysis` without defensive guards.

export type TradeAction = "Long" | "Short" | "No Trade";

export interface TradeAnalysis {
  bias: string;
  poi: string;
  trade_setup: {
    action: TradeAction;
    entry_zone: string;
    confirmation_needed: string;
  };
  risk_management: {
    stop_loss: string;
    take_profit: string;
    risk_reward_ratio: string;
  };
  /** Free-text rationale tying the SMC playbook to what was seen on the chart(s). */
  analysis_notes: string;
}

// JSON Schema (a subset that structured outputs supports: no min/max, every
// object has additionalProperties:false + required). This is the contract.
export const TRADE_ANALYSIS_SCHEMA = {
  type: "object",
  properties: {
    bias: {
      type: "string",
      description:
        "Bullish or Bearish, with the reasoning from liquidity targets and Quarter Theory.",
    },
    poi: {
      type: "string",
      description:
        "Point of Interest: the specific FVG, IFVG, BPR, Order Block, or SMT identified.",
    },
    trade_setup: {
      type: "object",
      properties: {
        action: {
          type: "string",
          enum: ["Long", "Short", "No Trade"],
        },
        entry_zone: {
          type: "string",
          description:
            "Specific price area or conceptual zone, e.g. 'Retracement into 15m FVG'.",
        },
        confirmation_needed: {
          type: "string",
          description:
            "What to wait for before entering, e.g. 'Wait for 1m shift in market structure'.",
        },
      },
      required: ["action", "entry_zone", "confirmation_needed"],
      additionalProperties: false,
    },
    risk_management: {
      type: "object",
      properties: {
        stop_loss: {
          type: "string",
          description: "Exact logical placement, e.g. 'Just below the IFVG / Order Block'.",
        },
        take_profit: {
          type: "string",
          description: "Next logical internal/external liquidity pool.",
        },
        risk_reward_ratio: {
          type: "string",
          description:
            "Estimated RR (must be >= 1:2). If RR < 1:2, action must be 'No Trade'.",
        },
      },
      required: ["stop_loss", "take_profit", "risk_reward_ratio"],
      additionalProperties: false,
    },
    analysis_notes: {
      type: "string",
      description:
        "Concise rationale connecting the observed price action to the SMC playbook.",
    },
  },
  required: ["bias", "poi", "trade_setup", "risk_management", "analysis_notes"],
  additionalProperties: false,
} as const;
