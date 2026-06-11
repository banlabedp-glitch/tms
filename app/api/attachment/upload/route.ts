import { db } from "@/lib/db";
import { logAction } from "@/lib/logger";
import { verifyToken } from "@/lib/auth";
import { NextRequest } from "next/server";
import fs from "fs";
import path from "path";
import crypto from "crypto";

export async function POST(req: NextRequest) {
  try {
    // ✅ AUTH
    const token = req.headers.get("authorization")?.replace("Bearer ", "");
    const user = token ? verifyToken(token) : null;

    if (!user) {
      return Response.json(
        { error: "Unauthorized - api/attachment/upload" },
        { status: 401 }
      );
    }

    // ✅ FORM DATA
    const formData = await req.formData();
    const files = formData.getAll("files") as File[];
    const taskId = Number(formData.get("taskId"));

    console.log("Incoming upload request");
    console.log("Total files received:", files.length);
    console.log("TaskId:", taskId);
    console.log("User:", user?.userId);

    if (!files || files.length === 0) {
      return Response.json(
        { error: "No files uploaded" },
        { status: 400 }
      );
    }

    // ✅ ALLOWED EXTENSIONS
    const allowedExtensions = [
      ".png", ".jpg", ".jpeg", ".webp",
      ".pdf",
      ".doc", ".docx",
      ".xls", ".xlsx",
      ".txt"
    ];

    // ✅ STORAGE PATH
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");

    const uploadDir = path.join(
      process.cwd(),
      "uploads",
      `${year}`,
      `${month}`,
      `${taskId}`
    );

    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    // ✅ LOOP ALL FILES
    for (const file of files) {
      console.log("Processing:", file.name);

      const fileExt = file.name
        .split(".")
        .pop()
        ?.toLowerCase();

      // ✅ EXTENSION CHECK
      if (!fileExt || !allowedExtensions.includes(`.${fileExt}`)) {
        console.log("Skipped invalid file:", file.name);
        continue;
      }

      // ✅ SIZE CHECK (5MB)
      if (file.size > 5 * 1024 * 1024) {
        console.log("Skipped large file:", file.name);
        continue;
      }

      const originalFileName = file.name;

      const cleanName = originalFileName
        .replace(/[^a-zA-Z0-9.]/g, "_")
        .toLowerCase();

      const uniqueId = crypto.randomUUID();

      const storedFileName = `${taskId}_${uniqueId}_${cleanName}`;

      const fullPath = path.join(uploadDir, storedFileName);

      const relativePath = `${year}/${month}/${taskId}/${storedFileName}`;

      // ✅ SAVE FILE
      const buffer = Buffer.from(await file.arrayBuffer());
      fs.writeFileSync(fullPath, buffer);

      console.log("Saved:", storedFileName);

      // ✅ INSERT DB
      await db.execute(
        `INSERT INTO TaskAttachments
         (TaskId, OriginalFileName, StoredFileName, StoragePath, UploadedByUserId, UploadedDate, UploadedTime)
         VALUES (?, ?, ?, ?, ?, CURDATE(), CURTIME())`,
        [
          taskId,
          originalFileName,
          storedFileName,
          relativePath,
          user.userId
        ]
      );

      // ✅ LOG ACTION
      await logAction({
        taskId,
        actionType: "FILE_UPLOADED",
        userId: user.userId,
        text: `File uploaded: ${originalFileName}`
      });
    }

    return Response.json({ success: true });

  } catch (err) {
    console.error(err);
    return Response.json(
      { error: "Upload failed" },
      { status: 500 }
    );
  }
}
