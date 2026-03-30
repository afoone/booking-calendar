import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET /api/public/[slug] - Get business info and services
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    const business = await db.business.findUnique({
      where: { slug },
      include: {
        services: {
          where: { isActive: true },
          orderBy: { name: "asc" },
        },
        workingHours: {
          where: { isActive: true },
          orderBy: { dayOfWeek: "asc" },
        },
      },
    });

    if (!business) {
      return NextResponse.json(
        { error: "Negocio no encontrado" },
        { status: 404 }
      );
    }

    // Transform working hours into a more usable format
    const workingHoursMap: Record<number, { start: string; end: string }[]> = {};
    business.workingHours.forEach((wh) => {
      if (!workingHoursMap[wh.dayOfWeek]) {
        workingHoursMap[wh.dayOfWeek] = [];
      }
      workingHoursMap[wh.dayOfWeek].push({
        start: wh.startTime,
        end: wh.endTime,
      });
    });

    return NextResponse.json({
      business: {
        id: business.id,
        name: business.name,
        description: business.description,
        phone: business.phone,
        timezone: business.timezone,
      },
      services: business.services.map((s) => ({
        id: s.id,
        name: s.name,
        description: s.description,
        duration: s.duration,
        price: s.price,
      })),
      workingHours: workingHoursMap,
    });
  } catch (error) {
    console.error("Error fetching public business info:", error);
    return NextResponse.json(
      { error: "Error al obtener información del negocio" },
      { status: 500 }
    );
  }
}
