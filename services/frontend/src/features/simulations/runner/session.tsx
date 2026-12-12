import { useEffect, useRef } from "react";
import type { Catalog } from "~/features/practice/transport";
import { Result } from "~/features/simulations/outcome";
import { Setup } from "~/features/simulations/setup";
import { Toast } from "~/ui/elements";
import { Frame, Head } from "~/ui/practice";
import { Active } from "./active";
import { useSimulation } from "./attempt";

export function Runner({ catalog, owner }: { catalog: Catalog; owner: string }) {
  const { session, set, message, show, time, grading, finish } = useSimulation(owner);
  const stage = !session ? "setup" : session.score ? "result" : "active";
  const panel = useStageFocus(stage);
  const restart = () => {
    set(null);
    show("");
  };

  return (
    <Frame mode={stage === "active" ? "exame" : undefined}>
      <div ref={panel} className="sim-stage">
        {!session && <SetupHead />}
        {!session && <Setup catalog={catalog} start={set} />}
        {session?.score && <Result session={session} restart={restart} />}
        {session && !session.score && (
          <Active
            session={session}
            now={time}
            update={set}
            finish={() => finish(session)}
            grading={grading}
          />
        )}
      </div>
      <Toast message={message} tone="error" dismiss={() => show("")} />
    </Frame>
  );
}

export function SetupHead() {
  return (
    <Head
      cover="clock"
      title="Simulados"
      description="Monte uma prova com questões do acervo, responda no tempo escolhido e confira a correção."
    />
  );
}

function useStageFocus(stage: string) {
  const panel = useRef<HTMLDivElement>(null);
  const previous = useRef(stage);

  useEffect(() => {
    if (previous.current !== stage) {
      const title = panel.current?.querySelector("h1, h2");
      title?.setAttribute("tabindex", "-1");
      (title as HTMLElement | null)?.focus();
      previous.current = stage;
    }
  }, [stage]);

  return panel;
}
