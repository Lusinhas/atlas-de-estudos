type Watch = ReturnType<typeof window.atlasObservations>["watch"];

declare global {
  interface Window {
    atlasEffects: (watch: Watch) => {
      reset(): void;
      sample(time: number): number[];
      settle(time: number): Promise<{ finished: boolean; deadlines: number[] }>;
      finish(): void;
    };
  }
}

export function installEffects() {
  window.atlasEffects = (watch) => {
    const initial = new Set<Animation>();
    const clocks = new Map<Animation, { start: number; span: number }>();

    function register(animation: Animation, time: number) {
      const effect = animation.effect;
      if (!(effect instanceof KeyframeEffect) || !effect.target) {
        return;
      }

      const timing = effect.getComputedTiming();
      const duration = Number(timing.endTime);
      const span = Number.isFinite(duration) ? duration : Number(timing.duration) * 2;
      if (!(span > 0)) {
        return;
      }

      clocks.set(animation, { start: time, span });
      const active = Number(timing.activeDuration);
      const length = Number.isFinite(active) ? active : span;
      const names = new Set(
        effect.getKeyframes().flatMap((frame) => Object.keys(frame)),
      );
      const variables = [...names].filter((key) => key.startsWith("--"));
      if (variables.length) {
        window.atlasStyles.affected(effect.target, variables, (el, pseudo, key) =>
          watch(el, pseudo, key, length),
        );
      }

      for (const name of [...names].flatMap(window.atlasStyles.channels)) {
        watch(effect.target, effect.pseudoElement || "", name, length);
      }
    }

    function discover(time: number) {
      for (const animation of document.getAnimations()) {
        if (!initial.has(animation) && !clocks.has(animation)) {
          register(animation, time);
        }
      }
    }

    function deadlines() {
      return [...clocks.values()].map(({ start, span }) => start + span);
    }

    function sample(time: number) {
      discover(time);
      for (const [animation, { start, span }] of clocks) {
        if (animation.playState !== "idle") {
          animation.currentTime = Math.min(
            Math.max(0, span - 0.1),
            Math.max(0, time - start),
          );
        }
      }

      return deadlines();
    }

    async function settle(time: number) {
      let finished = false;
      for (const [animation, { start, span }] of clocks) {
        if (start + span > time) {
          continue;
        }

        finished = true;
        clocks.delete(animation);
        initial.add(animation);
        if (
          animation.playState !== "idle" &&
          animation.playbackRate !== 0 &&
          Number.isFinite(Number(animation.effect?.getComputedTiming().endTime))
        ) {
          animation.finish();
        }
      }

      await Promise.resolve();
      discover(time);
      return { finished, deadlines: deadlines() };
    }

    function reset() {
      for (const animation of document.getAnimations()) {
        initial.add(animation);
      }
    }

    function finish() {
      for (const [animation, { span }] of clocks) {
        if (animation.playState !== "idle") {
          animation.currentTime = span;
        }
      }
    }

    return { reset, sample, settle, finish };
  };
}
