# Kambaz Quizzes (client)

Final project for CS 5610 Web Development, Fall 2026. Author: Yuxin Li, Section 09 (individual project).

* Landing page: https://webdev-client-git-project-max02181420-8750s-projects.vercel.app/project
* API: https://webdev-server-project-7yvu.onrender.com
* Server repository: https://github.com/maxwalker0613/webdev-server/tree/project
* Design and user guide: docs/design-and-user-guide.md

## Stack

Next.js 16 (App Router), React 19, Tailwind CSS 4, Zustand, axios, Tiptap.

## Features

* Sign up as Faculty or Student, sign in, profile.
* Dashboard and enrollment per user.
* Quizzes list with publish toggle, context menu (Edit, Delete, Publish, Sort), availability, due date, points, question count, and the student's last score.
* Quiz Details and Details Editor with a rich text description.
* Questions Editor with multiple choice, true/false, and fill in the blank questions.
* Faculty preview, and student quiz taking with access code, time limit, attempts, one question at a time, and a results page for the last attempt.

## Run locally

1. npm install
2. Create .env.local with NEXT_PUBLIC_HTTP_SERVER=http://localhost:4000
3. npm run dev

## Test accounts

* Faculty: nick_fury / fury123
* Student: iron_man / stark123
