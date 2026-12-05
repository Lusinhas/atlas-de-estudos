import { section } from "~/application/routing/section";

const views = {
  home: async () => (await import("~/features/home")).Home,
  search: async () => (await import("~/features/search/query")).SearchPage,
  study: async () => (await import("~/features/study/screen")).Page,
  practice: async () => (await import("~/features/practice/screen")).Page,
  notebook: async () => (await import("~/features/notebook/screens")).Page,
  editor: async () => (await import("~/features/editor/layout")).Editor,
};

export function view(url: string, status: number) {
  const domain = section(new URL(url).pathname);

  return status < 400 && domain ? views[domain]() : undefined;
}
