import { db } from "@/lib/db";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);

    // ✅ FIXED PARAMS
    const type = searchParams.get("type");       // filter type
    const userId = searchParams.get("userId");   // actual user id

    console.log("✅ TYPE:", type);
    console.log("✅ USER ID:", userId);

    let whereClause = "";
    let values: any[] = [];
    
    // ✅ ASSIGN TO ME (tasks where I am assignee)
    if (type === "my") {
      whereClause = "WHERE t.AssigneeUserId = ?";
      values = [userId];

    // ✅ ASSIGN BY ME (tasks where I created)
    } else if (type === "assigned") {
      whereClause = "WHERE t.InitiatorUserId = ?";
      values = [userId];

    // ✅ OVERDUE
    } else if (type === "overdue") {
      whereClause = `
        WHERE t.DueDate < NOW()
        AND t.Status != 'Completed'
        AND (t.AssigneeUserId = ? OR t.InitiatorUserId = ?)
      `;
      values = [userId, userId];
    }
    // ✅ RECURRING
      else if (type === "recurring") {
        whereClause = `
          WHERE t.TaskId IN (
            SELECT TemplateTaskId 
            FROM TaskRecurrence 
      )
          AND (t.AssigneeUserId = ? OR t.InitiatorUserId = ?)
          `;
  values = [userId, userId];

    // ✅ ALL
    } else {
      whereClause = `
        WHERE t.AssigneeUserId = ? OR t.InitiatorUserId = ?
      `;
      values = [userId, userId];
    }

    // ✅ Recurrance
    // ✅ 🔁 RECURRING TASKS (FIXED)



    // ✅ FULL QUERY WITH JOIN + SORT
    /*const query = `
      SELECT
        t.*,
        u1.UserName AS AssigneeName,
        u2.UserName AS CreatedByName
      FROM task t
      LEFT JOIN users u1 ON t.AssigneeUserId = u1.UserId
      LEFT JOIN users u2 ON t.InitiatorUserId = u2.UserId
      ${whereClause}
      ORDER BY t.CreatedDate DESC
    `;*/

    const query = `
  SELECT
    t.*,
    TR.IsActive,   -- ✅ ADD THIS
    u1.UserName AS AssigneeName,
    u2.UserName AS CreatedByName
  FROM task t
  LEFT JOIN TaskRecurrence TR 
    ON TR.TemplateTaskId = t.TaskId   -- ✅ JOIN HERE
  LEFT JOIN users u1 ON t.AssigneeUserId = u1.UserId
  LEFT JOIN users u2 ON t.InitiatorUserId = u2.UserId
  ${whereClause}
  ORDER BY t.CreatedDate DESC
`;

    const [rows] = await db.query<any[]>(query, values);


    return Response.json(rows);

  } catch (err) {
    console.error("❌ TASK LIST ERROR:", err);

    return Response.json(
      { error: "Failed to fetch tasks" },
      { status: 500 }
    );
  }
}