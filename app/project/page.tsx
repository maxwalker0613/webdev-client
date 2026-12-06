import Link from "next/link";

export const metadata = { title: "Kambaz Quizzes | Final Project" };

const FRONTEND = "https://webdev-client-git-project-max02181420-8750s-projects.vercel.app";
const BACKEND = "https://webdev-server-project-7yvu.onrender.com";
const CLIENT_REPO = "https://github.com/maxwalker0613/webdev-client/tree/project";
const SERVER_REPO = "https://github.com/maxwalker0613/webdev-server/tree/project";

const links = [
  ["Frontend live demo", FRONTEND],
  ["Backend live URL", BACKEND],
  ["Frontend GitHub repository", CLIENT_REPO],
  ["Backend GitHub repository", SERVER_REPO],
];

const accounts = [
  ["Faculty", "nick_fury", "fury123"],
  ["Student", "iron_man", "stark123"],
];

export default function ProjectLanding() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="mb-1 text-3xl font-semibold">Kambaz Quizzes</h1>
      <p className="mb-6 text-neutral-600">CS 5610 Web Development, Fall 2026, Final Project</p>

      <h2 className="mb-2 text-xl font-semibold">Team</h2>
      <p className="mb-6">Yuxin Li, CS5610 Section 09 (individual project)</p>

      <h2 className="mb-2 text-xl font-semibold">Links</h2>
      <ul className="mb-6 list-none p-0">
        {links.map(([label, href]) => (
          <li key={label} className="mb-2">
            <div className="text-sm text-neutral-600">{label}</div>
            <a href={href} className="break-all text-blue-700 underline">
              {href}
            </a>
          </li>
        ))}
      </ul>

      <h2 className="mb-2 text-xl font-semibold">Test accounts</h2>
      <table className="mb-6 w-full border-collapse text-sm">
        <tbody>
          {accounts.map(([role, user, pass]) => (
            <tr key={role} className="border-b border-neutral-300">
              <td className="py-2 font-semibold">{role}</td>
              <td className="py-2">{user}</td>
              <td className="py-2">{pass}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <Link
        href="/account/signin"
        className="inline-block rounded bg-red-600 px-5 py-2 text-white no-underline"
      >
        Open Kambaz
      </Link>
    </main>
  );
}
