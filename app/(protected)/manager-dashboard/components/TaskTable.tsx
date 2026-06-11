"use client";

import { useRouter } from "next/navigation";

type Task = {
  TaskId: number;
  TaskCode: string;
  Subject: string;
  AssigneeName: string;
  InitiatorName: string;
  Status: string;
  Priority: string;
  DueDate: string;
  TaskScope: string;
};

type Props = {
  tasks: Task[];
};

export default function TaskTable({ tasks }: Props) {
  const router = useRouter();
  const today = new Date();
if (tasks.length === 0) {
  return (
    <div style={{ padding: "20px", textAlign: "center" }}>
      No tasks found
    </div>
  );
}
  // ✅ Row color logic
  const getRowClass = (task: Task) => {
    if (task.Status === "Completed") return "row-completed";

    if (new Date(task.DueDate) < today) {
      return "row-overdue";
    }

    if (task.Status === "In Progress") return "row-progress";

    return "";
  };

  // ✅ Empty state
  if (tasks.length === 0) {
    return <div>No tasks found</div>;
  }

  return (
    <table className="manager-table">
      <thead>
        <tr>
          <th>Code</th>
          <th>Subject</th>
          <th>Initiator</th>
          <th>Assignee</th>
          <th>Status</th>
          <th>Priority</th>
          <th>Due Date</th>
          <th>Scope</th>
        </tr>
      </thead>

      <tbody>
        {tasks.map((task) => (
          <tr
            key={task.TaskId}
            className={getRowClass(task)}
            onClick={() => router.push(`/tasks/${task.TaskId}`)}
          >
            <td>{task.TaskCode}</td>
            <td>{task.Subject}</td>
            <td>{task.InitiatorName}</td>
            <td>{task.AssigneeName}</td>
            <td>
  <span className={`status status-${task.Status.toLowerCase().replace(" ", "-")}`}>
    {task.Status}
  </span>
</td>
            <td>{task.Priority}</td>
            <td>
              
{new Date(task.DueDate).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })}

            </td>
            <td>{task.TaskScope}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}