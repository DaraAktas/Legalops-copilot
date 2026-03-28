import { NextResponse } from "next/server";
import { MATTERS } from "@/lib/dummy-data";

export async function GET() {
  return NextResponse.json(MATTERS);
}
