import axios from "axios";

const axiosWithCredentials = axios.create({ withCredentials: true });
const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const COURSES_API = `${HTTP_SERVER}/api/courses`;
const QUIZZES_API = `${HTTP_SERVER}/api/quizzes`;

export type Choice = { _id: string; text: string };

export type Question = {
  _id: string;
  type: "MULTIPLE_CHOICE" | "TRUE_FALSE" | "FILL_IN_BLANK";
  title: string;
  points: number;
  question: string;
  choices: Choice[];
  correctChoiceId?: string;
  correctBoolean?: boolean;
  possibleAnswers: string[];
};

export type Quiz = {
  _id: string;
  course: string;
  title: string;
  description?: string;
  quizType: string;
  assignmentGroup: string;
  shuffleAnswers: boolean;
  timeLimit: number;
  multipleAttempts: boolean;
  howManyAttempts: number;
  showCorrectAnswers: string;
  accessCode?: string;
  hasAccessCode?: boolean;
  oneQuestionAtATime: boolean;
  webcamRequired: boolean;
  lockQuestionsAfterAnswering: boolean;
  dueDate?: string;
  availableDate?: string;
  untilDate?: string;
  published: boolean;
  points: number;
  questions?: Question[];
  questionCount?: number;
  lastScore?: number | null;
  attemptsUsed?: number;
};

export const findQuizzesForCourse = async (courseId: string) => {
  const { data } = await axiosWithCredentials.get(`${COURSES_API}/${courseId}/quizzes`);
  return data as Quiz[];
};
export const findQuizById = async (quizId: string) => {
  const { data } = await axiosWithCredentials.get(`${QUIZZES_API}/${quizId}`);
  return data as Quiz;
};
export const createQuizForCourse = async (courseId: string, quiz: Partial<Quiz> = {}) => {
  const { data } = await axiosWithCredentials.post(`${COURSES_API}/${courseId}/quizzes`, quiz);
  return data as Quiz;
};
export const updateQuiz = async (quizId: string, updates: Partial<Quiz>) => {
  const { data } = await axiosWithCredentials.put(`${QUIZZES_API}/${quizId}`, updates);
  return data as Quiz;
};
export const deleteQuiz = async (quizId: string) => {
  const { data } = await axiosWithCredentials.delete(`${QUIZZES_API}/${quizId}`);
  return data;
};

export type AttemptAnswer = {
  questionId: string;
  answer: unknown;
  correct: boolean;
  pointsEarned: number;
};

export type Attempt = {
  _id: string;
  quiz: string;
  user: string;
  attemptNumber: number;
  answers: AttemptAnswer[];
  score: number;
  startedAt: string;
  submittedAt: string;
};

export type Results = {
  attempt: Attempt | null;
  attemptsUsed: number;
  attemptsAllowed: number;
  questions: Question[];
};

export const findResults = async (quizId: string) => {
  const { data } = await axiosWithCredentials.get(`${QUIZZES_API}/${quizId}/results`);
  return data as Results;
};

export type StartedQuiz = { attemptNumber: number; questions: Question[] };

export const startQuiz = async (quizId: string, accessCode: string) => {
  const { data } = await axiosWithCredentials.post(`${QUIZZES_API}/${quizId}/start`, { accessCode });
  return data as StartedQuiz;
};
export const submitAttempt = async (
  quizId: string,
  payload: {
    answers: { questionId: string; answer: unknown }[];
    accessCode: string;
    startedAt: string;
  },
) => {
  const { data } = await axiosWithCredentials.post(`${QUIZZES_API}/${quizId}/attempts`, payload);
  return data as Attempt;
};

export type PreviewResult = {
  answers: AttemptAnswer[];
  score: number;
  questions: Question[];
};

export const previewQuiz = async (
  quizId: string,
  answers: { questionId: string; answer: unknown }[],
) => {
  const { data } = await axiosWithCredentials.post(`${QUIZZES_API}/${quizId}/preview`, { answers });
  return data as PreviewResult;
};
