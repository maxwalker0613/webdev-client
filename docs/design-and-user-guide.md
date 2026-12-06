# Kambaz Quizzes: design and user guide

## 1. Goals

Add a Quizzes section to Kambaz. Faculty build and preview quizzes. Students take quizzes and review their last attempt. Stack: Next.js and Zustand on the client, Express and Mongoose on the server, MongoDB Atlas for storage.

## 2. Architecture

Browser (Next.js on Vercel) calls a REST API (Express on Render), which uses Mongoose to read and write MongoDB Atlas. Sessions use express-session with a cross site cookie. The client keeps the quiz list in a Zustand store and calls the API through axios with credentials.

## 3. Data model

* quizzes: one document per quiz with its settings, dates, published flag, points, and an embedded array of questions. A quiz is always read and edited as a whole, so one fetch returns everything the editor and the preview need.
* attempts: one document per student per submission, with the answers, per question correctness, score, and timestamps. A unique index on quiz, user, and attempt number keeps attempts separate for each student.
* Question types: multiple choice (choices and one correct choice id), true/false (correct boolean), fill in the blank (list of accepted answers, compared without case).

## 4. Key design decisions

* Grading happens on the server. The client sends only the answers.
* Students receive questions without correct answers. Correct answers are returned only with a student's own last attempt, and only when Show Correct Answers allows it.
* Roles are checked on the server for creating, editing, deleting, and previewing quizzes.
* Points is recomputed in the DAO as the sum of the question points.
* Dates are stored as ISO strings in UTC and shown in local time.
* Availability: Not available until the Available date, Available until the Until date, then Closed.
* A student can start a quiz only while it is available, with the correct access code, and with attempts remaining.

## 5. User guide

Faculty
1. Sign in as Faculty and open a course, then Quizzes.
2. Click + Quiz, fill in Details, open the Questions tab, add questions, and click Save.
3. Use Save and Publish, or the publish icon in the list, to make the quiz visible to students.
4. Use Preview on the Details page to try the quiz. Preview answers are not stored.

Student
1. Sign in as Student, enroll in a course from the Enrollments page, and open Quizzes.
2. Open a published quiz and click Start Quiz. Enter the access code if one is set.
3. Submit before the timer ends. View the last attempt from the quiz page or the list.

## 6. Limitations

* The countdown runs in the browser and the server does not check elapsed time.
* Quiz descriptions and questions are rendered as HTML written by Faculty without sanitizing.
* The free Render service sleeps when idle, so the first request can take a while.
* This project shares one Atlas cluster with Assignment 6.
* Copying a quiz to another course is not implemented.
* Deleting a course does not delete its quizzes and attempts.
