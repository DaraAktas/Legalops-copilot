import { NextResponse } from "next/server";
import { CONTRACTS } from "@/lib/dummy-data";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type");
  const status = searchParams.get("status");
  const q = searchParams.get("q")?.toLowerCase();

  let result = [...CONTRACTS];

  if (type) result = result.filter((c) => c.type === type);
  if (status) result = result.filter((c) => c.status === status);
  if (q) {
    result = result.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.counterparty.toLowerCase().includes(q) ||
        c.tags.some((t) => t.includes(q))
    );
  }

  return NextResponse.json(result);
}
