import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

async function isAdmin(session: any) {
  return session?.user?.role === "ADMIN";
}

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!await isAdmin(session)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const users = await prisma.user.findMany({
    include: { role: true },
    orderBy: { id: "desc" },
  });
  return NextResponse.json(users.map(u => ({
    id: u.id,
    email: u.email,
    firstName: u.firstName,
    lastName: u.lastName,
    role: u.role?.name || "USER",
    department: u.department,
    accountStatus: u.accountStatus,
  })));
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!await isAdmin(session)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await request.json();
  if (!body.email || !body.password || !body.firstName || !body.lastName) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }
  const hash = await bcrypt.hash(body.password, 10);
  const role = await prisma.role.findUnique({ where: { name: body.role || "USER" } });
  const user = await prisma.user.create({
    data: {
      email: body.email,
      passwordHash: hash,
      firstName: body.firstName,
      lastName: body.lastName,
      department: body.department ?? null,
      accountStatus: body.accountStatus || "ACTIVE",
      roleId: role?.id ?? 1,
    },
  });
  return NextResponse.json({ success: true });
}
