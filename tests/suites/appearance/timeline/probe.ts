import type { Track } from "~/appearance/movement/values";

declare global {
  interface Window {
    atlasMotion?: {
      watch(owner: Element, pseudo: string, field: string, span: number): void;
      reset(): void;
      sample(time: number): number;
      finish(): Track[];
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

  function receive(element: Element) {
    readings ??= window.atlasObservations();
    readings.watch(element);

    if (element instanceof HTMLElement || element instanceof SVGElement) {
      for (const name of element.style) {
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
        receive(mutation.target);
      }

      for (const node of mutation.addedNodes) {
        if (node instanceof Element) {
          receive(node);
          shadows(node);
        }
      }
    }
  }

  function sample(time: number) {
    prepare();
    changes(mutations.takeRecords());
    const horizon = effects.sample(time);
    readings.sample();

    return horizon;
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

  function finish() {
    mutations.disconnect();
    effects?.finish();
    return readings?.finish() ?? [];
  }

  function watch(owner: Element, pseudo: string, field: string, span: number) {
    readings ??= window.atlasObservations();
    const camel = field.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
    for (const channel of window.atlasStyles.channels(camel)) {
      readings.watch(owner, pseudo, channel, span);
    }
  }

  window.atlasMotion = {
    watch,
    reset,
    sample,
    finish,
    dispose: () => mutations.disconnect(),
  };
  observe(document);
}
