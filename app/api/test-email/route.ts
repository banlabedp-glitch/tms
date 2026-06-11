import { sendEmail } from "@/lib/mailer";

export async function GET() {
  console.log("📧 Test mail API called");

  const result = await sendEmail(
    "ankurvadher@banlab.com",   // ✅ put real email here
    "✅ Test Email from Task System",
    `<h2>Hello ✅</h2><p>Email is working</p>`
  );

  console.log("📧 Result:", result);

  return Response.json({ success: result });
}
