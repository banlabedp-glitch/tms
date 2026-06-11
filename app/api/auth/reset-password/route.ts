import { db } from "@/lib/db";
import bcrypt from "bcrypt";

export async function POST(req: Request) {

  const { email, otp, newPassword } = await req.json();

  const [rows]: any = await db.query(
    "SELECT * FROM users WHERE Email=?",
    [email]
  );

  if (!rows.length) {
    return Response.json({ success: false, message: "User not found" });
  }

  const user = rows[0];

  // ✅ OTP CHECK
  if (user.OtpCode !== otp) {
    return Response.json({ success: false, message: "Invalid OTP" });
  }

  if (new Date() > new Date(user.OtpExpiry)) {
    return Response.json({ success: false, message: "OTP Expired" });
  }

  const hash = await bcrypt.hash(newPassword, 10);

  await db.execute(
    "UPDATE users SET Password=?, OtpCode=NULL WHERE Email=?",
    [hash, email]
  );

  return Response.json({ success: true, message: "Password reset ✅" });
}