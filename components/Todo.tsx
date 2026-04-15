// components/Todo.tsx
"use client";

import { useEffect, useState } from "react";
import { signIn } from "next-auth/react";
import { useSession } from "next-auth/react";

type Todo = {
  id: string;
  text: string;
  comment?: string | null;
  dueDate?: string | null;
  completed: boolean;
  createdAt?: string;
  // when admin fetches, we may include owner info
  user?: { email: string };
};

export default function Todo() {
  const { data: session } = useSession();
  const [todos, setTodos] = useState<Todo[]>([]);
  const [text, setText] = useState("");
  const [comment, setComment] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<"createdAt" | "dueDate">("createdAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [editComment, setEditComment] = useState("");
  const [editDueDate, setEditDueDate] = useState("");

  const canCreate = session?.user?.role === 'ADMIN' || session?.user?.role === 'USER'; // Assuming USER can create
  const canEdit = session?.user?.role === 'ADMIN' || session?.user?.role === 'USER';
  const canDelete = session?.user?.role === 'ADMIN';

  async function fetchTodos() {
      try {
      const res = await fetch(
        `/api/todos?sortBy=${sortBy}&sortOrder=${sortOrder}`,
        { credentials: "include" }
      );
      if (res.status === 401) {
        // not logged in — redirect to custom signin page
        window.location.href = "/signin";
        return;
      }
      if (!res.ok) throw new Error("Failed to fetch todos");
      const data = await res.json();
      setTodos(data);
    } catch (err) {
      console.error("Failed to fetch todos", err);
      setTodos([]);
    }
  }

  async function addTodo() {
    if (!text.trim()) {
      setError("Please enter a task before submitting.");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/todos", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: text.trim(),
          comment: comment.trim() || undefined,
          dueDate: dueDate || undefined,
        }),
      });

      if (res.status === 401) {
        window.location.href = "/signin";
        return;
      }
      if (!res.ok) {
        const err = await res.json().catch(() => null);
        console.error("Add error", err);
        return;
      }
      const newTodo = await res.json();
      // refresh list so order stays consistent
      fetchTodos();
      setText("");
      setComment("");
      setDueDate("");
    } catch (err) {
      console.error("Add error", err);
    } finally {
      setLoading(false);
    }
  }

  async function deleteTodo(id: string) {
    try {
      const res = await fetch(`/api/todos/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (res.status === 401) {
        window.location.href = "/signin"; return;
      }
      if (!res.ok) {
        console.error("Delete failed");
        return;
      }
      // re-fetch to respect sort
      fetchTodos();
    } catch (err) {
      console.error("Delete error", err);
    }
  }

  async function toggleTodo(todo: Todo) {
    try {
      const res = await fetch(`/api/todos/${todo.id}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: !todo.completed }),
      });
      if (res.status === 401) {
        window.location.href = "/signin"; return;
      }
      if (!res.ok) {
        console.error("Toggle failed");
        return;
      }
      const updated = await res.json();
      setTodos((s) => s.map((t) => (t.id === updated.id ? updated : t)));
    } catch (err) {
      console.error("Toggle error", err);
    }
  }

  async function saveEdit(id: string) {
    if (!editText.trim()) {
      setError("Task text cannot be empty");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`/api/todos/${id}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: editText.trim(),
          comment: editComment.trim() || null,
          dueDate: editDueDate || null,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => null);
        console.error("Edit error", err);
        return;
      }
      const updated = await res.json();
      // refresh list after edit
      fetchTodos();
      setEditingId(null);
    } catch (err) {
      console.error("Edit error", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchTodos();
  }, [sortBy, sortOrder]);

  return (
    <div className="max-w-2xl mx-auto text-center">
      {canCreate && (
        <div className="mb-4 space-y-2">
          {error && <p className="text-red-500">{error}</p>}
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Task description"
            className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Optional brief comment"
            className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            type="datetime-local"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={addTodo}
            disabled={loading || !text.trim()}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {loading ? "Adding..." : "Add todo"}
          </button>
        </div>
      )}

      <div className="flex justify-end mb-2 space-x-2">
        <select
          aria-label="Sort field"
          title="Sort field"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as any)}
          className="border px-2 py-1 rounded"
        >
          <option value="createdAt">Created date</option>
          <option value="dueDate">Due date</option>
        </select>
        <button
          onClick={() => setSortOrder((o) => (o === "asc" ? "desc" : "asc"))}
          className="border px-2 py-1 rounded"
        >
          {sortOrder === "asc" ? "Oldest" : "Newest"}
        </button>
      </div>

      <ul className="space-y-2">
        {todos.length === 0 ? (
          <li><p className="text-gray-500">No tasks yet 👇 Add one</p></li>
        ) : (
          todos.map((todo) => (
            <li
              key={todo.id}
              className="p-3 bg-white rounded-md shadow-sm flex flex-col space-y-1"
            >
              <div className="flex items-center justify-between">
                {editingId === todo.id ? (
                  <div className="flex-1 space-y-2">
                    <input
                      className="w-full border px-2 py-1 rounded"
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                    />
                    <input
                      className="w-full border px-2 py-1 rounded"
                      value={editComment}
                      placeholder="Comment (optional)"
                      onChange={(e) => setEditComment(e.target.value)}
                    />
                    <input
                      type="datetime-local"
                      className="w-full border px-2 py-1 rounded"
                      value={editDueDate}
                      onChange={(e) => setEditDueDate(e.target.value)}
                    />
                    <div className="flex space-x-2">
                      <button
                        onClick={() => saveEdit(todo.id)}
                        className="px-3 py-1 bg-green-500 text-white rounded"
                      >Save</button>
                      <button
                        onClick={() => setEditingId(null)}
                        className="px-3 py-1 bg-gray-300 rounded"
                      >Cancel</button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center">
                      {canEdit && (
                        <input
                          type="checkbox"
                          checked={todo.completed}
                          onChange={() => toggleTodo(todo)}
                          className="mr-3"
                        />
                      )}
                      <span
                        className={
                          todo.completed ? "line-through text-gray-500" : ""
                        }
                      >
                        {todo.text}
                      </span>
                    </div>
                    {canEdit && (
                      <button
                        onClick={() => {
                          setEditingId(todo.id);
                          setEditText(todo.text);
                          setEditComment(todo.comment || "");
                          setEditDueDate(
                            todo.dueDate ? todo.dueDate.slice(0, 16) : ""
                          );
                        }}
                        className="text-blue-500 hover:underline ml-4"
                      >
                        Edit
                      </button>
                    )}
                  </>
                )}
                {canDelete && editingId !== todo.id && (
                  <button
                    onClick={() => deleteTodo(todo.id)}
                    className="text-red-500 hover:text-red-700 focus:outline-none"
                  >
                    ❌
                  </button>
                )}
              </div>
              {todo.comment && (
                <p className="text-sm text-gray-600">{todo.comment}</p>
              )}
              {todo.dueDate && (
                <p className="text-sm text-gray-600">
                  Due: {new Date(todo.dueDate).toLocaleString()}
                </p>
              )}
              {session?.user?.role === "ADMIN" && (todo as any).user?.email && (
                <p className="text-xs text-gray-400">Owner: {(todo as any).user.email}</p>
              )}
            </li>
          ))
        )}
      </ul>
    </div>
  );
}