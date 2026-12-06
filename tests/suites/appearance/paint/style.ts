type Values = Record<string, number>;

declare global {
  interface Window {
    atlasStyles: {
      values(
        element: Element,
        pseudo: string,
        keys: string[],
        general: boolean,
      ): Values;
      channels(key: string): string[];
      affected(
        element: Element,
        names: string[],
        watch: (target: Element, pseudo: string, key: string) => void,
      ): void;
    };
  }
}

export function installStyles() {
  const transforms = ["x", "y", "angle", "scaleX", "scaleY"];
  const positional = ["opacity", "height", "width", "top", "left"];
  const metadata = ["offset", "computedOffset", "easing", "composite"];
  const units = /[-+]?(?:\d*\.\d+|\d+)(?:e[-+]?\d+)?/gi;

  function channels(key: string) {
    if (metadata.includes(key) || key.startsWith("--")) {
      return [];
    }

    if (["transform", "rotate", "translate", "scale"].includes(key)) {
      return transforms;
    }

    if (["maxHeight", "gridTemplateRows", "blockSize"].includes(key)) {
      return ["height"];
    }

    return [key];
  }

  function transform(css: CSSStyleDeclaration): Values {
    const matrix = new DOMMatrixReadOnly(css.transform === "none" ? "" : css.transform);
    const translate = css.translate.split(" ").map(Number.parseFloat);
    const factors = css.scale.split(" ").map(Number);
    const scale = Number.isFinite(factors[0]) ? factors[0] : 1;
    const rotation = Math.atan2(matrix.b, matrix.a) * (180 / Math.PI);

    return {
      x: matrix.e + (translate[0] || 0),
      y: matrix.f + (translate[1] || 0),
      angle: rotation + (Number.parseFloat(css.rotate) || 0),
      scaleX: Math.hypot(matrix.a, matrix.b) * scale,
      scaleY: Math.hypot(matrix.c, matrix.d) * (factors[1] ?? scale),
    };
  }

  function premultiply(match: string) {
    const rgba = (match.match(units) ?? []).map(Number);
    const alpha = rgba[3] ?? 1;
    return [rgba[0] * alpha, rgba[1] * alpha, rgba[2] * alpha, alpha].join(" ");
  }

  function values(element: Element, pseudo: string, keys: string[], general: boolean) {
    const css = getComputedStyle(element, pseudo || null);
    const fields = new Set(general ? [...transforms, ...positional, ...keys] : keys);
    const result: Values = {};
    if (transforms.some((key) => fields.has(key))) {
      for (const [key, value] of Object.entries(transform(css))) {
        if (fields.has(key)) {
          result[key] = value;
        }
      }
    }

    for (const key of fields) {
      if (transforms.includes(key)) {
        continue;
      }

      const kebab = key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
      const resolved = css.getPropertyValue(kebab);
      if (resolved.includes("url(")) {
        continue;
      }

      const value = resolved.replace(/rgba?\([^)]+\)/g, premultiply);
      const components = (value.match(units) ?? []).map(Number);
      if (components.length === 1) {
        result[key] = components[0];
      } else {
        components.forEach((number, i) => {
          result[`${key}[${i}]`] = number;
        });
      }
    }

    return result;
  }

  function affected(
    element: Element,
    names: string[],
    watch: (target: Element, pseudo: string, key: string) => void,
  ) {
    const scope = element.getRootNode();
    const root = scope instanceof ShadowRoot ? scope : element.ownerDocument;
    const fields = window.atlasDependencies(root, names);
    if (!fields.length) {
      return;
    }

    for (const target of [element, ...element.querySelectorAll("*")]) {
      for (const pseudo of ["", "::before", "::after"]) {
        if (
          pseudo &&
          ["normal", "none"].includes(getComputedStyle(target, pseudo).content)
        ) {
          continue;
        }

        for (const key of fields) {
          watch(target, pseudo, key);
        }
      }
    }
  }

  window.atlasStyles = { channels, values, affected };
}
