import type { ReactElement } from "react";
import { Editor, loadEditor } from "~/features/editor";
import { Home } from "~/features/home";
import { Identity } from "~/features/identity";
import * as notebook from "~/features/notebook";
import * as practice from "~/features/practice";
import { loadSearch, SearchPage } from "~/features/search";
import * as study from "~/features/study";
import { Missing } from "~/ui";
import { section } from "./section";

export type Api = (path: string, init?: RequestInit) => Promise<Response>;
export type PageProps = { url: string; data: unknown };
type Route = {
  Page: (props: PageProps) => ReactElement;
  loadPage: (url: URL, api: Api) => Promise<unknown>;
};
const empty = async () => null;
const domains = { study, practice, notebook };

export function route(path: string): Route {
  const name = section(path);

  switch (name) {
    case "practice":
    case "notebook":
    case "study": {
      const domain = domains[name];

      if (domain.matches(path)) {
        return domain;
      }

      break;
    }
    case "home":
      return { Page: Home, loadPage: empty };
    case "search":
      return { Page: SearchPage, loadPage: loadSearch };
    case "identity":
      return { Page: Identity, loadPage: empty };
    case "editor":
      return { Page: Editor, loadPage: loadEditor };
  }

  return { Page: UnknownPage, loadPage: empty };
}

export function UnknownPage() {
  return Missing({ status: 404 });
}
