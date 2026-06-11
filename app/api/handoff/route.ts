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

    // ✅ STEP 2 — GET DATA
    const { taskId, newUserId, remark } = await req.json();
    if (!taskId || !newUserId) {
      return Response.json({ error: "Missing data" }, { status: 400 });
    }

    // ✅ STEP 3 — UPDATE TASK OWNER
    await db.query(
      `UPDATE task SET AssigneeUserId = ? WHERE TaskId = ?`,
      [newUserId, taskId]
    );

    // ✅ STEP 4 — GET USER DETAILS
    const [users]: any = await db.query(
      `SELECT EmailId, UserName FROM users WHERE UserId = ?`,
      [newUserId]
    );
    const email = users[0]?.EmailId;
    const name = users[0]?.UserName;

    // ✅ STEP 5 — LOG ACTION
    const actionId = await logAction({
      taskId,
      actionType: "TASK_HANDOFF",
      userId: user.userId,
      text: `Task reassigned to ${name}. ${remark || ""}`
    });

    // ✅ STEP 6 — SEND EMAIL
    let status = "FAILED";

    if (email) {
      const sent = await sendEmail(
        email,
        "📌 Task Assigned",
        `
          <h3>New Task Assigned</h3>
          <p>Dear ${name},</p>
          <p>You have been assigned a task.</p>
          <a href="http://localhost:3000/tasks/${taskId}">
            Open Task
          </a>
        `
      );

      status = sent ? "SENT" : "FAILED";
    }

    // ✅ STEP 7 — INSERT NOTIFICATION LOG
    await db.query(`
      INSERT INTO notificationlog
      (ActionId, RecipientUserId, Channel, SentOn, Status)
      VALUES (?, ?, 'EMAIL', NOW(), ?)
    `, [actionId, newUserId, status]);

    return Response.json({ success: true });

  } catch (err) {
    console.error("HANDOFF ERROR:", err);
    return Response.json({ error: "Handoff failed" }, { status: 500 });
  }
}