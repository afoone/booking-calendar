import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

// GET /api/customers/[id] - Get customer with full booking history
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.business?.id) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const { id } = await params;
    const businessId = session.user.business.id;

    const customer = await db.customer.findFirst({
      where: {
        id,
        businessId,
      },
      include: {
        bookings: {
          include: {
            service: true,
          },
          orderBy: { date: "desc" },
        },
      },
    });

    if (!customer) {
      return NextResponse.json({ error: "Cliente no encontrado" }, { status: 404 });
    }

    const stats = {
      totalBookings: customer.bookings.length,
      completedBookings: customer.bookings.filter((b) => b.status === "COMPLETED").length,
      cancelledBookings: customer.bookings.filter((b) => b.status === "CANCELLED").length,
      noShowBookings: customer.bookings.filter((b) => b.status === "NO_SHOW").length,
      totalSpent: customer.bookings
        .filter((b) => b.status === "COMPLETED")
        .reduce((sum, b) => sum + b.service.price, 0),
    };

    return NextResponse.json({
      customer: {
        id: customer.id,
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        createdAt: customer.createdAt,
        bookings: customer.bookings,
        stats,
      },
    });
  } catch (error) {
    console.error("Error fetching customer:", error);
    return NextResponse.json(
      { error: "Error al obtener cliente" },
      { status: 500 }
    );
  }
}

// DELETE /api/customers/[id] - Delete customer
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
    const businessId = session.user.business.id;

    const customer = await db.customer.findFirst({
      where: { id, businessId },
    });

    if (!customer) {
      return NextResponse.json({ error: "Cliente no encontrado" }, { status: 404 });
    }

    await db.customer.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting customer:", error);
    return NextResponse.json(
      { error: "Error al eliminar cliente" },
      { status: 500 }
    );
  }
}
