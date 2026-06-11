"use client";

import { useEffect, useState } from "react";

export default function Dashboard() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [taskDetail, setTaskDetail] = useState<any>(null);
  const [selectedTaskId, setSelectedTaskId] = useState<number | null>(null);
  const [newTodo, setNewTodo] = useState("");
  const [newComment, setNewComment] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [showTodoInput, setShowTodoInput] = useState(false);
  const [showCommentInput, setShowCommentInput] = useState(false);
  const [showFileInput, setShowFileInput] = useState(false);

  const [stats, setStats] = useState({
    total: 0,
    my: 0,
    assigned: 0,
    overdue: 0,
    recurring: 0,
  });

  const [filterType, setFilterType] = useState("all");

                                                        // ✅ MODAL STATES
                                                          
                                                          const [userName, setUserName] = useState<string>("");
                                                          
                                                          useEffect(() => {
                                                            loadStats();
                                                            loadTasks("all");

                                                            // ✅ GET USER NAME    
                                                          const stored = localStorage.getItem("user");
                                                            if (stored) {
                                                              const user = JSON.parse(stored);
                                                              setUserName(user.UserName || user.userName || "");
                                                            }
                                                          
                                                        // ✅ ESC KEY LISTENER (ADD HERE)
                                                          function handleKeyDown(event: KeyboardEvent) {
                                                            if (event.key === "Escape") {
                                                              setShowModal(false);
                                                            }
                                                          }
                                                          window.addEventListener("keydown", handleKeyDown);

                                                          // ✅ CLEANUP (VERY IMPORTANT)
                                                          return () => {
                                                            window.removeEventListener("keydown", handleKeyDown);
                                                          };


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

                                                        // ✅ ADD TODO
                                                        async function handleAddTodo() {
                                                          if (!newTodo || !selectedTaskId) return;

                                                          const stored = localStorage.getItem("user");
                                                          const user = stored ? JSON.parse(stored) : null;

                                                          await fetch("/api/todo", {
                                                            method: "POST",
                                                            headers: {
                                                              "Content-Type": "application/json",
                                                            },
                                                            body: JSON.stringify({
                                                              TaskId: selectedTaskId,
                                                              TodoText: newTodo,
                                                              CreatedByUserId: user?.userId,
                                                            }),
                                                          });

                                                          setNewTodo("");
                                                          openTask(selectedTaskId); //✅ refresh
                                                        }

                                                        async function toggleTodo(todoId: number) {
                                                          await fetch("/api/todo/toggle", {
                                                            method: "POST",
                                                            headers: { "Content-Type": "application/json" },
                                                            body: JSON.stringify({ TodoId: todoId }),
                                                          });

                                                          openTask(selectedTaskId!);
                                                        }

                                                        async function deleteTodo(todoId: number) {
                                                          await fetch("/api/todo/delete", {
                                                            method: "POST",
                                                            headers: { "Content-Type": "application/json" },
                                                            body: JSON.stringify({ TodoId: todoId }),
                                                          });

                                                          openTask(selectedTaskId!);
                                                        }
                                                        // ✅ ADD COMMENT
                                                        async function handleAddComment() {
                                                          if (!newComment || !selectedTaskId) return;

                                                          const stored = localStorage.getItem("user");
                                                          const user = stored ? JSON.parse(stored) : null;

                                                          await fetch("/api/action", {
                                                            method: "POST",
                                                            headers: {
                                                              "Content-Type": "application/json",
                                                            },
                                                            body: JSON.stringify({
                                                              TaskId: selectedTaskId,
                                                              ActionType: "Comment",
                                                              ActionText: newComment,
                                                              ActionByUserId: user?.userId,
                                                            }),
                                                          });

                                                          setNewComment("");
                                                          openTask(selectedTaskId);
                                                        }

                                                        // ✅ UPLOAD FILE
                                                        async function handleUploadFile() {
                                                          if (!selectedFile || !selectedTaskId) return;

                                                          const stored = localStorage.getItem("user");
                                                          const user = stored ? JSON.parse(stored) : null;

                                                          const formData = new FormData();
                                                          formData.append("file", selectedFile);
                                                          formData.append("TaskId", String(selectedTaskId));
                                                          formData.append("UploadedByUserId", user?.userId);

                                                          await fetch("/api/attachment", {
                                                            method: "POST",
                                                            body: formData,
                                                          });

                                                          setSelectedFile(null);
                                                          openTask(selectedTaskId);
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

                                                        function timelineDate(dateStr: string) {
                                                          const d = new Date(dateStr);
                                                          return d.toLocaleString("en-GB", {
                                                            day: "2-digit",
                                                            month: "short",
                                                            year: "numeric",
                                                            
                                                          });
                                                        }

                                                        function timelinetime(timeStr: string) {  const t = new Date(`1970-01-01T${timeStr}Z`);
                                                          return t.toLocaleTimeString("en-GB", {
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
  if (filterType === "recurring") {
    return "Recurring Tasks";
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
        recurring: data.recurring ?? 0,
      });
    } catch (err) {
      console.error("Error loading status:", err);
    }
  }

  return (
    <>
      {/* ✅ HEADER */}
      {/*
        <div className="header">
        <div className="logo-container">
          <img src="/logo.png" className="logo-img" />
        </div>

        <div className="header-title">
          TASK MANAGEMENT SYSTEM
        </div>
      </div>
      */}

      
      {/* ✅ USER STRIP */}
      {/*<div
        style={{
          background: "#4a6fa5",
          color: "white",
          textAlign: "right",
          padding: "8px 20px",
        }}
      >
        {userName}
      </div>*/}

      <div className="dashboard">

       
       
        {/* ✅ TOP BUTTONS */}
        <div className="top-filters">

    {/* ✅ ALL */}
    <div className="filter-box" onClick={() => {
      setFilterType("all");
      loadTasks("all");
    }}>
      <div>ALL</div>
      <div style={{ fontSize: 18, fontWeight: "bold" }}>
        {stats.total}
      </div>
    </div>
                  {/* ✅ ASSIGN TO ME */}
                  <div className="filter-box" onClick={() => {
                    setFilterType("my");
                    loadTasks("my");
                  }}>
                  <div>ASSIGN TO ME</div>
                  <div style={{ fontSize: "22px", fontWeight: "bold" }}> 
                    {stats.my}
                    </div>
                  </div>
         
      {/* ✅ ASSIGN BY ME */}        
      <div className="filter-box" onClick={() => {
        setFilterType("assigned");
        loadTasks("assigned");
      }}>
      <div>ASSIGN BY ME</div>
        <div style={{ fontSize: "22px", fontWeight: "bold" }}>
        {stats.assigned}
          </div>  
      </div>

                      {/* ✅ OVERDUE */}
                      <div className="filter-box" onClick={() => {
                        setFilterType("overdue");
                        loadTasks("overdue");
                      }}>
                      <div>OVERDUE</div>
                        <div style={{ fontSize: "22px", fontWeight: "bold" }}>
                        {stats.overdue}
                        </div>
                      </div>
          
           {/* ✅ RECURRING */}
          <div className="filter-box" onClick={() => {
            setFilterType("recurring ");  
            loadTasks("recurring");
          }}>
          <div>RECURRING</div>
            <div style={{ fontSize: "22px", fontWeight: "bold" }}>
            {stats.recurring}
           </div>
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
          <div>Created By</div>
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
              /*onClick={() => openTask(t.TaskId)}*/
              onClick={() => (window.location.href = `/tasks/${t.TaskId}`)}

              style={{
                background:
                  index % 2 === 0 ? "#dff3fd" : "#b3e4fa",
                cursor: "pointer",
              }}
              
            >
              <div>{index + 1}</div>
              <div>{t.TaskCode}</div>
              <div>{t.Subject}
               
                {/* ✅ SHOW RED DOT IF STOPPED */}
                  
              {t.IsActive === "N" && (
                <span style={{
                marginLeft: 8,
                color: "white",
                background: "red",
                padding: "2px 6px",
                borderRadius: "10px",
                fontSize: "12px"
              }}>
                STOPPED
              </span>
              )}</div>
              <div>{t.CreatedByName}</div>
              <div>{t.AssigneeName || "-"}</div>
              <div>{formatDate(t.CreatedOn)}</div>
              <div>{formatDate(t.DueDate)}</div>
              <div>{t.Status}</div>
            </div>
          ))}
        </div>
      {/* ✅ FLOATING CREATE TASK BUTTON (ALWAYS VISIBLE) */}
        <div
          className="add-btn"
          onClick={() => (window.location.href = "/tasks/create")}
        >
          +
        </div>

                                                    {/* ✅ TASK DETAIL MODAL */}
                                                    {showModal && (
                                                      <div className="modal-overlay" onClick={() => setShowModal(false)}>
                                                        <div className="modal-box" onClick={(e) => e.stopPropagation()}>

                                                          {/* ✅ HEADER */}
                                                          <div className="modal-header">
                                                            <span>Task Details</span>
                                                            <button onClick={() => setShowModal(false)}>✕</button>
                                                          </div>

                                                          <div className="modal-body">

                                                            {/* ✅ TOP INFO (GRID) */}
                                                            <div className="task-header-grid">

                                                            {/* ✅ Row 1 */}
                                                            <div>
                                                              <b>Task Code:</b> {taskDetail.task.TaskCode}
                                                            </div>

                                                            <div className="right">
                                                              <b>Status:</b> 
                                                              <span className={`status-badge ${taskDetail.task.Status.replace(/\s/g, "")}`}>
                                                            {taskDetail.task.Status}
                                                          </span>
                                                            </div>

                                                            {/* ✅ Row 2 */}
                                                            <div>
                                                              <b>Created By:</b> {taskDetail.task.CreatedByName}
                                                            </div>

                                                            <div className="right">
                                                              <b>Assignee:</b> {taskDetail.task.AssigneeName}
                                                            </div>

                                                            {/* ✅ Row 3 (full width) */}
                                                            <div className="full">
                                                              <div className="section-title">Subject</div>
                                                              {taskDetail.task.Subject}
                                                            </div>

                                                          </div>

                                                                
                                                            {/* ✅ GROUP USERS */}
                                                            {taskDetail?.groupUsers?.length > 0 && (
                                                              <div className="section">
                                                                <div className="section-title">Group Users</div>
                                                                {taskDetail.groupUsers.map((g: any, i: number) => (
                                                                  <div className="item" key={i}>{g.UserName}</div>
                                                                ))}
                                                              </div>
                                                            )}

                                                    {/* ✅ TIMELINE */}
                                                          <div className="section">

                                                      <div className="section-header">
                                                        <span>Timeline</span>
                                                        <button onClick={() => setShowCommentInput(!showCommentInput)}>➕ Add</button>
                                                      </div>

                                                      {/* ✅ ADD COMMENT */}
                                                      {showCommentInput && (
                                                        <div>
                                                          <textarea
                                                            value={newComment}
                                                            onChange={(e) => setNewComment(e.target.value)}
                                                            placeholder="Enter comment..."
                                                          />
                                                          <button onClick={handleAddComment}>Submit</button>
                                                        </div>
                                                      )}

                                                    <div className="timeline-box">
                                                      {(taskDetail?.timeline || []).map((t: any) => (
                                                        <div className="timeline-item">

                                                          <div className="timeline-icon">
                                                            {t.ActionType === "Comment" && "💬"}
                                                            {t.ActionType === "Todo" && "✅"}
                                                            {t.ActionType === "File" && "📎"}
                                                          </div>

                                                          <div>
                                                            <div className="timeline-date">
                                                              {t.ActionDate} {t.ActionTime}
                                                            </div>
                                                            <div>
                                                              {t.ActionText} ({t.UserName})
                                                            </div>
                                                          </div>

                                                        </div>
                                                      ))}
                                                    </div>

                                                    </div>


                                                            {/* ✅ TODOS */}
                                                            {taskDetail?.todos?.length > 0 && (
                                                      
                                                    <div className="section">

                                                      <div className="section-header">
                                                        <span>Todos</span>
                                                        <button onClick={() => setShowTodoInput(!showTodoInput)}>➕</button>
                                                      </div>

                                                      {showTodoInput && (
                                                        <div className="input-row">
                                                          <input
                                                            value={newTodo}
                                                            onChange={(e) => setNewTodo(e.target.value)}
                                                            placeholder="Enter todo..."
                                                          />
                                                          <button onClick={handleAddTodo}>Save</button>
                                                        </div>
                                                      )}

                                                      
                                                    {(taskDetail?.todos || []).map((t: any, i: number) => (
                                                      <div key={i} className="todo-item">


                                                          <input
                                                            type="checkbox"
                                                            checked={t.IsCompleted === "Y"}
                                                            onChange={() => toggleTodo(t.TodoId)}
                                                          />

                                                          <span className={t.IsCompleted === "Y" ? "done" : ""}>
                                                            {t.ToDoDescription}
                                                          </span>

                                                          <button onClick={() => deleteTodo(t.TodoId)}>🗑</button>

                                                        </div>
                                                      ))}




                                                      {/* ✅ EXISTING TODOS */}
                                                      {(taskDetail?.todos || []).map((t: any, i: number) => (
                                                        <div key={i} className="item">
                                                          • {t.ToDoDescription} {t.IsCompleted === "Y" ? "✅" : ""}
                                                        </div>
                                                      ))}

                                                    </div>
                                                            )}

                                                            {/* ✅ ATTACHMENTS */}
                                                          <div className="section">

                                                      <div className="section-header">
                                                        <span>Attachments</span>
                                                        <button onClick={() => setShowFileInput(!showFileInput)}>➕ Add</button>
                                                      </div>

                                                      {/* ✅ FILE INPUT */}
                                                      {showFileInput && (
                                                        <div>
                                                          <input
                                                            type="file"
                                                            onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                                                          />
                                                          <button onClick={handleUploadFile}>Upload</button>
                                                        </div>
                                                      )}

                                                      {/* ✅ FILE LIST */}

                                                    {(taskDetail?.attachments || []).length === 0 ? (
                                                        <div>No attachments</div>
                                                    ) : (
                                                      (taskDetail.attachments || []).map((f: any, i: number) => (
                                                      <div key={i} className="file-row">

                                                      <span>📄 {f.FileName}</span>

                                                        <a
                                                          href={`/uploads/${f.orogoinalFileName}`}
                                                          target="_blank"
                                                          download
                                                        >
                                                          ⬇ Download
                                                        </a>

                                                      </div>

))
)}

</div>

      </div>
    </div>
  </div>
)}
      </>
    );
}
