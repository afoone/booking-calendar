import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET /api/public/[slug]/availability?date=YYYY-MM-DD&serviceId=xxx
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const { searchParams } = new URL(request.url);
    const dateStr = searchParams.get("date");
    const serviceId = searchParams.get("serviceId");

    if (!dateStr || !serviceId) {
      return NextResponse.json(
        { error: "Fecha y servicio son requeridos" },
        { status: 400 }
      );
    }

    // Get business with working hours and service
    const business = await db.business.findUnique({
      where: { slug },
      include: {
        workingHours: {
          where: { isActive: true },
        },
        services: {
          where: { id: serviceId, isActive: true },
        },
      },
    });

    if (!business || business.services.length === 0) {
      return NextResponse.json(
        { error: "Negocio o servicio no encontrado" },
        { status: 404 }
      );
    }

    const service = business.services[0];
    const date = new Date(dateStr + "T00:00:00");
    const dayOfWeek = date.getDay();

    // Find working hours for this day
    const dayWorkingHours = business.workingHours.filter(
      (wh) => wh.dayOfWeek === dayOfWeek
    );

    if (dayWorkingHours.length === 0) {
      return NextResponse.json({ slots: [] });
    }

    // Get existing bookings for this date
    const startOfDay = new Date(dateStr + "T00:00:00");
    const endOfDay = new Date(dateStr + "T23:59:59");

    const existingBookings = await db.booking.findMany({
      where: {
        businessId: business.id,
        date: {
          gte: startOfDay,
          lte: endOfDay,
        },
        status: {
          notIn: ["CANCELLED"],
        },
      },
      include: {
        service: true,
      },
    });

    // Generate available slots
    const slots: string[] = [];
    const slotDuration = service.duration;
    const bufferMinutes = 0; // Buffer between appointments

    for (const workHour of dayWorkingHours) {
      const [startHour, startMin] = workHour.startTime.split(":").map(Number);
      const [endHour, endMin] = workHour.endTime.split(":").map(Number);

      let currentSlot = new Date(date);
      currentSlot.setHours(startHour, startMin, 0, 0);

      const endTime = new Date(date);
      endTime.setHours(endHour, endMin, 0, 0);

      while (currentSlot < endTime) {
        const slotEnd = new Date(currentSlot.getTime() + slotDuration * 60000);

        // Check if slot end time is within working hours
        if (slotEnd > endTime) break;

        // Check if slot overlaps with any existing booking
        const isBooked = existingBookings.some((booking) => {
          const bookingStart = new Date(booking.date);
          const bookingEnd = new Date(
            bookingStart.getTime() + booking.service.duration * 60000
          );

          return (
            (currentSlot >= bookingStart && currentSlot < bookingEnd) ||
            (slotEnd > bookingStart && slotEnd <= bookingEnd) ||
            (currentSlot <= bookingStart && slotEnd >= bookingEnd)
          );
        });

        if (!isBooked) {
          // Format time as HH:mm
          const hours = currentSlot.getHours().toString().padStart(2, "0");
          const minutes = currentSlot.getMinutes().toString().padStart(2, "0");
          slots.push(`${hours}:${minutes}`);
        }

        // Move to next slot
        currentSlot = new Date(currentSlot.getTime() + (slotDuration + bufferMinutes) * 60000);
      }
    }

    // Sort slots
    slots.sort();

    return NextResponse.json({
      slots,
      timezone: business.timezone,
    });
  } catch (error) {
    console.error("Error fetching availability:", error);
    return NextResponse.json(
      { error: "Error al obtener disponibilidad" },
      { status: 500 }
    );
  }
}
