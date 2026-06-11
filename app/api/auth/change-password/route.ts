import { db } from "@/lib/db";
import bcrypt from "bcrypt";

export async function POST(req: Request) {

  try {
    const { userId, currentPassword, newPassword } = await req.json();

    // ✅ get user
    const [rows]: any = await db.query(
      "SELECT PasswordHash FROM users WHERE UserId = ?",
      [userId]
    );

    if (!rows.length) {
      return Response.json({
        success: false,
        message: "User not found"
      });
    }

    const user = rows[0];

    // ✅ check password
    const match = await bcrypt.compare(
      currentPassword, user.PasswordHash);

    if (!match) {
      return Response.json({
        success: false,
        message: "Wrong current password"
      });
    }

    // ✅ hash new password
    const hash = await bcrypt.hash(newPassword, 10);

    // ✅ update
    await db.execute(
      "UPDATE users SET PasswordHash=? WHERE UserId=?",
      [hash, userId]
    );

    // ✅ VERY IMPORTANT (RETURN ALWAYS)
    return Response.json({
      success: true,
      message: "Password changed successfully ✅"
    });

  } catch (error) {
    console.error("CHANGE PASSWORD ERROR:", error);

    return Response.json({
      success: false,
      message: "Server error"
    });
  }
}
``