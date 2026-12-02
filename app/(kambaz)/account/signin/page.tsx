"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAccountContext } from "../AccountContext";
import * as client from "../client";

const field = "mb-2 w-full rounded border border-neutral-300 px-3 py-2";

export default function Signin() {
  const [credentials, setCredentials] = useState({
    username: "",
    password: "",
  });
  const [errorMessage, setErrorMessage] = useState("");
  const { setCurrentUser } = useAccountContext();
  const router = useRouter();

  const signin = async () => {
    try {
      const user = await client.signin(credentials);
      if (!user) return;
      setCurrentUser(user);
      router.push("/dashboard");
    } catch (error) {
      const e = error as { response?: { data?: { message?: string } } };
      setErrorMessage(e.response?.data?.message ?? "Unable to sign in");
    }
  };

  const onEnter = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") signin();
  };

  return (
    <div id="wd-signin-screen" className="max-w-sm">
      <h1 className="mb-3 text-2xl font-semibold">Sign in</h1>
      {errorMessage && (
        <p
          id="wd-signin-error"
          className="mb-2 rounded bg-red-100 px-3 py-2 text-red-800"
        >
          {errorMessage}
        </p>
      )}
      <input
        placeholder="username"
        id="wd-username"
        className={`wd-username ${field}`}
        value={credentials.username}
        onChange={(e) =>
          setCredentials({ ...credentials, username: e.target.value })
        }
        onKeyDown={onEnter}
      />
      <input
        placeholder="password"
        type="password"
        id="wd-password"
        className={`wd-password ${field}`}
        value={credentials.password}
        onChange={(e) =>
          setCredentials({ ...credentials, password: e.target.value })
        }
        onKeyDown={onEnter}
      />
      <input
        id="wd-ai-signin-note"
        placeholder="sample note"
        className={field}
      />
      <button
        type="button"
        onClick={signin}
        id="wd-signin-btn"
        className="mb-2 block w-full rounded bg-blue-600 px-3 py-2 text-center text-white"
      >
        Sign in
      </button>
      <Link href="/account/signup" id="wd-signup-link">
        Sign up
      </Link>
    </div>
  );
}
