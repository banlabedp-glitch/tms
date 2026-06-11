import { db } from "@/lib/db";
import bcrypt from "bcrypt";
import { NextRequest } from "next/server";

export async function POST(req: NextRequest) {
  const conn = await db.getConnection();
  await conn.beginTransaction();

  try {
    const body = await req.json();
    console.log("REQUEST BODY:", body);

    const {
      userName,
      loginName,
      password,
      email,
      roleId,
      reportingToUserId,
      departmentId
    } = body;

    // ✅ HASH PASSWORD
    const passwordHash = await bcrypt.hash(password, 10);

    console.log("Inserting user...");

    // ✅ MAIN INSERT
    const [insertResult]: any = await conn.query(
      `INSERT INTO users
       (UserName, LoginName, Email, PasswordHash, RoleId, ReportingToUserId, DepartmentId, IsActive)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'Y')`,
      [
        userName,
        loginName,
        email,
        passwordHash,
        roleId,
        reportingToUserId || null,
        departmentId || null
      ]
    );

    const userId = insertResult.insertId;
    console.log("Insert result:", userId);

    // ✅ SELF RELATION
    await conn.query(
      `INSERT INTO userhierarchy
       (AncestorUserID, DescendantUserID, Depth)
       VALUES (?, ?, 0)`,
      [userId, userId]
    );

    console.log("UserHierarchy self inserted");

    // ✅ HIERARCHY BUILD
    if (reportingToUserId) {

      // ✅ FIXED: correct query (NO "...")
      const [ancestors]: any = await conn.query(
        `SELECT AncestorUserID, Depth
         FROM userhierarchy
         WHERE DescendantUserID = ?`,
        [reportingToUserId]
      );

      console.log("Ancestors:", ancestors);

      for (const row of ancestors) {
        await conn.query(
          `INSERT INTO userhierarchy
           (AncestorUserID, DescendantUserID, Depth)
           VALUES (?, ?, ?)`,
          [row.AncestorUserID, userId, row.Depth + 1]
        );
      }
    }

    await conn.commit();

    console.log("✅ USER CREATED SUCCESSFULLY");

    return Response.json({ success: true });

  } catch (err: any) {
    await conn.rollback();

    console.error("❌ USER CREATE ERROR:", err);

    return Response.json(
      { success: false, error: err.message },
      { status: 500 }
    );

  } finally {
    conn.release();
  }
}
