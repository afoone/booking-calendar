import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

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
        services: {
          where: { isActive: true },
          select: { id: true },
        },
        workingHours: {
          where: { isActive: true },
          select: { id: true },
        },
      },
    });

    if (!business) {
      return NextResponse.json({ error: "Business not found" }, { status: 404 });
    }

    return NextResponse.json({
      id: business.id,
      name: business.name,
      slug: business.slug,
      description: business.description,
      phone: business.phone,
      timezone: business.timezone,
      onboardingCompleted: business.onboardingCompleted,
      hasServices: business.services.length > 0,
      hasWorkingHours: business.workingHours.length > 0,
    });
  } catch (error) {
    console.error("Error fetching business data:", error);
    return NextResponse.json({ error: "Error fetching business data" }, { status: 500 });
  }
}
