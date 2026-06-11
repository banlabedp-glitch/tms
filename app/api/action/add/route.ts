import { db } from "@/lib/db";
import { NextRequest } from "next/server";

export async function POST(req: NextRequest) {
  const conn = await db.getConnection();

  try {
    await conn.beginTransaction();

    const { taskId, userId, comment } = await req.json();

    // ✅ STEP 1 — INSERT COMMENT INTO TIMELINE
    await conn.query(
      `INSERT INTO taskactions
       (TaskId, ActionType, ActionByUserId, ActionText, ActionDate, ActionTime)
       VALUES (?, ?, ?, ?, CURDATE(), CURTIME())`,
      [
        taskId,
        "COMMENT",
        userId,
        comment
      ]
    );

    // ✅ STEP 2 — GET CURRENT TASK STATUS
    const result = await conn.query(
      "SELECT Status FROM task WHERE TaskId = ?",
      [taskId]
    );

    const rows: any = result[0];
    const currentStatus = rows[0]?.Status || "";

    console.log("Current Status:", currentStatus);

    // ✅ STEP 3 — AUTO CHANGE STATUS IF "ASSIGNED"
    if (currentStatus.trim().toLowerCase() === "assigned") {

      console.log("✅ Changing status to In Progress");

      // ✅ UPDATE STATUS
      await conn.query(
        `UPDATE task
         SET Status = 'In Progress'
         WHERE TaskId = ?`,
        [taskId]
      );

      // ✅ STEP 4 — LOG STATUS CHANGE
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
    }

    await conn.commit();

    return Response.json({
      success: true
    });

  } catch (err) {
    await conn.rollback();
    console.error("COMMENT API ERROR:", err);

    return Response.json(
      { success: false, error: "Failed to add comment" },
      { status: 500 }
    );

  } finally {
    conn.release();
  }
}