import { editorFetch, editorRequest } from "@atlas/authoring";

import { adminQuery, type DeskItem, type SectionName } from "../access";

export type InventoryPage = {
  items: DeskItem[];
  page: number;
  pageSize: number;
  total: number;
};

const models: Partial<Record<SectionName, string>> = {
  lessons: "lesson",
  questions: "question",
  exams: "exam",
  essays: "essay",
  assets: "asset",
};

export class InventoryReader {
  private readonly options: RequestInit;

  constructor(request: Request) {
    this.options = { ...editorRequest(request), signal: request.signal };
  }

  async read(section: SectionName, id: string | null, query: URLSearchParams) {
    if (section === "institutions") {
      const { items } = await this.load<{ items: DeskItem[] }>("/institutions");

      return {
        listing: { items, page: 1, pageSize: items.length, total: items.length },
        record: null,
      };
    }

    const model = models[section];

    if (!model && section !== "audit") {
      return { listing: null, record: null };
    }

    if (id && model) {
      const record = id === "novo" ? null : await this.detail(section, model, id);

      return { listing: null, record };
    }

    const listing = await this.load<InventoryPage>(`/${section}?${adminQuery(query)}`);

    if (section === "audit") {
      const items = listing.items.map(
        ({ id, action, actionLabel, resourceType, resourceLabel, createdAt }) => ({
          id,
          action,
          actionLabel,
          resourceType,
          resourceLabel,
          createdAt,
        }),
      );

      return { listing: { ...listing, items }, record: null };
    }

    return { listing, record: null };
  }

  private async detail(section: SectionName, model: string, id: string) {
    const path = `/${section}/${encodeURIComponent(id)}`;
    const envelope = await this.load<Record<string, DeskItem>>(path);

    return envelope[model] ?? (envelope as DeskItem);
  }

  private async load<T>(path: string): Promise<T> {
    const response = await editorFetch(path, this.options);

    if (!response.ok) {
      throw new Response("Falha ao consultar a administração.", {
        status: response.status,
      });
    }

    return (await response.json()) as T;
  }
}
