import { db } from "@/db";
import { selectionHistory } from "@/db/schema";
import { desc } from "drizzle-orm";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const history = await db
      .select()
      .from(selectionHistory)
      .orderBy(desc(selectionHistory.createdAt))
      .limit(50);
    return NextResponse.json(history);
  } catch (error) {
    console.error("History fetch error:", error);
    return NextResponse.json({ error: "Failed to fetch history" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { materialName, rpm, feedRate, temperature, coolantStatus } = body;

    if (!materialName || !rpm || !feedRate || !temperature || !coolantStatus) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const inserted = await db
      .insert(selectionHistory)
      .values({
        materialName,
        rpm,
        feedRate,
        temperature,
        coolantStatus,
      })
      .returning();

    return NextResponse.json(inserted[0]);
  } catch (error) {
    console.error("History save error:", error);
    return NextResponse.json({ error: "Failed to save history" }, { status: 500 });
  }
}
