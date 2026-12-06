export function studentId() {
  return typeof document === "undefined"
    ? undefined
    : document.documentElement.dataset.student;
}

export function scoped(key: string) {
  const id = studentId();

  return id ? `${key}:student:${id}` : key;
}
