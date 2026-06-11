"use client";

import { useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";

export default function AutoLoginInner() {

  const params = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    async function autoLogin() {

      const token = params.get("token");
      if (!token) {
        router.push("/");
        return;
      }
      const taskId = params.get("taskId");

      const res = await fetch("/api/auth/auto-login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ token }),
      });

      const data = await res.json();

      if (data.success) {

        // ✅ store session
        localStorage.setItem("user", JSON.stringify(data.user));

        // ✅ redirect to task
        router.push(`/tasks/${taskId}`);

      } else {
        alert("Session expired, please login");
        router.push("/");
      }
    }

    autoLogin();
  }, []);

  return <div>Logging you in...</div>;
}
