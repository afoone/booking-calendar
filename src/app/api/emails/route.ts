import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

// GET /api/emails - List email logs
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.business?.id) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const businessId = session.user.business.id;
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type");
    const status = searchParams.get("status");
    const limit = parseInt(searchParams.get("limit") || "50");

    const where: {
      businessId: string;
      type?: string;
      status?: string;
    } = { businessId };

    if (type && type !== "all") {
      where.type = type;
    }

    if (status && status !== "all") {
      where.status = status;
    }

    const emails = await db.emailLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: limit,
    });

    // Get stats
    const stats = await db.emailLog.groupBy({
      by: ["status"],
      where: { businessId },
      _count: true,
    });

    const statsMap = stats.reduce((acc, s) => {
      acc[s.status] = s._count;
      return acc;
    }, {} as Record<string, number>);

    return NextResponse.json({
      emails,
      stats: {
        total: Object.values(statsMap).reduce((a, b) => a + b, 0),
        sent: statsMap.SENT || 0,
        pending: statsMap.PENDING || 0,
        failed: statsMap.FAILED || 0,
      },
    });
  } catch (error) {
    console.error("Error fetching email logs:", error);
    return NextResponse.json(
      { error: "Error al obtener logs de emails" },
      { status: 500 }
    );
  }
}
