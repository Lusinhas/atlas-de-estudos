import { useEffect, useRef } from "react";
import type { Catalog } from "~/features/practice/transport";
import { Result } from "~/features/simulations/outcome";
import { Setup } from "~/features/simulations/setup";
import { Toast } from "~/ui/elements";
import { Active } from "./active";
import { useSimulation } from "./attempt";

export function Runner({ catalog, owner }: { catalog: Catalog; owner: string }) {
  const { session, set, message, show, time, grading, finish } = useSimulation(owner);
  const stage = !session ? "setup" : session.score ? "result" : "active";
  const panel = useStageFocus(stage);

  return (
    <div ref={panel}>
      {!session && <Setup catalog={catalog} start={set} />}
      {session?.score && (
        <Result
          session={session}
          restart={() => {
            set(null);
            show("");
          }}
        />
      )}
      {session && !session.score && (
        <Active
          session={session}
          now={time}
          update={set}
          finish={() => finish(session)}
          grading={grading}
        />
      )}
      <Toast message={message} tone="error" dismiss={() => show("")} />
    </div>
  );
}

function useStageFocus(stage: string) {
  const panel = useRef<HTMLDivElement>(null);
  const previous = useRef(stage);

  useEffect(() => {
    if (previous.current !== stage) {
      const title = panel.current?.querySelector("h2");
      title?.setAttribute("tabindex", "-1");
      title?.focus();
      previous.current = stage;
    }
  }, [stage]);

  return panel;
}
