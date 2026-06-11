import { db } from "@/lib/db";


export async function POST(req: Request) {
  try {

    
    const { token } = await req.json();
    
    const ip = 
    req.headers.get("x-forwarded-for") ||
    req.headers.get("x.real-ip") ||
    "unknown";

    const [rows]: any = await db.query(
      "SELECT * FROM users WHERE LoginToken=?",
      [token]
    );

    if (!rows.length) {
      return Response.json({ success: false });
    }

    const user = rows[0];

    // ✅ check expiry
    if (new Date() > new Date(user.TokenExpiry)) {
      return Response.json({
        success: false,
        message: "Token expired"
      });
    }

    
    // ✅ ✅ STEP 5 — CHECK IP MATCH (ADD HERE ✅)
        if (user.LoginIp && user.LoginIp !== ip) {
        return Response.json({
            success: false,
            message: "IP mismatch - access denied"
        });
        }

     // ✅ ✅ STEP 6 — CLEAR TOKEN (ONE-TIME USE)
    await db.query(
      "UPDATE users SET LoginToken=NULL WHERE UserId=?",
      [user.UserId]
    );

    // ✅ ✅ STEP 7 — RETURN USER
    return Response.json({
      success: true,
      user: {
        userId: user.UserId,
        userName: user.UserName,
        role: user.RoleId
      }
    });

  } catch (err) {
    console.error("Auto Login Error:", err);

    return Response.json({
     success: false
    });
  }
}