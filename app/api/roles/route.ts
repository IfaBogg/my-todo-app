import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    // only return non-admin roles for public consumption (e.g. registration)
    const roles = await prisma.role.findMany({
      where: { name: { not: "ADMIN" } },
      select: { id: true, name: true },
    });
    return NextResponse.json(roles);
  } catch (err) {
    console.error("GET /api/roles error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
