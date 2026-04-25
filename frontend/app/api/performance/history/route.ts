import { NextResponse } from "next/server";
import { performanceHistoryResponseSchema } from "@/types/performance";

const BACKEND_API_URL =
  process.env.BACKEND_API_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  "http://localhost:4000/api";

export async function GET(request: Request): Promise<NextResponse> {
  const { searchParams } = new URL(request.url);
  const limit = searchParams.get("limit");
  const qs = limit ? `?limit=${encodeURIComponent(limit)}` : "";

  try {
    const response = await fetch(`${BACKEND_API_URL}/performance/history${qs}`, {
      method: "GET",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json"
      }
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: `Backend request failed with ${response.status}` },
        { status: response.status }
      );
    }

    const payload = await response.json();
    const parsed = performanceHistoryResponseSchema.safeParse(payload);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Backend payload does not match expected history schema",
          details: parsed.error.flatten()
        },
        { status: 502 }
      );
    }

    return NextResponse.json(parsed.data, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      {
        error: "Unable to reach backend API",
        details: error instanceof Error ? error.message : "Unknown error"
      },
      { status: 502 }
    );
  }
}
