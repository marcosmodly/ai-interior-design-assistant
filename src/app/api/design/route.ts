import { NextRequest, NextResponse } from "next/server";
import { generateDesign } from "@/lib/design";

export const maxDuration = 60;

const ALLOWED_MEDIA_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export async function POST(req: NextRequest) {
  let body: {
    base64Image?: string;
    mediaType?: string;
    style?: string;
    notes?: string;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const { base64Image, mediaType, style } = body;

  if (!base64Image) {
    return NextResponse.json({ error: "base64Image is required." }, { status: 400 });
  }
  if (!mediaType || !ALLOWED_MEDIA_TYPES.has(mediaType)) {
    return NextResponse.json(
      { error: "Unsupported image type. Use JPEG, PNG, or WebP." },
      { status: 400 }
    );
  }
  if (!style?.trim()) {
    return NextResponse.json({ error: "A style is required." }, { status: 400 });
  }

  try {
    const result = await generateDesign({
      base64Image,
      mediaType: mediaType as "image/jpeg" | "image/png" | "image/webp",
      style: style.trim(),
      notes: body.notes,
    });
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Something went wrong generating the design.";
    const status = message.includes("ANTHROPIC_API_KEY")
      ? 503
      : message.includes("too large")
      ? 413
      : 502;
    return NextResponse.json({ error: message }, { status });
  }
}
