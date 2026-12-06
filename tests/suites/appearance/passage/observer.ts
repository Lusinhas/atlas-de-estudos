export function arm({ token, times }: { token: string; times: number[] }) {
  window.atlasDisarm?.();
  window.atlasDestination = undefined;
  const controller = new AbortController();
  const options = { signal: controller.signal };
  const scheduler = (
    window as unknown as {
      scheduler: {
        postTask(task: () => void, options: { delay: number }): Promise<void>;
      };
    }
  ).scheduler;

  async function collect() {
    controller.abort();
    void window.atlasDeparture?.(token);
    await scheduler.postTask(() => undefined, { delay: 0 });
    const start = new Event("frame").timeStamp;
    const observed = [];
    const schedule = [...times];
    let horizon = schedule[schedule.length - 1];

    for (const time of schedule) {
      const delay = Math.max(
        0,
        start + Math.min(time, times[times.length - 1]) - new Event("frame").timeStamp,
      );
      if (delay > 0) {
        await scheduler.postTask(() => undefined, { delay });
      }

      observed.push(new Event("frame").timeStamp - start);
      horizon = Math.max(horizon, window.atlasMotion?.sample(time) ?? 0);
      if (time === times[times.length - 1] && horizon > time) {
        schedule.push(horizon);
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

  window.addEventListener("beforeunload", collect, options);
  window.addEventListener(
    "popstate",
    () => {
      window.atlasDestination = location.href;
      void collect();
    },
    options,
  );
  document.addEventListener(
    "submit",
    (event) => {
      const form = event.target;
      if (form instanceof HTMLFormElement && form.method === "get") {
        const action = new URL(form.action);
        if (action.origin === location.origin) {
          window.atlasDestination = action.href;
          void collect();
        }
      }
    },
    { ...options, capture: true },
  );
  document.addEventListener(
    "click",
    (event) => {
      const anchor = event
        .composedPath()
        .find((node) => node instanceof HTMLAnchorElement);
      if (
        !(anchor instanceof HTMLAnchorElement) ||
        (anchor.target && anchor.target !== "_self") ||
        anchor.hasAttribute("download")
      ) {
        return;
      }

      const next = new URL(anchor.href);
      if (
        next.origin === location.origin &&
        (next.pathname !== location.pathname || next.search !== location.search)
      ) {
        window.atlasDestination = next.href;
        void collect();
      }
    },
    { ...options, capture: true },
  );
  window.atlasDisarm = () => controller.abort();
}
