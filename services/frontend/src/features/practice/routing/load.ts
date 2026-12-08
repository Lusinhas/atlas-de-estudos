import type { Exam } from "~/features/exams";
import type { Listing } from "~/features/practice/transport";
import { type Api, PracticeApi } from "~/features/practice/transport";
import type { Question } from "~/features/questions/reader";
import { sequence } from "./context";
import { parameters } from "./query";

const collections: Record<string, string> = {
  questoes: "questions",
  provas: "exams",
  redacoes: "essays",
  modelos: "models",
  repertorios: "repertoires",
};

const sampled = new Set(["exams", "essays", "models"]);

export async function loadPage(url: URL, send: Api): Promise<unknown> {
  const api = new PracticeApi(send);
  const [section, sub, id] = url.pathname.split("/").filter(Boolean);

  if (section === "simulados") {
    return api.read("catalog");
  }

  if (section === "provas" && sub) {
    return examPage(api, url, sub, id);
  }

  if (section === "questoes" && sub) {
    return questionPage(api, url, sub);
  }

  if (section === "redacoes" && sub === "atividades") {
    return { activity: id };
  }

  const writing = sub === "modelos" || sub === "repertorios";
  const collection = collections[writing ? sub : section];

  if (sub && (!writing || id)) {
    return api.read(`${collection}/${encodeURIComponent(id ?? sub)}`);
  }

  return listingPage(api, url, collection);
}

async function listingPage(api: PracticeApi, url: URL, collection: string) {
  const [listing, boards, catalog, library, sample] = await Promise.all([
    api.read(`${collection}?${parameters(url)}`),
    collection === "essays" ? api.read("institutions") : null,
    collection === "exams" ? api.read("catalog") : null,
    url.pathname.startsWith("/redacoes") ? api.read("essay-library") : null,
    sampled.has(collection) ? api.read(`${collection}?pageSize=100`) : null,
  ]);

  return { listing, boards, catalog, library, sample };
}

async function questionPage(api: PracticeApi, url: URL, id: string) {
  const exam = url.searchParams.get("caderno") ?? url.searchParams.get("examId");
  const query = exam ? `?${new URLSearchParams({ examId: exam })}` : "";
  const [question, order] = await Promise.all([
    api.read<Question>(`questions/${encodeURIComponent(id)}${query}`),
    sequence(api, url, id),
  ]);

  return order ? { ...question, sequence: order } : question;
}

async function examPage(api: PracticeApi, url: URL, institution: string, year: string) {
  let exam = url.searchParams.get("caderno");

  if (!exam) {
    const query = new URLSearchParams({
      institutions: institution,
      years: year,
      pageSize: "1",
    });
    const listing = await api.read<Listing<Exam>>(`exams?${query}`);
    exam = listing.items[0]?.id ?? null;
  }

  if (!exam) {
    return { status: 404 };
  }

  return api.read(`exams/${encodeURIComponent(exam)}?${parameters(url, 30)}`);
}
