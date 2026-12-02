"use client";

import { create } from "zustand";
import type { Quiz } from "../courses/[cid]/quizzes/client";

type QuizzesStore = {
  quizzes: Quiz[];
  setQuizzes: (quizzes: Quiz[]) => void;
  deleteQuiz: (quizId: string) => void;
  patchQuiz: (quizId: string, patch: Partial<Quiz>) => void;
};

export const useQuizzesStore = create<QuizzesStore>((set) => ({
  quizzes: [],
  setQuizzes: (quizzes) => set({ quizzes }),
  deleteQuiz: (quizId) =>
    set((state) => ({
      quizzes: state.quizzes.filter((quiz) => quiz._id !== quizId),
    })),
  patchQuiz: (quizId, patch) =>
    set((state) => ({
      quizzes: state.quizzes.map((quiz) =>
        quiz._id === quizId ? { ...quiz, ...patch } : quiz,
      ),
    })),
}));
