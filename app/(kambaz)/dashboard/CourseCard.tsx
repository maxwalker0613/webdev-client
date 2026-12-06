"use client";

import Link from "next/link";
import Image from "next/image";
import type { Course } from "../store/coursesStore";

export default function CourseCard({
  course,
  onEdit,
  onDelete,
  enrollment,
  canEdit,
}: {
  course: Course;
  onEdit: () => void;
  onDelete: () => void;
  enrollment?: { label: "Enroll" | "Unenroll"; onClick: () => void };
  canEdit: boolean;
}) {
  return (
    <div className="wd-dashboard-course w-[300px] max-w-full overflow-hidden rounded border border-neutral-300 bg-white">
      <Link
        href={`/courses/${course._id}/home`}
        className="wd-dashboard-course-link block text-neutral-900 no-underline"
      >
        <Image
          src={course.image}
          width={300}
          height={160}
          alt={course.name}
          className="h-40 w-full object-cover"
        />
        <div className="p-4">
          <h5 className="wd-dashboard-course-title m-0 mb-2 truncate text-lg font-semibold">
            {course.name}
          </h5>
          <p className="wd-dashboard-course-description m-0 mb-3 h-[100px] overflow-hidden text-sm">
            {course.description}
          </p>
          <button
            type="button"
            className="inline-flex items-center justify-center rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
          >
            Go
          </button>
          {canEdit && (
            <>
          <button
            type="button"
            id="wd-edit-course-click"
            className="ms-2 inline-flex items-center justify-center rounded bg-yellow-400 px-3 py-1.5 text-sm font-medium"
            onClick={(event) => {
              event.preventDefault();
              onEdit();
            }}
          >
            Edit
          </button>
          <button
            type="button"
            id="wd-delete-course-click"
            className="ms-2 inline-flex items-center justify-center rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
            onClick={(event) => {
              event.preventDefault();
              onDelete();
            }}
          >
            Delete
          </button>
            </>
          )}
          {enrollment && (
            <button
              type="button"
              id={`wd-${enrollment.label.toLowerCase()}-course-click`}
              className={`ms-2 inline-flex items-center justify-center rounded px-3 py-1.5 text-sm font-medium text-white ${
                enrollment.label === "Enroll"
                  ? "bg-green-600"
                  : "bg-neutral-600"
              }`}
              onClick={(event) => {
                event.preventDefault();
                enrollment.onClick();
              }}
            >
              {enrollment.label}
            </button>
          )}
        </div>
      </Link>
    </div>
  );
}
