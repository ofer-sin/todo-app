import { useState, FormEvent } from "react";
import type { Priority } from "../types";

interface Props {
  onAdd: (title: string, priority: Priority) => void;
}

export function AddTodo({ onAdd }: Props) {
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    onAdd(trimmed, priority);
    setTitle("");
    setPriority("medium");
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: "flex", gap: "8px", marginBottom: "16px" }}>
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="What needs to be done?"
        style={{ flex: 1, padding: "8px", fontSize: "16px", borderRadius: "4px", border: "1px solid #ccc" }}
      />
      <select
        value={priority}
        onChange={(e) => setPriority(e.target.value as Priority)}
        style={{ padding: "8px", fontSize: "14px", borderRadius: "4px", border: "1px solid #ccc" }}
      >
        <option value="low">Low</option>
        <option value="medium">Medium</option>
        <option value="high">High</option>
      </select>
      <button type="submit" style={{ padding: "8px 16px", fontSize: "16px", borderRadius: "4px", cursor: "pointer" }}>
        Add
      </button>
    </form>
  );
}
