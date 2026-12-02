"use client";

import { FaCheckCircle, FaTimesCircle } from "react-icons/fa";
import type { AttemptAnswer, Question } from "./client";

const richText =
  "[&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6";

function describeAnswer(question: Question, value: unknown) {
  if (value === undefined || value === null || value === "") return "No answer";
  if (question.type === "MULTIPLE_CHOICE") {
    return question.choices.find((c) => c._id === value)?.text ?? "No answer";
  }
  if (question.type === "TRUE_FALSE") return value ? "True" : "False";
  return String(value);
}

function correctAnswerText(question: Question) {
  if (question.type === "MULTIPLE_CHOICE") {
    if (question.correctChoiceId === undefined) return null;
    return question.choices.find((c) => c._id === question.correctChoiceId)?.text ?? null;
  }
  if (question.type === "TRUE_FALSE") {
    if (question.correctBoolean === undefined) return null;
    return question.correctBoolean ? "True" : "False";
  }
  return question.possibleAnswers?.length ? question.possibleAnswers.join(", ") : null;
}

export default function QuestionResult({
  question,
  number,
  result,
}: {
  question: Question;
  number: number;
  result?: AttemptAnswer;
}) {
  const correct = result?.correct ?? false;
  const earned = result?.pointsEarned ?? 0;
  const expected = correct ? null : correctAnswerText(question);

  return (
    <div
      className={`mb-4 rounded border-2 ${
        correct ? "border-green-600" : "border-red-600"
      }`}
    >
      <div
        className={`flex items-center justify-between px-3 py-2 text-sm font-semibold ${
          correct ? "bg-green-50 text-green-800" : "bg-red-50 text-red-800"
        }`}
      >
        <span className="flex items-center gap-2">
          {correct ? <FaCheckCircle /> : <FaTimesCircle />}
          Question {number}
        </span>
        <span>
          {earned} / {question.points} pts
        </span>
      </div>
      <div className="p-3 text-sm">
        <div
          className={`mb-3 ${richText}`}
          dangerouslySetInnerHTML={{ __html: question.question }}
        />
        <div>
          Your answer:{" "}
          <span className="font-semibold">
            {describeAnswer(question, result?.answer)}
          </span>
        </div>
        {expected && (
          <div className="mt-1 text-green-700">
            Correct answer: <span className="font-semibold">{expected}</span>
          </div>
        )}
      </div>
    </div>
  );
}
