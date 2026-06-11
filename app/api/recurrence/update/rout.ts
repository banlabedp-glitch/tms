import { db } from "@/lib/db";

export async function POST(req: Request) {
  const body = await req.json();

  const { recurrenceId, frequency, startDate, endDate, isActive } = body;

  await db.execute(
    `UPDATE TaskRecurrence
     SET Frequency = ?, 
         NextRunDate = ?, 
         EndDate = ?, 
         IsActive = ?
     WHERE RecurrenceId = ?`,
    [frequency, startDate, endDate, isActive, recurrenceId]
  );

  return Response.json({ success: true });
}