"use client";
import { useState } from "react";
import axios from "axios";

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;

export default function Connection() {
  const [status, setStatus] = useState<any>(null);
  const [error, setError] = useState("");
  const readStatus = async () => {
    try {
      const { data } = await axios.get(`${HTTP_SERVER}/lab6/status`);
      setStatus(data);
      setError("");
    } catch (e: any) {
      setStatus(null);
      setError(e.message ?? "Request failed");
    }
  };
  return (
    <div id="wd-lab6-connection">
      <p>Students set DATABASE_CONNECTION_STRING on Express. This demo checks the server&apos;s database connection status.</p>
      <button
        id="wd-lab6-read-status"
        onClick={readStatus}
        className="rounded bg-blue-600 px-3 py-1.5 text-white"
      >
        Read connection status
      </button>
      {status && (
        <pre id="wd-lab6-status" className="mt-2 rounded bg-neutral-100 p-2">
          {JSON.stringify(status, null, 2)}
        </pre>
      )}
      {error && <p className="mt-2 text-red-600">{error}</p>}
    </div>
  );
}
