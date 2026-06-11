import { db } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const { recurrenceId, userId } = await req.json();

    if (!recurrenceId || !userId) {
      return Response.json(
        { success: false, message: "Missing data" },
        { status: 400 }
      );
    }

    // ✅ STEP 1 — Activate recurrence
    await db.execute(
      `UPDATE TaskRecurrence 
       SET IsActive = 'Y' 
       WHERE RecurrenceId = ?`,
      [recurrenceId]
    );

    // ✅ STEP 2 — Find Template Task
    const [recRows]: any = await db.query(
      `SELECT TemplateTaskId FROM TaskRecurrence WHERE RecurrenceId = ?`,
      [recurrenceId]
    );

    const templateTaskId = recRows[0]?.TemplateTaskId;

    if (templateTaskId) {

      // ✅ STEP 3 — Get Batch
      const [taskRow]: any = await db.query(
        `SELECT TaskBatchId FROM Task WHERE TaskId = ?`,
        [templateTaskId]
      );

      const batchId = taskRow[0]?.TaskBatchId;

      if (batchId) {

        // ✅ STEP 4 — Get all tasks in batch
        const [tasks]: any = await db.query(
          `SELECT TaskId FROM Task WHERE TaskBatchId = ?`,
          [batchId]
        );

        // ✅ STEP 5 — Insert timeline for ALL tasks
        for (const t of tasks) {
          await db.execute(
            `INSERT INTO TaskAction
             (TaskId, ActionType, ActionText, ActionByUserId, ActionDate, ActionTime)
             VALUES (?, 'Comment', ?, ?, CURDATE(), CURTIME())`,
            [
              t.TaskId,
              "Recurrence restarted by user ✅",
              userId
            ]
          );
        }
      }
    }

    return Response.json({ success: true });

  } catch (err) {
    console.error("START RECURRENCE ERROR:", err);
    return Response.json({ success: false }, { status: 500 });
  }
}
