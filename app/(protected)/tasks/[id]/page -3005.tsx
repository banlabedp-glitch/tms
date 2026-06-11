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
      <div className="taskHeader">

        <div className="topRow">
          <span className="taskCode">
            Task Number:- {String(task.TaskCode).padStart(3, "0")}
          </span>

          <h2>{task.Subject}</h2>
        </div>

        <p>
          <b>Assign To Dept:</b> {task.Department || "FINANCE"}
        </p>

        <div className="chipRow">

          <div className="chip">
            Date Created: {formatDate(task.CreatedDate || new Date())}
          </div>

          <div className="chip danger">
            Due: {formatDate(task.DueDate)}
          </div>

          <div className="chip">
            Created By: {task.CreatedByName}
          </div>

          <div className="chip">
            Assigned To: {task.AssigneeName}
          </div>

          <div className="chip status">
            {task.Status}
          </div>

        </div>
      </div>

      {/* ✅ COMMENT */}
      <div className="panel commentBox">
        <h3>💬 Add Comment</h3>

        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />

        <button onClick={addComment}>Add Comment</button>
      </div>

      {/* ✅ TODO */}
      <div className="panel fileBox">
        <h3>✅ To-Do List</h3>

        <input
          value={todoText}
          onChange={(e) => setTodoText(e.target.value)}
        />

        <button onClick={addTodo}>Add</button>

        <ul>
          {todos.map((t) => (
            <li key={t.ToDoId}>
              <input
                type="checkbox"
                checked={t.IsDone === "Y"}
                onChange={() => completeTodo(t.ToDoId)}
              />
              {t.ToDoDescription}
            </li>
          ))}
        </ul>
      </div>

      
{/* ✅ 🔥 ADD ATTACHMENT HERE */}
<div className="panel attachmentBox">
  <h3>📎 Attachments / Info</h3>

  <input
    type="file"
    onChange={(e) => setSelectedFile(e.target.files?.[0])}
  />

  <button onClick={handleUpload}>Upload</button>

  <ul>
    {files.map((f) => (

      <li key={f.AttachmentId} className="fileItem">
        {/* ✅ OPEN FILE IN BROWSER */}
        <a 
          href={`/api/attachment/download?file=${f.StoragePath}`}
          target="_blank"
          rel="noopener noreferrer"
          >
          📄 {f.OriginalFileName}
        </a>
      
        <a
        href={`/api/attachment/download?file=${f.StoragePath}`}
        className="downloadBtn">
        
          📥 Download
        </a>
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
          grid-template-columns: 7fr 3fr;
          grid-template-rows: auto 1fr auto auto;
          gap: 20px;
          padding: 20px;
        }

        /* ✅ HEADER */
        .taskHeader {
          grid-column: 1 / 3;
          background: #eaeaea;
          color: black;
          padding: 15px;
          border-radius: 12px;
        }

        .topRow {
          display: flex;
          gap: 10px;
          align-items: center;
        }

        .taskCode {
          background: #ddd;
          padding: 4px 10px;
          border-radius: 20px;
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
          background: white;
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
        }

        .commentBox {
          grid-column: 1;
          height: 100%;
          display: flex;
          flex-direction: column;
        }

        
        .commentBox textarea {
          flex: 1;   /* ✅ THIS FIXES HEIGHT ISSUE */
}

        .fileBox {
          grid-column: 1;
        }
        
        .fileItem {
  display: flex;
  justify-content: space-between;
}

.downloadBtn {
  margin-left: 15px;
}
        .attachmentBox {
          grid-column: 1;
          background: rgba(255,255,255,0.1);
          color: black;
        }


        .timelineBox {
          grid-column: 2;
          grid-row: 2 / span 3;
          display: flex;
          flex-direction: column;
        }

        .timelineScroll {
          flex: 1;
          overflow-y: auto;
          max-height: 500px;
        }

        textarea, input {
          width: 100%;
          margin-top: 8px;
        }

        button {
          margin-top: 8px;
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
