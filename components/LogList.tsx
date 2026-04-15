"use client";

import { useEffect, useState } from "react";

type Log = {
  id: number;
  action: string;
  entity: string;
  entityId?: string | null;
  createdAt: string;
  user: { email: string };
};

export default function LogList() {
  const [logs, setLogs] = useState<Log[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/logs");
        if (!res.ok) throw new Error("Network error");
        setLogs(await res.json());
      } catch (e) {
        console.error("Failed to load logs", e);
        setError("Failed to load logs");
      }
    })();
  }, []);

  if (error) {
    return <div className="text-red-500">{error}</div>;
  }

  return (
    <ul>
      {logs.map((l) => (
        <li key={l.id} className="mb-2">
          <strong>{new Date(l.createdAt).toLocaleString()}</strong> - {l.user.email}{" "}
          {l.action} {l.entity} {l.entityId || ""}
        </li>
      ))}
    </ul>
  );
}
