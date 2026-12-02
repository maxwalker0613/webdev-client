import type { Quiz } from "./client";

export type SortKey = "name" | "due" | "available";

export const isFaculty = (user?: { role?: string } | null) =>
  user?.role === "FACULTY" || user?.role === "ADMIN";

export function formatDate(value?: string) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const day = date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const time = date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  return `${day} at ${time}`;
}

export function availabilityOf(quiz: Quiz, now = new Date()) {
  if (quiz.availableDate && now < new Date(quiz.availableDate)) {
    return `Not available until ${formatDate(quiz.availableDate)}`;
  }
  if (quiz.untilDate && now > new Date(quiz.untilDate)) return "Closed";
  return "Available";
}

const timeOf = (value?: string) => {
  const parsed = value ? Date.parse(value) : NaN;
  return Number.isNaN(parsed) ? Number.MAX_SAFE_INTEGER : parsed;
};

export function sortQuizzes(quizzes: Quiz[], key: SortKey) {
  return [...quizzes].sort((a, b) => {
    if (key === "name") return a.title.localeCompare(b.title);
    if (key === "due") return timeOf(a.dueDate) - timeOf(b.dueDate);
    return timeOf(a.availableDate) - timeOf(b.availableDate);
  });
}

export function toInputValue(iso?: string) {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export const fromInputValue = (local: string) =>
  local ? new Date(local).toISOString() : "";

export const shuffle = <T,>(items: T[]) => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};
