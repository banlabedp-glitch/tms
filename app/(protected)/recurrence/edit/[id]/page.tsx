"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

export default function EditRecurrence() {
  const params = useParams();
  const id = params.id;

  const [frequency, setFrequency] = useState("Daily");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    const res = await fetch(`/api/recurrence/get/${id}`);
    const data = await res.json();

    if (data) {
      setFrequency(data.Frequency);
      setStartDate(data.NextRunDate);
      setEndDate(data.EndDate || "");
      setIsActive(data.IsActive === "Y");
    }
  }

  async function save() {
    await fetch("/api/recurrence/update", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        recurrenceId: id,
        frequency,
        startDate,
        endDate,
        isActive: isActive ? "Y" : "N"
      })
    });

    alert("Saved ✅");
    window.location.href = "/tasks";
  }

  return (
    <div style={{ padding: 40 }}>
      <h2>Edit Recurrence</h2>

      <div>
        Frequency:
        <select value={frequency} onChange={(e) => setFrequency(e.target.value)}>
          <option>Daily</option>
          <option>Weekly</option>
          <option>Monthly</option>
          <option>Yearly</option>
        </select>
      </div>

      <div>
        Start Date:
        <input
          type="date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
        />
      </div>

      <div>
        End Date:
        <input
          type="date"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
        />
      </div>

      <div>
        Active:
        <input
          type="checkbox"
          checked={isActive}
          onChange={(e) => setIsActive(e.target.checked)}
        />
      </div>

      <button onClick={save}>Save</button>
    </div>
  );
}