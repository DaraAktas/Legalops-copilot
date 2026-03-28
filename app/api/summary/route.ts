import { NextResponse } from "next/server";
import { summaryService } from "@/lib/services/SummaryService";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const contractId = searchParams.get("contractId");

  if (!contractId) {
    return NextResponse.json({ error: "contractId is required" }, { status: 400 });
  }

  const summary = await summaryService.summarize(contractId);
  return NextResponse.json(summary);
}
