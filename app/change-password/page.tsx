"use client";
import { useState } from "react";


export default function ChangePassword() {

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  async function handleSubmit() {

  if (newPassword !== confirmPassword) {
    alert("Passwords do not match");
    return;
  }

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const res = await fetch("/api/auth/change-password", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      userId: user.userId,
      currentPassword,
      newPassword
    }),
  });

  const data = await res.json();

  if (data.success) {

    alert("Password changed successfully ✅");

    // ✅ clear session
    localStorage.clear();

    // ✅ redirect
    window.location.href = "/";

  } else {
    alert(data.message);
  }
}


  return (
    <div className="change-password-container">

  <div className="change-password-card">

    <h2>🔒 Change Password</h2>
    
    
      <input 
        type="password" 
        placeholder="Current Password"
        value={currentPassword}
        onChange={(e) => setCurrentPassword(e.target.value)}
      />

      <input 
        type="password" 
        placeholder="New Password"
        value={newPassword}
        onChange={(e) => setNewPassword(e.target.value)}
      />

      <input 
        type="password" 
        placeholder="Confirm Password"
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
      />

    
        <button onClick={handleSubmit}>
           Change Password
        </button>

  </div>

</div>
  );
}
