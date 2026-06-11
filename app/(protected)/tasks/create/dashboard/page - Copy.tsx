"use client";

import { useEffect, useState } from "react";

export default function Dashboard() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [stats, setStats] = useState({
    total: 0,
    my: 0,
    assigned: 0,
    overdue: 0,
  });
  const [filterType, setFilterType] = useState("all");


// ✅ MODAL STATES
  const [showModal, setShowModal] = useState(false);
  const [taskDetail, setTaskDetail] = useState<any>(null);
  const [selectedTaskId, setSelectedTaskId] = useState<number | null>(null);


   useEffect(() => {
    loadStats();
    loadTasks("all"); // ✅ default load
  }, []);

  // ✅ LOAD TASK LIST
  async function loadTasks(type: string) {
    setFilterType(type);

    const stored = localStorage.getItem("user");
    if (!stored) return;

    const user = JSON.parse(stored);

    const res = await fetch(
      `/api/task/list?type=${type}&userId=${user.userId}`
    );
    const data = await res.json();

    console.log("✅ TASK LIST:", data);

    setTasks(data || []);
  }

  async function openTask(taskId: number) {
  try {
    const res = await fetch(`/api/task/detail?taskId=${taskId}`);
    
    if (!res.ok) {
      console.error("API error:", res.status);
      return;
    }

    const data = await res.json();
    console.log("Task clicked:", taskId);
    console.log("Task detail:", data);
    
    setSelectedTaskId(taskId);
    setTaskDetail(data);
    setShowModal(true);

  } catch (err) {
    console.error("Error loading task:", err);
  }
}

function formatDate(dateStr: string) {
  const d = new Date(dateStr);

  return d.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

function getFilterMessage() {
  if (filterType === "my") {
    return "Tasks Assigned to You";
  }
  if (filterType === "assigned") {
    return "Tasks Assigned by You";
  }
  if (filterType === "overdue") {
    return "Overdue Tasks";
  }
  return "All Tasks";
}


  async function loadStats() {
    const stored = localStorage.getItem("user");
    if (!stored) return;

    const user = JSON.parse(stored);

    try {
      const res = await fetch(`/api/task/status?userId=${user.userId}`);
      if (!res.ok) {
        console.error("Status API error:", res.status);
        return;
      }

      const data = await res.json();
      console.log("✅ STATUS:", data);

      setStats({
        total: data.total ?? 0,
        my: data.my ?? 0,
        assigned: data.assigned ?? 0,
        overdue: data.overdue ?? 0,
      });
    } catch (err) {
      console.error("Error loading status:", err);
    }
  }

  return (
    <>
      {/* ✅ HEADER */}
      <div className="header">
        <div className="logo-container">
          <img src="/logo.png" className="logo-img" />
        </div>

        <div className="header-title">
          TASK MANAGEMENT SYSTEM
        </div>
      </div>

      {/* ✅ USER STRIP */}
      <div
        style={{
          background: "#4a6fa5",
          color: "white",
          textAlign: "right",
          padding: "8px 20px",
        }}
      >
        USER NAME
      </div>

      <div className="dashboard">

        {/* ✅ TOP BUTTONS */}
        <div className="top-filters">

          
            <div className="filter-box" onClick={() => {
              setFilterType("all");
              loadTasks("all");
            }}>
              <div>ALL</div>
              <div style={{ fontSize: 18, fontWeight: "bold" }}>
                {stats.total}
              </div>
            </div>

          <div className="filter-box" onClick={() => {
            setFilterType("my");
            loadTasks("my");
          }}>
           <div>ASSIGN TO ME</div>
           <div style={{ fontSize: "22px", fontWeight: "bold" }}> 
            {stats.my}
            </div>
            
          </div>

          <div className="filter-box" onClick={() => {
            setFilterType("assigned");
            loadTasks("assigned");
          }}>
            <div>ASSIGN BY ME</div>
            <div style={{ fontSize: "22px", fontWeight: "bold" }}>
            {stats.assigned}
             </div>  
             
          </div>

          <div className="filter-box" onClick={() => {
            setFilterType("overdue");
            loadTasks("overdue");
          }}>
            <div>OVERDUE</div>
            <div style={{ fontSize: "22px", fontWeight: "bold" }}>
            {stats.overdue}
            </div>
            
          </div>

        </div>




        {/* ✅ TABLE HEADER */}
          <div className="table-title">
            {getFilterMessage()}
          </div>  

        <div className="table-header">
          <div>Sr. No.</div>
          <div>Task ID</div>
          <div>Subject</div>
          <div>Assignee</div>
          <div>Created</div>
          <div>Due Date</div>
          <div>Status</div>
        </div>

        {/* ✅ SCROLLABLE TABLE */}
        <div className="table-wrapper">

          {tasks.length === 0 && (
            <div style={{ padding: 10 }}>No tasks found</div>
          )}

          {tasks.map((t, index) => (
            <div
              key={t.TaskId}
              className="row"
              onClick={() => openTask(t.TaskId)}
              style={{
                background:
                  index % 2 === 0 ? "#dff3fd" : "#b3e4fa",
                cursor: "pointer",
              }}
              
            >
              <div>{index + 1}</div>
              <div>{t.TaskCode}</div>
              <div>{t.Subject}</div>
              <div>{t.AssigneeName || "-"}</div>
              <div>{formatDate(t.CreatedOn)}</div>
              <div>{formatDate(t.DueDate)}</div>
              <div>{t.Status}</div>
            </div>
          ))}

        </div>
      </div>

{/* ✅ TASK DETAIL MODAL */}
{showModal && (
  <div className="modal-overlay">
    <div className="modal-box">
      <div className="modal-header">
        <span>Task Details</span>
        <button onClick={() => setShowModal(false)}>X</button>
      </div>

      <div className="modal-body">
        {taskDetail?.task ? (
          <>
            <p><b>Task Code:</b> {taskDetail.task.TaskCode}</p>
            <p><b>Subject:</b> {taskDetail.task.Subject}</p>
            <p><b>Status:</b> {taskDetail.task.Status}</p>
          </>
        ) : (
          <p>No task details available.</p>
        )}

        <hr />
        <p><b>Assignees:</b></p>
        {(taskDetail?.assignees || []).map((a: any, i: number) => (
          <div key={i}>{a.UserName}</div>
        ))}

        <hr />
        {taskDetail?.groupUsers?.length > 0 && (
          <>
            <p><b>Group Users:</b></p>
            {taskDetail.groupUsers.map((g: any, i: number) => (
              <div key={i}>{g.UserName}</div>
            ))}
          </>
        )}

        <hr />
        <p><b>Todos:</b></p>
        {(taskDetail?.todos || []).map((t: any, i: number) => (
          <div key={i}>
            {t.TodoText} {t.IsCompleted === "Y" ? "✅" : ""}
          </div>
        ))}

        <hr />
        <p><b>Timeline:</b></p>
        {(taskDetail?.timeline || []).map((a: any, i: number) => (
          <div key={i}>
            {a.ActionDate} - {a.ActionText} ({a.UserName})
          </div>
        ))}

        <hr />
        <p><b>Attachments:</b></p>
        {(taskDetail?.attachments || []).map((f: any, i: number) => (
          <div key={i}>{f.FileName}</div>
        ))}

        {/* ✅ CREATE TASK BUTTON */}
        <div
          className="add-btn"
          onClick={() => (window.location.href = "/tasks/create")}
        >
          +
        </div>
      </div>
    </div>
  </div>
)}
      </>
    );
}
