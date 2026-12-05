import { createElement, Fragment } from "react";
import { Notebook, Questions } from "./about";
import { Paths, Welcome } from "./landing";

export function Home() {
  return createElement(
    Fragment,
    null,
    createElement(Welcome),
    createElement(Paths),
    createElement(Notebook),
    createElement(Questions),
  );
}
