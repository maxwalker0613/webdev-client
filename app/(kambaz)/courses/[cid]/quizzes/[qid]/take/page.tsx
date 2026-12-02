"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useAccountContext } from "../../../../../account/AccountContext";
import * as client from "../../client";
import { isFaculty } from "../../quizUtils";

type Answers = Record<string, string | boolean>;
type Phase = "loading" | "code" | "running" | "done" | "blocked";

const input =
  "w-full rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm";
const ghost =
  "rounded border border-neutral-300 bg-neutral-100 px-4 py-1.5 text-sm disabled:opacity-50";
const primary =
  "rounded border border-red-600 bg-red-600 px-4 py-1.5 text-sm text-white disabled:opacity-50";
const richText =
  "[&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6";

const shuffle = <T,>(items: T[]) => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

const clock = (seconds: number) =>
  `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

const errorMessage = (error: unknown, fallback: string) =>
  (error as { response?: { data?: { message?: string } } }).response?.data
    ?.message ?? fallback;

export default function TakeQuiz() {
  const { cid, qid } = useParams();
  const courseId = typeof cid === "string" ? cid : "";
  const quizId = typeof qid === "string" ? qid : "";
  const base = `/courses/${courseId}/quizzes/${quizId}`;
  const router = useRouter();
  const { currentUser } = useAccountContext();

  const [quiz, setQuiz] = useState<client.Quiz | null>(null);
  const [phase, setPhase] = useState<Phase>("loading");
  const [questions, setQuestions] = useState<client.Question[]>([]);
  const [attemptNumber, setAttemptNumber] = useState(1);
  const [answers, setAnswers] = useState<Answers>({});
  const [index, setIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [accessCode, setAccessCode] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<client.Attempt | null>(null);
  const startedAt = useRef("");
  const deadline = useRef(0);
  const answersRef = useRef<Answers>({});
  const submittedRef = useRef(false);

  const begin = useCallback(
    async (loaded: client.Quiz, code: string) => {
      try {
        const started = await client.startQuiz(quizId, code);
        const prepared = loaded.shuffleAnswers
          ? started.questions.map((q) =>
              q.type === "MULTIPLE_CHOICE"
                ? { ...q, choices: shuffle(q.choices) }
                : q,
            )
          : started.questions;
        const now = Date.now();
        startedAt.current = new Date(now).toISOString();
        deadline.current = now + loaded.timeLimit * 60000;
        setQuestions(prepared);
        setAttemptNumber(started.attemptNumber);
        setSecondsLeft(loaded.timeLimit * 60);
        setMessage("");
        setPhase("running");
      } catch (error) {
        const text = errorMessage(error, "Unable to start the quiz");
        setMessage(text);
        setPhase(text.toLowerCase().includes("access code") ? "code" : "blocked");
      }
    },
    [quizId],
  );

  useEffect(() => {
    if (!currentUser) return;
    if (isFaculty(currentUser)) {
      router.replace(`${base}/preview`);
      return;
    }
    const load = async () => {
      try {
        const loaded = await client.findQuizById(quizId);
        setQuiz(loaded);
        if (loaded.hasAccessCode) setPhase("code");
        else await begin(loaded, "");
      } catch {
        setMessage("Quiz not found");
        setPhase("blocked");
      }
    };
    load();
  }, [currentUser, quizId, base, router, begin]);

  const submit = useCallback(async () => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    setSubmitting(true);
    try {
      const attempt = await client.submitAttempt(quizId, {
        answers: questions.map((q) => ({
          questionId: q._id,
          answer: answersRef.current[q._id],
        })),
        accessCode,
        startedAt: startedAt.current,
      });
      setResult(attempt);
      setPhase("done");
    } catch (error) {
      submittedRef.current = false;
      setMessage(errorMessage(error, "Unable to submit the quiz"));
    } finally {
      setSubmitting(false);
    }
  }, [questions, quizId, accessCode]);

  useEffect(() => {
    if (phase !== "running") return;
    const id = setInterval(() => {
      const left = Math.max(
        0,
        Math.ceil((deadline.current - Date.now()) / 1000),
      );
      setSecondsLeft(left);
      if (left === 0) submit();
    }, 1000);
    return () => clearInterval(id);
  }, [phase, submit]);

  const setAnswer = (questionId: string, value: string | boolean) => {
    const next = { ...answersRef.current, [questionId]: value };
    answersRef.current = next;
    setAnswers(next);
  };

  if (phase === "loading" || !quiz) {
    return phase === "blocked" ? (
      <p className="rounded bg-red-100 px-3 py-2 text-red-800">{message}</p>
    ) : null;
  }

  if (phase === "blocked") {
    return (
      <div className="max-w-xl">
        <p className="mb-4 rounded bg-red-100 px-3 py-2 text-red-800">{message}</p>
        <Link href={base} className={`${ghost} no-underline text-neutral-900`}>
          Back to quiz
        </Link>
      </div>
    );
  }

  if (phase === "code") {
    return (
      <div id="wd-quiz-access" className="max-w-sm">
        <h2 className="mb-3 text-xl font-semibold">{quiz.title}</h2>
        <p className="mb-2 text-sm text-neutral-700">
          Enter the access code to start this quiz.
        </p>
        {message && (
          <p className="mb-2 rounded bg-red-100 px-3 py-2 text-sm text-red-800">
            {message}
          </p>
        )}
        <input
          id="wd-quiz-access-code"
          className={`${input} mb-2`}
          value={accessCode}
          onChange={(e) => setAccessCode(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") begin(quiz, accessCode);
          }}
        />
        <div className="flex gap-2">
          <Link href={base} className={`${ghost} text-neutral-900 no-underline`}>
            Cancel
          </Link>
          <button type="button" className={primary} onClick={() => begin(quiz, accessCode)}>
            Start
          </button>
        </div>
      </div>
    );
  }

  if (phase === "done" && result) {
    return (
      <div id="wd-quiz-submitted" className="max-w-xl">
        <h2 className="mb-3 text-xl font-semibold">{quiz.title}</h2>
        <p className="mb-1 text-sm text-neutral-700">Quiz submitted.</p>
        <p className="mb-4 text-lg font-semibold">
          Score: {result.score} / {quiz.points}
        </p>
        <Link href={base} className={`${primary} no-underline`}>
          Back to quiz
        </Link>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="max-w-xl">
        <p className="mb-4 text-neutral-600">This quiz has no questions yet.</p>
        <Link href={base} className={`${ghost} text-neutral-900 no-underline`}>
          Back to quiz
        </Link>
      </div>
    );
  }

  const allowed = quiz.multipleAttempts ? quiz.howManyAttempts : 1;
  const oneAtATime = quiz.oneQuestionAtATime;
  const locked = oneAtATime && quiz.lockQuestionsAfterAnswering;
  const shown = oneAtATime ? [questions[index]] : questions;
  const unanswered = questions.filter((q) => {
    const value = answers[q._id];
    return value === undefined || value === "";
  }).length;

  const onSubmitClick = () => {
    if (
      unanswered > 0 &&
      !window.confirm(`You have ${unanswered} unanswered question(s). Submit anyway?`)
    ) {
      return;
    }
    submit();
  };

  const renderQuestion = (question: client.Question, number: number) => {
    const value = answers[question._id];
    return (
      <div key={question._id} className="mb-4 rounded border border-neutral-300">
        <div className="flex items-center justify-between rounded-t bg-neutral-100 px-3 py-2 text-sm font-semibold">
          <span>Question {number}</span>
          <span>{question.points} pts</span>
        </div>
        <div className="p-3 text-sm">
          <div
            className={`mb-3 ${richText}`}
            dangerouslySetInnerHTML={{ __html: question.question }}
          />
          {question.type === "MULTIPLE_CHOICE" &&
            question.choices.map((choice) => (
              <label key={choice._id} className="mb-2 flex items-center gap-2">
                <input
                  type="radio"
                  name={`q-${question._id}`}
                  checked={value === choice._id}
                  onChange={() => setAnswer(question._id, choice._id)}
                />
                {choice.text}
              </label>
            ))}
          {question.type === "TRUE_FALSE" &&
            [true, false].map((option) => (
              <label key={String(option)} className="mb-2 flex items-center gap-2">
                <input
                  type="radio"
                  name={`q-${question._id}`}
                  checked={value === option}
                  onChange={() => setAnswer(question._id, option)}
                />
                {option ? "True" : "False"}
              </label>
            ))}
          {question.type === "FILL_IN_BLANK" && (
            <input
              className={`${input} max-w-sm`}
              placeholder="Your answer"
              value={typeof value === "string" ? value : ""}
              onChange={(e) => setAnswer(question._id, e.target.value)}
            />
          )}
        </div>
      </div>
    );
  };

  return (
    <div id="wd-quiz-take" className="max-w-3xl">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-semibold">{quiz.title}</h2>
          <div className="text-sm text-neutral-600">
            Attempt {attemptNumber} of {allowed}
          </div>
        </div>
        <div
          id="wd-quiz-timer"
          className={`rounded border px-3 py-1 text-sm font-semibold ${
            secondsLeft <= 60
              ? "border-red-600 text-red-600"
              : "border-neutral-300 text-neutral-800"
          }`}
        >
          Time left {clock(secondsLeft)}
        </div>
      </div>

      {message && (
        <p className="mb-4 rounded bg-red-100 px-3 py-2 text-sm text-red-800">
          {message}
        </p>
      )}

      {oneAtATime && (
        <div className="mb-2 text-sm text-neutral-700">
          Question {index + 1} of {questions.length}
          {locked && " (you cannot return to a question after moving on)"}
        </div>
      )}
      {shown.map((question) =>
        renderQuestion(question, questions.indexOf(question) + 1),
      )}

      {oneAtATime && (
        <div className="mb-4 flex justify-between">
          {locked ? (
            <span />
          ) : (
            <button
              type="button"
              className={ghost}
              disabled={index === 0}
              onClick={() => setIndex(index - 1)}
            >
              Previous
            </button>
          )}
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
        <button
          type="button"
          id="wd-quiz-submit"
          className={primary}
          disabled={submitting}
          onClick={onSubmitClick}
        >
          {submitting ? "Submitting..." : "Submit Quiz"}
        </button>
      </div>
    </div>
  );
}
