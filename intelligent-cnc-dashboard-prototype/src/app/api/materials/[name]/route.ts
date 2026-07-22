import { db } from "@/db";
import { materials } from "@/db/schema";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ name: string }> }
) {
  try {
    const { name } = await params;
    const material = await db.select().from(materials).where(eq(materials.name, name));

    if (material.length === 0) {
      return NextResponse.json({ error: "Material not found" }, { status: 404 });
    }

    // Generate G-code based on material parameters
    const m = material[0];
    const gcode = generateGcode(m);

    return NextResponse.json({ ...m, gcode });
  } catch (error) {
    console.error("Material fetch error:", error);
    return NextResponse.json({ error: "Failed to fetch material" }, { status: 500 });
  }
}

function generateGcode(m: { name: string; rpm: number; feedRate: number; coolantType: string; tool: string }): string {
  const lines: string[] = [
    "% CNC Program — " + m.name.toUpperCase(),
    "O0001 (" + m.name + " TURNING OPERATION)",
    "",
    "; === SETUP ===",
    "G28 U0 W0                          ; HOME POSITION",
    "G50 S" + m.rpm + "                     ; SET MAX RPM",
    "T0101                               ; SELECT TOOL: " + m.tool,
    "M08                                 ; COOLANT ON — " + m.coolantType,
    "G96 S" + m.rpm + " M03               ; CONSTANT SURFACE SPEED, CW SPINDLE",
    "",
    "; === RAPID TO START ===",
    "G00 X52.0 Z5.0                      ; RAPID APPROACH",
    "",
    "; === ROUGHING PASS 1 ===",
    "G01 X40.0 Z-25.0 F" + m.feedRate + "       ; LINEAR CUT, FEED " + m.feedRate + " mm/min",
    "G01 X45.0 Z-25.0                    ; RETRACT X",
    "G00 Z5.0                            ; RAPID RETRACT Z",
    "",
    "; === ROUGHING PASS 2 ===",
    "G00 X38.0 Z5.0                      ; APPROACH PASS 2",
    "G01 X30.0 Z-25.0 F" + m.feedRate + "       ; SECOND CUT",
    "G01 X45.0 Z-25.0                    ; RETRACT X",
    "G00 Z5.0                            ; RAPID RETRACT Z",
    "",
    "; === FINISHING PASS ===",
    "G00 X28.0 Z5.0                      ; APPROACH FINISH",
    "G01 X25.0 Z-25.0 F" + Math.round(m.feedRate * 0.5) + "     ; FINISH CUT (50% FEED)",
    "G01 X45.0 Z-25.0                    ; RETRACT",
    "G00 Z5.0                            ; RETRACT",
    "",
    "; === CHAMFER ===",
    "G00 X25.0 Z5.0                      ; CHAMFER START",
    "G01 X23.0 Z3.0 F" + Math.round(m.feedRate * 0.3) + "     ; 2mm CHAMFER",
    "",
    "; === END ===",
    "G28 U0 W0                           ; RETURN HOME",
    "M09                                 ; COOLANT OFF",
    "M05                                 ; SPINDLE OFF",
    "M30                                 ; PROGRAM END",
    "%",
  ];
  return lines.join("\n");
}
