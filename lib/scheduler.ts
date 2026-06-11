import cron from "node-cron";
import { runOverdueJob } from "@/jobs/overdueJob";
import { runEscalationJob } from "@/jobs/escalationJob";
import { runRecurrenceJob } from "@/jobs/recurrenceJob";

/* ✅ Every 1 hour
cron.schedule("0 * * * *", async () => {
  console.log("Running Overdue + Escalation Jobs...");
  await runOverdueJob();
  await runEscalationJob();
});*/

// ✅ Every midnight
cron.schedule("0 0 0 * * *", async () => {
  await runOverdueJob();
  await runEscalationJob();
  await runRecurrenceJob();
});
