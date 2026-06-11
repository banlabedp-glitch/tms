import { db } from "@/lib/db";
import { verifyToken } from "@/lib/auth";
import fs from "fs";

export async function GET(req: NextRequest) {
  const token = req.headers.get("authorization")?.replace("Bearer ", "");
  const user = token ? verifyToken(token) : null;

  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const id = req.nextUrl.searchParams.get("id");

  const any = await db.execute(
    `SELECT * FROM TaskAttachments WHERE AttachmentId = ?`,
    [id]
  );

  const file = file[0];

  if (!file) {
    return Response.json({ error: "File not found" }, { status: 404 });
  }

  // 👉 (Add RBAC check here)

  const stream = fs.createReadStream(file.StoragePath);

  return new Response(stream as any, {
    headers: {
      "Content-Disposition": `attachment; filename="${file.OriginalFileName}"`
    }
  });
}