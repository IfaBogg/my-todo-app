import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

async function isAdmin(session: any) {
  return session?.user?.role === "ADMIN";
}

import { NextRequest } from "next/server";

export async function PATCH(
  request: NextRequest,
  context: { params: { id: string } | Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!await isAdmin(session)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // resolve params if they're a promise (Next.js sometimes passes them that way)
  const resolved = await context.params;
  const userId = Number(resolved.id);
  if (Number.isNaN(userId)) {
    return NextResponse.json({ error: "Invalid user id" }, { status: 400 });
  }

  const body = await request.json();

  // validate accountStatus against the enum defined in Prisma
  const validStatuses = ["ACTIVE", "SUSPENDED", "DISABLED"];
  let status = body.accountStatus;
  if (status && !validStatuses.includes(status)) {
    // support legacy INACTIVE value by mapping to DISABLED
    if (status === "INACTIVE") {
      status = "DISABLED";
    } else {
      return NextResponse.json({ error: "Invalid account status" }, { status: 400 });
    }
  }

  const user = await prisma.user.update({
    where: { id: userId },
    data: {
      firstName: body.firstName,
      lastName: body.lastName,
      department: body.department,
      accountStatus: status,
      roleId: (await prisma.role.findUnique({ where: { name: body.role || "USER" } }))?.id,
    },
  });
  return NextResponse.json({ success: true });
}

export async function DELETE(
  request: NextRequest,
  context: { params: { id: string } | Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!await isAdmin(session)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const resolved = await context.params;
  const userId = Number(resolved.id);
  if (Number.isNaN(userId)) {
    return NextResponse.json({ error: "Invalid user id" }, { status: 400 });
  }

  // remove dependent records to avoid FK violations
  await prisma.todo.deleteMany({ where: { userId } });
  await prisma.auditLog.deleteMany({ where: { userId } });
  // accounts & sessions have onDelete Cascade configured

  await prisma.user.delete({ where: { id: userId } });
  return NextResponse.json({ success: true });
}
