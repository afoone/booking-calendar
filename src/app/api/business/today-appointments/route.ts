import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const businessId = searchParams.get("businessId");

    if (!businessId) {
      return NextResponse.json({ error: "Business ID required" }, { status: 400 });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const bookings = await db.booking.findMany({
      where: {
        businessId,
        date: {
          gte: today,
          lt: tomorrow,
        },
      },
      include: {
        customer: true,
        service: true,
      },
      orderBy: { date: "asc" },
    });

    const appointments = bookings.map((booking) => ({
      id: booking.id,
      time: booking.date.toLocaleTimeString("es-MX", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }),
      customerName: booking.customer.name,
      serviceName: booking.service.name,
      status: booking.status,
      duration: booking.service.duration,
    }));

    return NextResponse.json({ appointments });
  } catch (error) {
    console.error("Error fetching appointments:", error);
    return NextResponse.json({ error: "Error fetching appointments" }, { status: 500 });
  }
}
