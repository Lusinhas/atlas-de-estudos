import { createElement } from "react";
import type { StudentSession } from "~/features/identity/session";
import { Questions } from "./about";
import type { Layout } from "./hint";
import { Dash, Paths, Welcome } from "./landing";

type HomeAccess = Partial<
  Pick<StudentSession, "accessRequired" | "authenticated" | "registrationOpen">
> & { layout?: Layout };

export function Home({ data }: { data?: unknown } = {}) {
  const state = data as HomeAccess | null;
  const guest = !!state?.accessRequired && !state.authenticated;
  const access = state?.accessRequired || state?.authenticated ? state : undefined;
  const opening = state?.authenticated
    ? createElement(Dash, { key: "painel", layout: state.layout })
    : createElement(Welcome, { guest, key: "atlas" });

  return createElement(
    "div",
    { className: "wrap page home" },
    opening,
    createElement(Paths, { locked: guest }),
    createElement(Questions, { access: access ?? undefined }),
  );
}
