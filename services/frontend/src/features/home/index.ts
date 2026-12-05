import { createElement, Fragment } from "react";
import { Notebook, Questions } from "./about";
import { Paths, Welcome } from "./landing";

export function Home({ data }: { data?: unknown } = {}) {
  const restricted = !!data && typeof data === "object" && "accessRequired" in data;

  return createElement(
    Fragment,
    null,
    createElement(Welcome),
    createElement(Paths),
    createElement(Notebook),
    createElement(Questions, { restricted }),
  );
}
