"use client";

import { useState, useEffect, useRef } from "react";

export default function CreateTask() {
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [users, setUsers] = useState<any[]>([]);
  const [assignees, setAssignees] = useState<number[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [open, setOpen] = useState(false);
  const [isGroupTask, setIsGroupTask] = useState("N");
  const [isRecurring, setIsRecurring] = useState(false);
  const [frequency, setFrequency] = useState("Daily");
  const [startDate, setStartDate] = useState("");


  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadUsers();

    function handleClick(e: any) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target)
      ) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClick);

    return () =>
      document.removeEventListener("mousedown", handleClick);
  }, []);

  async function loadUsers() {
    const res = await fetch("/api/user");
    const data = await res.json();
    const sorted = data.sort((a: any, b: any) =>
      a.UserName.localeCompare(b.UserName)
    );

    setUsers(sorted);
  }

  function toggleUser(id: number) {
    if (assignees.includes(id)) {
      setAssignees(assignees.filter((x) => x !== id));
    } else {
      setAssignees([...assignees, id]);
    }
  }

  function getSelectedNames() {
    if (assignees.length === 0) return "Select users...";

    const selected = users.filter((u) =>
      assignees.includes(u.UserId)
    );

    const names = selected.map((u) => u.UserName);

    if (names.length <= 2) return names.join(", ");

    return `${names.slice(0, 2).join(", ")} +${
      names.length - 2
    } more`;
  }

 async function handleSubmit() {
  const stored = localStorage.getItem("user");

  if (!stored) {
    alert("User not logged in");
    return;
  }

  const user = JSON.parse(stored);

  console.log("USER OBJECT:", user);   // ✅ DEBUG

  const formData = new FormData();

formData.append("initiatorId", user.userId);
formData.append("subject", subject);
formData.append("description", description);
formData.append("dueDate", dueDate);
formData.append("priority", priority);
formData.append("assignees", JSON.stringify(assignees));
formData.append("isGroupTask", isGroupTask);

// ✅ ADD FILE HERE
if (selectedFile) {
  formData.append("file", selectedFile);
}


formData.append("isRecurring", isRecurring ? "Y" : "N");

  if (isRecurring) {
    formData.append("frequency", frequency);
    formData.append("startDate", startDate);
  }


const res = await fetch("/api/task/create", {
  method: "POST",
  body: formData
});

const data = await res.json();

console.log("API RESPONSE:", data);

if (data.success) {
  alert("✅ Task Created");
  window.location.href = `/tasks/${data.taskCode}`;
  console.log("API RESPONSE:", data);

  // ✅ CLEAR FORM
  setSubject("");
  setDescription("");
  setDueDate("");
  setPriority("Medium");
  setAssignees([]);
  setIsGroupTask("N");
  setIsRecurring(false);
  setFrequency("Daily");
  setStartDate("");

  // ✅ CLOSE DROPDOWN
  setOpen(false);

} else {
  alert("❌ Error creating task");
}



 }
  

  
return (
    <div className="center-container">
      <div className="login-card">

        {/* HEADER */}
        <div className="login-title">Create Task</div>

        <div className="login-body">

          {/* SUBJECT */}
          <div className="form-group">
            <label className="label">Subject:</label>
            <input
              className="input"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
          </div>

          {/* DESCRIPTION */}
          <div className="form-group">
            <label className="label">Description:</label>
            <textarea
              className="input"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />    
          </div>

          {/* ASSIGN USERS */}
          <div className="form-group" ref={dropdownRef}>
            <label className="label">Assign To:</label>

            <div className="assign-wrapper">

              <div
                className="input dropdown"
                onClick={() => setOpen(!open)}
              >
                {getSelectedNames()}
              </div>

              {open && (
                <div className="dropdown-list">
                  {users.map((u) => (
                    <div
                      key={u.UserId}
                      className="user-item"
                      onClick={() => toggleUser(u.UserId)}
                    >
                      <input
                        type="checkbox"
                        checked={assignees.includes(u.UserId)}
                        readOnly
                      />
                      {u.UserName}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* DATE */}
          <div className="form-group">
            <label className="label">Due Date:</label>
            <input
              type="date"
              className="input"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>

          {/* PRIORITY */}
          <div className="form-group">
            <label className="label">Priority:</label>
            <select
              className="input"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
              <option>Critical</option>
            </select>
          </div>

          {/* FILE */}
          <div className="form-group">
            <label className="label">Attach:</label>
            <input
              className="input"
              type="file"
              onChange={(e) =>
                setSelectedFile(e.target.files?.[0] || null)
              }
            />
          </div>

          {/* GROUP TASK */}
          <div className="form-group">
            <label className="label">Group Task:</label>
            <div style={{ flex: 1 }}>
              <input
                type="checkbox"
                onChange={(e) =>
                  setIsGroupTask(e.target.checked ? "Y" : "N")
                }
              />
            </div>
          </div>

          {/* RECURRING TASK */}
          <div className="form-group">
            <label className="label">Recurring Task:</label>
            <div style={{ flex: 1 }}>
              <input
                type="checkbox"
                checked={isRecurring}
                onChange={(e) => setIsRecurring(e.target.checked)}
              />
            </div>
          </div>

          {isRecurring && (
            <div>
              {/* FREQUENCY */}
              <div className="form-group">
                <label className="label">Frequency:</label>
                <select
                  className="input"
                  value={frequency}
                  onChange={(e) => setFrequency(e.target.value)}
                >
                <option value="Daily">Daily</option>
                <option value="Weekly">Weekly</option>
                <option value="Monthly">Monthly</option>
                <option value="Yearly">Yearly</option>

                </select>
              </div>

              {/* START DATE */}
              <div className="form-group">
                <label className="label">Start Date:</label>
                <input
                  type="date"
                  className="input"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
            </div>
          )}

          {/* SUBMIT */}
          <button className="btn full-btn" onClick={handleSubmit}>
            Create Task
          </button>
        </div>
      </div>  

      {/* STYLES */}
      <style jsx>{`
        body {
          background: #f4fbfe;
        }
        

        
          /* ✅ FORM CARD */
          .form-container {
            width: 350px;
            margin: 50px auto;
            background: #eef3f6;
            padding: 20px;
            border-radius: 6px;
          }

          .form-title {
            background: #4a6fa5;
            color: white;
            text-align: center;
            padding: 8px;
            font-weight: bold;
            margin-bottom: 15px;
          }

          /* ✅ INPUT STYLE (VERY IMPORTANT) */
          .form-group input,
          .form-group textarea,
          .form-group select {
            width: 100%;
            padding: 10px;
            border: 1px solid #4a6fa5;
            border-radius: 5px;
            background: #dff3fd;   /* ✅ MATCH IMAGE */
            color: #2f4f6f;
          }

          /* ✅ TEXTAREA HEIGHT */
          .form-group textarea {
            height: 120px;
            resize: none;
          }

          /* ✅ CHECKBOX ALIGN */
          .checkbox {
            display: flex;
            align-items: center;
            justify-content: space-between;
          }

        .card {
          width: 400px;
          height: 600px;
          margin: auto;
          padding: 25px;
          border-radius: 15px;
          background: #4a6fa5;
          color: white;
        }

        input, textarea, select {
          width: 100%;
          padding: 10px;
          margin-bottom: 10px;
          border-radius: 8px;
          border: none;
        }

        textarea {
          height: 80px;
        }

        .dropdown {
          padding: 10px;
          background: #5d6d7e;
          border-radius: 10px;
          cursor: pointer;
        }

        
        .dropdown-list {
          max-height: 200px;
          overflow-y: auto;
          margin-top: 8px;
          background: white;
          border-radius: 10px;
          color: black;
          padding: 6px 0;
        }


                
        .user-item {
          display: flex;
          align-items: center;
          gap: 10px;          /* keep close ✅ */
          padding: 4px 10px;
          cursor: pointer;
          font-size: 14px;
        }


        /* ✅ REMOVE STRETCH */

        .user-item input {
          margin: 0;
          transform: translateY(1px)
          width: 14px;
          height: 14px;
          flex: 0;             /* small checkbox */
        }

          .username {
            flex: 0;  
          display: flex;
          align-items: center;
          white-space: nowrap;
          text-overflow: ellipsis;

          }


          /* ✅ SEPARATOR */
          .user-item:not(:last-child) {
            border-bottom: 1px solid #eee;
          }


                  .user-item:hover {
                    background: #eef5ff;
                  }

                  .group {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    margin: 10px 0;
                  }

                  
          /* ✅ SUBMIT BUTTON */
          .submit-btn {
            width: 100%;
            background: #4a6fa5;
            color: white;
            padding: 12px;
            border-radius: 8px;
            border: none;
            margin-top: 10px;
            cursor: pointer;
          }

      `}</style>
    </div>
  );
 }