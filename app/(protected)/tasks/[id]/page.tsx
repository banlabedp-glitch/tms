"use client";
export const dynamic = "force-dynamic";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import ReassignModal from "@/app/components/ReassignModal";


export default function TaskDetail() {
  const { id } = useParams() as any;
  const [task, setTask] = useState<any>(null);
  const [isReassignOpen, setIsReassignOpen] = useState(false);
  const [timeline, setTimeline] = useState<any[]>([]);
  const [todos, setTodos] = useState<any[]>([]);
  const [comment, setComment] = useState("");
  const [todoText, setTodoText] = useState("");
  const [files, setFiles] = useState<any[]>([]);
  const [selectedFile, setSelectedFile] = useState<FileList | null>(null);
  const [loadingAction, setLoadingAction] = useState("");
  const [showRecurrenceModal, setShowRecurrenceModal] = useState(false);
  const [editFrequency, setEditFrequency] = useState("");
  const [editStartDate, setEditStartDate] = useState("");
  const [editEndDate, setEditEndDate] = useState("");
  const [recurrence, setRecurrence] = useState<any>(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  function getCurrentUser() {
    const stored = localStorage.getItem("user");
    return stored ? JSON.parse(stored) : null;
  }

  useEffect(() => {
    if (id) loadTask();
  }, [id]);

    async function loadTask() {
    const res = await fetch(`/api/task/detail?taskId=${id}`);
    const data = await res.json();

    setTask(data.task);
    setTimeline(data.timeline || []);
    setTodos(data.todos || []);
    setFiles(data.attachments || []);
    setRecurrence(data.recurrence);
    console.log("DATA:", data);

    if (data.task.RecurrenceId) {
      const recRes = await fetch(`/api/recurrence/get/${data.task.RecurrenceId}`);
      const recData = await recRes.json();
      setRecurrence(recData);
    }
  }

  async function addComment() {
    if (!comment) return;

    await fetch("/api/action/add", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        taskId: id,
        userId: getCurrentUser()?.userId,
        comment,
      }),
    });

    setComment("");
    loadTask();
  }

  async function addTodo() {
    if (!todoText) return;

    const user = JSON.parse(localStorage.getItem("user") || "{}");

    await fetch("/api/todo/add", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        taskId: id,
        text: todoText,
        userId: user.userId,
      }),
    });

    setTodoText("");
    loadTask();
  }
async function completeTodo(todoId: number) {
    await fetch("/api/todo/complete", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        todoId,
        taskId: id,
        userId: getCurrentUser()?.userId,
      }),
    });

    loadTask();
  }

// ✅ FILE UPLOAD FUNCTION


async function handleUpload() {
  if (!selectedFile) {
    alert("Please select a file first!");
    return;
  }
  const token = localStorage.getItem("token");
  console.log("TOKEN:", token);

  if(!token) {
    alert("Token Missing User not authenticated.");
    return;
  }
  console.log("Uploading for taskId:", id);
  console.log("File:", selectedFile);
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  

  const formData = new FormData();
  
    // ✅ LOOP MULTIPLE FILES
    if (selectedFile) {
      for (let i = 0; i < selectedFile.length; i++) {
        formData.append("files", selectedFile[i]);  // ✅ important
      }
    }
 
    formData.append("taskId", id);
  formData.append("userId", user.userId);
 
  // ✅ API CALL
  const res =
  await fetch("/api/attachment/upload", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData
  });

    // ✅ HANDLE ERROR PROPERLY
      if (!res.ok) {
        const err = await res.json();
        console.error("Upload failed:", err);
        alert(err.error || "❌ Upload failed");
        return;
      }


  const data = await res.json();
  console.log("Upload response:", data);
  setSelectedFile(null);
  loadTask();   // ✅ refresh list
}

/* ✅ STOP RECURRENCE FUNCTION*/

async function stopRecurrence() {

  // ✅ VALIDATION FIRST
  if (!recurrence?.RecurrenceId) {
    alert("Recurrence not found");
    return;
  }

  // ✅ CONFIRMATION
  const confirmStop = confirm("Are you sure you want to stop this recurrence?");
  if (!confirmStop) return;

  try {
    const res = await fetch("/api/recurrence/stop", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        recurrenceId: recurrence.RecurrenceId,
      }),
    });

    const data = await res.json();

    if (data.success) {
      alert("Recurrence stopped successfully ✅");
      loadTask(); // refresh UI
    } else {
      alert("Failed to stop recurrence");
    }

  } catch (error) {
    console.error("Error stopping recurrence:", error);
    alert("Something went wrong");
  }
}

async function startRecurrence() {

  if (!recurrence?.RecurrenceId) {
    alert("Recurrence not found");
    return;
  }

  const confirmStart = confirm("Are you sure you want to start this recurrence?");
  if (!confirmStart) return;

  try {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    const res = await fetch("/api/recurrence/start", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        recurrenceId: recurrence.RecurrenceId,
        userId: user.userId
      }),
    });

    const data = await res.json();

    if (data.success) {
      alert("Recurrence started successfully ✅");
      loadTask(); // refresh UI
    } else {
      alert("Failed to start recurrence");
    }

  } catch (error) {
    console.error("Error starting recurrence:", error);
    alert("Something went wrong");
  }
}

      /*{Add status function Started here}*/
async function handleStatusChange(action: string) {

  const confirmMsg =
    action === "MARK_COMPLETE"
      ? "Are you sure you want to mark this task as completed?"
      : "Are you sure you want to finalize this task?";

  if (!confirm(confirmMsg)) return;

  try {
    setUpdatingStatus(true);
    
await fetch("/api/task/complete", {   // ✅ SINGLE API
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        taskId: id,
        userId: getCurrentUser()?.userId,
        type: action === "MARK_COMPLETE" ? "MARK" : "FINAL"
      }),
    });

    await loadTask();

  } catch (err) {
    console.error(err);
    alert("Something went wrong");
  } finally {
    setUpdatingStatus(false);
  }


   
}
     /*{Add status function Completed here}*/


  if (!task) return <div style={{ padding: 20 }}>Loading...</div>;

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString("en-GB");

  return (
    <div className="container">

      {/* ✅ BIG HEADER (IMAGE 2 STYLE) */}
      <div className="task-header-card">
        
        <div className="header-top">
          <span className="task-pill">
            Task Number:- {String(task.TaskCode).padStart(3, "0")}
          </span>

          <span className="task-title"> 
              {task.Subject}
        
          </span>
         </div>
       {/* <div className="header-sub">
          <b>Assign To Dept:</b> {task.DepartmentName || "N/A"}
        </div>*/}

         {/* BADGES */}
         
        <div className="header-badges">
          <span className="badge">
            📅 Date Created: {formatDate(task.CreatedDate || new Date())}
          </span>
          <span className="badge danger">
            🕒 Due: {formatDate(task.DueDate)}
          </span>
          <span className="badge">
            👤: Created By: {task.CreatedByName}
          </span>
          <span className="badge">
            🕒 Assigned To: {task.AssigneeName}
          </span>
                 
          <span className={`badge status ${task.Status.replace(" ", "")}
          ${updatingStatus ? "pulse" : "" }
          `}>
            ✅ {task.Status}
          </span>

            
{/* ✅ 🔥 REASSIGN BUTTON */}
  <button
    className="reassign-btn"
    onClick={() => setIsReassignOpen(true)}
  >
    🔁 Reassign
  </button>

{/* ✅ STATUS ACTIONS */}

{/* ✅ ASSIGNEE → MARK COMPLETE */}
{getCurrentUser()?.userId === task.AssigneeUserId &&
  task.Status !== "Completed" &&
  task.Status !== "Marked Completed" && (

  <button
    className="status-btn"
    onClick={() => handleStatusChange("MARK_COMPLETE")}
    disabled={updatingStatus}
  >
    {updatingStatus ? "Processing..." : "✅ Mark Completed"}
  </button>
)}


{/* ✅ INITIATOR → FINAL COMPLETE */}
{getCurrentUser()?.userId === task.InitiatorUserId &&
  task.Status === "Marked Completed" && (

  <button
    className="status-btn complete"
    onClick={() => handleStatusChange("FINAL_COMPLETE")}
    disabled={updatingStatus}
  >
    {updatingStatus ? "Processing..." : "✅ Complete Task"}
  </button>
)}

       
       {/* ✅ RECURRENCE BUTTON DYNAMIC*/}
        
          {/*recurrence && recurrence.IsActive === "Y" && (
          <button
            style={{
              marginLeft: "10px",
              padding: "5px 10px",
              background: "#4a6fa5",
              color: "#fff",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer"
            }}
            onClick={stopRecurrence}           
          >
            ⛔ Stop Recurrence
          </button>
        )*/}

{/* ✅ RECURRENCE BUTTON (DYNAMIC) */}

{recurrence && (
  <button
    style={{
      marginLeft: "10px",
      padding: "5px 10px",
      background: recurrence.IsActive === "Y" ? "#be4f53" : "#2e8b57",
      color: "#fff",
      border: "none",
      borderRadius: "4px",
      cursor: "pointer"
    }}
    onClick={
      recurrence.IsActive === "Y"
        ? stopRecurrence
        : startRecurrence
    }
  >
    {recurrence.IsActive === "Y"
      ? "⛔ Stop Recurrence"
      : "▶ Start Recurrence"}
  </button>
)}
                {recurrence && (
          <div style={{ marginTop: 15 }}>
            <b>🔁 Recurrence:</b> {recurrence.Frequency} <br />
            <b>Next Run:</b> {recurrence.NextRunDate} <br />
            <b>Status:</b>{" "}
            {recurrence.IsActive === "Y" ? "Active ✅" : "Stopped ❌"}
          </div>
        )}
        </div>
      </div>




      {/* ✅ COMMENT */}
      <div className="panel commentBox">
        {/* <h3>💬 Add Comment</h3> */}

        <textarea
        placeholder="Write your comment here... (Ctrl + Enter to submit)"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          onKeyDown={(e) => {
            if (e.ctrlKey && e.key === "Enter")
              addComment();
            }}
        />

        <button
          onClick={async () => {
            setLoadingAction("comment");
            await addComment();
            setLoadingAction("");
          }}
          >
        {loadingAction === "comment" ? "Adding..." : "Add Comment"}
      </button>
      </div>

      {/* ✅ TODO */}
      
      <div className="card">
        <div className="card-title">✅ To-Do List</div>
        <div className="todo-input">
        <input
          placeholder="Add ToDo (Enter to add)"
          value={todoText}
          onChange={(e) => setTodoText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") addTodo();
          }}
        />
     </div>

        <button onClick={addTodo}>Add</button>
<ul className="todoTable">
  {todos.map((t, index) => (
    <li key={t.ToDoId} className="todoGridRow">
      {/* Column 1 - Serial Number */}
      <div className="todoCol sr">
        {index + 1}
      </div>

      {/* Column 2 - Text */}
      <div className="todoCol text">
        {t.ToDoDescription}
      </div>

      {/* Column 3 - Checkbox */}
      <div className="todoCol check">
        <input
          type="checkbox"
          checked={t.IsDone === "Y"}
          disabled={t.IsDone === "Y"}
          onChange={() => completeTodo(t.ToDoId)}
        />
      </div>

    </li>
  ))}
</ul>
      </div>

      
{/* ✅ 🔥 ADD ATTACHMENT HERE */}
<div className="panel attachmentBox">
  <h3>📎 Attachments*</h3>

  <input
    type="file"
    multiple
    onChange={(e) => setSelectedFile(e.target.files)}
  />

  <button onClick={handleUpload}>Upload</button>

  <ul>
    {files.map((f) => (

     
<li key={f.AttachmentId} className="fileItem">
  
  <span className="fileName">
    📄 {f.OriginalFileName}
  </span>

  <div className="fileActions">
    <a
      href={`/api/attachment/view?file=${f.StoragePath}`}
      target="_blank"
    >
      Open
    </a>

    <a
      href={`/api/attachment/download?file=${f.StoragePath}`}
      download
    >
          📥 Download
        </a>
        </div>
      </li>
    ))}
  </ul>
</div>


      {/* ✅ TIMELINE */}
      <div className="panel timelineBox">
        <h3>📜 Timeline</h3>

        <div className="timelineScroll">
          {timeline.map((t, i) => (
            <div key={i} className="item">
              <small>
                {formatDate(t.ActionDate)} {t.ActionTime}
              </small>
              
          <span className="icon">
                {t.ActionText.includes("todo") && "✅"}
                {t.ActionText.includes("File") && "📎"}
                {t.ActionText.includes("Comment") && "💬"}
              </span>
              <p><b>{t.UserName}</b></p>
              <p>{t.ActionText}</p>
            </div>
          ))}
        </div>
      </div>

           <ReassignModal
        isOpen={isReassignOpen}
        onClose={() => setIsReassignOpen(false)}
        taskId={id}
        onSuccess={loadTask}
      />

    </div>
  );
  
}
