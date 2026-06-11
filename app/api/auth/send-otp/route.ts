import { db } from "@/lib/db";

export async function POST(req: Request) {

  const { email } = await req.json();

  const otp = Math.floor(100000 + Math.random() * 900000).toString();

  const expiry = new Date(Date.now() + 5 * 60000); // 5 minutes

  await db.execute(
    "UPDATE users SET OtpCode=?, OtpExpiry=? WHERE Email=?",
    [otp, expiry, email]
  );

  console.log("✅ OTP:", otp); // TEMP (later send email)

  return Response.json({ success: true });
}