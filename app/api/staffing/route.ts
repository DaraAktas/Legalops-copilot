import { NextResponse } from "next/server";
import { staffingService } from "@/lib/services/StaffingService";

export async function POST(req: Request) {
  const body = await req.json();
  const result = await staffingService.estimate(body);
  return NextResponse.json(result);
}
