import { db } from "@/lib/db";
import { NextRequest } from "next/server";

export async function POST(req: NextRequest) {
  const conn = await db.getConnection();

  try {
    await conn.beginTransaction();

    const { taskId, text, userId } = await req.json();
    console.log("✅ TODO ADD:", taskId, text, userId);
    
  if (!taskId || !text || !userId) {
      throw new Error("Missing fields");
    }

    // ✅ STEP 1 — INSERT TODO
    await conn.query(
      `INSERT INTO tasktodo (TaskId, ToDoDescription, IsDone)
       VALUES (?, ?, 'N')`,
      [taskId, text]
    );

    // ✅ STEP 2 — LOG TODO ADD ACTION (OPTIONAL BUT GOOD)
    await conn.query(
      `INSERT INTO taskactions
       (TaskId, ActionType, ActionByUserId, ActionText, ActionDate, ActionTime)
       VALUES (?, ?, ?, ?, CURDATE(), CURTIME())`,
      [
        taskId,
        "TODO_ADDED",
        userId,
        `Added todo: ${text}`
      ]
    );

    // ✅ STEP 3 — GET CURRENT STATUS
    const result = await conn.query(
      "SELECT Status FROM task WHERE TaskId = ?",
      [taskId]
    );

    const rows: any = result[0];
    const currentStatus = rows[0]?.Status || ""; 

    console.log("Current Status:", currentStatus);

    // ✅ STEP 4 — AUTO CHANGE STATUS IF "ASSIGNED"
    if (currentStatus.trim().toLowerCase() === "assigned") {

      console.log("✅ Changing status to In Progress");

      // ✅ UPDATE STATUS
      await conn.query(
        `UPDATE task
         SET Status = 'In Progress'
         WHERE TaskId = ?`,
        [taskId]
      );

      // ✅ STEP 5 — LOG STATUS CHANGE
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
    console.error("TODO API ERROR:", err);

    return Response.json(
      { success: false, error: "Failed to add todo" },
      { status: 500 }
    );

  } finally {
    conn.release();
  }
}
