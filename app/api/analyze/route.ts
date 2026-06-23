import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { SYSTEM_PROMPT, userInstruction } from "@/lib/systemPrompt";
import { TRADE_ANALYSIS_SCHEMA, type TradeAnalysis } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60; // vision + reasoning can take a while

const MODEL = process.env.ANTHROPIC_MODEL || "claude-opus-4-8";

const ALLOWED_MEDIA = new Set([
  "image/png",
  "image/jpeg",
  "image/gif",
  "image/webp",
]);

interface IncomingImage {
  media_type: string;
  data: string; // base64, no data: prefix
}

export async function POST(req: NextRequest) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "Server is missing ANTHROPIC_API_KEY. Add it to .env.local." },
      { status: 500 },
    );
  }

  let images: IncomingImage[];
  try {
    const body = await req.json();
    images = body.images;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (!Array.isArray(images) || images.length === 0) {
    return NextResponse.json(
      { error: "Upload at least one chart screenshot." },
      { status: 400 },
    );
  }
  if (images.length > 4) {
    return NextResponse.json(
      { error: "Maximum of 4 charts per analysis." },
      { status: 400 },
    );
  }
  for (const img of images) {
    if (!img?.data || !ALLOWED_MEDIA.has(img?.media_type)) {
      return NextResponse.json(
        { error: "Each image must be PNG, JPEG, GIF, or WebP." },
        { status: 400 },
      );
    }
  }

  const client = new Anthropic({ apiKey });

  // Build a single user turn: all image blocks first, then the text instruction.
  const content: Anthropic.ContentBlockParam[] = images.map((img) => ({
    type: "image",
    source: {
      type: "base64",
      media_type: img.media_type as
        | "image/png"
        | "image/jpeg"
        | "image/gif"
        | "image/webp",
      data: img.data,
    },
  }));
  content.push({ type: "text", text: userInstruction(images.length) });

  try {
    const response = await client.messages.create({
      model: MODEL,
      max_tokens: 4096,
      system: SYSTEM_PROMPT,
      // Structured outputs: the response is guaranteed to match our schema,
      // so the frontend never has to parse loose prose into JSON.
      output_config: {
        format: {
          type: "json_schema",
          schema: TRADE_ANALYSIS_SCHEMA,
        },
      },
      messages: [{ role: "user", content }],
    });

    if (response.stop_reason === "refusal") {
      return NextResponse.json(
        {
          error:
            "The model declined to analyze this image. Try a clearer chart screenshot.",
        },
        { status: 422 },
      );
    }

    // With output_config.format the first text block is valid JSON.
    const textBlock = response.content.find((b) => b.type === "text");
    if (!textBlock || textBlock.type !== "text") {
      return NextResponse.json(
        { error: "The model returned no analysis. Please try again." },
        { status: 502 },
      );
    }

    const analysis = JSON.parse(textBlock.text) as TradeAnalysis;
    return NextResponse.json({ analysis });
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) {
      return NextResponse.json(
        { error: "Rate limited. Wait a moment and try again." },
        { status: 429 },
      );
    }
    if (err instanceof Anthropic.APIError) {
      return NextResponse.json(
        { error: `Vision API error: ${err.message}` },
        { status: err.status ?? 502 },
      );
    }
    console.error("Unexpected analyze error:", err);
    return NextResponse.json(
      { error: "Unexpected server error during analysis." },
      { status: 500 },
    );
  }
}
