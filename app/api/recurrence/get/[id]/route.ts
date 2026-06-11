import { db } from "@/lib/db";

export async function GET(req: Request, context: any) {
  try {
    const id = context.params.id;

    const [rows]: any = await db.query(
      `SELECT * FROM TaskRecurrence WHERE RecurrenceId = ?`,
      [id]
    );

    return Response.json(rows[0] || null);

  } catch (err) {
    console.error(err);
    return Response.json({ error: "Failed" }, { status: 500 });
  }
}