import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { prisma } from "../../../lib/db";

export const runtime = "nodejs";

export async function PATCH(request) {
  const { userId } = auth();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!process.env.DATABASE_URL) {
    return NextResponse.json(
      { error: "DATABASE_URL is required to persist care action updates." },
      { status: 501 },
    );
  }

  const { id, status } = await request.json();

  if (!id || !status) {
    return NextResponse.json({ error: "Missing id or status." }, { status: 400 });
  }

  const existingAction = await prisma.careAction.findFirst({
    where: { id, clerkUserId: userId },
  });

  if (!existingAction) {
    return NextResponse.json({ error: "Care action not found." }, { status: 404 });
  }

  const action = await prisma.$transaction(async (tx) => {
    const updatedAction = await tx.careAction.update({
      where: { id },
      data: { status },
    });

    await tx.careActionHistory.create({
      data: {
        careActionId: id,
        clerkUserId: userId,
        eventType: "status_changed",
        summary: `Action marked ${status}.`,
        status,
        metadata: {
          actionType: existingAction.actionType,
          owner: existingAction.owner,
          dueDate: existingAction.dueDate,
          level: existingAction.level,
        },
      },
    });

    return updatedAction;
  });

  return NextResponse.json({ action });
}
