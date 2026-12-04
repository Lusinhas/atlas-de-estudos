import type { Service } from "../checks";
import type { Database } from "../editor";
import { clean, examples, seedLesson, seedQuestions } from "./catalog";
import { checkFilters, createExam } from "./editor";
import { freshExam, offline, pages, readerFiles } from "./learning";

export async function pilots(site: Service, db: Database) {
  try {
    const { exam, essays } = await createExam(site, db);
    const id = await seedLesson(db);
    const bank = await seedQuestions(db, exam);
    await examples(db);
    await pages(site, essays);
    await checkFilters(site, exam);
    await offline(site, id, bank);
    await readerFiles(site);
    await freshExam(site, db, id, bank);
  } finally {
    await clean(db);
  }
}
