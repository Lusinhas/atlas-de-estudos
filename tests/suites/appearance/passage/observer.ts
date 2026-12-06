export function arm({
  token,
  times,
  pixels,
  manual,
}: {
  token: string;
  times: number[];
  pixels: boolean;
  manual: boolean;
}) {
  window.atlasDisarm?.();
  window.atlasDestination = undefined;
  const controller = new AbortController();
  const options = { signal: controller.signal };

  async function collect() {
    controller.abort();
    void window.atlasDeparture?.(token);
    if (manual && window.atlasStartFrames) {
      window.atlasStartFrames(token, times);
      return;
    }

    await scheduler.postTask(() => undefined);
    const start = new Event("frame").timeStamp;
    const observed = [];
    const schedule = [...times];

    for (const time of schedule) {
      const delay = Math.max(
        0,
        start + Math.min(time, times[times.length - 1]) - new Event("frame").timeStamp,
      );
      if (delay > 0) {
        await scheduler.postTask(() => undefined, { delay });
      }

      observed.push(new Event("frame").timeStamp - start);
      const pulse = await window.atlasMotion?.sample(time);
      if (pulse?.finished) {
        await scheduler.postTask(() => undefined);
        pulse.deadlines.push(...(window.atlasMotion?.refresh(time) ?? []));
      }

      for (const end of pulse?.deadlines ?? []) {
        if (end > time && !schedule.includes(end)) {
          schedule.push(end);
        }
      }

      schedule.sort((a, b) => a - b);
      if (pixels) {
        void window.atlasDeparture?.(token, time, new Event("frame").timeStamp - start);
      }
    }

    const tracks = window.atlasMotion?.finish() ?? [];
    for (const track of tracks) {
      if (track.scripted && !track.duration) {
        track.at = observed;
      }
    }

    window.atlasMotion?.reset();
    void window.atlasDeparture?.(token, { times: schedule, tracks });
  }

  function select(event: Event) {
    if (event.type === "beforeunload") {
      void collect();
      return;
    }

    const anchor = event
      .composedPath()
      .find((node) => node instanceof HTMLAnchorElement);
    const form = event.target;
    const link =
      anchor instanceof HTMLAnchorElement &&
      (!anchor.target || anchor.target === "_self") &&
      !anchor.hasAttribute("download");
    const address =
      event.type === "popstate"
        ? location.href
        : event.type === "click" && link
          ? anchor.href
          : event.type === "submit" &&
              form instanceof HTMLFormElement &&
              form.method === "get"
            ? form.action
            : undefined;
    if (!address) {
      return;
    }

    const next = new URL(address);
    if (
      next.origin === location.origin &&
      (event.type !== "click" ||
        next.pathname !== location.pathname ||
        next.search !== location.search)
    ) {
      window.atlasDestination = next.href;
      void collect();
    }
  }

  for (const event of ["beforeunload", "popstate", "submit", "click"]) {
    window.addEventListener(event, select, { ...options, capture: true });
  }

  window.atlasDisarm = () => controller.abort();
}
