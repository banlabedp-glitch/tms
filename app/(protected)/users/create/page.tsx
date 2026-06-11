"use client";

import { useState, useEffect } from "react";

export default function CreateUser() {
  const [userName, setUserName] = useState("");
  const [loginName, setLoginName] = useState("");
  const [password, setPassword] = useState("");
  const [roleId, setRoleId] = useState("");
  const [reportingTo, setReportingTo] = useState("");
  const [email, setEmail] = useState("");
  const [users, setUsers] = useState<any[]>([]);
  const [roles, setRoles] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [departmentId, setDepartmentId] = useState("");

  useEffect(() => {
    loadUsers();
    loadRoles();
	loadDepartments();
  }, []);

  async function loadUsers() {
    const res = await fetch("/api/user");
    const data = await res.json();
	console.log("USERS:", data);
    setUsers(data);
  }

  async function loadDepartments() {
	  const res = await fetch("/api/departments");
	  const data = await res.json();
	  setDepartments(data);
	}


  async function loadRoles() {
    const res = await fetch("/api/roles");
    const data = await res.json();
    setRoles(data);
  }

  async function handleSubmit() {
  const res = await fetch("/api/user/create", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      userName,
	  loginName,
      password,
	  email,
      roleId,
      reportingToUserId: reportingTo,
	  departmentId
    })
  });

  const data = await res.json();

  // ✅ PROPER IF-ELSE
  if (data.success) {
    alert("✅ User Created");
	
 // ✅ CLEAR FORM (IMPORTANT)
		setUserName("");
		setLoginName ("");
		setPassword("");
		setEmail("");
		setRoleId("");
		setDepartmentId("");
		
		setReportingTo("");

  } else {
    alert("❌ Error: " + data.error);
  }
}

  return (
    <div className="container">
      <div className="card">

        <h2>✨ Create User</h2>

        <input
          placeholder="👤 User Name"
          value={userName}
          onChange={(e) => setUserName(e.target.value)}
        />

        <input
          type="password"
          placeholder="🔒 Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
		
		<input
		  placeholder="🔑 Login Name"
		  value={loginName}
		  onChange={(e) => setLoginName(e.target.value)}
		  />
		
		<input
		  placeholder="📧 Email"
		  value={email}
		  onChange={(e) => setEmail(e.target.value)}
/>
        <select
          value={roleId}
          onChange={(e) => setRoleId(e.target.value)}
        >
          <option value="">Select Role</option>
          {roles.map((r) => (
            <option key={r.RoleId} value={r.RoleId}>
              {r.RoleName}
            </option>
          ))}
        </select>

		<select
		  value={departmentId}
		  onChange={(e) => setDepartmentId(e.target.value)}
		>
		  <option value="">Select Department</option>
		  {departments.map((d) => (
			<option key={d.DepartmentId} value={d.DepartmentId}>
			  {d.DepartmentName}
			</option>
		  ))}
		</select>

        <select
          value={reportingTo}
          onChange={(e) => setReportingTo(e.target.value)}
        >
          <option value="">Select Manager</option>
          {users.map((u) => (
            <option key={u.UserId} value={u.UserId}>
              {u.UserName}
            </option>
          ))}
        </select>

        <button onClick={handleSubmit}>
          🚀 Create User
        </button>

      </div>

      <style jsx>{`
        .container {
          height: 100vh;
          display: flex;
          justify-content: center;
          align-items: center;
          background: linear-gradient(
            135deg,
            #0f2027,
            #203a43,
            #2c5364
          );
          font-family: "Segoe UI", sans-serif;
        }

        .card {
          width: 420px;
          padding: 35px;
          border-radius: 20px;
          background: rgba(255, 255, 255, 0.1);
          backdrop-filter: blur(15px);
          box-shadow: 0 15px 40px rgba(0, 0, 0, 0.4);
          color: white;
          transition: 0.3s;
        }

        .card:hover {
          transform: translateY(-5px);
        }

        h2 {
          margin-bottom: 25px;
          text-align: center;
        }

        input, select {
          width: 100%;
          padding: 12px;
          margin-bottom: 15px;
          border-radius: 10px;
          border: none;
          outline: none;
          background: rgba(255,255,255,0.2);
          color: white;
        }

        input::placeholder {
          color: #ddd;
        }

        select {
          color: white;
        }

        option {
          color: black;
        }

        button {
          width: 100%;
          padding: 12px;
          border-radius: 12px;
          border: none;
          background: linear-gradient(135deg, #6dd5ed, #2193b0);
          color: white;
          font-weight: bold;
          cursor: pointer;
          transition: 0.3s;
        }

        button:hover {
          transform: scale(1.03);
          box-shadow: 0 5px 20px rgba(0,0,0,0.5);
        }
      `}</style>
    </div>
  );
}
