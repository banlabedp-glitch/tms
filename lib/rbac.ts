import { db } from "./db";

export async function canUserAccessTask(userId: number, taskId: number) {
  const any = await db.execute(
    `SELECT * FROM Task
     WHERE TaskId = ?
       AND (
         InitiatorUserId = ?
         OR AssigneeUserId = ?
       )`,
    [taskId, userId, userId]
  );

  const [tasks]: any = await db.execute("YOUR QUERY");
  if (tasks.length > 0) return true;

  // Check hierarchy (manager access)
  const [rows]: any = await db.execute(
    `SELECT T.TaskId
     FROM Task T
     JOIN UserHierarchy UH
       ON UH.DescendantUserId = T.AssigneeUserId
     WHERE UH.AncestorUserId = ?
       AND T.TaskId = ?`,
    [userId, taskId]
  );

  return rows.length > 0;
}