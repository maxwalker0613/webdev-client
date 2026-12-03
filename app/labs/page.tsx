import Link from "next/link";

export default function Labs() {
  return (
    <div id="wd-labs">
      <h1>Labs</h1>
      <ul>
        <li>
          <Link href="/labs/lab1">Lab 1: HTML Examples</Link>
        </li>
        <li>
          <Link href="/labs/lab2">Lab 2: CSS Basics</Link>
        </li>
        <li>
          <Link href="/labs/lab3">Lab 3: JavaScript Fundamentals</Link>
        </li>
        <li>
          <Link href="/labs/lab4" id="wd-lab4-link">
            Lab 4: Client State
          </Link>
        </li>
        <li>
          <Link href="/labs/lab5">Lab 5: Express REST APIs</Link>
        </li>
        <li>
          <Link href="/labs/lab6" id="wd-lab6-link">
            Lab 6: MongoDB
          </Link>
        </li>
        <li>
          <Link href="/">Kambaz</Link>
        </li>
        <li>
          <a
            href="https://github.com/maxwalker0613/webdev-client"
            id="wd-github"
            target="_blank"
            rel="noreferrer"
          >
            GitHub repository
          </a>
        </li>
        <li>
          <a
            href="https://github.com/maxwalker0613/webdev-server"
            id="wd-node-github"
            target="_blank"
            rel="noreferrer"
          >
            Node GitHub repository
          </a>
        </li>
        <li>
          <a
            href="https://webdev-server-a6-8yuh.onrender.com"
            id="wd-render-api"
            target="_blank"
            rel="noreferrer"
          >
            Render API
          </a>
        </li>
      </ul>
    </div>
  );
}
