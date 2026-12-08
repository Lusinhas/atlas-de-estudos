import { type ComponentType, createElement } from "react";

interface IslandProps<P extends object> {
  name: string;
  component: ComponentType<P>;
  props: P;
}

export function Island<P extends object>({ name, component, props }: IslandProps<P>) {
  return (
    <div data-island={name} data-island-props={JSON.stringify(props)}>
      {createElement(component, props)}
    </div>
  );
}
