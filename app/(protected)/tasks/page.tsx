"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

export default function TaskList() {
  const [tasks, setTasks] = useState<any[]>([]);
  const params = useSearchParams();
  const filter = params.get("filter") || "all";


  useEffect(() => {
    loadTasks();
  }, [filter]);



  async function loadTasks() {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    console.log("Logged User:", user);
    const res = await fetch(
      `/api/task/list?userId=${user.userId}&filter=${filter}`);
    const data = await res.json();
    console.log("Task from API:", data);
    console.log("Filter:", filter);
    setTasks(data);
  }


function getTitle(filter: string) {
  if (filter === "my") return "📌 My Tasks";
  if (filter === "assigned") return "👤 Assigned to Me";
  if (filter === "overdue") return "⏰ Overdue Tasks";
  return "📋 All Tasks";
}

  return (
    <div className="container">
      <div className="glass">

        {/* <h1>📋 Task List</h1> */}
        <h1>{getTitle(filter)}</h1>

        

        {/* ✅ TABLE */}
        <table>
          <thead>
            <tr>
              <th>Task ID</th>
              <th>Subject</th>
              <th>Status</th>
              <th>Created On</th>
              <th>Due</th>
              

            </tr>
          </thead>

          <tbody>
            {tasks.map((t) => (
              <tr key={t.TaskId}>
                <td>{t.TaskCode}</td>
                <td>
                  <a href={`/tasks/${t.TaskId}`}>
                    {t.Subject}
                  </a>
                </td>
                <td>{t.Status}</td>
                <td>{new Date(t.CreatedDate).toLocaleDateString()}</td>
                <td>{new Date(t.DueDate).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>

      </div>

      <style jsx>{`
        .container {
          min-height: 100vh;
          background: linear-gradient(135deg, #0f2027, #2c5364);
          display: flex;
          justify-content: center;
          padding: 40px;
        }

        .glass {
          backdrop-filter: blur(20px);
          background: rgba(255,255,255,0.1);
          padding: 20px;
          border-radius: 20px;
          width: 900px;
          color: white;
        }

        .filters {
          margin-bottom: 20px;
        }

        button {
          margin-right: 10px;
          padding: 8px 15px;
          border-radius: 10px;
          border: none;
          background: #457B9D;
          color: white;
          cursor: pointer;
        }

        button:hover {
          background: #356080;
        }

        table {
          width: 100%;
          border-collapse: collapse;
        }

        th, td {
          padding: 10px;
          text-align: left;
        }

        tr:hover {
          background: rgba(255,255,255,0.1);
        }

        a {
          color: #90e0ef;
          text-decoration: none;
        }
      `}</style>
    </div>
  );
}