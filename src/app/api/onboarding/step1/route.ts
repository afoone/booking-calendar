import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { z } from "zod";

const step1Schema = z.object({
  businessId: z.string(),
  name: z.string().min(2),
  description: z.string().optional(),
  phone: z.string().optional(),
  timezone: z.string(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const data = step1Schema.parse(body);

    const business = await db.business.update({
      where: { id: data.businessId },
      data: {
        name: data.name,
        description: data.description || null,
        phone: data.phone || null,
        timezone: data.timezone,
        onboardingStep: 1,
      },
    });

    return NextResponse.json({ success: true, business });
  } catch (error) {
    console.error("Error in step1:", error);
    return NextResponse.json(
      { error: "Error al guardar la información" },
      { status: 500 }
    );
  }
}
