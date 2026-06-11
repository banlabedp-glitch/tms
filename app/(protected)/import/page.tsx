"use client";

import { useState } from "react";
import * as XLSX from "xlsx";

export default function ImportPage() {
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleFileUpload = async (e: any) => {
    const file = e.target.files[0];
    if (!file) return;

    const data = await file.arrayBuffer();
    const workbook = XLSX.read(data);

    const sheet = workbook.SheetNames[0];
    const jsonData = XLSX.utils.sheet_to_json(
      workbook.Sheets[sheet],
      { defval: "" }
    );

    setRows(jsonData);
  };

  const handleImport = async () => {
    setLoading(true);
    setProgress(0);

    const chunkSize = 100;
    let processed = 0;

    for (let i = 0; i < rows.length; i += chunkSize) {
      const chunk = rows.slice(i, i + chunkSize);

      await fetch("/api/import-task", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ rows: chunk }),
      });

      processed += chunk.length;
      setProgress(Math.round((processed / rows.length) * 100));
    }

    setLoading(false);
    alert("✅ Import Completed");
  };

  return (
    <div style={{ padding: 20 }}>
      <h1>Import Tasks (Auto Schema)</h1>

      <input type="file" onChange={handleFileUpload} />

      {rows.length > 0 && (
        <>
          <p>Total Rows: {rows.length}</p>

          {loading && (
            <div style={{ marginTop: 20 }}>
              <div
                style={{
                  width: "100%",
                  height: 20,
                  background: "#ddd",
                }}
              >
                <div
                  style={{
                    width: `${progress}%`,
                    background: "green",
                    height: "100%",
                  }}
                />
              </div>
              <p>{progress}%</p>
            </div>
          )}

          <button onClick={handleImport} disabled={loading}>
            {loading ? "Importing..." : "Start Import"}
          </button>
        </>
      )}
    </div>
  );
}