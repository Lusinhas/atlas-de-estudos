type Advance = (amount: number) => Promise<void>;

declare global {
  interface Window {
    atlasStartFrames?(token: string, times: number[]): void;
    __pwClock: {
      controller: Record<"runFor" | "fastForward", Advance>;
      builtins: { requestAnimationFrame: typeof requestAnimationFrame };
    };
  }
}

export function installController() {
  window.atlasStartFrames = (token, times) => {
    const { controller: clock, builtins } = window.__pwClock;
    const animationFrame = builtins.requestAnimationFrame;
    const source = location.href;
    const horizon = times[times.length - 1];
    const schedule = [...times];
    let index = 0;
    let previous = 0;
    const active = new AbortController();
    async function step() {
      if (active.signal.aborted) return;

      const time = schedule[index];
      if (time === undefined || location.href !== source) {
        finish();
        return;
      }

      if (time > previous) {
        const advance = previous >= horizon ? "fastForward" : "runFor";
        await clock[advance](time - previous);
      }

      if (location.href !== source) {
        finish();
        return;
      }

      const pulse = await window.atlasMotion?.sample(time);
      const further = pulse?.finished ? window.atlasMotion?.refresh(time) : [];
      for (const end of [...(pulse?.deadlines ?? []), ...(further ?? [])]) {
        if (end > time && !schedule.includes(end)) {
          schedule.push(end);
        }
      }

      schedule.sort((a, b) => a - b);
      index++;
      previous = time;
      animationFrame(() => animationFrame(() => void step()));
      void window.atlasDeparture?.(token, time);
    }

    function finish() {
      if (active.signal.aborted) return;

      active.abort();
      const tracks = window.atlasMotion?.finish(location.href === source) ?? [];
      window.atlasMotion?.reset();
      void window.atlasDeparture?.(token, { times: schedule.slice(0, index), tracks });
    }

    navigation.addEventListener(
      "currententrychange",
      () => {
        if (location.href !== source) finish();
      },
      { signal: active.signal },
    );
    animationFrame(() => void step());
  };
}
