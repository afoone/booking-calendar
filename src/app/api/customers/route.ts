import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

// GET /api/customers - List customers with search
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.business?.id) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const businessId = session.user.business.id;
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search");

    const where: { businessId: string; OR?: Array<{ name?: { contains: string; mode: "insensitive" }; email?: { contains: string; mode: "insensitive" } }> } = { businessId };

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
      ];
    }

    const customers = await db.customer.findMany({
      where,
      include: {
        _count: {
          select: { bookings: true },
        },
        bookings: {
          select: {
            id: true,
            date: true,
            status: true,
            notes: true,
            service: { select: { name: true, price: true } },
          },
          orderBy: { date: "desc" },
          take: 5,
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const formattedCustomers = customers.map((customer) => ({
      id: customer.id,
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      totalBookings: customer._count.bookings,
      lastBooking: customer.bookings[0] || null,
      recentBookings: customer.bookings,
      createdAt: customer.createdAt,
    }));

    return NextResponse.json({ customers: formattedCustomers });
  } catch (error) {
    console.error("Error fetching customers:", error);
    return NextResponse.json(
      { error: "Error al obtener clientes" },
      { status: 500 }
    );
  }
}
