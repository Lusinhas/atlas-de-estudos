import { createElement, Fragment } from "react";
import type { StudentSession } from "~/features/identity/session";
import { Notebook, Questions } from "./about";
import { Dash, Paths, Welcome } from "./landing";

type HomeAccess = Partial<
  Pick<StudentSession, "accessRequired" | "authenticated" | "registrationOpen">
>;

export function Home({ data }: { data?: unknown } = {}) {
  const state = data as HomeAccess | null;
  const access = state?.accessRequired ? state : undefined;

  return createElement(
    Fragment,
    null,
    createElement(Dash, { guest: !!access && !access.authenticated }),
    createElement(Paths),
    createElement(Welcome, { guest: !!access && !access.authenticated }),
    createElement(Notebook),
    createElement(Questions, { access }),
  );
}
