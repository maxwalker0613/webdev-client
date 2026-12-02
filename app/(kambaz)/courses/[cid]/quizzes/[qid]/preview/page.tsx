"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useAccountContext } from "../../../../../account/AccountContext";
import QuestionInput from "../../QuestionInput";
import QuestionResult from "../../QuestionResult";
import * as client from "../../client";
import { isFaculty, shuffle } from "../../quizUtils";

type Answers = Record<string, string | boolean>;

const ghost =
  "rounded border border-neutral-300 bg-neutral-100 px-4 py-1.5 text-sm text-neutral-900 no-underline disabled:opacity-50";
const primary =
  "rounded border border-red-600 bg-red-600 px-4 py-1.5 text-sm text-white disabled:opacity-50";

function prepare(quiz: client.Quiz) {
  const list = quiz.questions ?? [];
  return quiz.shuffleAnswers
    ? list.map((q) =>
        q.type === "MULTIPLE_CHOICE" ? { ...q, choices: shuffle(q.choices) } : q,
      )
    : list;
}

export default function QuizPreview() {
  const { cid, qid } = useParams();
  const courseId = typeof cid === "string" ? cid : "";
  const quizId = typeof qid === "string" ? qid : "";
  const base = `/courses/${courseId}/quizzes/${quizId}`;
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const [quiz, setQuiz] = useState<client.Quiz | null>(null);
  const [questions, setQuestions] = useState<client.Question[]>([]);
  const [answers, setAnswers] = useState<Answers>({});
  const [index, setIndex] = useState(0);
  const [result, setResult] = useState<client.PreviewResult | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!currentUser) return;
    if (!isFaculty(currentUser)) {
      router.replace(base);
      return;
    }
    const load = async () => {
      try {
        const loaded = await client.findQuizById(quizId);
        setQuiz(loaded);
        setQuestions(prepare(loaded));
      } catch {
        setError("Quiz not found");
      }
    };
    load();
  }, [currentUser, quizId, base, router]);

  if (error) {
    return <p className="rounded bg-red-100 px-3 py-2 text-red-800">{error}</p>;
  }
  if (!quiz) return null;

  const submit = async () => {
    try {
      setResult(
        await client.previewQuiz(
          quizId,
          questions.map((q) => ({ questionId: q._id, answer: answers[q._id] })),
        ),
      );
    } catch {
      setError("Unable to score the preview");
    }
  };

  const restart = () => {
    setAnswers({});
    setIndex(0);
    setResult(null);
    setQuestions(prepare(quiz));
  };

  const editLink = (
    <Link href={`${base}/edit/questions`} id="wd-preview-edit" className={ghost}>
      Edit Quiz
    </Link>
  );

  const header = (
    <>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-semibold">{quiz.title}</h2>
        {editLink}
      </div>
      <div className="mb-4 rounded bg-red-50 px-3 py-2 text-sm text-red-800">
        This is a preview of the quiz. Your answers are not saved.
      </div>
    </>
  );

  if (questions.length === 0) {
    return (
      <div className="max-w-3xl">
        {header}
        <p className="text-neutral-600">This quiz has no questions yet.</p>
      </div>
    );
  }

  if (result) {
    const byQuestion = new Map(result.answers.map((a) => [a.questionId, a]));
    return (
      <div id="wd-quiz-preview-results" className="max-w-3xl">
        {header}
        <p className="mb-4 text-lg font-semibold">
          Score: {result.score} / {quiz.points}
        </p>
        {result.questions.map((question, i) => (
          <QuestionResult
            key={question._id}
            question={question}
            number={i + 1}
            result={byQuestion.get(question._id)}
          />
        ))}
        <div className="flex gap-2">
          <button type="button" className={primary} onClick={restart}>
            Preview Again
          </button>
          <Link href={base} className={ghost}>
            Back to quiz
          </Link>
        </div>
      </div>
    );
  }

  const oneAtATime = quiz.oneQuestionAtATime;
  const shown = oneAtATime ? [questions[index]] : questions;

  return (
    <div id="wd-quiz-preview" className="max-w-3xl">
      {header}
      {oneAtATime && (
        <div className="mb-2 text-sm text-neutral-700">
          Question {index + 1} of {questions.length}
        </div>
      )}
      {shown.map((question) => (
        <QuestionInput
          key={question._id}
          question={question}
          number={questions.indexOf(question) + 1}
          value={answers[question._id]}
          onChange={(value) =>
            setAnswers((prev) => ({ ...prev, [question._id]: value }))
          }
        />
      ))}
      {oneAtATime && (
        <div className="mb-4 flex justify-between">
          <button
            type="button"
            className={ghost}
            disabled={index === 0}
            onClick={() => setIndex(index - 1)}
          >
            Previous
          </button>
          <button
            type="button"
            className={ghost}
            disabled={index === questions.length - 1}
            onClick={() => setIndex(index + 1)}
          >
            Next
          </button>
        </div>
      )}
      <hr className="my-4" />
      <div className="flex justify-end">
        <button type="button" id="wd-preview-submit" className={primary} onClick={submit}>
          Submit Quiz
        </button>
      </div>
    </div>
  );
}
