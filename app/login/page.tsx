"use client";
import { useState } from "react";


export default function Login() {
  const [loginName, setloginName] = useState("");
  const [password, setPassword] = useState("");
  
  // ✅ HANDLE LOGIN

	async function handleLogin() {
	  const res = await fetch("/api/auth/login", {
		method: "POST",
		headers: {
		  "Content-Type": "application/json"
		},
		body: JSON.stringify({
		  loginName,
		  password
		})
	  });

	  const data = await res.json();

	  
		// ✅ STORE TOKEN
		localStorage.setItem("token", data.token);
		console.log("LOGIN RESPONSE:", data); //✅ DEBUG

		  if (data.success && data.user) {

		// ✅ CLEAR OLD DATA
		//localStorage.clear();

		// ✅ STORE USER (THIS IS THE FIX)
		localStorage.setItem("user", JSON.stringify(data.user));
		console.log("Saved User:", localStorage.getItem("user")); //✅ DEBUG

		// ✅ REDIRECT
		window.location.href = "/dashboard";

	  } else {
		alert("❌ " + data.error);
	  }
	}




  
return (
    <>
      {/* ✅ HEADER */}
      <div className="header">
        <div className="logo-container">
  <img
    src="/logo.png"
    alt="logo"
    className="logo-img"
  />
</div>


        <div className="header-title">
          TASK MANAGEMENT SYSTEM
        </div>
      </div>

      {/* ✅ CENTER LOGIN AREA */}
      <div className="center-container">
        <div className="login-card">

          <div className="login-title">LOGIN</div>

          <div className="login-body">

            <div className="form-row">
              <div className="label">User Name:</div>
              <input
                className="input"
                value={loginName}
                onChange={(e) => setloginName(e.target.value)}
              />
            </div>

            <div className="form-row">
              <div className="label">Password:</div>
              <input
                type="password"
                className="input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
				onKeyDown={(e) => {
            if (e.key === "Enter") handleLogin();
          }}
              />
            </div>

            <button className="btn" onClick={handleLogin}>
              Login
            </button>

          </div>
        </div>
      </div>
    </>
  );
}

