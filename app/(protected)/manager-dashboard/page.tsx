"use client";

import { useEffect, useState } from "react";
import SummaryCards from "./components/SummaryCards";
import Filters from "./components/Filters";
import TaskTable from "./components/TaskTable";

type Task = {
  TaskId: number;
  TaskCode: string;
  Subject: string;
  AssigneeUserId: number;
  AssigneeName: string;
  InitiatorUserId: number;
  InitiatorName: string;
  Status: string;
  Priority: string;
  DueDate: string;
  CreatedOn: string;
  TaskScope: string;
};

export default function ManagerDashboard() {
  /*const userId = 13; // 🔥 replace later with session user*/

const userId =
  typeof window !== "undefined"
    ? Number(localStorage.getItem("userId"))
    : null;

  const [teamUsers, setTeamUsers] = useState<number[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filteredTasks, setFilteredTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters state
  const [filters, setFilters] = useState({
    scope: "ALL",
    status: "ALL",
    priority: "ALL",
    due: "ALL",
  });

  // ✅ Fetch tasks
  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const res = await fetch(
          `/api/manager-dashboard/tasks?userId=${userId}`
        );
        const data = await res.json();

        setTasks(data.data || []);
        setFilteredTasks(data.data || []);
      } catch (err) {
        console.error("Error fetching tasks:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchTasks();
  }, []);

  // ✅ Apply filters
  useEffect(() => {
    let result = [...tasks];

   
      if (filters.scope === "SELF") {
        result = tasks.filter(
          (t) => t.TaskScope === "SELF"
          /*(t) => Number(t.InitiatorUserId) === Number(userId)*/
        );
      }
      else if (filters.scope === "TEAM") {
        result = tasks.filter(
          (t) => t.TaskScope === "TEAM"
        );
      }

      else if (filters.scope === "STAKEHOLDER") {
        result = result.filter(
          (t) => t.TaskScope === "STAKEHOLDER"
        );
      }



    // Status filter
    if (filters.status !== "ALL") {
      result = result.filter(
        (t) => t.Status === filters.status
      );
    }

    // Priority filter
    if (filters.priority !== "ALL") {
      result = result.filter(
        (t) => t.Priority === filters.priority
      );
    }

    // Due filter
    const today = new Date();

    if (filters.due === "OVERDUE") {
      result = result.filter(
        (t) => new Date(t.DueDate) < today
      );
    }

    if (filters.due === "TODAY") {
      result = result.filter(
        (t) =>
          new Date(t.DueDate).toDateString() ===
          today.toDateString()
      );
    }

    setFilteredTasks(result);
  }, [filters, tasks]);

  // ✅ Loading state
  if (loading) {
    return <div>Loading dashboard...</div>;
  }

  return (
    <div className="manager-container">
      <h1>Manager Dashboard</h1>

      {/* ✅ Summary */}
      <SummaryCards tasks={filteredTasks} />

      {/* ✅ Filters */}
      <Filters filters={filters} setFilters={setFilters} />

      {/* ✅ Table */}
      <TaskTable tasks={filteredTasks} />
    </div>
  );
}