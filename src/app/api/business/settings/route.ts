import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { z } from "zod";

const settingsSchema = z.object({
  name: z.string().min(2),
  description: z.string().optional().nullable(),
  phone: z.string().optional().nullable(),
  timezone: z.string(),
  workingHours: z.array(
    z.object({
      dayOfWeek: z.number().min(0).max(6),
      startTime: z.string(),
      endTime: z.string(),
      isActive: z.boolean(),
    })
  ).optional(),
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const businessId = searchParams.get("businessId");

    if (!businessId) {
      return NextResponse.json({ error: "Business ID required" }, { status: 400 });
    }

    const business = await db.business.findUnique({
      where: { id: businessId },
      include: {
        workingHours: {
          orderBy: { dayOfWeek: "asc" },
        },
      },
    });

    if (!business) {
      return NextResponse.json({ error: "Business not found" }, { status: 404 });
    }

    return NextResponse.json({
      settings: {
        name: business.name,
        description: business.description,
        phone: business.phone,
        timezone: business.timezone,
        workingHours: business.workingHours,
      },
    });
  } catch (error) {
    console.error("Error fetching settings:", error);
    return NextResponse.json({ error: "Error fetching settings" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const businessId = searchParams.get("businessId");
    const body = await request.json();
    const data = settingsSchema.parse(body);

    if (!businessId) {
      return NextResponse.json({ error: "Business ID required" }, { status: 400 });
    }

    // Update business info
    const business = await db.business.update({
      where: { id: businessId },
      data: {
        name: data.name,
        description: data.description,
        phone: data.phone,
        timezone: data.timezone,
      },
    });

    // Update working hours if provided
    if (data.workingHours) {
      await db.workingHour.deleteMany({
        where: { businessId },
      });

      await db.workingHour.createMany({
        data: data.workingHours.map((wh) => ({
          businessId,
          dayOfWeek: wh.dayOfWeek,
          startTime: wh.startTime,
          endTime: wh.endTime,
          isActive: wh.isActive,
        })),
      });
    }

    return NextResponse.json({ success: true, business });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      );
    }
    console.error("Error updating settings:", error);
    return NextResponse.json({ error: "Error updating settings" }, { status: 500 });
  }
}
