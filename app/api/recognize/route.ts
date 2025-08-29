// app/api/recognize/route.ts
import { NextRequest } from "next/server";
import { z } from "zod";
import { openai } from "@ai-sdk/openai";
import { generateObject } from "ai";

const DetectedItem = z.object({
  label: z.string(),
  keywords: z.array(z.string()).optional(),
  description: z.string().optional()
});

const DetectResponse = z.object({
  items: z.array(DetectedItem)
});

export async function POST(req: NextRequest) {
  try {
    const { imageDataUrl } = await req.json();
    if (!imageDataUrl || typeof imageDataUrl !== "string") {
      return new Response(JSON.stringify({ error: "imageDataUrl missing" }), { status: 400 });
    }

    const result = await generateObject({
      model: openai("gpt-4o-mini"),
      schema: DetectResponse,
      prompt: `You are looking at a 3D scene screenshot from A‑Frame (simple shapes).
Return a short list of prominent items you can recognize. Prefer descriptive labels (e.g. "red cube", "green sphere"). Include 1‑line helpful descriptions. Also include 1‑3 lowercase keywords per item for simple matching (e.g. ["cube","red"]).`,
      messages: [
        {
          role: "user",
          content: [
            { type: "input_text", text: "Analyze this image and extract item labels with short descriptions." },
            { type: "input_image", image: imageDataUrl }
          ]
        }
      ]
    });

    return new Response(JSON.stringify(result.object), { headers: { "content-type": "application/json" } });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err?.message || "unknown error" }), { status: 500 });
  }
}
