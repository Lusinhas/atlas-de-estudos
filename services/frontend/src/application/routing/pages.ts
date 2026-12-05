import type { ReactElement } from "react";
import * as notebook from "~/features/notebook";
import * as practice from "~/features/practice";
import * as study from "~/features/study";
import { Editor, loadEditor } from "../../features/editor";
import { Home } from "../../features/home";
import { loadSearch, SearchPage } from "../../features/search";
import { Missing } from "../../ui";

export type Api = (path: string, init?: RequestInit) => Promise<Response>;
export type PageProps = { url: string; data: unknown };
type Route = {
  Page: (props: PageProps) => ReactElement;
  loadPage: (url: URL, api: Api) => Promise<unknown>;
};
const empty = async () => null;

export function route(path: string): Route {
  for (const domain of [study, practice, notebook]) {
    if (domain.matches(path)) {
      return domain;
    }
  }
  switch (path) {
    case "/":
      return { Page: Home, loadPage: empty };
    case "/busca":
      return { Page: SearchPage, loadPage: loadSearch };
    default:
      return path === "/admin" || path.startsWith("/admin/")
        ? { Page: Editor, loadPage: loadEditor }
        : { Page: UnknownPage, loadPage: empty };
  }
}

export function UnknownPage() {
  return Missing({ status: 404 });
}
