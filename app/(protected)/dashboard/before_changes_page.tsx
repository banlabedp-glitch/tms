"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
export default function Dashboard() {
  const [stats, setStats] = useState({
    total: 0,
    my: 0,
    assigned: 0,
    overdue: 0
  });

  
  useEffect(() => {
    loadStats();
  }, []);

async function loadStats() {
  const stored = localStorage.getItem("user");

  if (!stored) {
    console.log("❌ No user found");
    return;
  }

  const user = JSON.parse(stored);

  console.log("✅ Logged User:", user);

  const res = await fetch(`/api/task/status?userId=${user.userId}`);
  const data = await res.json();

  console.log("✅ Dashboard Data:", data);

  setStats(data);
}



return (
  <div>
   <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
  <img
    src="/logo.png"
    alt="logo"
    style={{ width: "40px", height: "40px", objectFit: "contain" }}
  />
  <h2>Dashboard</h2>
</div>

    <div
  style={{
    display: "grid",
    gridTemplateColumns: "repeat(4, 1fr)",
    gap: "20px",
    marginTop: "20px"
  }}
>
        
      <Link href="/tasks?filter=all">
        <div 
          style={{ 
            padding: "20px", 
            background: "#4e7d96", 
            height: "120px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            color: "#fff", 
            cursor: "pointer" }}>
          <h2>{stats.total}</h2>
          <p>Total Tasks</p>
        </div>
      </Link>

      <Link href="/tasks?filter=my">
        <div 
          style={{ 
            padding: "20px", 
            background: "#d89a5b", 
            height: "120px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            color: "#fff", 
            cursor: "pointer" }}>
          <h2>{stats.my}</h2>
          <p>My Tasks</p>
        </div>
      </Link>

      <Link href="/tasks?filter=assigned">
        <div 
          style={{ 
            padding: "20px", 
            background: "#2f8f83", 
            height: "120px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            color: "#fff", 
            cursor: "pointer" }}>
          <h2>{stats.assigned}</h2>
          <p>Assigned to Me</p>
        </div>
      </Link>

      <Link href="/tasks?filter=overdue">
        <div 
          style={{ 
            padding: "20px", 
            background: "#b26050", 
            height: "120px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            color: "#fff", 
            cursor: "pointer" }}>
          <h2>{stats.overdue}</h2>
          <p>Overdue</p>
        </div>
      </Link>

    </div>
  </div>
);


<div>
      <style jsx>{`
        .container {
          min-height: 100vh;
          padding: 40px;
          background: linear-gradient(135deg, #0f2027, #2c5364);
          color: white;
        }

        .grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 20px;
          margin-top: 20px;
        }

        .card {
          padding: 20px;
          border-radius: 15px;
          text-align: center;
          background: rgba(255,255,255,0.1);
          backdrop-filter: blur(10px);
          box-shadow: 0 10px 20px rgba(0,0,0,0.3);
        }

        .total { background: rgba(69,123,157,0.7); }
        .my { background: rgba(244,162,97,0.7); }
        .assigned { background: rgba(42,157,143,0.7); }
        .overdue { background: rgba(231,111,81,0.7); }

        h2 {
          font-size: 28px;
          margin-bottom: 5px;
        }

        .actions {
          margin-top: 30px;
        }

        .actions a {
          margin-right: 15px;
          padding: 10px 15px;
          background: #457B9D;
          border-radius: 10px;
          text-decoration: none;
          color: white;
        }
      `}</style>
    </div>

}