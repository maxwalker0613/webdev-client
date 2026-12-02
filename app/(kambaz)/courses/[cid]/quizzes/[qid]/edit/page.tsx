"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAccountContext } from "../../../../../account/AccountContext";
import RichTextEditor from "../../RichTextEditor";
import * as client from "../../client";
import { fromInputValue, isFaculty, toInputValue } from "../../quizUtils";

const input =
  "w-full rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm";
const row = "mb-4 md:grid md:grid-cols-[200px_1fr] md:gap-4";
const rowLabel =
  "mb-1 block text-sm text-neutral-700 md:mb-0 md:pt-2 md:text-right";

type Form = {
  title: string;
  description: string;
  quizType: string;
  assignmentGroup: string;
  shuffleAnswers: boolean;
  timeLimit: string;
  multipleAttempts: boolean;
  howManyAttempts: string;
  showCorrectAnswers: string;
  accessCode: string;
  oneQuestionAtATime: boolean;
  webcamRequired: boolean;
  lockQuestionsAfterAnswering: boolean;
  dueDate: string;
  availableDate: string;
  untilDate: string;
};

function Field({ label, id, children }: { label: string; id: string; children: React.ReactNode }) {
  return (
    <div className={row}>
      <label htmlFor={id} className={rowLabel}>
        {label}
      </label>
      <div>{children}</div>
    </div>
  );
}

function YesNo({ id, value, onChange }: { id: string; value: boolean; onChange: (value: boolean) => void }) {
  return (
    <select id={id} className={input} value={value ? "YES" : "NO"} onChange={(e) => onChange(e.target.value === "YES")}>
      <option value="YES">Yes</option>
      <option value="NO">No</option>
    </select>
  );
}

export default function QuizDetailsEditor() {
  const { cid, qid } = useParams();
  const courseId = typeof cid === "string" ? cid : "";
  const quizId = typeof qid === "string" ? qid : "";
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const [form, setForm] = useState<Form | null>(null);
  const [meta, setMeta] = useState({ points: 0, published: false });
  const [error, setError] = useState("");

  useEffect(() => {
    if (currentUser && !isFaculty(currentUser)) {
      router.replace(`/courses/${courseId}/quizzes/${quizId}`);
    }
  }, [currentUser, courseId, quizId, router]);

  useEffect(() => {
    if (!quizId || !isFaculty(currentUser)) return;
    const load = async () => {
      try {
        const quiz = await client.findQuizById(quizId);
        setMeta({ points: quiz.points, published: quiz.published });
        setForm({
          title: quiz.title ?? "",
          description: quiz.description ?? "",
          quizType: quiz.quizType,
          assignmentGroup: quiz.assignmentGroup,
          shuffleAnswers: quiz.shuffleAnswers,
          timeLimit: String(quiz.timeLimit),
          multipleAttempts: quiz.multipleAttempts,
          howManyAttempts: String(quiz.howManyAttempts),
          showCorrectAnswers: quiz.showCorrectAnswers,
          accessCode: quiz.accessCode ?? "",
          oneQuestionAtATime: quiz.oneQuestionAtATime,
          webcamRequired: quiz.webcamRequired,
          lockQuestionsAfterAnswering: quiz.lockQuestionsAfterAnswering,
          dueDate: toInputValue(quiz.dueDate),
          availableDate: toInputValue(quiz.availableDate),
          untilDate: toInputValue(quiz.untilDate),
        });
      } catch {
        setError("Quiz not found");
      }
    };
    load();
  }, [quizId, currentUser]);

  if (error) {
    return <p className="rounded bg-red-100 px-3 py-2 text-red-800">{error}</p>;
  }
  if (!form) return null;

  const update = (patch: Partial<Form>) => setForm({ ...form, ...patch });

  const save = async (publish: boolean) => {
    if (form.availableDate && form.untilDate && form.untilDate < form.availableDate) {
      setError("The until date must be after the available date");
      return;
    }
    const payload: Partial<client.Quiz> = {
      title: form.title.trim() || "Unnamed Quiz",
      description: form.description,
      quizType: form.quizType,
      assignmentGroup: form.assignmentGroup,
      shuffleAnswers: form.shuffleAnswers,
      timeLimit: Math.max(1, Number(form.timeLimit) || 20),
      multipleAttempts: form.multipleAttempts,
      howManyAttempts: form.multipleAttempts
        ? Math.max(1, Number(form.howManyAttempts) || 1)
        : 1,
      showCorrectAnswers: form.showCorrectAnswers,
      accessCode: form.accessCode.trim(),
      oneQuestionAtATime: form.oneQuestionAtATime,
      webcamRequired: form.webcamRequired,
      lockQuestionsAfterAnswering: form.lockQuestionsAfterAnswering,
      dueDate: fromInputValue(form.dueDate),
      availableDate: fromInputValue(form.availableDate),
      untilDate: fromInputValue(form.untilDate),
    };
    if (publish) payload.published = true;
    try {
      await client.updateQuiz(quizId, payload);
      router.push(
        publish
          ? `/courses/${courseId}/quizzes`
          : `/courses/${courseId}/quizzes/${quizId}`,
      );
    } catch {
      setError("Unable to save the quiz");
    }
  };

  return (
    <div>
      <div className="mb-4 flex justify-end gap-4 text-sm text-neutral-700">
        <span>Points {meta.points}</span>
        <span>{meta.published ? "Published" : "Not Published"}</span>
      </div>
      {error && (
        <p className="mb-4 rounded bg-red-100 px-3 py-2 text-red-800">{error}</p>
      )}

      <input
        id="wd-quiz-title"
        value={form.title}
        onChange={(e) => update({ title: e.target.value })}
        placeholder="Quiz title"
        className={`${input} mb-4`}
      />
      <div className="mb-1 text-sm text-neutral-700">Quiz Instructions</div>
      <div className="mb-4">
        <RichTextEditor value={form.description} onChange={(html) => update({ description: html })} />
      </div>

      <Field label="Quiz Type" id="wd-quiz-type">
        <select id="wd-quiz-type" className={input} value={form.quizType} onChange={(e) => update({ quizType: e.target.value })}>
          <option value="GRADED_QUIZ">Graded Quiz</option>
          <option value="PRACTICE_QUIZ">Practice Quiz</option>
          <option value="GRADED_SURVEY">Graded Survey</option>
          <option value="UNGRADED_SURVEY">Ungraded Survey</option>
        </select>
      </Field>
      <Field label="Assignment Group" id="wd-quiz-group">
        <select id="wd-quiz-group" className={input} value={form.assignmentGroup} onChange={(e) => update({ assignmentGroup: e.target.value })}>
          <option value="QUIZZES">Quizzes</option>
          <option value="EXAMS">Exams</option>
          <option value="ASSIGNMENTS">Assignments</option>
          <option value="PROJECT">Project</option>
        </select>
      </Field>
      <Field label="Shuffle Answers" id="wd-quiz-shuffle">
        <YesNo id="wd-quiz-shuffle" value={form.shuffleAnswers} onChange={(v) => update({ shuffleAnswers: v })} />
      </Field>
      <Field label="Time Limit (Minutes)" id="wd-quiz-time">
        <input id="wd-quiz-time" type="number" min={1} className={input} value={form.timeLimit} onChange={(e) => update({ timeLimit: e.target.value })} />
      </Field>
      <Field label="Multiple Attempts" id="wd-quiz-multiple">
        <YesNo id="wd-quiz-multiple" value={form.multipleAttempts} onChange={(v) => update({ multipleAttempts: v })} />
      </Field>
      {form.multipleAttempts && (
        <Field label="How Many Attempts" id="wd-quiz-attempts">
          <input id="wd-quiz-attempts" type="number" min={1} className={input} value={form.howManyAttempts} onChange={(e) => update({ howManyAttempts: e.target.value })} />
        </Field>
      )}
      <Field label="Show Correct Answers" id="wd-quiz-show">
        <select id="wd-quiz-show" className={input} value={form.showCorrectAnswers} onChange={(e) => update({ showCorrectAnswers: e.target.value })}>
          <option value="IMMEDIATELY">Immediately</option>
          <option value="NEVER">Never</option>
        </select>
      </Field>
      <Field label="Access Code" id="wd-quiz-code">
        <input id="wd-quiz-code" className={input} value={form.accessCode} onChange={(e) => update({ accessCode: e.target.value })} />
      </Field>
      <Field label="One Question at a Time" id="wd-quiz-one">
        <YesNo id="wd-quiz-one" value={form.oneQuestionAtATime} onChange={(v) => update({ oneQuestionAtATime: v })} />
      </Field>
      <Field label="Webcam Required" id="wd-quiz-webcam">
        <YesNo id="wd-quiz-webcam" value={form.webcamRequired} onChange={(v) => update({ webcamRequired: v })} />
      </Field>
      <Field label="Lock Questions After Answering" id="wd-quiz-lock">
        <YesNo id="wd-quiz-lock" value={form.lockQuestionsAfterAnswering} onChange={(v) => update({ lockQuestionsAfterAnswering: v })} />
      </Field>
      <Field label="Due" id="wd-quiz-due">
        <input id="wd-quiz-due" type="datetime-local" className={input} value={form.dueDate} onChange={(e) => update({ dueDate: e.target.value })} />
      </Field>
      <Field label="Available from" id="wd-quiz-available">
        <input id="wd-quiz-available" type="datetime-local" className={input} value={form.availableDate} onChange={(e) => update({ availableDate: e.target.value })} />
      </Field>
      <Field label="Until" id="wd-quiz-until">
        <input id="wd-quiz-until" type="datetime-local" className={input} value={form.untilDate} onChange={(e) => update({ untilDate: e.target.value })} />
      </Field>

      <hr className="my-4" />
      <div className="flex justify-end gap-2">
        <button type="button" id="wd-quiz-cancel" onClick={() => router.push(`/courses/${courseId}/quizzes`)} className="rounded border border-neutral-300 bg-neutral-100 px-4 py-1.5 text-sm">
          Cancel
        </button>
        <button type="button" id="wd-quiz-save" onClick={() => save(false)} className="rounded border border-neutral-300 bg-white px-4 py-1.5 text-sm">
          Save
        </button>
        <button type="button" id="wd-quiz-save-publish" onClick={() => save(true)} className="rounded border border-red-600 bg-red-600 px-4 py-1.5 text-sm text-white">
          Save and Publish
        </button>
      </div>
    </div>
  );
}
