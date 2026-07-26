import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { assistantRequestSchema } from "@/lib/ai/assistant-contracts";
import { streamAssistantResponse } from "@/lib/ai/assistant";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const payload = assistantRequestSchema.parse(await request.json());
    return new Response(streamAssistantResponse(payload, request.signal), {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    if (error instanceof ZodError) return NextResponse.json({ error: "Invalid assistant request" }, { status: 400 });
    console.error("AI assistant failed", error);
    return NextResponse.json({ error: "Assistant response could not be started" }, { status: 502 });
  }
}
