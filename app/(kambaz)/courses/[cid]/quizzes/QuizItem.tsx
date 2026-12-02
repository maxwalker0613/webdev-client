"use client";

import { useState } from "react";
import Link from "next/link";
import { FaBan, FaCheckCircle, FaEllipsisV, FaRocket } from "react-icons/fa";
import type { Quiz } from "./client";
import { availabilityOf, formatDate, type SortKey } from "./quizUtils";

const menuItem =
  "block w-full px-3 py-1.5 text-left text-neutral-900 no-underline hover:bg-neutral-100";

export default function QuizItem({
  quiz,
  courseId,
  faculty,
  onTogglePublish,
  onDelete,
  onSort,
}: {
  quiz: Quiz;
  courseId: string;
  faculty: boolean;
  onTogglePublish: () => void;
  onDelete: () => void;
  onSort: (key: SortKey) => void;
}) {
  const [open, setOpen] = useState(false);
  const run = (action: () => void) => () => {
    setOpen(false);
    action();
  };

  const detailsHref = `/courses/${courseId}/quizzes/${quiz._id}`;
  const questionCount = quiz.questionCount ?? 0;
  const due = quiz.dueDate ? `Due ${formatDate(quiz.dueDate)}` : "No due date";
  const score =
    quiz.lastScore != null ? `${quiz.lastScore}/${quiz.points}` : "Not attempted";

  return (
    <li className="wd-quiz-list-item mb-3 flex items-start gap-3 border border-neutral-300 border-l-[3px] border-l-green-600 p-3">
      <FaRocket
        className={`mt-1 shrink-0 text-xl ${
          quiz.published ? "text-green-700" : "text-neutral-400"
        }`}
      />
      <div className="min-w-0 flex-1">
        <Link
          href={detailsHref}
          className="wd-quiz-link font-semibold text-neutral-900 no-underline hover:underline"
        >
          {quiz.title}
        </Link>
        <div className="mt-1 text-sm text-neutral-600">
          <span className="font-semibold">{availabilityOf(quiz)}</span>
          {` | ${due} | ${quiz.points} pts | ${questionCount} ${
            questionCount === 1 ? "Question" : "Questions"
          }`}
          {!faculty && ` | Score: ${score}`}
        </div>
      </div>
      {faculty && (
        <div className="relative flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={onTogglePublish}
            title={quiz.published ? "Unpublish" : "Publish"}
            aria-label={quiz.published ? "Unpublish quiz" : "Publish quiz"}
            className="wd-quiz-publish"
          >
            {quiz.published ? (
              <FaCheckCircle className="text-xl text-green-600" />
            ) : (
              <FaBan className="text-xl text-neutral-500" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-label="Quiz menu"
            className="wd-quiz-menu"
          >
            <FaEllipsisV />
          </button>
          {open && (
            <>
              <button
                type="button"
                aria-label="Close menu"
                className="fixed inset-0 z-10 cursor-default"
                onClick={() => setOpen(false)}
              />
              <div className="absolute top-full right-0 z-20 mt-1 w-52 rounded border border-neutral-300 bg-white py-1 text-sm shadow">
                <Link href={detailsHref} className={menuItem}>
                  Edit
                </Link>
                <button type="button" className={menuItem} onClick={run(onDelete)}>
                  Delete
                </button>
                <button
                  type="button"
                  className={menuItem}
                  onClick={run(onTogglePublish)}
                >
                  {quiz.published ? "Unpublish" : "Publish"}
                </button>
                <hr className="my-1" />
                <button type="button" className={menuItem} onClick={run(() => onSort("name"))}>
                  Sort by name
                </button>
                <button type="button" className={menuItem} onClick={run(() => onSort("due"))}>
                  Sort by due date
                </button>
                <button type="button" className={menuItem} onClick={run(() => onSort("available"))}>
                  Sort by available date
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </li>
  );
}
