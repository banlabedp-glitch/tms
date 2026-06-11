import { db } from "@/lib/db";
import { logAction } from "@/lib/logger";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const { taskId, newUserId, currentUserId } = await req.json();
  const conn = await db.getConnection();

  
try {
  await conn.beginTransaction();

  // ✅ 1. Get current owner (B)
  const any = await conn.query(
    `SELECT AssigneeUserId FROM task WHERE TaskId = ?`,
    [taskId]
  );

  const oldUserId = rows[0]?.AssigneeUserId;

  // ✅ Safety check
  if (!oldUserId) {
    throw new Error("Old assignee not found");
  }

  // ✅ 2. Update new owner (C)
  await conn.query(
    `UPDATE task 
     SET AssigneeUserId = ?, Status = 'Assigned'
     WHERE TaskId = ?`,
    [newUserId, taskId]
  );

  // ✅ 3. Old owner → PreviousOwner
  await conn.query(
    `UPDATE taskstakeholders
     SET Role = 'PreviousOwner'
     WHERE TaskId = ? AND UserId = ?`,
    [taskId, oldUserId]
  );

  // ✅ 4. Add new owner
  await conn.query(
    `INSERT INTO taskstakeholders (TaskId, UserId, Role)
     VALUES (?, ?, 'Owner')
     ON DUPLICATE KEY UPDATE Role = 'Owner'`,
    [taskId, newUserId]
  );

  console.log("Assigning task:",{
    taskId,
    currentUserId,
    newUserId
  }
  )

  // ✅ 5. Log action (handover)
 await logAction({
  taskId,
  actionType: "TASK_HANDOFF",
  userId: currentUserId,
  text: `Task handed over from ${oldUserId} to ${newUserId}`,
  metadataJson: {
    fromUserId: oldUserId,
    toUserId: newUserId
  },

  // ✅ ADD THESE (IMPORTANT)
  visibilityType: "Public",
  visibleToUserIds: []
});

  console.log("logAction executed")
  await conn.commit();

  return NextResponse.json({ success: true });

} catch (err) {
  await conn.rollback();
  console.error("Assign error:", err);

  return NextResponse.json(
    { success: false, error: "Assignment failed" },
    { status: 500 }
  );

} finally {
  conn.release();
}
}
