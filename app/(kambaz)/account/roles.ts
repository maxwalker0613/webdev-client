export const isFaculty = (user?: { role?: string } | null) =>
  user?.role === "FACULTY" || user?.role === "ADMIN";
