import { NextResponse } from "next/server";
import { db } from "@/lib/db";

// ✅ Helpers
function clean(val) {
  if (val === "\\N" || val === "" || val === undefined) return null;
  return val;
}

function formatDate(val) {
  if (!val || val === "\\N") return null;

  // ✅ Handle number (Excel date)
  if (typeof val === "number") {
    const date = new Date((val - 25569) * 86400 * 1000);
    return date.toISOString().split("T")[0];
  }

  // ✅ Ensure string
  val = String(val);

  const parts = val.split("/");
  if (parts.length !== 3) return null;

  const [dd, mm, yyyy] = parts;
  return `${yyyy}-${mm}-${dd}`;
}



function formatDateTime(val) {
  if (!val || val === "\\N") return null;

  // ✅ Excel number datetime
  if (typeof val === "number") {
    const date = new Date((val - 25569) * 86400 * 1000);
    return date.toISOString().slice(0, 19).replace("T", " ");
  }

  val = String(val);

  const [date, time] = val.split(" ");
  const formattedDate = formatDate(date);

  return formattedDate
    ? `${formattedDate} ${time || "00:00:00"}`
    : null;
}

// ✅ ENUM mapping (VERY IMPORTANT)
function mapPriority(val) {
  if (!val) return "Medium";

  const map = {
    Urgent: "High",
    High: "High",
    Normal: "Medium",
    Low: "Low",
  };

  return map[val] || "Medium";
}

{/*function mapStatus(val) {
  if (!val) return "Assigned";

  const map = {
    Closed: "Completed",
    Completed: "Mark-Completed",
    Handoff: "Re-assigned",
    New: "Assigned",
    InProgress: "In Progress",
    "In Progress": "In Progress",
  };

  return map[val] || "Assigned";
}*/}
function mapStatus(val) {
  if (!val) return "Assigned";

  val = String(val).trim();

  if (val === "InProgress") return "In Progress";

  return val; // ✅ direct insert
}

// ✅ TEST API
export async function GET() {
  return NextResponse.json({ message: "✅ Import API working" });
}

// ✅ MAIN IMPORT API
export async function POST(req) {
  const connection = await db.getConnection();

  try {
    const { rows } = await req.json();

    let success = 0;
    let failed = 0;
    let errors = [];

    for (const row of rows) {
      try {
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
          Priority: mapPriority(row.Priority),
          DueDate: formatDate(row.DueDate),
          IsOverdue: clean(row.IsOverdue) || "N",
          Status: mapStatus(row.Status),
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

        // ✅ Mandatory validation
        if (!data.TaskCode || !data.Subject) {
          failed++;
          errors.push({
            TaskCode: row.TaskCode,
            error: "Missing TaskCode/Subject",
          });
          continue;
        }

        // ✅ INSERT (FULL SCHEMA BASED ON YOUR TABLE)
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

        success++;

      } catch (err) {
        failed++;

        console.error("❌ INSERT ERROR:", err && err.sqlMessage ? err.sqlMessage : err);

        errors.push({
          TaskCode: row.TaskCode,
          error: err && err.sqlMessage ? err.sqlMessage : String(err),
        });
      }
    }

    connection.release(); // ✅ IMPORTANT (pool)

    return NextResponse.json({
      success,
      failed,
      errors,
    });

  } catch (error) {
    connection.release();

    console.error("API ERROR:", error);

    return NextResponse.json(
      { error: "❌ Import failed" },
      { status: 500 }
    );
  }
}