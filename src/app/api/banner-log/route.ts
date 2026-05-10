import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

async function getDb() {
  const { db } = await import("@/db");
  const { users, bannerLogs } = await import("@/db/schema");
  const { eq } = await import("drizzle-orm");
  return { db, users, bannerLogs, eq };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { userId, displayName, category, schedule, introText, templateChoice } = body;

    if (!userId || !displayName || !category || !schedule || !templateChoice) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    const { db, users, bannerLogs, eq } = await getDb();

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

    // Log banner creation
    await db.insert(bannerLogs).values({
      userId,
      displayName,
      category,
      schedule,
      introText: introText || null,
      templateChoice,
    });

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
