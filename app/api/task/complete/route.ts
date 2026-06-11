import { db } from "@/lib/db";
import { logAction } from "@/lib/logger";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const { taskId, userId, type } = await req.json();

  try {

    if (type === "MARK") {
      // ✅ Step 1: Mark Completed
      await db.execute(
        `UPDATE Task SET Status = 'Marked Completed' WHERE TaskId = ?`,
        [taskId]
      );

      await logAction({
        taskId,
        actionType: "MARK_COMPLETED",
        userId,
        text: "Task marked completed"
      });

    } else if (type === "FINAL") {
      // ✅ Step 2: Final Completed
      await db.execute(
        `UPDATE Task SET Status = 'Completed' WHERE TaskId = ?`,
        [taskId]
      );

      await logAction({
        taskId,
        actionType: "TASK_COMPLETED",
        userId,
        text: "Task completed"
      });
    }

    return NextResponse.json({ success: true });

  } catch (err) {
    console.error(err);
    return NextResponse.json({ success: false });
  }
}
