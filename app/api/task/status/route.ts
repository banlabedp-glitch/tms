import { db } from "@/lib/db";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return Response.json({
        total: 0,
        my: 0,
        assigned: 0,
        overdue: 0,
        recurring: 0
      });
    }

    // ✅ TOTAL (same as "all" filter)
    const [totalRows]: any = await db.query(
      `SELECT COUNT(*) AS count
       FROM task
       WHERE AssigneeUserId = ? OR InitiatorUserId = ?`,
      [userId, userId]
    );

    // ✅ ASSIGN TO ME (same as type="my")
    const [myRows]: any = await db.query(
      `SELECT COUNT(*) AS count
       FROM task
       WHERE AssigneeUserId = ?`,
      [userId]
    );

    // ✅ ASSIGN BY ME (same as type="assigned")
    const [assignedRows]: any = await db.query(
      `SELECT COUNT(*) AS count
       FROM task
       WHERE InitiatorUserId = ?`,
      [userId]
    );

    // ✅ OVERDUE (same as type="overdue")
    const [overdueRows]: any = await db.query(
      `SELECT COUNT(*) AS count
       FROM task
       WHERE DueDate < NOW()
       AND Status != 'Completed'
       AND (AssigneeUserId = ? OR InitiatorUserId = ?)`,
      [userId, userId]
    );

// ✅ RECURRING (same as type="recurring")
    const [recurringRows]: any = await db.query(
      `SELECT COUNT(*) AS count
       FROM TaskRecurrence TR
       JOIN Task T ON TR.TemplateTaskId = T.TaskId
       WHERE T.InitiatorUserId = ?`,
      [userId]
    );



    return Response.json({
      total: totalRows[0].count,
      my: myRows[0].count,
      assigned: assignedRows[0].count,
      overdue: overdueRows[0].count,
      recurring: recurringRows[0].count
    });

  } catch (error) {
    console.error("❌ STATUS API ERROR:", error);

    return Response.json(
      { total: 0, my: 0, assigned: 0, overdue: 0, recurring: 0 },
      { status: 500 }
    );
  }
}