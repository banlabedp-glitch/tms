import { db } from "@/lib/db";

export async function GET() {
  const [rows] = await db.query(
    "SELECT DepartmentId, DepartmentName FROM department"
  );

  return Response.json(rows);
}
