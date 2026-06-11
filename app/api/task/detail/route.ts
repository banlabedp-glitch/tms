import { db } from "@/lib/db";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const taskId = searchParams.get("taskId");

    // ✅ TASK
    
const taskResult: any = await db.query(
  `SELECT 
      t.*,
      u1.UserName AS CreatedByName,
      u2.UserName AS AssigneeName
   FROM task t
   LEFT JOIN users u1 ON t.InitiatorUserId = u1.UserId
   LEFT JOIN users u2 ON t.AssigneeUserId = u2.UserId
   WHERE t.TaskId = ?`,
  [taskId]
);


   const taskRows = taskResult[0];
   console.log("✅ TASK FROM DB:", taskRows);

 // ✅ TIMELINE WITH USER NAME (✅ FIXED PROPERLY)
    const timelineResult: any = await db.query(
      `SELECT 
         a.ActionId,
         a.TaskId,
         a.ActionType,
         a.ActionText,
         a.ActionDate,
         a.ActionTime,
         u.UserName
       FROM taskactions a
       LEFT JOIN users u ON a.ActionByUserId = u.UserId
       WHERE a.TaskId = ?
       ORDER BY a.ActionDate DESC, a.ActionTime DESC`,
      [taskId]
    );
    const timelineRows = timelineResult[0];

    // ✅ TODOS
    const todoResult : any = await db.query(
      "SELECT * FROM tasktodo WHERE TaskId = ?",
      [taskId]
    );
    
    const todoRows = todoResult [0];

    console.log("✅ TODO FROM DB:", todoRows);


          // ✅ ATTACHMENTS
      const attachmentResult: any = await db.query(
        "SELECT * FROM taskattachments WHERE TaskId = ?",
        [taskId]
      );

      const attachmentRows = attachmentResult[0];

      console.log("✅ ATTACHMENTS FROM DB:", attachmentRows);


    // ✅ SINGLE TASK ASSIGNEE
    const [assigneeRows]: any = await db.query(
      `SELECT u.UserName
       FROM users u
       INNER JOIN task t ON u.UserId = t.AssigneeUserId
       WHERE t.TaskId = ?`,
      [taskId]
    );

    // ✅ GROUP TASK USERS
    const [groupRows]: any = await db.query(
      `SELECT u.UserName
       FROM grouptaskmembers g
       INNER JOIN users u ON g.UserId = u.UserId
       WHERE g.TaskId = ?`,
      [taskId]
    );

      // ✅ FIND RECURRENCE USING TemplateTaskId + Batch
      const [recRows]: any = await db.query(
        `SELECT TR.*
        FROM TaskRecurrence TR
        WHERE TR.TemplateTaskId IN (
          SELECT TaskId FROM Task
          WHERE TaskBatchId = (
            SELECT TaskBatchId FROM Task WHERE TaskId = ?
          )
        )
        LIMIT 1`,
        [taskId]
      );
const recurrence = recRows[0] || null;



    return Response.json({
      task: taskRows[0] || null,
      timeline: timelineRows|| [],
      todos: todoRows || [],
      assignees: assigneeRows || [],
      groupUsers: groupRows || [],
      attachments: attachmentRows || [],   // ✅ ADD THIS LINE
      recurrence // ✅ ADD THIS LINE (MOST IMPORTANT)
    });



  } catch (err) {
    console.error("DETAIL API ERROR:", err);

    return Response.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
