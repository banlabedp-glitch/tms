import { db } from "@/lib/db";

export async function GET() {
  try {

    // ✅ TOTAL TASKS
    const [totalRows]: any = await db.query(
      "SELECT COUNT(*) as total FROM task"
    );

    // ✅ ASSIGNED
    const [assignedRows]: any = await db.query(
      "SELECT COUNT(*) as total FROM task WHERE Status = 'Assigned'"
    );

    // ✅ IN PROGRESS
    const [progressRows]: any = await db.query(
      "SELECT COUNT(*) as total FROM task WHERE Status = 'In Progress'"
    );

    // ✅ MARKED COMPLETED
    const [markedRows]: any = await db.query(
      "SELECT COUNT(*) as total FROM task WHERE Status = 'Marked Completed'"
    );

    // ✅ COMPLETED
    const [completedRows]: any = await db.query(
      "SELECT COUNT(*) as total FROM task WHERE Status = 'Completed'"
    );

    return Response.json({
      total: totalRows[0].total,
      assigned: assignedRows[0].total,
      inProgress: progressRows[0].total,
      markedCompleted: markedRows[0].total,
      completed: completedRows[0].total,
    });

  } catch (err) {
    console.error(err);
    return Response.json(
      { error: "Failed to fetch stats" },
      { status: 500 }
    );
  }
}
