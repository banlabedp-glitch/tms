import { db } from "@/lib/db";
import { logAction } from "@/lib/logger";
import { sendEmail } from "@/lib/mailer";
import { verifyToken } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    // ✅ STEP 1 — AUTH
    const token = req.headers.get("authorization")?.replace("Bearer ", "");
    const user: any = token ? verifyToken(token) : null;

    if (!user) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    // ✅ STEP 2 — INPUT
    const { taskId, newUserId, reason } = await req.json();

    if (!taskId || !newUserId) {
      return Response.json(
        { error: "Missing taskId or newUserId" },
        { status: 400 }
      );
    }

    // ✅ STEP 3 — GET CURRENT TASK
    const [taskRows] = (await db.query(
      `SELECT AssigneeUserId FROM task WHERE TaskId = ?`,
      [taskId]
    )) as [{ AssigneeUserId: string }[], any];

    if (taskRows.length === 0) {
      return Response.json({ error: "Task not found" }, { status: 404 });
    }

    const currentUserId = taskRows[0].AssigneeUserId;
    const subject = `Task ${taskId}`;
    const taskCode = taskId;

    // ✅ VALIDATION
    if (currentUserId === newUserId) {
      return Response.json(
        { error: "Already assigned to this user" },
        { status: 400 }
      );
    }

    // ✅ STEP 4 — UPDATE TASK OWNER
    await db.query(
      `UPDATE task SET AssigneeUserId = ? WHERE TaskId = ?`,
      [newUserId, taskId]
    );

    // ✅ STEP 5 — GET NEW USER DETAILS
    const [userRows] = (await db.query(
      `SELECT UserName, Email FROM users WHERE UserId = ?`,
      [newUserId]
    )) as [{ UserName: string; Email: string }[], any];

    const newUserName = userRows[0]?.UserName || "User";
    const newUserEmail = userRows[0]?.Email || null;

    // ✅ STEP 6 — PREPARE METADATA
    const metadata = {
      fromUserId: currentUserId,
      toUserId: newUserId,
      reason: reason || ""
    };

    // ✅ STEP 7 — LOG ACTION
    const actionId = await logAction({
      taskId,
      actionType: "TASK_REASSIGNED",
      userId: user.userId,
      text: `Task reassigned from ${currentUserId} to ${newUserId}`,
      metadataJson: metadata
    });

    // ✅ STEP 8 — SEND EMAIL (optional)
    
let status = "FAILED";

if (newUserEmail) {

  const html = `
    <div style="font-family:Arial;padding:15px">

      <h3>🔄 Task Reassigned</h3>

      <p>Dear ${newUserName},</p>

      <p>You have been assigned a task.</p>

      <p><b>Task ID:</b> ${taskId}</p>

      <p>
        http://192.168.1.69:3000/tasks/${taskCode}
          👉 Open Task
        </a>
      </p>

      <p><b>Reason:</b> ${reason || "N/A"}</p>

    </div>
  `;

  const sent = await sendEmail(
    newUserEmail,
    "🔄 Task Reassigned to You",
    html
  );

  if (sent) {
    status = "SUCCESS";
  } else {
    status = "FAILED";
  }

  console.log("Email Status:", status);
}



    // ✅ STEP 9 — NOTIFICATION LOG
    await db.query(
      `INSERT INTO notificationlog
       (ActionId, RecipientUserId, Channel, SentOn, Status)
       VALUES (?, ?, 'EMAIL', NOW(), ?)`,
      [actionId, newUserId, status]
    );

    // ✅ FINAL RESPONSE
    return Response.json({
      success: true,
      message: "Task reassigned successfully"
    });

  } catch (err) {
    console.error("REASSIGN ERROR:", err);
    return Response.json(
      { error: "Reassignment failed" },
      { status: 500 }
    );
  }
}