import { NextResponse } from "next/server";
import mysql from "mysql2/promise";
import { db } from "@/lib/db";
const connection = await getConnection();

// ✅ Helpers
function clean(val) {
  if (val === "\\N" || val === "" || val === undefined) return null;
  return val;
}

function formatDate(val) {
  if (!val || val === "\\N") return null;

  const parts = val.split("/");
  if (parts.length !== 3) return null;

  const [dd, mm, yyyy] = parts;
  return `${yyyy}-${mm}-${dd}`;
}

function formatDateTime(val) {
  if (!val || val === "\\N") return null;

  const [date, time] = val.split(" ");
  const formattedDate = formatDate(date);

  return formattedDate ? `${formattedDate} ${time || "00:00:00"}` : null;
}

export async function POST(req) {
  try {
    const { rows } = await req.json();
    console.log("rows received:", rows.length);

    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password:process.env.DB_PASSWORD,
      database:process.env.DB_NAME,
    });

    for (const row of rows) {
      console.log("Processing row:", row.TaskCode);
      try{
      const data = {
        TaskCode: clean(row.TaskCode),
        TaskSequenceMonth: clean(row.TaskSequenceMonth),
        TaskSequenceNo: clean(row.TaskSequenceNo),
        TaskBatchId: clean(row.TaskBatchId),
        IsGroupTask: clean(row.IsGroupTask) || "N",
        InitiatorUserId: clean(row.InitiatorUserId),
        AssigneeUserId: clean(row.AssigneeUserId),
        Subject: clean(row.Subject),
        Description: clean(row.Description),
        Priority: clean(row.Priority) || "Medium",
        DueDate: formatDate(row.DueDate),
        IsOverdue: clean(row.IsOverdue) || "N",
        Status: clean(row.Status) || "Assigned",
        WaitingOnUserId: clean(row.WaitingOnUserId),
        PreviousStatus: clean(row.PreviousStatus),
        CreatedDate: formatDate(row.CreatedDate),
        CreatedTime: clean(row.CreatedTime),
        UpdatedOn: formatDateTime(row.UpdatedOn),
        IsPersonalizedTimeline:
          clean(row.IsPersonalizedTimeline) || "N",
        VisibilityScope:
          clean(row.VisibilityScope) || "Private",
      };
    
      // ✅ Mandatory check
      if (!data.TaskCode || !data.Subject) {
        console.warn("Skipping row due to missing required fields:", row.TaskCode);
        continue;
      }
    } catch (err) {
      console.error("Row processing error:", err);
      continue;
    }
    
      // ✅ Insert into correct table (IMPORTANT FIX)
      await connection.execute(
        `INSERT INTO task (
          TaskCode,
          TaskSequenceMonth,
          TaskSequenceNo,
          TaskBatchId,
          IsGroupTask,
          InitiatorUserId,
          AssigneeUserId,
          Subject,
          Description,
          Priority,
          DueDate,
          IsOverdue,
          Status,
          WaitingOnUserId,
          PreviousStatus,
          CreatedDate,
          CreatedTime,
          UpdatedOn,
          IsPersonalizedTimeline,
          VisibilityScope
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          data.TaskCode,
          data.TaskSequenceMonth,
          data.TaskSequenceNo,
          data.TaskBatchId,
          data.IsGroupTask,
          data.InitiatorUserId,
          data.AssigneeUserId,
          data.Subject,
          data.Description,
          data.Priority,
          data.DueDate,
          data.IsOverdue,
          data.Status,
          data.WaitingOnUserId,
          data.PreviousStatus,
          data.CreatedDate,
          data.CreatedTime,
          data.UpdatedOn,
          data.IsPersonalizedTimeline,
          data.VisibilityScope,
        ]
      );
    }
    
    await connection.end();

    return NextResponse.json({
      message: "✅ Import Completed Successfully",
    });

  } catch (err) {
    console.error("Insert Error:", err.sqlMessage);
    return NextResponse.json(
      { error: "❌ Import Failed" },
      { status: 500 }
    );
  }
}