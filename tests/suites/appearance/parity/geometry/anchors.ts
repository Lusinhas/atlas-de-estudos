import type { Page } from "@playwright/test";

import { knownFooter } from "~/appearance/approved/footer";

export function observeAnchors(page: Page) {
  return page.evaluate((footerSelector) => {
    const footer = document.querySelector(footerSelector);
    const selector =
      "main,header,footer,nav,aside,section,article,figure,form,search,details,summary,h1,h2,h3,h4,h5,h6,p,ul,ol,li,button,a,input,select,textarea,progress,img[alt],[role]";
    const clean = (value: string | null | undefined) =>
      value?.normalize("NFC").replace(/\s+/g, " ").trim() ?? "";
    const visible = (element: Element) =>
      element.checkVisibility({ visibilityProperty: true, opacityProperty: true }) &&
      !!element.getClientRects().length &&
      !element.closest("[hidden],[inert],[aria-hidden=true]");
    const hidden = "[hidden],[inert],[aria-hidden=true]";
    const text = (element: Element | null, control?: Element) => {
      if (
        !element ||
        (!element.querySelector(hidden) && !(control && element.contains(control)))
      ) {
        return element?.textContent;
      }

      const walker = document.createTreeWalker(
        element,
        NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT,
        {
          acceptNode(node) {
            if (node instanceof Element) {
              return node === control || node.matches(hidden)
                ? NodeFilter.FILTER_REJECT
                : NodeFilter.FILTER_SKIP;
            }

            return NodeFilter.FILTER_ACCEPT;
          },
        },
      );
      let content = "";
      while (walker.nextNode()) {
        content += walker.currentNode.textContent;
      }

      return content;
    };
    const name = (element: Element) => {
      const labels = element.getAttribute("aria-labelledby")?.split(/\s+/) ?? [];
      const labelled = labels
        .map((id) => text(document.getElementById(id), element))
        .join(" ");
      const associated =
        element instanceof HTMLInputElement ||
        element instanceof HTMLSelectElement ||
        element instanceof HTMLTextAreaElement
          ? [...(element.labels ?? [])].map((label) => text(label, element)).join(" ")
          : "";
      const title = element.matches("article,section,figure")
        ? element.querySelector(":scope > :is(h1,h2,h3,figcaption,header)")
        : element.matches("header,footer,main,nav,form,search,aside,ul,ol,details,li")
          ? element.querySelector(":scope > :is(summary,h2,h3,strong)")
          : element.matches("select,textarea")
            ? null
            : element;

      return (
        clean(labelled) ||
        clean(element.getAttribute("aria-label")) ||
        clean(associated) ||
        clean(text(title)).slice(0, 120) ||
        clean(element.getAttribute("name"))
      );
    };

    const found = new Map<Element, string>();
    const occurrences = new Map<string, number>();
    const anchors: {
      key: string;
      width: number;
      height: number;
      left: number;
      right: number;
      top: number;
      bottom: number;
      focus: boolean;
      control: boolean;
      options?: {
        group: string;
        label: string;
        selected: boolean;
        disabled: boolean;
      }[];
      previous?: string;
      legacyFooter?: boolean;
    }[] = [];

    for (const element of document.querySelectorAll(selector)) {
      if (!visible(element)) {
        continue;
      }

      const role = element.getAttribute("role") ?? element.tagName.toLowerCase();
      const label = name(element) || clean(element.getAttribute("alt"));
      const control = element.matches(
        "a,button,input,select,textarea,summary,img,search,[role]",
      );
      if (!label && !control && !element.matches("main,header,footer,nav,aside")) {
        continue;
      }

      const landmark = element.closest("main,header,footer,nav,aside");
      const context = landmark
        ? `${landmark.tagName.toLowerCase()}:${name(landmark)}`
        : "";
      const id = `${context}/${role}:${label}`;
      const seen = occurrences.get(id) ?? 0;
      const key = `${id}#${seen}`;
      occurrences.set(id, seen + 1);
      found.set(element, key);
      const { width, height, left, right, top, bottom } =
        element.getBoundingClientRect();

      anchors.push({
        key,
        width,
        height,
        left,
        right,
        top,
        bottom,
        focus: document.activeElement === element,
        control,
        options:
          element instanceof HTMLSelectElement
            ? Array.from(element.options, (option) => ({
                group: clean(option.closest("optgroup")?.label),
                label: clean(option.label),
                selected: option.selected,
                disabled: option.matches(":disabled"),
              }))
            : undefined,
        legacyFooter: footer?.contains(element) || undefined,
        previous: element.previousElementSibling
          ? found.get(element.previousElementSibling)
          : undefined,
      });
    }

    return { anchors, scroll: [scrollX, scrollY], viewport: [innerWidth, innerHeight] };
  }, knownFooter);
}

export type Observation = Awaited<ReturnType<typeof observeAnchors>>;
