import { useLayoutEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router";

import { peerGroups } from "./groups";
import { type Group, historyDirection, movement } from "./order";
import { reveal, revealRoute } from "./reveal";

export function useSlides() {
  const { key, pathname, search } = useLocation();
  const action = useNavigationType();
  const previous = useRef({ key, pathname, search });
  const position = useRef<number | undefined>(undefined);
  const saved = useRef<Group[]>([]);

  useLayoutEffect(() => {
    const groups = peerGroups(document);
    const index = window.history.state?.idx;
    const current = typeof index === "number" ? index : undefined;
    const direction = historyDirection(position.current, current, action === "POP");
    const place = { key, pathname, search };
    const turn = movement(
      previous.current,
      place,
      [...groups, ...saved.current],
      direction,
    );
    position.current = current;
    const inDesk =
      pathname.startsWith("/admin/") && previous.current.pathname.startsWith("/admin/");
    const stage =
      pathname === previous.current.pathname &&
      turn?.surface === "route" &&
      new URLSearchParams(search).get("etapa") !==
        new URLSearchParams(previous.current.search).get("etapa");
    previous.current = place;
    saved.current = groups;

    const root = document.documentElement;
    delete root.dataset.turn;
    delete root.dataset.slide;

    if (!turn || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    root.dataset.turn = turn.direction > 0 ? "forward" : "back";
    root.dataset.slide = turn.surface;
    const selector =
      turn.surface === "reader"
        ? ".lessonSurface"
        : inDesk
          ? ".deskWorkspace"
          : stage
            ? ".trackStage"
            : ".routeView";
    const target = document.querySelector<HTMLElement>(selector);

    if (target) {
      const animate = turn.surface === "route" ? revealRoute : reveal;

      return animate(target, turn.direction);
    }
  }, [action, key, pathname, search]);
}
