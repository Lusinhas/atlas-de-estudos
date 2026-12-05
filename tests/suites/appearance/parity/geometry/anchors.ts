import type { Page } from "@playwright/test";

export function observeAnchors(page: Page) {
  return page.evaluate(() => {
    const selector =
      "main,header,footer,nav,aside,section,article,figure,form,details,summary,h1,h2,h3,h4,h5,h6,p,ul,ol,li,button,a,input,select,textarea,progress,img[alt],[role]";
    const clean = (value: string | null | undefined) =>
      value?.normalize("NFC").replace(/\s+/g, " ").trim() ?? "";
    const visible = (element: Element) =>
      element.checkVisibility({ visibilityProperty: true, opacityProperty: true }) &&
      !!element.getClientRects().length &&
      !element.closest("[hidden],[inert],[aria-hidden=true]");
    const name = (element: Element) => {
      const labels = element.getAttribute("aria-labelledby")?.split(/\s+/) ?? [];
      const labelled = labels
        .map((id) => document.getElementById(id)?.textContent)
        .join(" ");
      const associated =
        element instanceof HTMLInputElement ||
        element instanceof HTMLSelectElement ||
        element instanceof HTMLTextAreaElement
          ? [...(element.labels ?? [])].map((label) => label.textContent).join(" ")
          : "";
      const title = element.matches("article,section,figure")
        ? element.querySelector(":scope > :is(h1,h2,h3,figcaption,header)")?.textContent
        : element.matches("header,footer,main,nav,form,aside,ul,ol,details,li")
          ? element.querySelector(":scope > :is(summary,h2,h3,strong)")?.textContent
          : element.textContent;

      return (
        clean(element.getAttribute("aria-label")) ||
        clean(labelled) ||
        clean(associated) ||
        clean(title).slice(0, 120) ||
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
      previous?: string;
    }[] = [];

    for (const element of document.querySelectorAll(selector)) {
      if (!visible(element)) {
        continue;
      }

      const role = element.getAttribute("role") ?? element.tagName.toLowerCase();
      const label = name(element) || clean(element.getAttribute("alt"));
      const control = element.matches(
        "a,button,input,select,textarea,summary,img,[role]",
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
        previous: element.previousElementSibling
          ? found.get(element.previousElementSibling)
          : undefined,
      });
    }

    return { anchors, scroll: [scrollX, scrollY], viewport: [innerWidth, innerHeight] };
  });
}

export type Observation = Awaited<ReturnType<typeof observeAnchors>>;
