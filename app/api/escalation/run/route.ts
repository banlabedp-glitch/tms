import { db } from "@/lib/db";
import { logAction } from "@/lib/logger";
import { sendEmail } from "@/lib/mailer";
export async function GET() {
  try {

    // ✅ STEP 1 — FIND OVERDUE TASKS
    const [tasks]: any = await db.query(`
      SELECT TaskId, AssigneeUserId, TaskCode
      FROM task
      WHERE DueDate < CURDATE()
      AND Status NOT IN ('Completed', 'Closed')
    `);

    for (const task of tasks) {

      // ✅ STEP 2 — COUNT EXISTING ESCALATIONS
      const [esc]: any = await db.query(`
        SELECT COUNT(*) as count
        FROM taskactions
        WHERE TaskId = ?
        AND ActionType = 'TASK_ESCALATED'
      `, [task.TaskId]);

      const nextLevel = esc[0].count + 1;

      // ✅ STEP 3 — GET USER FROM HIERARCHY
      const [usr]: any = await db.query(`
        SELECT AncestorUserId
        FROM userhierarchy
        WHERE DescendantUserId = ?
        AND Depth = ?
      `, [task.AssigneeUserId, nextLevel]);

      if (usr.length === 0) continue; // No more levels to escalate

      const targetUser = usr[0].AncestorUserId;

      // ✅ STEP — GET USER EMAIL
const [userRows]: any = await db.query(
  `SELECT EmailId, UserName FROM users WHERE UserId = ?`,
  [targetUser]
);

if (userRows.length > 0) {

  const email = userRows[0].EmailId;
  const name = userRows[0].UserName;

  // ✅ SEND EMAIL
  const emailSent = await sendEmail(
    email,
    `🚨 Task Escalated: ${task.TaskCode}`,
    `
      <h3>Task Escalation Notice</h3>

      <p>Dear ${name},</p>

      <p>The following task is overdue:</p>

      <ul>
        <li><b>Task Code:</b> ${task.TaskCode}</li>
        <li><b>Due Date:</b> ${task.DueDate}</li>
      </ul>

      <p>Please take action immediately.</p>

      <p>
        <a href="http://localhost:3000/tasks/${task.TaskId}">
          Open Task
        </a>
      </p>

      <br/>
      <p>Regards,<br/>Task System</p>
    `
  );
console.log("Sending Email To:", email);
  // ✅ SAVE NOTIFICATION LOG
  const status = emailSent ? "SENT" : "FAILED";

 

     // ✅ STEP 4 — LOG ACTION
      const actionId = await logAction({
        taskId: task.TaskId,
        actionType: "TASK_ESCALATED",
        userId: targetUser,
        text: `Escalated to Level ${nextLevel}`
      });

      // ✅ STEP 5 — INSERT NOTIFICATION
      await db.query(`
        INSERT INTO notificationlog
        (ActionId, RecipientUserId, Channel, SentOn, Status)
        VALUES (?, ?, 'EMAIL', NOW(), ?)
      `, [actionId, targetUser, status]);
}
    }
        
  
    return Response.json({ success: true });
    

  } catch (err) {
    console.error(err);
    return Response.json({ error: "Escalation failed" }, { status: 500 });
  }
}