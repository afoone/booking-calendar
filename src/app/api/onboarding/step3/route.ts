import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { z } from "zod";

const step3Schema = z.object({
  businessId: z.string(),
  service: z.object({
    name: z.string().min(2),
    duration: z.number().min(5),
    price: z.number().min(0),
  }),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const data = step3Schema.parse(body);

    // Create the first service
    const service = await db.service.create({
      data: {
        businessId: data.businessId,
        name: data.service.name,
        duration: data.service.duration,
        price: data.service.price,
      },
    });

    // Mark onboarding as completed
    const business = await db.business.update({
      where: { id: data.businessId },
      data: {
        onboardingCompleted: true,
        onboardingStep: 3,
      },
    });

    return NextResponse.json({ success: true, service, business });
  } catch (error) {
    console.error("Error in step3:", error);
    return NextResponse.json(
      { error: "Error al crear el servicio" },
      { status: 500 }
    );
  }
}
