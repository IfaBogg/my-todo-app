import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function POST(request: Request) {
  try {
    let body: any;
    try {
      body = await request.json();
    } catch (parseErr) {
      const text = await request.text().catch(() => "<unable to read body>");
      console.error("Failed to parse JSON body, raw text:", text, parseErr);
      throw parseErr;
    }
    console.log("register payload", body);
    const email = String(body?.email || "").toLowerCase();
    const password = String(body?.password || "");
    const firstName = String(body?.firstName || "");
    const lastName = String(body?.lastName || "");

    if (!email || !password || !firstName || !lastName) {
      return NextResponse.json({ error: "All fields required" }, { status: 400 });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: "User already exists" }, { status: 409 });
    }

    // force USER role regardless of any client input
    const userRole = await prisma.role.findUnique({ where: { name: "USER" } });
    if (!userRole) {
      return NextResponse.json({ error: "User role missing in database" }, { status: 500 });
    }

    const hash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        email,
        passwordHash: hash,
        firstName,
        lastName,
        roleId: userRole.id,
      },
    });

    return NextResponse.json({ id: user.id, email: user.email });
  } catch (err: any) {
    console.error("POST /api/auth/register error:", err);

    // handle Prisma unique constraint failures separately
    if (err?.code === "P2002") {
      // if id conflict assumed sequence issue, otherwise fallback
      const target = err?.meta?.target || [];
      if (target.includes("id")) {
        // sequence sync problem, but we still want to inform
        return NextResponse.json({ error: "Database sequence error, please reset DB" }, { status: 500 });
      }
      // duplicate on another field (e.g. email)
      return NextResponse.json({ error: "User already exists" }, { status: 409 });
    }

    const message = err instanceof Error ? err.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
