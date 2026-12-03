"use client";
import { useState } from "react";
import axios from "axios";

const TODOS_API = `${process.env.NEXT_PUBLIC_HTTP_SERVER}/lab6/todos`;

type Todo = { _id: string; title: string; completed: boolean };

export default function Todos() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [title, setTitle] = useState("Learn Mongoose");
  const [message, setMessage] = useState("");

  const run = async (action: () => Promise<void>) => {
    try {
      setMessage("");
      await action();
    } catch (e: any) {
      setMessage(e.message ?? "Request failed");
    }
  };
  const findAll = () =>
    run(async () => {
      const { data } = await axios.get(TODOS_API);
      setTodos(data);
    });
  const findCompleted = () =>
    run(async () => {
      const { data } = await axios.get(`${TODOS_API}/completed`);
      setTodos(data);
    });
  const create = () =>
    run(async () => {
      const { data } = await axios.post(TODOS_API, { title, completed: false });
      setTodos([...todos, data]);
    });
  const toggle = (todo: Todo) =>
    run(async () => {
      const { data } = await axios.put(`${TODOS_API}/${todo._id}`, {
        completed: !todo.completed,
      });
      setTodos(todos.map((t) => (t._id === todo._id ? data : t)));
    });
  const rename = (todo: Todo) =>
    run(async () => {
      const newTitle = window.prompt("New title", todo.title);
      if (!newTitle) return;
      const { data } = await axios.put(`${TODOS_API}/${todo._id}`, { title: newTitle });
      setTodos(todos.map((t) => (t._id === todo._id ? data : t)));
    });
  const remove = (todo: Todo) =>
    run(async () => {
      await axios.delete(`${TODOS_API}/${todo._id}`);
      setTodos(todos.filter((t) => t._id !== todo._id));
    });

  const btn = "me-2 rounded border border-neutral-300 bg-neutral-100 px-3 py-1";
  return (
    <div id="wd-lab6-todos">
      <button className={btn} onClick={findAll}>Find all</button>
      <button className={btn} onClick={findCompleted}>Find completed</button>
      <input
        className="me-2 rounded border border-neutral-300 px-2 py-1"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <button className={btn} onClick={create}>Create</button>
      {message && <p className="mt-2 text-red-600">{message}</p>}
      <ul className="mt-3 list-none p-0">
        {todos.map((todo) => (
          <li key={todo._id} className="mb-1">
            <input
              type="checkbox"
              checked={todo.completed}
              onChange={() => toggle(todo)}
              className="me-2"
            />
            <span className={todo.completed ? "line-through" : ""}>{todo.title}</span>
            <button className="ms-3 text-blue-600" onClick={() => rename(todo)}>Edit</button>
            <button className="ms-3 text-red-600" onClick={() => remove(todo)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
