import { Subject } from "./archive";
import { generate } from "./output";
import { courses, lessons } from "./source";

export async function prepareStudy(archive: string, source: string) {
  const directory = await courses(source);
  const catalog = await lessons(source);
  const subjects = new Map<string, Subject>();

  for (const [name, slug] of directory) {
    subjects.set(slug, await Subject.load(archive, slug, name));
  }

  return generate(source, archive, directory, catalog, subjects);
}
