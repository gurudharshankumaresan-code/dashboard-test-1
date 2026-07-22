import { db } from "@/db";
import { materials } from "@/db/schema";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    // Check if materials already exist
    const existing = await db.select().from(materials);
    if (existing.length > 0) {
      return NextResponse.json({ message: "Materials already seeded", count: existing.length, materials: existing });
    }

    // Seed the 6 CNC materials
    const seedData = [
      {
        name: "Aluminium",
        rpm: 2000,
        feedRate: 300,
        tool: "HSS Single Point",
        coolantType: "Water-based Emulsion",
        materialConstant: 0.012,
        colorCode: "#607D8B",
        description: "Lightweight, high machinability — ideal for rapid prototyping",
      },
      {
        name: "Mild Steel",
        rpm: 800,
        feedRate: 150,
        tool: "Carbide Insert T30",
        coolantType: "Oil-based Cutting Fluid",
        materialConstant: 0.045,
        colorCode: "#795548",
        description: "General purpose structural steel — moderate hardness",
      },
      {
        name: "EN24",
        rpm: 600,
        feedRate: 120,
        tool: "Carbide Insert C2",
        coolantType: "Synthetic Coolant",
        materialConstant: 0.065,
        colorCode: "#5D4037",
        description: "High tensile alloy steel — demanding applications",
      },
      {
        name: "SS304",
        rpm: 500,
        feedRate: 100,
        tool: "Carbide Insert K20",
        coolantType: "Oil-based Cutting Fluid",
        materialConstant: 0.075,
        colorCode: "#9E9E9E",
        description: "Austenitic stainless steel — corrosion resistant",
      },
      {
        name: "Cast Iron",
        rpm: 400,
        feedRate: 80,
        tool: "Carbide Insert C5",
        coolantType: "Dry / Air Blast",
        materialConstant: 0.035,
        colorCode: "#424242",
        description: "Brittle, excellent damping — no liquid coolant needed",
      },
      {
        name: "Brass",
        rpm: 2500,
        feedRate: 350,
        tool: "HSS Single Point",
        coolantType: "Water-based Emulsion",
        materialConstant: 0.008,
        colorCode: "#CDDC39",
        description: "Soft, high machinability — decorative & electrical uses",
      },
    ];

    const inserted = await db.insert(materials).values(seedData).returning();

    return NextResponse.json({ message: "Materials seeded successfully", count: inserted.length, materials: inserted });
  } catch (error) {
    console.error("Seed error:", error);
    return NextResponse.json({ error: "Failed to seed materials" }, { status: 500 });
  }
}
