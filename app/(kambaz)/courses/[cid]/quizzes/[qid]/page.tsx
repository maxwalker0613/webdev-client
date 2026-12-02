"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useAccountContext } from "../../../../account/AccountContext";
import * as client from "../client";
import { availabilityOf, formatDate, isFaculty } from "../quizUtils";

const yesNo = (value: boolean) => (value ? "Yes" : "No");
const button =
  "rounded border px-4 py-1.5 text-sm no-underline";

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[200px_1fr] gap-4 py-0.5 text-sm">
      <div className="text-right font-semibold">{label}</div>
      <div>{value}</div>
    </div>
  );
}

export default function QuizDetails() {
  const { cid, qid } = useParams();
  const courseId = typeof cid === "string" ? cid : "";
  const quizId = typeof qid === "string" ? qid : "";
  const { currentUser } = useAccountContext();
  const faculty = isFaculty(currentUser);
  const [quiz, setQuiz] = useState<client.Quiz | null>(null);
  const [results, setResults] = useState<client.Results | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!quizId || !currentUser) return;
    const load = async () => {
      try {
        setQuiz(await client.findQuizById(quizId));
        if (!isFaculty(currentUser)) {
          setResults(await client.findResults(quizId));
        }
      } catch {
        setError("Quiz not found");
      }
    };
    load();
  }, [quizId, currentUser]);

  if (error) {
    return <p className="rounded bg-red-100 px-3 py-2 text-red-800">{error}</p>;
  }
  if (!quiz) return null;

  const base = `/courses/${courseId}/quizzes/${quizId}`;
  const dates = (
    <div className="mt-4 border-t border-neutral-300 pt-3">
      <Row label="Due" value={quiz.dueDate ? formatDate(quiz.dueDate) : "None"} />
      <Row label="Available from" value={quiz.availableDate ? formatDate(quiz.availableDate) : "None"} />
      <Row label="Until" value={quiz.untilDate ? formatDate(quiz.untilDate) : "None"} />
    </div>
  );

  if (faculty) {
    return (
      <div id="wd-quiz-details" className="max-w-3xl">
        <div className="mb-4 flex justify-center gap-2">
          <Link href={`${base}/preview`} id="wd-quiz-preview" className={`${button} border-neutral-300 bg-neutral-100 text-neutral-900`}>
            Preview
          </Link>
          <Link href={`${base}/edit`} id="wd-quiz-edit" className={`${button} border-neutral-300 bg-neutral-100 text-neutral-900`}>
            Edit
          </Link>
        </div>
        <h2 className="mb-3 text-xl font-semibold">{quiz.title}</h2>
        <Row label="Quiz Type" value={quiz.quizType.replace(/_/g, " ").toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())} />
        <Row label="Points" value={quiz.points} />
        <Row label="Assignment Group" value={quiz.assignmentGroup} />
        <Row label="Shuffle Answers" value={yesNo(quiz.shuffleAnswers)} />
        <Row label="Time Limit" value={`${quiz.timeLimit} Minutes`} />
        <Row label="Multiple Attempts" value={yesNo(quiz.multipleAttempts)} />
        <Row label="How Many Attempts" value={quiz.howManyAttempts} />
        <Row label="Show Correct Answers" value={quiz.showCorrectAnswers === "NEVER" ? "Never" : "Immediately"} />
        <Row label="Access Code" value={quiz.accessCode || "None"} />
        <Row label="One Question at a Time" value={yesNo(quiz.oneQuestionAtATime)} />
        <Row label="Webcam Required" value={yesNo(quiz.webcamRequired)} />
        <Row label="Lock Questions After Answering" value={yesNo(quiz.lockQuestionsAfterAnswering)} />
        {dates}
      </div>
    );
  }

  const used = results?.attemptsUsed ?? 0;
  const allowed = results?.attemptsAllowed ?? quiz.howManyAttempts;
  const availability = availabilityOf(quiz);
  const canStart = availability === "Available" && used < allowed;

  return (
    <div id="wd-quiz-details" className="max-w-3xl">
      <h2 className="mb-3 text-xl font-semibold">{quiz.title}</h2>
      {quiz.description && (
        <div
          className="mb-4 [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6"
          dangerouslySetInnerHTML={{ __html: quiz.description }}
        />
      )}
      <Row label="Availability" value={availability} />
      <Row label="Points" value={quiz.points} />
      <Row label="Questions" value={quiz.questionCount ?? 0} />
      <Row label="Time Limit" value={`${quiz.timeLimit} Minutes`} />
      <Row label="Attempts Used" value={`${used} of ${allowed}`} />
      {results?.attempt && (
        <Row label="Last Score" value={`${results.attempt.score} / ${quiz.points}`} />
      )}
      {dates}
      <div className="mt-4 flex gap-2">
        {canStart && (
          <Link href={`${base}/take`} id="wd-quiz-start" className={`${button} border-red-600 bg-red-600 text-white`}>
            {used > 0 ? "Retake Quiz" : "Start Quiz"}
          </Link>
        )}
        {used > 0 && (
          <Link href={`${base}/results`} id="wd-quiz-results" className={`${button} border-neutral-300 bg-neutral-100 text-neutral-900`}>
            View Last Attempt
          </Link>
        )}
      </div>
      {!canStart && used >= allowed && (
        <p className="mt-3 text-sm text-neutral-600">No attempts remaining.</p>
      )}
      {quiz.hasAccessCode && canStart && (
        <p className="mt-3 text-sm text-neutral-600">This quiz requires an access code.</p>
      )}
    </div>
  );
}
