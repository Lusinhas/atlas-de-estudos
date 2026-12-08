import type { Exam } from "~/features/exams";
import type { Listing } from "~/features/practice/transport";
import { type Api, PracticeApi } from "~/features/practice/transport";
import type { Question } from "~/features/questions/reader";
import { activityTitle } from "~/features/writing/activity";
import { sequence } from "./context";
import { parameters } from "./query";

const collections: Record<string, string> = {
  questoes: "questions",
  provas: "exams",
  redacoes: "essays",
};

const details: Record<string, { collection: string; key: string }> = {
  modelos: { collection: "models", key: "model" },
  repertorios: { collection: "repertoires", key: "reference" },
};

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

  if (section === "redacoes" && sub) {
    return writingPage(api, url, sub, id);
  }

  return listingPage(api, url, collections[section]);
}

async function writingPage(api: PracticeApi, url: URL, sub: string, id?: string) {
  const detail = details[sub];

  if (sub === "atividades") {
    return { activity: { slug: id, title: activityTitle } };
  }

  if (detail && id) {
    const item = await api.read(`${detail.collection}/${encodeURIComponent(id)}`);

    return { [detail.key]: item };
  }

  if (detail) {
    return listingPage(api, url, detail.collection);
  }

  return api.read(`essays/${encodeURIComponent(sub)}`);
}

async function listingPage(api: PracticeApi, url: URL, collection: string) {
  const [listing, library] = await Promise.all([
    api.read(`${collection}?${parameters(url)}`),
    url.pathname.startsWith("/redacoes") ? api.read("essay-library") : null,
  ]);

  return { listing, library };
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
