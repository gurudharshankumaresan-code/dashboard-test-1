import { db } from "@/db";
import { materials } from "@/db/schema";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const allMaterials = await db.select().from(materials);
    return NextResponse.json(allMaterials);
  } catch (error) {
    console.error("Materials fetch error:", error);
    return NextResponse.json({ error: "Failed to fetch materials" }, { status: 500 });
  }
}
