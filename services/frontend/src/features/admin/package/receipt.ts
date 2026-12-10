export interface CreatedCourse {
  id: string;
  title: string;
}

export interface Receipt {
  imported: Record<string, number>;
  createdAreas: string[];
  createdCourses: CreatedCourse[];
  createdModules: string[];
  draftLessons: number;
}

export type Volume = Partial<Receipt>;

export const emptyReceipt: Receipt = {
  imported: {},
  createdAreas: [],
  createdCourses: [],
  createdModules: [],
  draftLessons: 0,
};

export function merge(receipt: Receipt, volume: Volume): Receipt {
  const imported = { ...receipt.imported };
  const courses = new Map(receipt.createdCourses.map((course) => [course.id, course]));

  for (const [key, total] of Object.entries(volume.imported ?? {})) {
    imported[key] = (imported[key] ?? 0) + (Number(total) || 0);
  }

  for (const course of volume.createdCourses ?? []) {
    courses.set(course.id, course);
  }

  return {
    imported,
    createdAreas: unique(receipt.createdAreas, volume.createdAreas),
    createdCourses: [...courses.values()],
    createdModules: unique(receipt.createdModules, volume.createdModules),
    draftLessons: receipt.draftLessons + (Number(volume.draftLessons) || 0),
  };
}

function unique(current: string[], added: string[] = []) {
  return [...new Set([...current, ...added])];
}
