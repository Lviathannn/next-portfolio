import { NextResponse } from "next/server";

const CMS_API_URL = (
  process.env.CMS_API_URL ||
  process.env.NEXT_PUBLIC_CMS_API_URL ||
  "http://localhost:4000"
).replace(/\/+$/, "");

type RouteContext = {
  params: Promise<{ command: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const { command } = await context.params;
  const normalized = command.trim().toLowerCase();

  if (!normalized) {
    return NextResponse.json({ error: "Command is required" }, { status: 400 });
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 4000);

  try {
    const response = await fetch(
      `${CMS_API_URL}/api/public/terminal/execute/${encodeURIComponent(normalized)}`,
      {
        cache: "no-store",
        signal: controller.signal,
      },
    );

    const json = await response.json().catch(() => null);

    if (!response.ok) {
      return NextResponse.json(
        json ?? { error: `Command not found: ${normalized}` },
        { status: response.status },
      );
    }

    return NextResponse.json(json, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return NextResponse.json(
      { error: "Terminal API unavailable" },
      { status: 503 },
    );
  } finally {
    clearTimeout(timeoutId);
  }
}
