import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router";

import type { ReadingPart } from "../../study/types";
import type { Mode } from "../navigation/views";

export function usePracticeTarget(mode: Mode, views: Record<Mode, ReadingPart[]>) {
  const { pathname, search, hash } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (mode !== "teoria" || !hash) {
      return;
    }

    let id: string;

    try {
      id = decodeURIComponent(hash.slice(1));
    } catch {
      return;
    }

    const modes = ["exercicios", "exemplos"] as const;
    const target = modes.find((view) =>
      views[view].some(
        (part) =>
          part.kind !== "references" &&
          (part.id === id ||
            part.aliases?.includes(id) ||
            (part.kind === "chapter" ? part.anchor === id : part.alias === id)),
      ),
    );

    if (target && !document.getElementById(id)) {
      const query = new URLSearchParams(search);
      query.set("modo", target);
      void navigate({ pathname, search: query.toString(), hash }, { replace: true });
    }
  }, [mode, views, pathname, search, hash, navigate]);
}
