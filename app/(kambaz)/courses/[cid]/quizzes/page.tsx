"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { FaPlus, FaSearch } from "react-icons/fa";
import { useAccountContext } from "../../../account/AccountContext";
import { useQuizzesStore } from "../../../store/quizzesStore";
import QuizItem from "./QuizItem";
import * as client from "./client";
import { isFaculty, sortQuizzes, type SortKey } from "./quizUtils";

export default function Quizzes() {
  const { cid } = useParams();
  const courseId = typeof cid === "string" ? cid : "";
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const faculty = isFaculty(currentUser);
  const quizzes = useQuizzesStore((state) => state.quizzes);
  const setQuizzes = useQuizzesStore((state) => state.setQuizzes);
  const removeQuiz = useQuizzesStore((state) => state.deleteQuiz);
  const patchQuiz = useQuizzesStore((state) => state.patchQuiz);
  const [sortBy, setSortBy] = useState<SortKey>("due");
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!courseId || !currentUser) return;
    const load = async () => {
      try {
        setQuizzes(await client.findQuizzesForCourse(courseId));
      } catch {
        setQuizzes([]);
      }
    };
    load();
  }, [courseId, currentUser, setQuizzes]);

  const onAddQuiz = async () => {
    const quiz = await client.createQuizForCourse(courseId, {});
    router.push(`/courses/${courseId}/quizzes/${quiz._id}/edit`);
  };

  const onTogglePublish = async (quiz: client.Quiz) => {
    const published = !quiz.published;
    await client.updateQuiz(quiz._id, { published });
    patchQuiz(quiz._id, { published });
  };

  const onDelete = async (quiz: client.Quiz) => {
    if (!window.confirm(`Delete "${quiz.title}"?`)) return;
    await client.deleteQuiz(quiz._id);
    removeQuiz(quiz._id);
  };

  const inCourse = quizzes.filter((quiz) => quiz.course === courseId);
  const visible = sortQuizzes(
    inCourse.filter((quiz) =>
      quiz.title.toLowerCase().includes(search.toLowerCase()),
    ),
    sortBy,
  );

  return (
    <div id="wd-quizzes">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="relative">
          <FaSearch className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-neutral-400" />
          <input
            placeholder="Search for Quiz"
            id="wd-search-quiz"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="rounded border border-neutral-300 py-1.5 pr-3 pl-9 text-sm"
          />
        </div>
        {faculty && (
          <button
            id="wd-add-quiz"
            type="button"
            onClick={onAddQuiz}
            className="inline-flex items-center gap-1 rounded border border-red-600 bg-red-600 px-3 py-1.5 text-sm text-white"
          >
            <FaPlus /> Quiz
          </button>
        )}
      </div>

      <h3
        id="wd-quizzes-title"
        className="mb-3 rounded bg-neutral-100 px-3 py-2 text-base font-semibold"
      >
        QUIZZES
      </h3>

      {inCourse.length === 0 ? (
        <p id="wd-quizzes-empty" className="text-neutral-600">
          {faculty
            ? "No quizzes yet. Click the + Quiz button to add one."
            : "No quizzes are available yet."}
        </p>
      ) : visible.length === 0 ? (
        <p className="text-neutral-600">No quizzes match your search.</p>
      ) : (
        <ul id="wd-quiz-list" className="m-0 list-none p-0">
          {visible.map((quiz) => (
            <QuizItem
              key={quiz._id}
              quiz={quiz}
              courseId={courseId}
              faculty={faculty}
              onTogglePublish={() => onTogglePublish(quiz)}
              onDelete={() => onDelete(quiz)}
              onSort={setSortBy}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
