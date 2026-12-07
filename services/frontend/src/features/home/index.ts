import { createElement, Fragment } from "react";
import type { StudentSession } from "~/features/identity/session";
import { Questions, Resume } from "./about";
import { Dash, Paths, Welcome } from "./landing";

type HomeAccess = Partial<
  Pick<StudentSession, "accessRequired" | "authenticated" | "registrationOpen">
>;

export function Home({ data }: { data?: unknown } = {}) {
  const state = data as HomeAccess | null;
  const access = state?.accessRequired ? state : undefined;
  const guest = !!access && !access.authenticated;
  const opening = access?.authenticated
    ? [createElement(Dash, { guest, key: "painel" })]
    : [
        createElement(Welcome, { guest, key: "atlas" }),
        createElement(Resume, { compact: true, key: "retomar" }),
      ];

  return createElement(
    Fragment,
    null,
    ...opening,
    createElement(Paths, { locked: guest }),
    createElement(Questions, { access }),
  );
}
