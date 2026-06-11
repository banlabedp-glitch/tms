import { NextRequest, NextResponse } from "next/server";
import {db} from "@/lib/db"; // your existing DB connection

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json(
        { message: "userId is required" },
        { status: 400 }
      );
    }

    // MAIN QUERY (Hierarchy-based visibility)
   // ✅ STEP 1: Get tasks
const [taskRows] = await db.execute<any[]>(
  `
  SELECT DISTINCT 

    CASE
      -- ✅ SELF = created by me
      WHEN t.InitiatorUserId = ? 
        THEN 'SELF'

      -- ✅ TEAM = assigned to my team
      WHEN uh1.AncestorUserId = ? 
        AND t.AssigneeUserId != ?
        THEN 'TEAM'

      -- ✅ STAKEHOLDER
      WHEN ts.UserId = ? 
        THEN 'STAKEHOLDER'
      
      ELSE 'OTHER'
    END as TaskScope,

    t.TaskId,
    t.TaskCode,
    t.Subject,
    t.Status,
    t.Priority,
    t.DueDate,
    t.CreatedOn,

    -- ✅ Initiator Name
    (
      SELECT u.UserName 
      FROM users u 
      WHERE u.UserId = t.InitiatorUserId
    ) AS InitiatorName,

    -- ✅ Assignee Name
    (
      SELECT u.UserName 
      FROM users u 
      WHERE u.UserId = t.AssigneeUserId
    ) AS AssigneeName,

    t.InitiatorUserId,
    t.AssigneeUserId

  FROM task t

  LEFT JOIN userhierarchy uh1 
    ON uh1.DescendantUserId = t.AssigneeUserId

  LEFT JOIN taskstakeholders ts 
    ON ts.TaskId = t.TaskId

  LEFT JOIN userhierarchy uh3 
    ON uh3.DescendantUserId = ts.UserId

  WHERE
    t.AssigneeUserId = ?
    OR uh1.AncestorUserId = ?
    OR t.InitiatorUserId = ?
    OR ts.UserId = ?
    OR uh3.AncestorUserId = ?

  ORDER BY t.DueDate ASC
  `,
  [
    userId,       // SELF
    userId, userId, // TEAM (2 values)
    userId,       // STAKEHOLDER

    userId,       // WHERE
    userId,
    userId,
    userId,
    userId
  ]
);
const [teamRows] = await db.execute<any[]>(
  `
  SELECT DescendantUserId
  FROM userhierarchy
  WHERE AncestorUserId = ?
  AND Depth > 0
  `,
  [userId]
);

const teamUserIds = teamRows.map(
  (row: any) => Number(row.DescendantUserId)
);

    return NextResponse.json({
      
      data: taskRows,
      teamUserIds: teamUserIds
    });
  } catch (error: any) {
    console.error("Manager Dashboard API Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Internal Server Error",
        error: error.message,
      },
      { status: 500 }
    );
  }
}