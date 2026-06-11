import { db } from "@/lib/db";
import { logAction } from "@/lib/logger";

export async function runRecurrenceJob() {
  const conn = await db.getConnection();

  try {
    console.log("Running Recurrence Job...");

    // ✅ STEP 1 — GET DUE RULES
    const [rules]: any = await conn.query(`
      SELECT * FROM TaskRecurrence
      WHERE NextRunDate <= CURDATE()
      AND IsActive = 'Y'
    `);

    for (const rule of rules) {
      // ✅ STEP 2 — GET TEMPLATE TASK
      const [rows]: any = await conn.query(
        `SELECT * FROM Task WHERE TaskId = ?`,
        [rule.TemplateTaskId]
      );

      if (!rows.length) continue;

      const template = rows[0];

      // ✅ STEP 3 — GENERATE NEW TASK (FROM YOUR EXISTING LOGIC)

      const now = new Date();
      const year = now.getFullYear();
      const month = now.getMonth() + 1;
      const shortYear = String(year).slice(-2);
      const monthCodes = "ABCDEFGHIJKL";
      const monthCode = monthCodes[month - 1];
      const sequenceMonth = year * 100 + month;

      // ✅ Lock and get next sequence
      const [seqRows]: any = await conn.query(
        `SELECT MAX(TaskSequenceNo) AS maxSeq 
         FROM task 
         WHERE TaskSequenceMonth = ? FOR UPDATE`,
        [sequenceMonth]
      );

      let nextSeq = 1;
      if (seqRows[0].maxSeq != null) {
        nextSeq = seqRows[0].maxSeq + 1;
      }

      const padded = String(nextSeq).padStart(4, "0");
      const taskCode = `${shortYear}${monthCode}${padded}`;

      const todayDate = now.toISOString().slice(0, 10);
      const todayTime = now.toTimeString().slice(0, 8);

      // ✅ INSERT TASK
      const [insert]: any = await conn.query(
        `INSERT INTO task 
        (TaskCode, TaskSequenceMonth, TaskSequenceNo,
         InitiatorUserId, AssigneeUserId,
         Subject, Description,
         DueDate, Priority, Status,
         CreatedDate, CreatedTime)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Assigned', ?, ?)`,
        [
          taskCode,
          sequenceMonth,
          nextSeq,
          template.InitiatorUserId,
          template.AssigneeUserId,
          template.Subject,
          template.Description,
          rule.NextRunDate, // ✅ important
          template.Priority,
          todayDate,
          todayTime,
        ]
      );

      const newTaskId = insert.insertId;

      // ✅ STEP 4 — LOG ACTION
      await logAction({
        taskId: newTaskId,
        actionType: "RECURRING_TASK_CREATED",
        userId: null,
        text: "Task auto-created from recurrence"
      });

      // ✅ STEP 5 — UPDATE NEXT RUN DATE
      let nextDateQuery = "";

      switch (rule.Frequency) {
        case "Daily":
          nextDateQuery = "INTERVAL 1 DAY";
          break;
        case "Weekly":
          nextDateQuery = "INTERVAL 7 DAY";
          break;
        case "Monthly":
          nextDateQuery = "INTERVAL 1 MONTH";
          break;
        case "Yearly":
          nextDateQuery = "INTERVAL 1 YEAR";
          break;
      }

      await conn.query(`
        UPDATE TaskRecurrence
        SET NextRunDate = DATE_ADD(NextRunDate, ${nextDateQuery})
        WHERE RecurrenceId = ${rule.RecurrenceId}
      `);
    }

  } catch (err) {
    console.error("Recurrence Job Error:", err);
  } finally {
    conn.release();
  }
}
