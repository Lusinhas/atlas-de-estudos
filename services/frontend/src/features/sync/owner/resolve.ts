import { session } from "~/features/identity/session/model";
import { settle, watchOwner } from "./guard";
import { readOwner } from "./record";

type Live = { id: string; restricted: boolean };

let resolving: Promise<string> | undefined;

export function resolveReader() {
  resolving ??= resolve();

  return resolving;
}

export async function currentStudent() {
  return (await probe())?.id;
}

async function resolve() {
  const live = await probe();

  if (live) {
    await settle(live.id, live.restricted);
  }

  const owner = live ? live.id : (readOwner() ?? "");

  apply(owner);
  watchOwner();

  return owner;
}

async function probe(): Promise<Live | null> {
  try {
    const response = await fetch("/api/student/session", {
      cache: "no-store",
      credentials: "same-origin",
    });

    if (!response.ok) {
      return null;
    }

    const value = session(await response.json());

    return { id: value.id ?? "", restricted: value.accessRequired };
  } catch {
    return null;
  }
}

function apply(owner: string) {
  const root = document.documentElement;
  const staff = owner && root.dataset.session === "staff";
  const kind = staff ? "staff" : owner ? "student" : "none";

  if ((root.dataset.student ?? "") === owner && root.dataset.session === kind) {
    return;
  }

  if (owner) {
    root.dataset.student = owner;
  } else {
    delete root.dataset.student;
  }

  root.dataset.session = kind;
  window.dispatchEvent(new Event("atlas-session"));
}
