import { db } from "@/lib/db";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { NextRequest, NextResponse } from "next/server";

const SECRET = process.env.JWT_SECRET!;

export async function POST(req: NextRequest) {
  const { loginName, password } = await req.json();

  // ✅ CHANGE: Username instead of Email
  const [rows]: any = await db.execute(
    `SELECT * FROM Users WHERE LoginName = ? AND IsActive = 'Y'`,
    [loginName]
  );

  if (rows.length === 0) {
    return Response.json({ success: false, message: "User not found" });
  }

  const user = rows[0];

  // ✅ Password check
  const isMatch = await bcrypt.compare(password, user.PasswordHash);

  if (!isMatch) {
    return Response.json({ success: false, message: "Invalid password" });
  }

  // ✅ JWT Token
  const token = jwt.sign(
    { userId: user.UserId,
      userName: user.UserName,
      roleId: user.RoleId
     },
    SECRET,
    { expiresIn: "8h" }
  );

  
	return Response.json({
	  success: true,
	  user: {
		userId: user.UserId,
		userName: user.UserName,
		roleId: user.RoleId
	  },
    token

  });
}