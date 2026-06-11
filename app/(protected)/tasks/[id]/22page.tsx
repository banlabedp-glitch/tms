"use client";
export const dynamic = "force-dynamic";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

export default function TaskDetail() {

  const { id } = useParams() as any;
  const [task, setTask] = useState<any>(null);
  const [timeline, setTimeline] = useState<any[]>([]);
  const [todos, setTodos] = useState<any[]>([]);
  const [assignees, setAssignees] = useState<any[]>([]);
  const [groupUsers, setGroupUsers] = useState<any[]>([]);
  const [comment, setComment] = useState("");
  const [todoText, setTodoText] = useState("");
  const params = useParams();
  
  
  
    function getCurrentUser() {
      const stored = localStorage.getItem("user");
      return stored ? JSON.parse(stored) : null;
    }

  
  //✅ UPDATE loadTask()
	//setAssignees(data.assignees || []);
	//setGroupUsers(data.groupUsers || []);

  
useEffect(() => {
  if (id) {
    loadTask();
  }
}, [id]);


 
async function loadTask() {
  try {
    const res = await fetch(`/api/task/detail?taskId=${id}`);
    const data = await res.json();

    console.log("✅ API DATA:", data);
    console.log("✅ TASK:", data.task);
    console.log("✅ TODOS:", data.todos);

    setTask(data.task);                 // ✅ FIXED
    setTimeline(data.timeline || []);
    setTodos(data.todos || []);

  } catch (error) {
    console.error("❌ ERROR LOADING TASK:", error);
  }
}

  // ✅ ADD COMMENT
  async function addComment() {
    if (!comment) return;

    await fetch("/api/action/add", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        taskId: id,
        userId: getCurrentUser()?.userId,   // ✅ VERY IMPORTANT
        comment
      })
    });

    setComment("");
    loadTask();
  }

          // ✅ ADD TODO
          async function addTodo() {
            if (!todoText) return;
              const user = JSON.parse(localStorage.getItem("user") || "{}");
          
            await fetch("/api/todo/add", {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
                  },
            
            body: JSON.stringify({
            taskId: id,
            text: todoText,
            userId: user.userId   // ✅ VERY IMPORTANT
          })
          });

          setTodoText("");
          loadTask();
        }

      // ✅ COMPLETE TODO
      async function completeTodo(todoId: number) {
        await fetch("/api/todo/complete", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
          todoId,
          taskId: id,
          userId: getCurrentUser()?.userId   // ✅ VERY IMPORTANT
      
      })
        });

        loadTask();
      
      }



if (task === null) {
  return <div style={{ padding: 20 }}>Loading...</div>;
}


if (task === null && todos.length === 0) {
  return <div style={{ padding: 20 }}>Loading...</div>;
}



      const formatDate = (d: string) =>
        new Date(d).toLocaleDateString("en-GB");

    return (
    <div className="container">

      {/* ✅ TASK INFO */}
      <div className="card">
        <h2>🧾 {task.Subject}</h2>
        <p><b>Description:</b> {task.Description}</p>
		
		  <p>
			<b>👥 Assigned To:</b>{" "}
			{task.IsGroupTask === "Y"
			  ? groupUsers.map((u: any) => u.UserName).join(", ")
			  : assignees.map((u: any) => u.UserName).join(", ")
			}
		  </p>

        <p><b>Status:</b> {task.Status}</p>
        <p><b>Due Date:</b> {formatDate(task.DueDate)}</p>
      </div>
      
	  
      {/* ✅ TIMELINE */}
      <div className="panel">
        <h3>📜 Timeline</h3>

        {timeline.length === 0 && <p>No activity yet</p>}

        {timeline.map((t, i) => (
          <div key={i} className="item">
            <span className="time">
              {formatDate(t.ActionDate)} {t.ActionTime}
            </span>
            <span>
           <p> <strong>{t.UserName || "System"}:</strong></p>
            </span>
            <p>{t.ActionText}</p>
          </div>
        ))}
      </div>

      {/* ✅ COMMENTS */}
      <div className="panel">
        <h3>💬 Add Comment</h3>

        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Write comment..."
        />

        <button onClick={addComment}>
          Add Comment
        </button>
      </div>

      {/* ✅ TODO LIST */}
      <div className="panel">
        <h3>✅ To-Do List</h3>

        <input
          placeholder="Add checklist item..."
          value={todoText}
          onChange={(e) => setTodoText(e.target.value)}
        />

        <button onClick={addTodo}>Add</button>

        
            <ul className="todoList">
        {todos.map((t) => (
          <li key={t.ToDoId} className="todoItem">
            <input
              type="checkbox"
              checked={t.IsDone === "Y"}
              onChange={() => completeTodo(t.ToDoId)}
            />

            <span
              className={t.IsDone === "Y" ? "done" : ""}
            >
              {t.ToDoDescription}
            </span>
          </li>
        ))}
      </ul></div>

      {/* ✅ STYLING */}
      <style jsx>{`
        .container {
          min-height: 100vh;
          background: linear-gradient(135deg, #0f2027, #2c5364);
          padding: 20px;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
          color: white;
        }
		
        .todoList {
          margin-top: 10px;
          padding: 0;
          list-style: none;
        }

        .todoItem {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 8px;
        }

        .todoItem input {
          transform: scale(1.2);
          cursor: pointer;
        }

		    .done {
		      text-decoration: line-through;
		      opacity: 0.6;
        }		
		
		
        .card {
          grid-column: span 2;
          background: rgba(255,255,255,0.1);
          padding: 20px;
          border-radius: 15px;
        }

        .panel {
          background: rgba(255,255,255,0.1);
          padding: 15px;
          border-radius: 15px;
        }

        textarea, input {
          width: 100%;
          padding: 8px;
          margin-top: 8px;
          border-radius: 8px;
          border: none;
        }

        button {
          margin-top: 8px;
          padding: 8px 12px;
          background: #457B9D;
          color: white;
          border: none;
          border-radius: 8px;
        }

        ul {
          margin-top: 10px;
        }

        li {
          margin-bottom: 5px;
        }

        .item {
          border-left: 3px solid #457B9D;
          padding-left: 10px;
          margin-bottom: 8px;
        }

        .time {
          font-size: 12px;
          color: #ccc;
        }
      `}</style>
    </div>
  );
}