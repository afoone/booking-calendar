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

    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - today.getDay());

    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);

    // Get counts
    const [todayBookings, weekBookings, monthBookings, completedBookings, noShowBookings] = await Promise.all([
      db.booking.count({
        where: {
          businessId,
          date: { gte: today },
        },
      }),
      db.booking.count({
        where: {
          businessId,
          date: { gte: weekStart },
        },
      }),
      db.booking.count({
        where: {
          businessId,
          date: { gte: monthStart },
        },
      }),
      db.booking.count({
        where: {
          businessId,
          status: "COMPLETED",
        },
      }),
      db.booking.count({
        where: {
          businessId,
          status: "NO_SHOW",
        },
      }),
    ]);

    const noShowRate = completedBookings + noShowBookings > 0
      ? (noShowBookings / (completedBookings + noShowBookings)) * 100
      : 0;

    return NextResponse.json({
      todayCount: todayBookings,
      weekCount: weekBookings,
      monthCount: monthBookings,
      noShowRate,
    });
  } catch (error) {
    console.error("Error fetching stats:", error);
    return NextResponse.json({ error: "Error fetching stats" }, { status: 500 });
  }
}
