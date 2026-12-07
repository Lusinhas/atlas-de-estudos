import { isModel } from "~/ui/scene/models";
import { Clock } from "~/ui/scene/motion";
import { Stage } from "./stage";

let shared: Clock | undefined;

export function play(canvas: HTMLCanvasElement, model: string) {
  if (!isModel(model)) {
    return undefined;
  }

  shared ??= new Clock();

  const clock = shared;
  const stage: Stage = new Stage(canvas, model, () => clock.refresh(stage));

  if (!stage.live) {
    stage.dispose();

    return undefined;
  }

  clock.add(stage);

  return () => {
    clock.remove(stage);
    stage.dispose();
  };
}
