"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useAccountContext } from "../../../../../account/AccountContext";
import QuestionResult from "../../QuestionResult";
import * as client from "../../client";
import { formatDate, isFaculty } from "../../quizUtils";

export default function QuizResults() {
  const { cid, qid } = useParams();
  const courseId = typeof cid === "string" ? cid : "";
  const quizId = typeof qid === "string" ? qid : "";
  const base = `/courses/${courseId}/quizzes/${quizId}`;
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const [quiz, setQuiz] = useState<client.Quiz | null>(null);
  const [results, setResults] = useState<client.Results | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!currentUser) return;
    if (isFaculty(currentUser)) {
      router.replace(`${base}/preview`);
      return;
    }
    const load = async () => {
      try {
        setQuiz(await client.findQuizById(quizId));
        setResults(await client.findResults(quizId));
      } catch {
        setError("Results not found");
      }
    };
    load();
  }, [currentUser, quizId, base, router]);

  if (error) {
    return <p className="rounded bg-red-100 px-3 py-2 text-red-800">{error}</p>;
  }
  if (!quiz || !results) return null;

  const attempt = results.attempt;
  const backLink = (
    <Link
      href={base}
      className="rounded border border-neutral-300 bg-neutral-100 px-4 py-1.5 text-sm text-neutral-900 no-underline"
    >
      Back to quiz
    </Link>
  );

  if (!attempt) {
    return (
      <div className="max-w-xl">
        <p className="mb-4 text-neutral-600">You have not taken this quiz yet.</p>
        {backLink}
      </div>
    );
  }

  const byQuestion = new Map(attempt.answers.map((a) => [a.questionId, a]));

  return (
    <div id="wd-quiz-results-page" className="max-w-3xl">
      <h2 className="mb-1 text-xl font-semibold">{quiz.title}</h2>
      <div className="mb-1 text-sm text-neutral-600">
        Attempt {attempt.attemptNumber} of {results.attemptsAllowed}, submitted{" "}
        {formatDate(attempt.submittedAt)}
      </div>
      <p className="mb-4 text-lg font-semibold">
        Score: {attempt.score} / {quiz.points}
      </p>
      {results.questions.map((question, i) => (
        <QuestionResult
          key={question._id}
          question={question}
          number={i + 1}
          result={byQuestion.get(question._id)}
        />
      ))}
      {backLink}
    </div>
  );
}
