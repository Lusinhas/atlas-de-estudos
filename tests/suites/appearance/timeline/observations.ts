import type { Track } from "~/appearance/movement/values";

type Reading = {
  element: Element;
  pseudo: string;
  fields: Set<string>;
  general: boolean;
  durations: Map<string, number>;
  scripted: Set<string>;
  values: Map<string, number[]>;
};

declare global {
  interface Window {
    atlasObservations: () => {
      watch(element: Element, pseudo?: string, field?: string, duration?: number): void;
      sample(): void;
      seed(): void;
      finish(): Track[];
    };
  }
}

export function installObservations() {
  window.atlasObservations = () => {
    const watched = new Map<Element, Map<string, Reading>>();
    let count = 0;

    function watch(element: Element, pseudo = "", field?: string, duration?: number) {
      const pseudos = watched.get(element) ?? new Map<string, Reading>();
      const reading = pseudos.get(pseudo) ?? {
        element,
        pseudo,
        fields: new Set<string>(),
        general: false,
        durations: new Map<string, number>(),
        scripted: new Set<string>(),
        values: new Map<string, number[]>(),
      };

      if (field) {
        reading.fields.add(field);
        if (duration !== undefined) {
          reading.durations.set(field, duration);
        } else {
          reading.scripted.add(field);
        }
      } else {
        reading.general = true;
      }

      pseudos.set(pseudo, reading);
      watched.set(element, pseudos);
    }

    function record(reading: Reading, seed: boolean) {
      const { element, pseudo, values, fields } = reading;
      const next =
        element.isConnected &&
        (!values.size || element.checkVisibility({ contentVisibilityAuto: true }))
          ? window.atlasStyles.values(element, pseudo, [...fields], reading.general)
          : {};

      if (seed) {
        for (const [key, current] of Object.entries(next)) {
          if (!values.has(key)) {
            values.set(key, Array<number>(count).fill(current));
          }
        }

        return;
      }

      for (const [key, list] of values) {
        if (!(key in next)) {
          list.push(list[list.length - 1]);
        }
      }

      for (const [key, current] of Object.entries(next)) {
        const list = values.get(key) ?? Array<number>(count).fill(current);
        list.push(current);
        values.set(key, list);
      }
    }

    function acquire(seed: boolean) {
      for (const pseudos of watched.values()) {
        for (const reading of pseudos.values()) {
          record(reading, seed);
        }
      }

      if (!seed) {
        count++;
      }
    }

    function ancestry(element: Element) {
      const path = [];
      let current: Element | null = element;
      while (current?.parentElement) {
        const parent: Element = current.parentElement;
        path.push([...parent.children].indexOf(current));
        current = parent;
      }

      return `/${path.reverse().join("/")}/`;
    }

    function landmark(element: Element): Track["landmark"] {
      if (element.closest('[role="main"], main')) return "main";
      if (element.closest('[role="banner"], header')) return "header";
      if (element.closest('[role="contentinfo"], footer')) return "footer";
    }

    function finish() {
      const tracks: Track[] = [];
      for (const pseudos of watched.values()) {
        for (const {
          element,
          pseudo,
          durations,
          scripted,
          values,
        } of pseudos.values()) {
          for (const [property, list] of values) {
            const duration = durations.get(property.split("[")[0]);
            const samples = list.map((v) => Math.round((v - list[0]) * 1000) / 1000);
            if (new Set(samples).size < (duration === undefined ? 3 : 2)) {
              continue;
            }

            const target = element.localName + pseudo;
            tracks.push({
              target,
              scope: ancestry(element),
              landmark: landmark(element),
              scripted: scripted.has(property.split("[")[0]) || undefined,
              property,
              duration,
              samples,
            });
          }
        }
      }

      return tracks;
    }

    return { watch, sample: () => acquire(false), seed: () => acquire(true), finish };
  };
}
