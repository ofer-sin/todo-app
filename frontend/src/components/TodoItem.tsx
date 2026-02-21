import type { Priority, Todo } from "../types";

const PRIORITY_COLORS: Record<Priority, string> = {
  high: "#c00",
  medium: "#e88000",
  low: "#090",
};

interface Props {
  todo: Todo;
  onToggle: (id: number) => void;
  onDelete: (id: number) => void;
}

export function TodoItem({ todo, onToggle, onDelete }: Props) {
  return (
    <li
      style={{
        display: "flex",
        alignItems: "center",
        gap: "12px",
        padding: "10px 0",
        borderBottom: "1px solid #eee",
      }}
    >
      <input
        type="checkbox"
        checked={todo.done}
        onChange={() => onToggle(todo.id)}
        style={{ width: "18px", height: "18px", cursor: "pointer" }}
      />
      <span
        style={{
          flex: 1,
          fontSize: "16px",
          textDecoration: todo.done ? "line-through" : "none",
          color: todo.done ? "#999" : "#222",
        }}
      >
        {todo.title}
      </span>
      <span
        style={{
          fontSize: "11px",
          fontWeight: "bold",
          textTransform: "uppercase",
          color: PRIORITY_COLORS[todo.priority],
          border: `1px solid ${PRIORITY_COLORS[todo.priority]}`,
          borderRadius: "4px",
          padding: "2px 6px",
          opacity: todo.done ? 0.4 : 1,
        }}
      >
        {todo.priority}
      </span>
      <button
        onClick={() => onDelete(todo.id)}
        style={{
          background: "none",
          border: "none",
          color: "#c00",
          fontSize: "18px",
          cursor: "pointer",
        }}
        aria-label="Delete"
      >
        ✕
      </button>
    </li>
  );
}
