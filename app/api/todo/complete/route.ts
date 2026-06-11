import { db } from "@/lib/db";
import { logAction } from "@/lib/logger";
import { NextRequest } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { todoId, taskId, userId } = await req.json();

    // ✅ Toggle status automatically
    await db.execute(
      `UPDATE tasktodo
       SET IsDone = CASE 
          WHEN IsDone = 'Y' THEN 'N'
          ELSE 'Y'
       END,
       DoneByUserId = CASE 
          WHEN IsDone = 'Y' THEN NULL
          ELSE ?
       END,
       DoneDate = CASE 
          WHEN IsDone = 'Y' THEN NULL
          ELSE CURDATE()
       END,
       DoneTime = CASE 
          WHEN IsDone = 'Y' THEN NULL
          ELSE CURTIME()
       END
       WHERE ToDoId = ?`,
      [userId, todoId]
    );

    // ✅ Log action (optional but good)
    await logAction({
      taskId,
      actionType: "TODO_UPDATED",
      userId,
      text: `Checklist item toggled (ID: ${todoId})`
    });

    return Response.json({ success: true });

  } catch (err) {
    console.error("TODO COMPLETE ERROR:", err);

    return Response.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}