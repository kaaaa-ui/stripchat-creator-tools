import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

async function getDb() {
  const { db } = await import("@/db");
  const { users, editLogs } = await import("@/db/schema");
  const { eq } = await import("drizzle-orm");
  return { db, users, editLogs, eq };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { userId, toolType, filtersUsed } = body;

    if (!userId || !toolType) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    const { db, users, editLogs, eq } = await getDb();

    // Upsert user
    const existing = await db.select().from(users).where(eq(users.id, userId)).limit(1);
    if (existing.length === 0) {
      await db.insert(users).values({
        id: userId,
        referrer: body.referrer || null,
      });
    } else {
      await db
        .update(users)
        .set({ lastVisit: new Date(), visitCount: existing[0].visitCount + 1 })
        .where(eq(users.id, userId));
    }

    // Log edit
    await db.insert(editLogs).values({
      userId,
      toolType,
      filtersUsed: filtersUsed || null,
    });

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
