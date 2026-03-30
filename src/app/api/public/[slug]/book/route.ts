import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { sendBookingConfirmationEmail } from "@/lib/email/sendgrid";
import { notifySlotBooked } from "@/lib/realtime/notify";

// POST /api/public/[slug]/book - Create a booking
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const body = await request.json();

    const { serviceId, date, time, customerName, customerEmail, customerPhone, notes } = body;

    // Validate required fields
    if (!serviceId || !date || !time || !customerName || !customerEmail) {
      return NextResponse.json(
        { error: "Faltan campos requeridos" },
        { status: 400 }
      );
    }

    // Get business
    const business = await db.business.findUnique({
      where: { slug },
      include: {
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

    // Create datetime from date and time
    const [hours, minutes] = time.split(":").map(Number);
    const bookingDate = new Date(date + "T00:00:00");
    bookingDate.setHours(hours, minutes, 0, 0);

    // Check if the slot is still available
    const bookingEnd = new Date(bookingDate.getTime() + service.duration * 60000);

    const conflictingBooking = await db.booking.findFirst({
      where: {
        businessId: business.id,
        date: bookingDate,
        status: {
          notIn: ["CANCELLED"],
        },
      },
      include: {
        service: true,
      },
    });

    if (conflictingBooking) {
      const conflictStart = new Date(conflictingBooking.date);
      const conflictEnd = new Date(
        conflictStart.getTime() + conflictingBooking.service.duration * 60000
      );

      if (
        (bookingDate >= conflictStart && bookingDate < conflictEnd) ||
        (bookingEnd > conflictStart && bookingEnd <= conflictEnd) ||
        (bookingDate <= conflictStart && bookingEnd >= conflictEnd)
      ) {
        return NextResponse.json(
          { error: "Este horario ya no está disponible" },
          { status: 409 }
        );
      }
    }

    // Find or create customer
    let customer = await db.customer.findUnique({
      where: {
        businessId_email: {
          businessId: business.id,
          email: customerEmail.toLowerCase(),
        },
      },
    });

    if (!customer) {
      customer = await db.customer.create({
        data: {
          businessId: business.id,
          email: customerEmail.toLowerCase(),
          name: customerName,
          phone: customerPhone || null,
        },
      });
    } else {
      // Update customer info if provided
      if (customerPhone && customer.phone !== customerPhone) {
        await db.customer.update({
          where: { id: customer.id },
          data: { phone: customerPhone, name: customerName },
        });
      }
    }

    // Create booking
    const booking = await db.booking.create({
      data: {
        businessId: business.id,
        serviceId: service.id,
        customerId: customer.id,
        date: bookingDate,
        notes: notes || null,
        status: "PENDING",
      },
      include: {
        service: true,
        customer: true,
      },
    });

    // Notify WebSocket server about the booked slot (non-blocking)
    notifySlotBooked(slug, date, service.id, time).catch((error) => {
      console.error("Failed to notify WebSocket:", error);
    });

    // Send confirmation email (non-blocking)
    sendBookingConfirmationEmail({
      to: customer.email,
      customerName: customer.name,
      businessId: business.id,
      businessName: business.name,
      bookingId: booking.id,
      serviceName: service.name,
      date: bookingDate,
      duration: service.duration,
      price: service.price,
      notes: notes || undefined,
    }).catch((error) => {
      console.error("Failed to send confirmation email:", error);
    });

    return NextResponse.json({
      success: true,
      booking: {
        id: booking.id,
        serviceName: booking.service.name,
        date: booking.date.toISOString(),
        duration: booking.service.duration,
        price: booking.service.price,
        status: booking.status,
        customer: {
          name: booking.customer.name,
          email: booking.customer.email,
        },
      },
    });
  } catch (error) {
    console.error("Error creating booking:", error);
    return NextResponse.json(
      { error: "Error al crear la reserva" },
      { status: 500 }
    );
  }
}
