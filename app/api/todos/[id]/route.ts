// app/api/todos/[id]/route.ts
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

// Note: context.params is a Promise in modern App Router; await it.
export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // admins can delete any todo, otherwise restrict to owner
    const whereClause: any = { id };
    if (user.roleId && session.user?.role !== "ADMIN") {
      whereClause.userId = user.id;
    }

    const deleted = await prisma.todo.deleteMany({
      where: whereClause,
    });

    if (deleted.count === 0) {
      return NextResponse.json({ error: "Todo not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("DELETE /api/todos/[id] error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const body = await request.json();

    // build update data
    const updateData: any = {};
    if (typeof body.completed === "boolean") updateData.completed = body.completed;
    if (typeof body.text === "string" && body.text.trim()) updateData.text = body.text.trim();
    if (body.comment !== undefined) updateData.comment = body.comment ? body.comment.trim() : null;
    if (body.dueDate !== undefined) updateData.dueDate = body.dueDate ? new Date(body.dueDate) : null;

    // ensure at least one field to change
    if (Object.keys(updateData).length === 0) {
      return NextResponse.json({ error: "No valid fields to update" }, { status: 400 });
    }

    // fetch existing todo to check ownership
    const existing = await prisma.todo.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Todo not found" }, { status: 404 });
    }
    if (existing.userId !== user.id && session.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const updatedTodo = await prisma.todo.update({
      where: { id },
      data: updateData,
    });
    return NextResponse.json(updatedTodo);
  } catch (err) {
    console.error("PATCH /api/todos/[id] error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}