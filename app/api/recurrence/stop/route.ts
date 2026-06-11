import { db } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { recurrenceId } = body;

    if (!recurrenceId) {
      return Response.json(
        { success: false, message: "Missing recurrenceId" },
        { status: 400 }
      );
    }

    await db.execute(
      `UPDATE TaskRecurrence
       SET IsActive = 'N'
       WHERE RecurrenceId = ?`,
      [recurrenceId]
    );

    return Response.json({ success: true });

  } catch (err) {
    console.error("STOP RECURRENCE ERROR:", err);
    return Response.json(
      { success: false },
      { status: 500 }
    );
  }
}