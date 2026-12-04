type StudyTable = "lesson_studies" | "course_study_orders";

export async function optionalStudy<T>(table: StudyTable, read: Promise<T>) {
  try {
    return await read;
  } catch (cause) {
    if (cause instanceof Error) {
      const missing = /no such table: (?:main\.)?(\w+)/iu.exec(cause.message)?.[1];

      if (missing === table) {
        return null;
      }
    }

    throw cause;
  }
}
