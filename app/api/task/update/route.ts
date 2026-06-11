import { db } from "@/lib/db";
import { NextRequest } from "next/server";

export async function POST(req: NextRequest) {
  const conn = await db.getConnection();

  try {
    await conn.beginTransaction();

    const {
      taskId,
      subject,
      description,
      dueDate,
      priority,
      userId
    } = await req.json();

    // ✅ 1. GET CURRENT STATUS
    const result = await conn.query(
      "SELECT Status FROM task WHERE TaskId = ?",
      [taskId]
    );

    const rows: any = result[0];
    const currentStatus = rows[0]?.Status || "";

    console.log("Current Status:", currentStatus);

    // ✅ 2. UPDATE TASK DATA (always runs)
    await conn.query(
      `UPDATE task 
       SET Subject = ?, 
           Description = ?, 
           DueDate = ?, 
           Priority = ?
       WHERE TaskId = ?`,
      [subject, description, dueDate, priority, taskId]
    );

    // ✅ 3. CHECK & CHANGE STATUS
    if (currentStatus.trim().toLowerCase() === "assigned") {

      console.log("✅ Changing Status to In Progress");

      await conn.query(
        `UPDATE task 
         SET Status = 'In Progress'
         WHERE TaskId = ?`,
        [taskId]
      );

      // ✅ 4. INSERT TIMELINE LOG
      await conn.query(
        `INSERT INTO taskactions
         (TaskId, ActionType, ActionByUserId, ActionText, ActionDate, ActionTime)
         VALUES (?, ?, ?, ?, CURDATE(), CURTIME())`,
        [
          taskId,
          "STATUS_CHANGED",
          userId,
          "Status changed from Assigned to In Progress"
        ]
      );
    } else {
      console.log("❌ Status not Assigned → no change");
    }

    await conn.commit();

    return Response.json({
      success: true
    });

  } catch (err) {
    await conn.rollback();
    console.error("TASK UPDATE ERROR:", err);

    return Response.json(
      { success: false, error: "Update failed" },
      { status: 500 }
    );

  } finally {
    conn.release();
  }
}
