import { useEffect, useState } from "react";
import type { Priority, Todo } from "./types";
import { fetchTodos, createTodo, updateTodo, deleteTodo } from "./api";
import { AddTodo } from "./components/AddTodo";
import { TodoList } from "./components/TodoList";

const PRIORITY_ORDER: Record<Priority, number> = { high: 0, medium: 1, low: 2 };

function sortByPriority(todos: Todo[]): Todo[] {
  return [...todos].sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]);
}

export default function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchTodos()
      .then((data) => setTodos(sortByPriority(data)))
      .catch(() => setError("Could not load todos. Is the backend running?"));
  }, []);

  async function handleAdd(title: string, priority: Priority) {
    try {
      const todo = await createTodo(title, priority);
      setTodos((prev) => sortByPriority([...prev, todo]));
    } catch {
      setError("Failed to add todo.");
    }
  }

  async function handleToggle(id: number) {
    const todo = todos.find((t) => t.id === id)!;
    try {
      const updated = await updateTodo(id, { done: !todo.done });
      setTodos((prev) => prev.map((t) => (t.id === id ? updated : t)));
    } catch {
      setError("Failed to update todo.");
    }
  }

  async function handleDelete(id: number) {
    try {
      await deleteTodo(id);
      setTodos((prev) => prev.filter((t) => t.id !== id));
    } catch {
      setError("Failed to delete todo.");
    }
  }

  const remaining = todos.filter((t) => !t.done).length;

  return (
    <div style={{ maxWidth: "600px", margin: "60px auto", fontFamily: "sans-serif", padding: "0 16px" }}>
      <h1 style={{ textAlign: "center", marginBottom: "8px" }}>Todo App</h1>
      <p style={{ textAlign: "center", color: "#666", marginBottom: "24px" }}>
        {remaining} task{remaining !== 1 ? "s" : ""} remaining
      </p>
      {error && (
        <p style={{ color: "red", background: "#fff0f0", padding: "8px", borderRadius: "4px" }}>
          {error}
        </p>
      )}
      <AddTodo onAdd={handleAdd} />
      <TodoList todos={todos} onToggle={handleToggle} onDelete={handleDelete} />
    </div>
  );
}
