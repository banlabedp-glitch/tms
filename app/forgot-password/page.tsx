"use client";
import { useState } from "react";

export default function ForgotPassword() {

  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [step, setStep] = useState(1);

  async function sendOtp() {
    await fetch("/api/auth/send-otp", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
    setStep(2);
  }

  async function verifyOtp() {
    const res = await fetch("/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({ email, otp, newPassword }),
    });

    const data = await res.json();
    alert(data.message);
  }

  return (
    <div className="form-box">

      {step === 1 && (
        <>
          <input placeholder="Email" onChange={e => setEmail(e.target.value)} />
          <button onClick={sendOtp}>Send OTP</button>
        </>
      )}

      {step === 2 && (
        <>
          <input placeholder="OTP" onChange={e => setOtp(e.target.value)} />
          <input placeholder="New Password" type="password" onChange={e => setNewPassword(e.target.value)} />
          <button onClick={verifyOtp}>Reset Password</button>
        </>
      )}

    </div>
  );
}