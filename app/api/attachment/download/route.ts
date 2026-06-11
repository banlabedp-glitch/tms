import fs from "fs";
import path from "path";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const file = searchParams.get("file");

  if (!file) {
    return Response.json({ error: "No file provided" }, { status: 400 });
  }

  try {
    const fullPath = path.join(process.cwd(), "uploads", file);

    if (!fs.existsSync(fullPath)) {
      return Response.json({ error: "File not found" }, { status: 404 });
    }

    const fileBuffer = fs.readFileSync(fullPath);

    return new Response(fileBuffer, {
      headers: {
        "Content-Type": "application/octet-stream",
        "Content-Disposition": `attachment; filename=${path.basename(fullPath)}`
      }
    });

  } catch (err) {
    return Response.json({ error: "Download failed" }, { status: 500 });
  }
}
