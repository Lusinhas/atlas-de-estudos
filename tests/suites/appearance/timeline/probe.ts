import type { Track } from "~/appearance/movement/values";

declare global {
  interface Window {
    atlasMotion?: {
      watch(owner: Element, pseudo: string, field: string, span: number): void;
      reset(): void;
      seek(time: number): void;
      sample(time: number): Promise<{ finished: boolean; deadlines: number[] }>;
      refresh(time: number): number[];
      finish(settle?: boolean): Track[];
      dispose(): void;
    };
  }
}

export function installProbe() {
  window.atlasMotion?.dispose();
  let readings: ReturnType<typeof window.atlasObservations>;
  let effects: ReturnType<typeof window.atlasEffects>;
  const mutations = new MutationObserver(changes);
  function prepare() {
    readings ??= window.atlasObservations();
    effects ??= window.atlasEffects(readings.watch);
  }

  function receive(element: Element, style: boolean) {
    readings ??= window.atlasObservations();
    readings.watch(element);

    if (style && (element instanceof HTMLElement || element instanceof SVGElement)) {
      const variables = [...element.style].filter((name) => name.startsWith("--"));
      if (variables.length) {
        window.atlasStyles.affected(element, variables, readings.watch);
      }

      for (const name of element.style) {
        if (name.startsWith("--")) {
          continue;
        }

        const camel = name.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
        for (const channel of window.atlasStyles.channels(camel)) {
          readings.watch(element, "", channel);
        }
      }
    }
  }

  function changes(records: MutationRecord[]) {
    for (const mutation of records) {
      if (mutation.type === "attributes" && mutation.target instanceof Element) {
        receive(mutation.target, mutation.attributeName === "style");
      }

      for (const node of mutation.addedNodes) {
        if (node instanceof Element) {
          receive(node, node.hasAttribute("style"));
          shadows(node);
        }
      }
    }
  }

  function seek(time: number) {
    prepare();
    changes(mutations.takeRecords());
    effects.sample(time);
  }

  async function sample(time: number) {
    seek(time);
    readings.sample();

    return effects.settle(time);
  }

  function refresh(time: number) {
    const deadlines = effects.sample(time);
    readings.seed();
    return deadlines;
  }

  function shadows(root: Element | Document | ShadowRoot) {
    for (const element of root.querySelectorAll("*")) {
      if (element.shadowRoot) {
        observe(element.shadowRoot);
        shadows(element.shadowRoot);
      }
    }
  }

  function observe(root: Document | ShadowRoot) {
    mutations.observe(root, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["style", "class", "open", "hidden", "transform", "opacity"],
    });
  }

  function reset() {
    readings = window.atlasObservations();
    effects = window.atlasEffects(readings.watch);
    effects.reset();

    observe(document);
    shadows(document);
  }

  function finish(settle = true) {
    mutations.disconnect();
    if (settle) effects?.finish();

    return readings?.finish() ?? [];
  }

  function watch(owner: Element, pseudo: string, field: string, span: number) {
    readings ??= window.atlasObservations();
    if (field.startsWith("--")) {
      window.atlasStyles.affected(owner, [field], (el, layer, key) =>
        readings.watch(el, layer, key, span),
      );
      return;
    }

    const camel = field.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
    for (const channel of window.atlasStyles.channels(camel)) {
      readings.watch(owner, pseudo, channel, span);
    }
  }

  window.atlasMotion = {
    watch,
    reset,
    seek,
    sample,
    refresh,
    finish,
    dispose: () => mutations.disconnect(),
  };
  observe(document);
}
