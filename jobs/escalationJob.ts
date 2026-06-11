import { db } from "@/lib/db";
import { logAction } from "@/lib/logger";

export async function runEscalationJob() {
  const [tasks]: any = await db.execute(`
    SELECT T.TaskId, T.AssigneeUserId, U.ReportingToUserId
    FROM Task T
    JOIN Users U ON T.AssigneeUserId = U.UserId
    WHERE T.IsOverdue = 'Y'
      AND T.Status NOT IN ('Completed')
  `);

  for (const t of tasks) {
    if (!t.ReportingToUserId) continue;

    await logAction({
      taskId: t.TaskId,
      actionType: "ESCALATED",
      userId: null,
      text: `Task escalated to manager ${t.ReportingToUserId}`
    });

    // 👉 Later: send email using Graph API
  }
}