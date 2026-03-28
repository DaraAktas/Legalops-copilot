import { NextResponse } from "next/server";
import { riskService } from "@/lib/services/RiskService";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const contractId = searchParams.get("contractId");

  if (!contractId) {
    return NextResponse.json({ error: "contractId is required" }, { status: 400 });
  }

  const report = await riskService.analyze(contractId);
  return NextResponse.json(report);
}
