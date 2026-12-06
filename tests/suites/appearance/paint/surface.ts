import type { Locator } from "@playwright/test";

export function readPaint(region: Locator, viewport = false) {
  return region.evaluate((root, limited) => {
    const box = root.getBoundingClientRect();
    const left = limited ? 0 : Math.round(box.left);
    const top = limited ? 0 : Math.round(box.top);
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    const ink = canvas.getContext("2d", { willReadFrequently: true });
    const cache = new Map<string, string>();
    const points: {
      key: string;
      colors: Record<string, string>;
      backdrop?: string;
      area: [number, number, number, number];
    }[] = [];
    const functional =
      /#[\da-f]+\b|(?:rgba?|hsla?|hwb|oklch|oklab|lab|lch|color)\([^()]+\)|transparent/gi;
    const landmark =
      "a,button,input,select,textarea,summary,article,section,tr,h1,h2,h3,h4,h5,h6,p,li,[role]";
    const shape = "path,rect,circle,ellipse,line,polyline,polygon,text,use";
    const clean = (value: string | null) =>
      (value ?? "").normalize("NFC").replace(/\s+/g, " ").trim().slice(0, 80);

    function canonical(token: string) {
      const known = cache.get(token);
      if (known !== undefined) {
        return known;
      }

      if (!CSS.supports("color", token)) {
        return "";
      }

      if (!ink) {
        return token;
      }

      ink.fillStyle = token;
      const serialized = ink.fillStyle;
      const rgba = serialized.match(/^rgba?\(([^)]+)\)$/);
      let color = serialized;
      if (rgba) {
        const [red, green, blue, alpha = 1] = rgba[1].split(",").map(Number);
        color = hex([red, green, blue, alpha * 255]);
      } else if (!serialized.startsWith("#")) {
        ink.clearRect(0, 0, 1, 1);
        ink.fillRect(0, 0, 1, 1);
        color = hex(Array.from(ink.getImageData(0, 0, 1, 1).data));
      }

      cache.set(token, color);

      return color;
    }

    function hex([red, green, blue, alpha]: number[]) {
      const opacity = Math.round(alpha);
      const channels = [red, green, blue, ...(opacity < 255 ? [opacity] : [])];
      return opacity
        ? `#${channels.map((value) => Math.round(value).toString(16).padStart(2, "0")).join("")}`
        : "";
    }

    const names = new Map<Element, string>();

    function label(element: Element) {
      const owner = element.closest(landmark);
      const content =
        ownText(element) ||
        (element.childElementCount <= 2 ? clean(element.textContent) : "");
      const describe = (name: string) =>
        content && element !== owner ? `${name} / «${content}»` : name;

      if (!owner) {
        return describe(root.localName);
      }

      const known = names.get(owner);
      if (known) {
        return describe(known);
      }

      const walker = document.createTreeWalker(owner, NodeFilter.SHOW_TEXT);
      const words: string[] = [];
      while (walker.nextNode() && words.join("").length < 120) {
        const node = walker.currentNode;
        if (!node.parentElement?.closest("[aria-hidden=true],[hidden],[inert]")) {
          words.push(node.textContent ?? "");
        }
      }

      const name = clean(owner.getAttribute("aria-label") || words.join(""));
      const role = owner.getAttribute("role") || owner.localName;
      const value = name ? `${role} «${name}»` : role;
      names.set(owner, value);

      return describe(value);
    }

    function ownText(element: Element) {
      return clean(
        [...element.childNodes]
          .filter((node) => node.nodeType === Node.TEXT_NODE)
          .map((node) => node.textContent)
          .join(" "),
      );
    }

    function visible(element: Element, bounds: DOMRect) {
      if (
        !element.checkVisibility({ opacityProperty: true, visibilityProperty: true }) ||
        element.closest("defs,clipPath,mask,pattern,[hidden]") ||
        bounds.right <= (limited ? 0 : box.left) ||
        bounds.left >= (limited ? innerWidth : box.right) ||
        bounds.bottom <= (limited ? 0 : box.top) ||
        bounds.top >= (limited ? innerHeight : box.bottom)
      ) {
        return false;
      }

      return (
        !element.closest("[inert]") &&
        !/^inset\(50%\)/.test(getComputedStyle(element).clipPath)
      );
    }

    function translucent(color: string, amount: number) {
      if (!color || amount === 1) {
        return color;
      }

      const alpha = color.length === 9 ? Number.parseInt(color.slice(7), 16) : 255;
      const effective = Math.round(alpha * amount);
      return effective
        ? color.slice(0, 7) + effective.toString(16).padStart(2, "0")
        : "";
    }

    function svgPaint(element: Element, value: string, opacity: number) {
      const id = value.match(/url\(["']?[^)]*#([^)"']+)/)?.[1];
      const tree = element.getRootNode();
      const target =
        id && (tree instanceof ShadowRoot || tree instanceof Document)
          ? tree.getElementById(id)
          : null;
      if (target?.matches("linearGradient,radialGradient")) {
        return [...target.querySelectorAll("stop")]
          .map((stop) => {
            const css = getComputedStyle(stop);
            return translucent(
              canonical(css.stopColor),
              opacity * Number(css.stopOpacity),
            );
          })
          .join(", ");
      }

      return value && value !== "none" && !id
        ? translucent(canonical(value), opacity)
        : "";
    }

    function colorsOf(element: Element, pseudo: string, css: CSSStyleDeclaration) {
      const colors: Record<string, string> = {};

      function set(field: string, value: string) {
        const stops = value.match(functional)?.map(canonical);
        const color = stops?.some(Boolean) ? stops.join(", ") : "";
        if (color) {
          colors[field] = color;
        }
      }

      const text = pseudo
        ? !['""', "''", "normal", "none"].includes(css.content)
        : ownText(element) || element.matches("input,textarea,select");
      if (text) {
        set("color", css.webkitTextFillColor || css.color);
        set("text-shadow", css.textShadow);
        if (css.textDecorationLine !== "none") {
          set("text-decoration-color", css.textDecorationColor);
        }
      }

      set("background-color", css.backgroundColor);
      if (/gradient\(/.test(css.backgroundImage)) {
        set("background-image", css.backgroundImage);
      }

      for (const side of ["top", "right", "bottom", "left"]) {
        if (
          parseFloat(css.getPropertyValue(`border-${side}-width`)) > 0 &&
          !["none", "hidden"].includes(css.getPropertyValue(`border-${side}-style`))
        ) {
          set(`border-${side}-color`, css.getPropertyValue(`border-${side}-color`));
        }
      }

      if (css.outlineStyle !== "none" && parseFloat(css.outlineWidth) > 0) {
        set("outline-color", css.outlineColor);
      }

      set("box-shadow", css.boxShadow);
      if (css.filter.includes("drop-shadow(")) {
        set("drop-shadow", css.filter);
      }

      if (!pseudo && element instanceof SVGElement && element.matches(shape)) {
        const fill =
          element.localName !== "line" &&
          svgPaint(element, css.fill, Number(css.fillOpacity));
        const stroke =
          parseFloat(css.strokeWidth) > 0 &&
          svgPaint(element, css.stroke, Number(css.strokeOpacity));

        if (fill) {
          colors.fill = fill;
        }

        if (stroke) {
          colors.stroke = stroke;
        }
      }

      return colors;
    }

    function backdrop(element: Element) {
      for (let parent = element.parentElement; parent; parent = parent.parentElement) {
        const color = canonical(getComputedStyle(parent).backgroundColor);
        if (color) {
          return color;
        }
      }

      return "#ffffff";
    }

    const visit = (element: Element) => {
      const bounds = element.getBoundingClientRect();
      if (visible(element, bounds)) {
        for (const pseudo of ["", "::before", "::after"]) {
          const css = getComputedStyle(element, pseudo || null);
          if (
            pseudo &&
            (["normal", "none"].includes(css.content) ||
              css.display === "none" ||
              css.visibility !== "visible" ||
              Number(css.opacity) === 0)
          ) {
            continue;
          }

          const colors = colorsOf(element, pseudo, css);
          const surface =
            !pseudo &&
            (element.matches(landmark) ||
              parseFloat(css.borderTopWidth) > 0 ||
              parseFloat(css.paddingTop) > 0 ||
              parseFloat(css.paddingInlineStart) > 0);
          if (Object.keys(colors).length || surface) {
            const svg =
              !pseudo && element instanceof SVGElement
                ? ` / svg ${element.localName}`
                : "";
            const stroke = colors.stroke ? Number.parseFloat(css.strokeWidth) / 2 : 0;
            points.push({
              key: label(element) + svg + pseudo,
              colors,
              backdrop:
                !colors["background-color"] && surface ? backdrop(element) : undefined,
              area: [
                bounds.left - left - stroke,
                bounds.top - top - stroke,
                bounds.width + stroke * 2,
                bounds.height + stroke * 2,
              ],
            });
          }
        }
      }

      for (const child of element.children) {
        visit(child);
      }

      if (element.shadowRoot) {
        for (const child of element.shadowRoot.children) {
          visit(child);
        }
      }
    };

    visit(root);
    return points;
  }, viewport);
}

export type Paint = Awaited<ReturnType<typeof readPaint>>;
