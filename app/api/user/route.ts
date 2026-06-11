import { db } from "@/lib/db";

export async function GET() {
  const [rows] = await db.query
  ("SELECT UserId, UserName FROM users WHERE IsActive = 'Y'");
  return Response.json(rows);
}