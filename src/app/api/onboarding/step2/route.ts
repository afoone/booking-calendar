import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { z } from "zod";

const step2Schema = z.object({
  businessId: z.string(),
  workingHours: z.array(
    z.object({
      dayOfWeek: z.number().min(0).max(6),
      startTime: z.string(),
      endTime: z.string(),
      isActive: z.boolean(),
    })
  ),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const data = step2Schema.parse(body);

    // Delete existing working hours
    await db.workingHour.deleteMany({
      where: { businessId: data.businessId },
    });

    // Create new working hours
    const workingHours = await db.workingHour.createMany({
      data: data.workingHours.map((wh) => ({
        businessId: data.businessId,
        dayOfWeek: wh.dayOfWeek,
        startTime: wh.startTime,
        endTime: wh.endTime,
        isActive: wh.isActive,
      })),
    });

    // Update onboarding step
    await db.business.update({
      where: { id: data.businessId },
      data: { onboardingStep: 2 },
    });

    return NextResponse.json({ success: true, workingHours });
  } catch (error) {
    console.error("Error in step2:", error);
    return NextResponse.json(
      { error: "Error al guardar los horarios" },
      { status: 500 }
    );
  }
}
