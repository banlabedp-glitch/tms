import { db } from "@/lib/db";
import { logAction } from "@/lib/logger";

export async function GET() {
  const recurrences = await db.execute(
    `SELECT * FROM TaskRecurrence
     WHERE NextRunDate <= CURDATE()
     AND IsActive = 'Y'`
  );
  // db.execute can return different shapes; treat results as any[] for runtime access
  const recs = recurrences as any[];

  for (const rec of recs) {
    // Get template task
    const taskResult = await db.execute(
      `SELECT * FROM Task WHERE TaskId = ?`,
      [rec.TemplateTaskId]
    );

    const taskRows = taskResult as any[];
    const template = taskRows[0];

    // Create new task
    const insertResult = await db.execute(
      `INSERT INTO Task
       (InitiatorUserId, AssigneeUserId, Subject, Description, Priority, CreatedDate, CreatedTime)
       VALUES (?, ?, ?, ?, ?, CURDATE(), CURTIME())`,
      [
        template.InitiatorUserId,
        template.AssigneeUserId,
        template.Subject,
        template.Description,
        template.Priority
      ]
    );

    const insertResAny = insertResult as any;
    const newTaskId = insertResAny.insertId;

    await logAction({
      taskId: newTaskId,
      actionType: "RECURRING_TASK_CREATED",
      userId: null,
      text: "Task created from recurrence"
    });

    // Update next run date
    await db.execute(
      `UPDATE TaskRecurrence
       SET NextRunDate = DATE_ADD(NextRunDate, INTERVAL 1 DAY)
       WHERE RecurrenceId = ?`,
      [rec.RecurrenceId]
    );
  }

  return Response.json({ success: true });
}