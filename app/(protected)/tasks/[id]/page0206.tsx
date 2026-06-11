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
  const [selectedFile, setSelectedFile] = useState<any>(null);
  const [loadingAction, setLoadingAction] = useState("");
  const [showRecurrenceModal, setShowRecurrenceModal] = useState(false);
  const [editFrequency, setEditFrequency] = useState("");
  const [editStartDate, setEditStartDate] = useState("");
  const [editEndDate, setEditEndDate] = useState("");
  const [recurrence, setRecurrence] = useState<any>(null);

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

  if(!token) {
    alert("User not authenticated.");
    return;
  }
  console.log("Uploading for taskId:", id);
  console.log("File:", selectedFile);
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  

  const formData = new FormData();
  formData.append("file", selectedFile);
  formData.append("taskId", id);
  formData.append("userId", user.userId);

  const res =
  await fetch("/api/attachment/upload", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData
  });

  const data = await res.json();
  console.log("Upload response:", data);
  setSelectedFile(null);
  loadTask();   // ✅ refresh list
}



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
        <div className="header-sub">
          <b>Assign To Dept:</b> {task.DepartmentName || "N/A"}
        </div>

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
          <span className="badge">
            🕒 Created By: {task.CreatedByName}
          </span>
          
          <span className={`badge status ${task.Status.replace(" ", "")}`}>
            ✅ {task.Status}
          </span>
       {/* ✅ RECURRENCE BUTTON */}
          {recurrence?.RecurrenceId && (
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
            onClick={() =>
              window.location.href = `/recurrence/edit/${recurrence.RecurrenceId}`
            }
           
          >
            ✏ Edit Recurrence
          </button>
        )}


        {recurrence && (
                <div style={{ marginTop: 20 }}>
                  <h4>Recurrence</h4>
                  <div>Frequency: {recurrence.Frequency}</div>
                  <div>Next Run: {recurrence.NextRunDate}</div>
                  <div>Status: {recurrence.IsActive === "Y" ? "Active" : "Stopped"}</div>
                </div>
              )}
        </div>
      </div>

      {/* ✅ COMMENT */}
      <div className="panel commentBox">
        <h3>💬 Add Comment</h3>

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
  <h3>📎 Attachments</h3>

  <input
    type="file"
    onChange={(e) => setSelectedFile(e.target.files?.[0])}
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

      

      {/* ✅ STYLE */}
      <style jsx>{`

        .container {
          display: grid;
          grid-template-columns: 2fr 1fr;
          grid-template-rows: auto auto auto 1fr;
          gap: 20px;
          padding: 20px;
		  background:3dff3fd;
        }

        /* ✅ HEADER */
        .taskHeader {
          grid-column: 1 / 3;
          background: #eaeaea;
          color: black;
          padding: 15px;
          border-radius: 12px;
          box-shadow: 0 2px 5px rgba(0,0,0,0.1);
        }
        .taskHeader h2 {
          margin: 0;
         font-size: 20px;
        }

        .topRow {
          display: flex;
          gap: 10px;
          align-items: center;
          gap: 10px;
        }

        .taskCode {
          background: #ddd;
          padding: 4px 10px;
          border-radius: 20px;
          font-weight: bold;
        }

        .chipRow {
          margin-top: 10px;
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
        }

        .chip {
          background: #ddd;
          padding: 5px 10px;
          border-radius: 20px;
          font-size: 13px;
        }

        .danger {
          background: #ffb3b3;
        }

        .status {
          background: #b3d1ff;
        }

        /* ✅ WHITE BOX */
        .fullBox {
          grid-column:1;
          grid-row: 2;
          background: 3dff3fd;
          color: black;
          padding: 15px;
          border-radius: 10px;
          color: black;
        }

        /* ✅ PANELS */
        .panel {
          background: rgba(255,255,255,0.1);
          padding: 15px;
          border-radius: 10px;
          box-shadow: 0 6px 5px rgba(0,0,0,0.1);
        }

        .commentBox {
          grid-column: 1;
          grid-row: 2;
          height: 200px;
          display: flex;
          flex-direction: column;
		  background: #3dff3fd;
        }

        
          .commentBox textarea {
            width: 100%;
            height: 100px;
            margin-top: 10px;
			
            }

        .fileBox {
          grid-column: 1;
          grid-row: 4;
        }
        .fileBox input {
        width: 100%;
        }

        .fileBox ul {
          margin-top: 10px;
          padding: 0;
          list-style: none;
        }


        .fileItem {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 8px 0;
          border-bottom: 1px solid #eee;
        }
        
        .fileItem a {
          margin-left: 10px;
          color: #0070f3;
          text-decoration: none;
        }

          .downloadBtn {
            margin-left: 15px;
          }
        .attachmentBox {
          grid-column: 1;
          grid-row: 4;
          background: rgba(255,255,255,0.1);
          color: black;
        }

        .attachmentBox ul{
        list-style: none;
        padding: 0;
        margin-top: 10px;
        }

        /* ✅ Table style layout */
.todoTable {
grid-column: 1;
grid-row: 3;
  list-style: none;
  padding: 0;
  margin-top: 10px;
  
}

/* ✅ Row as Grid */
.todoGridRow {
  display: grid;
  grid-template-columns: 50px 1fr 60px;
  align-items: center;
  padding: 8px 10px;
  border-bottom: 1px solid #eee;
  gap: 10px;
  transition: 0.2s;
}

/* Hover */
.todoGridRow:hover {
  background: #f5f7fb;
  border-radius: 6px;
}

/* Columns */
.todoCol.sr {
  font-weight: bold;
  color: #555;
}

.todoCol.text {
  word-break: break-word;
}

/* Checkbox align right */
.todoCol.check {
  display: flex;
  justify-content: flex-end;
}

/* ✅ Strike when done */
.todoGridRow input:checked {
}

/* Optional text strike */
.todoGridRow input:checked ~ .text {
  text-decoration: line-through;
  color: gray;
}


.panel,
.card {
grid-column: 1;
  
  border-radius: 10px;
  box-shadow: 0 6px 16px rgba(0,0,0,0.12);
}

        .todoRow input:checked + span {
          text-decoration: line-through;
          color: gray;
          transition: 0.3s;
        }

        
        .todoRow {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 5px 0;
          border-bottom: 1px solid #eee;
          transition: 0.2s;
        }

        .todoRow:hover {
          background: #f5f7fb;
          border-radius: 6px;
        }


        .timelineBox {
          grid-column: 2;
          grid-row: 2 / span 3;
          position: sticky;
          top: 20px;
          height: 85vh;
          grid-column: 2;
          grid-row: 2 / span 3;
          display: flex;
          flex-direction: column;
        }

        .timelineContent {
          display: flex;
          gap: 10px;
        }

        .timelineScroll {
          flex: 1;
          overflow-y: auto;
          max-height: 700px;
        }

        .item {
          padding: 10px 0;
          border-bottom: 1px solid #eee;
        }

        .item small {
          color: #888;
        }
        textarea, input {
          width: 100%;
          margin-top: 8px;
        }

        button {
            margin-top: 10px;
            padding: 6px 12px;
            border: none;
            background: #4a6fa5;
            color: white;
            border-radius: 5px;
            cursor: pointer;

        }

        
            button:active {
              transform: scale(0.94);
            }

            button {
              transition: 0.1s;
            }


        button:hover {
            background: #3a5c8a;
        }

      `}</style>;
      <ReassignModal
        isOpen={isReassignOpen}
        onClose={() => setIsReassignOpen(false)}
        taskId={id}
        onSuccess={loadTask}
      />

    </div>
  );
  
}
