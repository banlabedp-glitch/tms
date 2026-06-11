import { db } from "@/lib/db";
import { NextRequest } from "next/server";
import fs from "fs";
import path from "path";
import {sendEmail} from "@/lib/mailer"

export async function POST(req: NextRequest) {
  const conn = await db.getConnection();



  try {
    await conn.beginTransaction();

    /* ✅ STEP 1 — GET FORM DATA */
    const formData = await req.formData();
    const initiatorId = formData.get("initiatorId");
    const subject = formData.get("subject");
    const description = formData.get("description");
    const dueDate = formData.get("dueDate");
    const priority = formData.get("priority");
    const assignees = JSON.parse(formData.get("assignees") as string);
    const isGroupTask = formData.get("isGroupTask");
    const isRecurring = formData.get("isRecurring");
    const frequency = formData.get("frequency");
    const startDate = formData.get("startDate");


    console.log("FORM DATA STARTED ✅");
for (const pair of formData.entries()) {
  console.log(pair[0], pair[1]);
}

    // ✅ FILE (single file version)
    const file = formData.get("file") as File;

    /* ✅ STEP 2 — HANDLE FILE UPLOAD */
    let storedFileName: string | null = null;

    if (file && file.name) {
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const now = new Date();
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, "0");
      const taskId = String(5); // ✅ replace with actual taskId
      const fileName = `${Date.now()}_${file.name}`;
      const uploadDir = path.join
      (process.cwd(),
        "/uploads",
        `${year}`,
        `${month}`,
        `${taskId}`
      );

      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }

      const filePath = path.join(uploadDir, fileName);

      fs.writeFileSync(filePath, buffer);

      storedFileName = fileName;
    }

    /* ✅ STEP 3 — GENERATE TASK CODE */
    const now = new Date();
    const year = now.getFullYear();
    const shortYear = String(year).slice(-2);
    const month = now.getMonth() + 1;

    const todayDate = now.toISOString().slice(0, 10);
    const todayTime = now.toTimeString().slice(0, 8);

    const monthCodes = "ABCDEFGHIJKL";
    const monthCode = monthCodes[month - 1];

    const sequenceMonth = year * 100 + month;
    
    // ✅ ✅ GENERATE BATCH ID (ONCE)
    const taskBatchId = Date.now();
    let taskCode = "";
    let templateTaskId: number | null = null;

    // ✅ ✅ LOOP THROUGH ASSIGNEES
    for (const userId of assignees) {
    // ✅ STEP A — GET NEXT SEQUENCE
    const resultArr = await conn.query(
      `SELECT MAX(TaskSequenceNo) AS maxSeq
       FROM task
       WHERE TaskSequenceMonth = ?
       FOR UPDATE`,
      [sequenceMonth]
    );

    
    const rows: any = resultArr[0];

    let nextSeq = 1;
    if (rows.length > 0 && rows[0].maxSeq !== null) {
      nextSeq = rows[0].maxSeq + 1;
    }

    const padded = String(nextSeq).padStart(4, "0");
    const taskCode = `${shortYear}${monthCode}${padded}`;



    /* ✅ STEP 4 — ASSIGNEE */
    /*const assigneeUserId = assignees && assignees.length > 0 ? assignees[0] : null;*/
    const assigneeUserId = userId;

    /* ✅ STEP 5 — INSERT TASK */
    const insertArr = await conn.query(
      `INSERT INTO task 
      (TaskCode, TaskSequenceMonth, TaskSequenceNo, TaskBatchId,
       InitiatorUserId, AssigneeUserId,
       Subject, Description,
       DueDate, Priority, IsGroupTask, CreatedDate, CreatedTime)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        taskCode,
        sequenceMonth,
        nextSeq,
        taskBatchId,
        initiatorId,
        assigneeUserId,
        subject,
        description,
        dueDate,
        priority,
        isGroupTask,
        todayDate,
        todayTime,
      ]
    );

    const insertResult: any = insertArr[0];
    const taskId = insertResult.insertId;
    if (!templateTaskId) {
      templateTaskId = taskId;
    }


// ✅ ✅ ADD HERE (RIGHT AFTER INSERT)
  const [userRows]: any = await conn.query(
    "SELECT Email, UserName FROM users WHERE UserId = ?",
    [assigneeUserId]
  );

  const assigneeEmail = userRows[0]?.Email;
  const assigneeName = userRows[0]?.UserName;

  // ✅ ✅ SEND EMAIL
  if (assigneeEmail) {
    const html = `
<div style="font-family: Arial, sans-serif; background:#f4f6f9; padding:20px">
  
  <div style="max-width:600px; margin:auto; background:#ffffff; border-radius:8px; overflow:hidden; box-shadow:0 4px 10px rgba(0,0,0,0.1)">
    
    <!-- HEADER -->
    <div style="background:#4a6fa5; color:#ffffff; padding:15px; text-align:center;">
      <h2 style="margin:0;">📋 Task Management System</h2>
    </div>

    <!-- BODY -->
    <div style="padding:20px; color:#333;">

      <p>Dear <b>${assigneeName}</b>,</p>

      <p>You have been assigned a new task. Please find the details below:</p>

      <!-- TASK DETAILS -->
      <table style="width:100%; border-collapse:collapse; margin-top:15px;">
        
        <tr>
          <td style="padding:8px; font-weight:bold;">Task Code:</td>
          <td style="padding:8px;">${taskCode}</td>
        </tr>

        <tr style="background:#f9f9f9;">
          <td style="padding:8px; font-weight:bold;">Subject:</td>
          <td style="padding:8px;">${subject}</td>
        </tr>

        <tr>
          <td style="padding:8px; font-weight:bold;">Due Date:</td>
          <td style="padding:8px;">${dueDate}</td>
        </tr>

        <tr style="background:#f9f9f9;">
          <td style="padding:8px; font-weight:bold;">Priority:</td>
          <td style="padding:8px;">${priority}</td>
        </tr>

        <tr style="background:#f9f9f9;">
          <td style="padding:8px; font-weight:bold;">Created By:</td>
          <td style="padding:8px;">${userId}</td>
        </tr>

      </table>

      <!-- BUTTON -->
      <div style="text-align:center; margin:25px 0;">
        <a href="http://localhost:3000/tasks/${taskId}"
           style="background:#4a6fa5; color:white; padding:10px 20px; text-decoration:none; border-radius:5px; font-weight:bold;">
          View Task
        </a>
      </div>

      <p>Kindly take necessary action.</p>

      <p style="margin-top:30px;">
        Regards,<br/>
        <b>Task Management System</b>
      </p>
    </div>

    <!-- FOOTER -->
    <div style="background:#f1f1f1; padding:10px; text-align:center; font-size:12px; color:#777;">
      © ${new Date().getFullYear()} Task Management System
    </div>

  </div>

</div>
`;

    await sendEmail(
      assigneeEmail,
      "New Task Assigned ✅",
      html
    );
  }
console.log("sending email to", assigneeEmail)

    /* ✅ STEP 6 — INSERT ATTACHMENT (AFTER TASK ✅) */
    if (storedFileName && file) {
      await conn.query(
        `INSERT INTO taskattachments
        (TaskId, OriginalFileName, StoredFileName, StoragePath, UploadedByUserId, UploadedDate, UploadedTime)
        VALUES (?, ?, ?, ?, ?, CURDATE(), CURTIME())`,
        [
          taskId,
          file.name,
          storedFileName,
          `/uploads/${storedFileName}`,
          initiatorId,
        ]
      );
    }
  }

  if (isRecurring === "Y" && frequency && templateTaskId) {
    const nextRunDate = startDate || todayDate;
    await conn.query(
      `INSERT INTO taskrecurrence
        (TemplateTaskId, Frequency, IntervalValue, NextRunDate, IsActive, CreatedOn)
        VALUES (?, ?, 1, ?, 'Y', NOW())`,
        [
          templateTaskId,
          frequency,
          startDate
        ]
      );
  }

  console.log("isRecurring:", isRecurring)
  console.log("frequency:", frequency)
  console.log("templateTaskId:", templateTaskId);

    await conn.commit();

    return Response.json({
      success: true,
      taskCode,
      taskBatchId
    });

  } catch (err) {
    await conn.rollback();
    console.error("TASK CREATE ERROR:", err);

    return Response.json(
      { success: false, error: "Task creation failed" },
      { status: 500 }
    );
  } finally {
    conn.release();
  }
}
