import { Move, NextStep } from "~/features/practice/layout";
import type { Route } from "./route";

export function Steps({ route }: { route: Route }) {
  const { back, previous, next } = route;

  return (
    <NextStep detail={route.position}>
      {previous && (
        <Move href={previous} tone="quiet" icon="previous">
          Questão anterior
        </Move>
      )}
      <Move href={back.href} tone={next ? undefined : "primary"} icon="list">
        {back.label}
      </Move>
      {next && (
        <Move href={next} tone="primary">
          {route.nextLabel}
        </Move>
      )}
    </NextStep>
  );
}
