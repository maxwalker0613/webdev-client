"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { FaPlus, FaTrash } from "react-icons/fa";
import { useAccountContext } from "../../../../../../account/AccountContext";
import RichTextEditor from "../../../RichTextEditor";
import * as client from "../../../client";
import { isFaculty } from "../../../quizUtils";

type Question = client.Question;
type Editing = { draft: Question; isNew: boolean };

const input =
  "w-full rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm";
const ghost =
  "rounded border border-neutral-300 bg-neutral-100 px-3 py-1.5 text-sm disabled:opacity-50";
const primary =
  "rounded border border-red-600 bg-red-600 px-3 py-1.5 text-sm text-white disabled:opacity-50";
const richText =
  "[&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6";

const TYPE_LABELS: Record<Question["type"], string> = {
  MULTIPLE_CHOICE: "Multiple Choice",
  TRUE_FALSE: "True/False",
  FILL_IN_BLANK: "Fill in the Blank",
};

const newId = () => crypto.randomUUID();

function blankQuestion(): Question {
  const first = newId();
  return {
    _id: newId(),
    type: "MULTIPLE_CHOICE",
    title: "New Question",
    points: 1,
    question: "",
    choices: [
      { _id: first, text: "" },
      { _id: newId(), text: "" },
    ],
    correctChoiceId: first,
    correctBoolean: true,
    possibleAnswers: [""],
  };
}

function QuestionSummary({
  question,
  locked,
  onEdit,
  onDelete,
}: {
  question: Question;
  locked: boolean;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="rounded border border-neutral-300">
      <div className="flex items-center justify-between rounded-t bg-neutral-100 px-3 py-2 text-sm">
        <span className="font-semibold">
          {question.title}
          <span className="ml-2 font-normal text-neutral-600">
            {TYPE_LABELS[question.type]}
          </span>
        </span>
        <span>{question.points} pts</span>
      </div>
      <div className="p-3 text-sm">
        <div
          className={`mb-2 ${richText}`}
          dangerouslySetInnerHTML={{ __html: question.question }}
        />
        {question.type === "MULTIPLE_CHOICE" && (
          <ul className="m-0 list-none p-0">
            {question.choices.map((choice) => (
              <li
                key={choice._id}
                className={
                  choice._id === question.correctChoiceId
                    ? "font-semibold text-green-700"
                    : "text-neutral-700"
                }
              >
                {choice._id === question.correctChoiceId ? "Correct: " : ""}
                {choice.text}
              </li>
            ))}
          </ul>
        )}
        {question.type === "TRUE_FALSE" && (
          <div className="font-semibold text-green-700">
            Correct answer: {question.correctBoolean ? "True" : "False"}
          </div>
        )}
        {question.type === "FILL_IN_BLANK" && (
          <div className="font-semibold text-green-700">
            Accepted answers: {question.possibleAnswers.join(", ")}
          </div>
        )}
        <div className="mt-3 flex gap-2">
          <button type="button" className={ghost} disabled={locked} onClick={onEdit}>
            Edit
          </button>
          <button type="button" className={ghost} disabled={locked} onClick={onDelete}>
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

function QuestionForm({
  draft,
  error,
  onPatch,
  onCancel,
  onUpdate,
}: {
  draft: Question;
  error: string;
  onPatch: (patch: Partial<Question>) => void;
  onCancel: () => void;
  onUpdate: () => void;
}) {
  const [pts, setPts] = useState(String(draft.points));
  const changeType = (type: Question["type"]) => {
    const patch: Partial<Question> = { type };
    if (type === "MULTIPLE_CHOICE" && draft.choices.length < 2) {
      const first = newId();
      patch.choices = [
        { _id: first, text: "" },
        { _id: newId(), text: "" },
      ];
      patch.correctChoiceId = first;
    }
    if (type === "TRUE_FALSE" && draft.correctBoolean === undefined) {
      patch.correctBoolean = true;
    }
    if (type === "FILL_IN_BLANK" && draft.possibleAnswers.length === 0) {
      patch.possibleAnswers = [""];
    }
    onPatch(patch);
  };

  const setChoice = (id: string, text: string) =>
    onPatch({
      choices: draft.choices.map((c) => (c._id === id ? { ...c, text } : c)),
    });
  const addChoice = () =>
    onPatch({ choices: [...draft.choices, { _id: newId(), text: "" }] });
  const removeChoice = (id: string) => {
    const choices = draft.choices.filter((c) => c._id !== id);
    onPatch({
      choices,
      correctChoiceId:
        draft.correctChoiceId === id ? choices[0]?._id : draft.correctChoiceId,
    });
  };

  const setAnswer = (index: number, text: string) =>
    onPatch({
      possibleAnswers: draft.possibleAnswers.map((a, i) =>
        i === index ? text : a,
      ),
    });
  const addAnswer = () =>
    onPatch({ possibleAnswers: [...draft.possibleAnswers, ""] });
  const removeAnswer = (index: number) =>
    onPatch({
      possibleAnswers: draft.possibleAnswers.filter((_, i) => i !== index),
    });

  return (
    <div className="rounded border border-neutral-300 p-3">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <input
          className={`${input} max-w-[220px]`}
          placeholder="Question title"
          value={draft.title}
          onChange={(e) => onPatch({ title: e.target.value })}
        />
        <select
          className={`${input} max-w-[200px]`}
          value={draft.type}
          onChange={(e) => changeType(e.target.value as Question["type"])}
        >
          <option value="MULTIPLE_CHOICE">Multiple Choice</option>
          <option value="TRUE_FALSE">True/False</option>
          <option value="FILL_IN_BLANK">Fill in the Blank</option>
        </select>
        <label className="ml-auto flex items-center gap-2 text-sm">
          pts:
          <input
            type="number"
            min={0}
            className={`${input} w-20`}
            value={pts}
            onChange={(e) => {
              setPts(e.target.value);
              onPatch({ points: Number(e.target.value) || 0 });
            }}
          />
        </label>
      </div>

      <div className="mb-1 text-sm text-neutral-700">Question</div>
      <div className="mb-3">
        <RichTextEditor
          key={draft._id}
          value={draft.question}
          onChange={(html) => onPatch({ question: html })}
        />
      </div>

      <div className="mb-1 text-sm font-semibold">Answers</div>

      {draft.type === "MULTIPLE_CHOICE" && (
        <div>
          {draft.choices.map((choice) => (
            <div key={choice._id} className="mb-2 flex items-center gap-2">
              <input
                type="radio"
                name={`correct-${draft._id}`}
                checked={draft.correctChoiceId === choice._id}
                onChange={() => onPatch({ correctChoiceId: choice._id })}
                aria-label="Mark as correct answer"
              />
              <input
                className={input}
                placeholder="Answer choice"
                value={choice.text}
                onChange={(e) => setChoice(choice._id, e.target.value)}
              />
              <button
                type="button"
                disabled={draft.choices.length <= 2}
                onClick={() => removeChoice(choice._id)}
                aria-label="Remove choice"
                className="text-red-600 disabled:opacity-30"
              >
                <FaTrash />
              </button>
            </div>
          ))}
          <button type="button" className="text-sm text-red-600" onClick={addChoice}>
            + Add Another Answer
          </button>
        </div>
      )}

      {draft.type === "TRUE_FALSE" && (
        <div className="flex gap-6 text-sm">
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name={`tf-${draft._id}`}
              checked={draft.correctBoolean === true}
              onChange={() => onPatch({ correctBoolean: true })}
            />
            True
          </label>
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name={`tf-${draft._id}`}
              checked={draft.correctBoolean === false}
              onChange={() => onPatch({ correctBoolean: false })}
            />
            False
          </label>
        </div>
      )}

      {draft.type === "FILL_IN_BLANK" && (
        <div>
          {draft.possibleAnswers.map((answer, index) => (
            <div key={index} className="mb-2 flex items-center gap-2">
              <span className="w-32 text-right text-sm text-neutral-700">
                Possible Answer
              </span>
              <input
                className={input}
                value={answer}
                onChange={(e) => setAnswer(index, e.target.value)}
              />
              <button
                type="button"
                disabled={draft.possibleAnswers.length <= 1}
                onClick={() => removeAnswer(index)}
                aria-label="Remove answer"
                className="text-red-600 disabled:opacity-30"
              >
                <FaTrash />
              </button>
            </div>
          ))}
          <button type="button" className="text-sm text-red-600" onClick={addAnswer}>
            + Add Another Answer
          </button>
        </div>
      )}

      {error && (
        <p className="mt-3 rounded bg-red-100 px-3 py-2 text-sm text-red-800">
          {error}
        </p>
      )}
      <div className="mt-3 flex gap-2">
        <button type="button" className={ghost} onClick={onCancel}>
          Cancel
        </button>
        <button type="button" className={primary} onClick={onUpdate}>
          Update Question
        </button>
      </div>
    </div>
  );
}

export default function QuizQuestions() {
  const { cid, qid } = useParams();
  const courseId = typeof cid === "string" ? cid : "";
  const quizId = typeof qid === "string" ? qid : "";
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const [questions, setQuestions] = useState<Question[] | null>(null);
  const [editing, setEditing] = useState<Editing | null>(null);
  const [formError, setFormError] = useState("");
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
        setQuestions(quiz.questions ?? []);
      } catch {
        setError("Quiz not found");
      }
    };
    load();
  }, [quizId, currentUser]);

  if (error && !questions) {
    return <p className="rounded bg-red-100 px-3 py-2 text-red-800">{error}</p>;
  }
  if (!questions) return null;

  const total = questions.reduce((sum, q) => sum + (Number(q.points) || 0), 0);

  const patchDraft = (patch: Partial<Question>) =>
    setEditing((prev) =>
      prev ? { ...prev, draft: { ...prev.draft, ...patch } } : prev,
    );

  const startNew = () => {
    setFormError("");
    setEditing({ draft: blankQuestion(), isNew: true });
  };

  const startEdit = (question: Question) => {
    setFormError("");
    setEditing({ draft: structuredClone(question), isNew: false });
  };

  const commit = () => {
    if (!editing) return;
    const draft: Question = {
      ...editing.draft,
      title: editing.draft.title.trim() || "Question",
      points: Math.max(0, Number(editing.draft.points) || 0),
    };
    if (draft.type === "MULTIPLE_CHOICE") {
      const choices = draft.choices.filter((c) => c.text.trim());
      if (choices.length < 2) {
        setFormError("Add at least two answer choices");
        return;
      }
      if (!choices.some((c) => c._id === draft.correctChoiceId)) {
        setFormError("Select the correct answer");
        return;
      }
      draft.choices = choices;
    }
    if (draft.type === "FILL_IN_BLANK") {
      const answers = draft.possibleAnswers.map((a) => a.trim()).filter(Boolean);
      if (answers.length === 0) {
        setFormError("Add at least one possible answer");
        return;
      }
      draft.possibleAnswers = answers;
    }
    setQuestions(
      editing.isNew
        ? [...questions, draft]
        : questions.map((q) => (q._id === draft._id ? draft : q)),
    );
    setEditing(null);
    setFormError("");
  };

  const cancelEdit = () => {
    setEditing(null);
    setFormError("");
  };

  const save = async () => {
    try {
      await client.updateQuiz(quizId, { questions });
      router.push(`/courses/${courseId}/quizzes/${quizId}`);
    } catch {
      setError("Unable to save the questions");
    }
  };

  const form = editing && (
    <QuestionForm
      draft={editing.draft}
      error={formError}
      onPatch={patchDraft}
      onCancel={cancelEdit}
      onUpdate={commit}
    />
  );

  return (
    <div id="wd-quiz-questions">
      <div className="mb-4 text-right text-sm text-neutral-700">
        Points {total}
      </div>
      {error && (
        <p className="mb-4 rounded bg-red-100 px-3 py-2 text-red-800">{error}</p>
      )}
      {questions.length === 0 && !editing && (
        <p className="mb-4 text-neutral-600">
          No questions yet. Click New Question to add one.
        </p>
      )}
      <ul className="m-0 list-none p-0">
        {questions.map((question) => (
          <li key={question._id} className="mb-3">
            {editing && !editing.isNew && editing.draft._id === question._id ? (
              form
            ) : (
              <QuestionSummary
                question={question}
                locked={editing !== null}
                onEdit={() => startEdit(question)}
                onDelete={() =>
                  setQuestions(questions.filter((q) => q._id !== question._id))
                }
              />
            )}
          </li>
        ))}
        {editing?.isNew && <li className="mb-3">{form}</li>}
      </ul>

      <div className="my-4 flex justify-center">
        <button
          type="button"
          id="wd-new-question"
          className={`${ghost} inline-flex items-center gap-1`}
          disabled={editing !== null}
          onClick={startNew}
        >
          <FaPlus /> New Question
        </button>
      </div>

      <hr className="my-4" />
      <div className="flex items-center justify-end gap-2">
        {editing && (
          <span className="mr-2 text-sm text-neutral-600">
            Finish the open question to enable Save.
          </span>
        )}
        <button
          type="button"
          id="wd-questions-cancel"
          className={ghost}
          onClick={() => router.push(`/courses/${courseId}/quizzes`)}
        >
          Cancel
        </button>
        <button
          type="button"
          id="wd-questions-save"
          className={primary}
          disabled={editing !== null}
          onClick={save}
        >
          Save
        </button>
      </div>
    </div>
  );
}
