import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { sendBookingCancellationEmail } from "@/lib/email/sendgrid";
import { notifySlotReleased } from "@/lib/realtime/notify";
import { format } from "date-fns";

// PATCH /api/bookings/[id] - Update booking status
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.business?.id) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const { status } = body;

    // Validate status
    const validStatuses = ["PENDING", "CONFIRMED", "CANCELLED", "COMPLETED", "NO_SHOW"];
    if (!validStatuses.includes(status)) {
      return NextResponse.json({ error: "Estado inválido" }, { status: 400 });
    }

    // Check booking belongs to user's business
    const existingBooking = await db.booking.findFirst({
      where: {
        id,
        businessId: session.user.business.id,
      },
      include: {
        service: true,
        customer: true,
        business: {
          select: { slug: true },
        },
      },
    });

    if (!existingBooking) {
      return NextResponse.json({ error: "Reserva no encontrada" }, { status: 404 });
    }

    // Update booking
    const updatedBooking = await db.booking.update({
      where: { id },
      data: { status },
      include: {
        service: true,
        customer: true,
      },
    });

    // Send cancellation email if status changed to CANCELLED
    if (status === "CANCELLED" && existingBooking.status !== "CANCELLED") {
      // Notify WebSocket about the released slot (non-blocking)
      const dateStr = format(existingBooking.date, "yyyy-MM-dd");
      const timeStr = format(existingBooking.date, "HH:mm");
      notifySlotReleased(
        existingBooking.business.slug,
        dateStr,
        existingBooking.serviceId,
        timeStr
      ).catch((error) => {
        console.error("Failed to notify WebSocket:", error);
      });

      sendBookingCancellationEmail({
        to: existingBooking.customer.email,
        customerName: existingBooking.customer.name,
        businessId: existingBooking.businessId,
        businessName: session.user.business.name || "",
        bookingId: existingBooking.id,
        serviceName: existingBooking.service.name,
        date: existingBooking.date,
        duration: existingBooking.service.duration,
        price: existingBooking.service.price,
      }).catch((error) => {
        console.error("Failed to send cancellation email:", error);
      });
    }

    return NextResponse.json({ booking: updatedBooking });
  } catch (error) {
    console.error("Error updating booking:", error);
    return NextResponse.json(
      { error: "Error al actualizar reserva" },
      { status: 500 }
    );
  }
}

// DELETE /api/bookings/[id] - Delete booking
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.business?.id) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const { id } = await params;

    // Check booking belongs to user's business
    const booking = await db.booking.findFirst({
      where: {
        id,
        businessId: session.user.business.id,
      },
    });

    if (!booking) {
      return NextResponse.json({ error: "Reserva no encontrada" }, { status: 404 });
    }

    // Delete booking
    await db.booking.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting booking:", error);
    return NextResponse.json(
      { error: "Error al eliminar reserva" },
      { status: 500 }
    );
  }
}
