"use client";

import { useState } from "react";

interface Todo {
  id: number;
  text: string;
  done: boolean;
}

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [input, setInput] = useState("");

  function addTodo() {
    const text = input.trim();
    if (!text) return;
    setTodos([...todos, { id: Date.now(), text, done: false }]);
    setInput("");
  }

  function toggleTodo(id: number) {
    setTodos(todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  }

  function removeTodo(id: number) {
    setTodos(todos.filter((t) => t.id !== id));
  }

  return (
    <div className="flex flex-col flex-1 items-center font-sans">
      <main className="flex flex-col w-full max-w-lg py-20 px-6 gap-8">
        <div>
          <h1 className="text-4xl font-bold">VOODO</h1>
          <span className="text-sm">The versatile TODO App</span>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            addTodo();
          }}
          className="flex gap-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="What needs to be done?"
            className="flex-1 rounded-lg border border-white/[.145] bg-white/[.05] px-4 py-3 text-sm outline-none placeholder:text-zinc-500 focus:border-white/30"
          />
          <button
            type="submit"
            className="rounded-lg bg-white px-5 py-3 text-sm font-medium text-black transition-colors hover:bg-zinc-200"
          >
            Add
          </button>
        </form>

        {todos.length === 0 ? (
          <p className="text-zinc-500 text-sm">No todos yet. Add one above.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {todos.map((todo) => (
              <li
                key={todo.id}
                className="flex items-center gap-3 rounded-lg border border-white/[.08] px-4 py-3 transition-colors hover:border-white/[.15]"
              >
                <button
                  onClick={() => toggleTodo(todo.id)}
                  className={`h-5 w-5 flex-shrink-0 rounded border transition-colors ${
                    todo.done
                      ? "border-white bg-white"
                      : "border-zinc-600 hover:border-zinc-400"
                  }`}
                >
                  {todo.done && (
                    <svg viewBox="0 0 20 20" className="text-black">
                      <path
                        fill="currentColor"
                        d="M7.629 14.571l-4.2-4.2 1.414-1.414 2.786 2.786 6.914-6.914 1.414 1.414z"
                      />
                    </svg>
                  )}
                </button>
                <span
                  className={`flex-1 text-sm ${
                    todo.done ? "text-zinc-500 line-through" : ""
                  }`}
                >
                  {todo.text}
                </span>
                <button
                  onClick={() => removeTodo(todo.id)}
                  className="text-zinc-600 hover:text-zinc-300 text-lg leading-none"
                >
                  x
                </button>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
