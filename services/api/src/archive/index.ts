import { type Context, json, missing, term } from "../runtime";

import { strategiesCourse } from "./collections/scope";
import { courseOutline } from "./courses";
import {
  catalog,
  dashboard,
  institutions,
  search,
  training,
  trainings,
} from "./discovery";
import { questionFacets } from "./facets";
import { lessonList, reader } from "./lessons";
import { offline, reviewCatalog, surprise } from "./pilots";
import { examDetail, examList, questionDetail, questionRows } from "./practice";
import { library, libraryDetail, libraryList, prompt, prompts } from "./writing";

export async function archive({ env: { DB: db }, path, query, request }: Context) {
  const [section, id] = path;

  if (request.method !== "GET" || path.length > (section === "aulas" ? 3 : 2)) {
    missing();
  }

  if (section === "revisoes" && !id) {
    return json(await reviewCatalog(db));
  }

  if (section === "offline") {
    return json(await offline(db, id));
  }

  if (section === "treinos-surpresa" && id) {
    return json(await surprise(db, id));
  }

  if (section === "aulas") {
    return json(id ? await reader(db, path.slice(1)) : await lessonList(db, query));
  }

  if (section === "cursos" && id) {
    return json(await courseOutline(db, id));
  }

  if (section === "estrategias") {
    return json(
      id ? await reader(db, [strategiesCourse, id]) : await lessonList(db, query, true),
    );
  }

  if (section === "provas") {
    return json(id ? await examDetail(db, query, id) : await examList(db, query));
  }

  if (section === "questoes") {
    if (id) {
      return json(await questionDetail(db, id, "student", term(query, "caderno")));
    }

    const [result, options] = await Promise.all([
      questionRows(db, query),
      questionFacets.read(db),
    ]);

    return json({ ...result, facets: options });
  }

  if (section === "redacoes") {
    return json(id ? await prompt(db, id) : await prompts(db, query));
  }

  if (section === "treinos") {
    return json(id ? await training(db, id) : await trainings(db));
  }

  if (section === "modelos" || section === "repertorios") {
    return json(
      id
        ? await libraryDetail(db, id, section === "modelos")
        : await libraryList(db, query, section === "modelos"),
    );
  }

  if (id) {
    missing();
  }

  if (section === "painel") {
    return json(await dashboard(db));
  }

  if (section === "catalogo") {
    return json(await catalog(db));
  }

  if (section === "instituicoes") {
    return json(await institutions(db));
  }

  if (section === "busca") {
    return json(await search(db, query));
  }

  if (section === "biblioteca-redacoes") {
    return json(await library(db));
  }

  return missing();
}
