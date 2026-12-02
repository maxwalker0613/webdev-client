"use client";

import type { Question } from "./client";

const input =
  "w-full rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm";
const richText =
  "[&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6";

export default function QuestionInput({
  question,
  number,
  value,
  onChange,
}: {
  question: Question;
  number: number;
  value: string | boolean | undefined;
  onChange: (value: string | boolean) => void;
}) {
  return (
    <div className="mb-4 rounded border border-neutral-300">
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
                onChange={() => onChange(choice._id)}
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
                onChange={() => onChange(option)}
              />
              {option ? "True" : "False"}
            </label>
          ))}
        {question.type === "FILL_IN_BLANK" && (
          <input
            className={`${input} max-w-sm`}
            placeholder="Your answer"
            value={typeof value === "string" ? value : ""}
            onChange={(e) => onChange(e.target.value)}
          />
        )}
      </div>
    </div>
  );
}
