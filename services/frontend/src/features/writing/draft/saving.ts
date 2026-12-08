import { type Dispatch, type SetStateAction, useEffect, useRef, useState } from "react";
import { getDraft, saveDraft } from "~/features/notebook/local";
import { signedIn } from "~/ui/session";

export interface Paper {
  text: string;
  saved: string | null;
  at: number | null;
  saving: boolean;
  failed: boolean;
  unavailable: boolean;
  visitor?: boolean;
}

type Update = Dispatch<SetStateAction<Paper>>;

const pause = 1500;
const blank: Paper = {
  text: "",
  saved: null,
  at: null,
  saving: false,
  failed: false,
  unavailable: false,
};

export function useDraft(id: string, title: string) {
  const [paper, update] = useState(blank);
  const latest = useRef(paper);
  const timer = useRef(0);

  latest.current = paper;

  const save = () => {
    window.clearTimeout(timer.current);

    return persist(id, title, latest.current, update);
  };

  const change = (text: string) => {
    update((current) => ({ ...current, text }));
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(save, pause);
  };

  useEffect(() => open(id, update), [id]);
  useEffect(
    () => flushOnHide(() => persist(id, title, latest.current, update)),
    [id, title],
  );

  return { ...paper, change, save };
}

function open(id: string, update: Update) {
  let active = true;
  const fill = (text: string) => {
    if (active) {
      update((current) => ({ ...current, text, saved: text }));
    }
  };
  const fail = () => {
    if (active) {
      update((current) => ({ ...current, unavailable: true }));
    }
  };

  if (signedIn()) {
    getDraft(id, location.pathname).then(fill, fail);
  } else {
    update((current) => ({ ...current, visitor: true }));
  }

  return () => {
    active = false;
  };
}

async function persist(id: string, title: string, paper: Paper, update: Update) {
  if (paper.visitor || paper.saved === null || paper.text === paper.saved) {
    return paper.saved !== null;
  }

  update((current) => ({ ...current, saving: true }));

  try {
    await saveDraft(id, paper.text, title, location.pathname);
    update((current) => saved(current, paper.text));
    return true;
  } catch {
    update((current) => ({ ...current, saving: false, failed: true }));
    return false;
  }
}

function saved(current: Paper, text: string): Paper {
  return { ...current, saving: false, failed: false, saved: text, at: Date.now() };
}

function flushOnHide(flush: () => void) {
  const hide = () => {
    if (document.visibilityState === "hidden") {
      flush();
    }
  };

  document.addEventListener("visibilitychange", hide);
  window.addEventListener("pagehide", flush);

  return () => {
    document.removeEventListener("visibilitychange", hide);
    window.removeEventListener("pagehide", flush);
  };
}
