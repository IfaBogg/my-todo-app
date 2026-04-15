// app/api/todos/route.ts
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // ensure user exists
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: { role: true },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // parse sort params
    const url = new URL(request.url);
    const sortBy = (url.searchParams.get("sortBy") || "createdAt") as
      | "createdAt"
      | "dueDate";
    const sortOrder = (url.searchParams.get("sortOrder") || "desc") as
      | "asc"
      | "desc";

    const isAdmin = user.role?.name === "ADMIN";

    const whereClause: any = {};
    if (!isAdmin) {
      // non-admins only see their own todos
      whereClause.userId = user.id;
    }

    const query: any = {
      where: whereClause,
      orderBy: { [sortBy]: sortOrder },
    };
    if (isAdmin) {
      query.include = { user: { select: { email: true } } };
    }

    const todos = await prisma.todo.findMany(query);

    return NextResponse.json(todos);
  } catch (err) {
    console.error("GET /api/todos error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();

    if (!body?.text || !body.text.trim()) {
      return NextResponse.json({ error: "Text is required" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const newTodo = await prisma.todo.create({
      data: {
        text: body.text.trim(),
        comment: body.comment?.trim() || null,
        dueDate: body.dueDate ? new Date(body.dueDate) : null,
        userId: user.id,
      },
    });

    return NextResponse.json(newTodo);
  } catch (err) {
    console.error("POST /api/todos error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}