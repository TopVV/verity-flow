import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { analyzeReviewItem } from "@/lib/ai/analyze";
import { analyzeRequestSchema } from "@/lib/ai/contracts";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const payload = analyzeRequestSchema.parse(await request.json());
    const result = await analyzeReviewItem(payload);
    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json({ error: "Invalid analysis request", details: error.flatten() }, { status: 400 });
    }
    console.error("AI analysis failed", error);
    return NextResponse.json({ error: "Analysis could not be completed" }, { status: 502 });
  }
}
