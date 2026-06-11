"use client";

import { useEffect, useState } from "react";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  taskId: number;
  onSuccess: () => void;
  currentAssigneeId?: number | null; // ✅ ADD THIS
};

export default function ReassignModal({
  isOpen,
  onClose,
  taskId,
  onSuccess,
  currentAssigneeId,
}: Props) {

  const [users, setUsers] = useState<any[]>([]);
  const [selectedUser, setSelectedUser] = useState("");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);

  // ✅ Load users when modal opens
  useEffect(() => {
    if (isOpen) {
      loadUsers();
    }
  }, [isOpen]);

  async function loadUsers() {
    try {
      const res = await fetch("/api/user");
      const data = await res.json();
      const sortedUsers = (data|| []).sort((a: any, b: any) =>
        a.UserName.localeCompare(b.UserName)
    );
    
const filteredUsers = sortedUsers.filter(
  (u: any) => u.UserId !== currentAssigneeId
);
    setUsers(filteredUsers);
    setUsers(sortedUsers);
    } catch (err) {
      console.error("Error loading users:", err);
    }
  }

  // ✅ Handle Reassign
  async function handleReassign() {
    if (!selectedUser) {
      alert("Please select a user");
      return;
    }

    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      const res = await fetch("/api/task/reassign", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          taskId,
          newUserId: Number(selectedUser),
          reason,
        }),
      });

      const data = await res.json();

      if (data.success) {
        alert("✅ Task reassigned successfully");

        // ✅ Reset fields
        setSelectedUser("");
        setReason("");

        // ✅ Close modal
        onClose();

        // ✅ Refresh parent
        onSuccess();

      } else {
        alert("❌ " + data.error);
      }

    } catch (err) {
      console.error("Reassign error:", err);
      alert("Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  // ✅ Do not render if closed
  if (!isOpen) return null;

  return (
    <>
      {/* ✅ Overlay */}
      <div
        onClick={onClose}
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          backgroundColor: "rgba(0,0,0,0.5)",
          zIndex: 1000,
        }}
      />

      {/* ✅ Modal */}
      <div
        style={{
          position: "fixed",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          background: "#f9fafb",
          padding: "20px",
          borderRadius: "10px",
          width: "400px",
          zIndex: 2000,
          boxShadow: "0 4px 10px rgba(0,0,0,0.2)",
        }}
      >
        <h3 style={{ 
            marginBottom: "15px",
            color: "#111827",
            fontWeight: "600"
        }}>🔁 Reassign Task

        </h3>

        {/* ✅ User Dropdown */}
        
        <label style={{ color: "#111827", fontWeight: "500" }}>
        Assign To
        </label>

        <select
          value={selectedUser}
          onChange={(e) => setSelectedUser(e.target.value)}
          style={{
            width: "100%",
            padding: "6px",
            
            marginTop: "5px",
          }}
        >
          <option value="">Select User</option>
          {users.map((u) => (
            <option key={u.UserId} value={u.UserId}>
              {u.UserName}
            </option>
          ))}
        </select>

        <br /><br />

        {/* ✅ Reason */}
        <label style={{ color: "#111827", fontWeight: "500" }}>
          Reason (Optional)
        </label>
        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          rows={3}
          style={{
            width: "100%",
            padding: "6px",
            
            marginTop: "5px",
          }}
        />

        <br /><br />

        {/* ✅ Buttons */}
        <div style={{ textAlign: "right" }}>
          <button
            onClick={onClose}
            style={{
              padding: "6px 10px",
            }}
          >
            Cancel
          </button>

          <button
            onClick={handleReassign}
            disabled={loading}
            style={{
              marginLeft: "10px",
              padding: "6px 12px",
              backgroundColor: "#10b981",
              color: "white",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
            }}
          >
            {loading ? "Reassigning..." : "Reassign"}
          </button>
        </div>
      </div>
    </>
  );
}
