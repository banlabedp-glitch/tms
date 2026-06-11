import { db } from "@/lib/db";

export async function runOverdueJob() {
  await db.execute(`
    UPDATE Task
    SET IsOverdue = 'Y'
    WHERE DueDate < CURDATE()
      AND Status NOT IN ('Completed')
  `);
}