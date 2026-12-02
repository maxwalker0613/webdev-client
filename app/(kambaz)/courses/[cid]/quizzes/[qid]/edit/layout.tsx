"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useParams, usePathname } from "next/navigation";

export default function QuizEditorLayout({ children }: { children: ReactNode }) {
  const { cid, qid } = useParams();
  const pathname = usePathname() ?? "";
  const base = `/courses/${cid}/quizzes/${qid}/edit`;
  const tabs = [
    { label: "Details", href: base },
    { label: "Questions", href: `${base}/questions` },
  ];

  return (
    <div id="wd-quiz-editor" className="max-w-3xl">
      <div className="mb-4 flex gap-1 border-b border-neutral-300">
        {tabs.map((tab) => (
          <Link
            key={tab.label}
            href={tab.href}
            className={`rounded-t border border-b-0 px-4 py-2 text-sm no-underline ${
              pathname === tab.href
                ? "border-neutral-300 bg-white text-neutral-900"
                : "border-transparent text-red-600"
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </div>
      {children}
    </div>
  );
}
