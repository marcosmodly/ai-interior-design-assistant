import Anthropic from "@anthropic-ai/sdk";
import type { DesignResult } from "./types";

const MODEL = "claude-sonnet-4-5";
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5MB

const DESIGN_TOOL = {
  name: "submit_design",
  description: "Submit a full interior design plan for the room in the uploaded photo.",
  input_schema: {
    type: "object" as const,
    properties: {
      roomType: {
        type: "string",
        description: "What kind of room this is, inferred from the photo, e.g. 'Living room', 'Bedroom'.",
      },
      concept: {
        type: "string",
        description: "A 2-4 sentence description of the overall design concept for this room in the requested style, referencing what's actually in the photo (layout, windows, existing furniture worth keeping, etc).",
      },
      colorPalette: {
        type: "array",
        description: "4-6 colors that make up the palette, in an order that suggests walls -> large furniture -> accents.",
        items: {
          type: "object",
          properties: {
            name: { type: "string", description: "A human name for the color, e.g. 'Warm Sand', 'Charcoal'." },
            hex: { type: "string", description: "A hex code, e.g. '#D8C3A5'." },
          },
          required: ["name", "hex"],
        },
      },
      furniture: {
        type: "array",
        description: "4-8 specific furniture/decor pieces to add or swap in, fitting the room's actual size and layout as seen in the photo.",
        items: {
          type: "object",
          properties: {
            item: { type: "string", description: "e.g. 'Boucle accent chair'." },
            description: { type: "string", description: "Why this piece fits, and where it would go in the room." },
            approxDimensions: { type: "string", description: "Approximate size, e.g. '75 x 80 x 85 cm (W x D x H)'." },
            materials: { type: "string", description: "e.g. 'Oak frame, boucle upholstery'." },
            searchQuery: { type: "string", description: "A short, generic shopping search phrase for this item, e.g. 'boucle accent chair oak frame' — not a brand or specific product name." },
          },
          required: ["item", "description", "approxDimensions", "materials", "searchQuery"],
        },
      },
      materials: {
        type: "array",
        items: { type: "string" },
        description: "3-6 room-level material/finish suggestions: flooring, wall treatment, textiles, etc.",
      },
      lighting: {
        type: "array",
        items: { type: "string" },
        description: "3-5 lighting suggestions: fixture types, placement, and warmth/color temperature.",
      },
    },
    required: ["roomType", "concept", "colorPalette", "furniture", "materials", "lighting"],
  },
};

export async function generateDesign(params: {
  base64Image: string;
  mediaType: "image/jpeg" | "image/png" | "image/webp";
  style: string;
  notes?: string;
}): Promise<DesignResult> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error("ANTHROPIC_API_KEY is not configured. Add it to .env.local to use this app.");
  }

  const byteLength = Math.ceil((params.base64Image.length * 3) / 4);
  if (byteLength > MAX_IMAGE_BYTES) {
    throw new Error("Image is too large (5MB limit).");
  }

  const anthropic = new Anthropic({ apiKey });

  const message = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 4096,
    tools: [DESIGN_TOOL],
    tool_choice: { type: "tool", name: "submit_design" },
    messages: [
      {
        role: "user",
        content: [
          {
            type: "image",
            source: {
              type: "base64",
              media_type: params.mediaType,
              data: params.base64Image,
            },
          },
          {
            type: "text",
            text: [
              `Redesign this room in a "${params.style}" style.`,
              params.notes?.trim() ? `Additional notes from the homeowner: ${params.notes.trim()}` : "",
              "Base every suggestion on what's actually visible in the photo — room size, natural light, existing layout — rather than generic advice. Give concrete furniture pieces with approximate real-world dimensions, not vague categories.",
            ]
              .filter(Boolean)
              .join("\n\n"),
          },
        ],
      },
    ],
  });

  const toolUse = message.content.find(
    (block): block is Anthropic.ToolUseBlock => block.type === "tool_use"
  );
  if (!toolUse) {
    throw new Error("The AI didn't return a structured design. Try again.");
  }

  const result = toolUse.input as Omit<DesignResult, "style">;
  return { ...result, style: params.style };
}
