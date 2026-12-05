import type { CDPSession, Frame } from "@playwright/test";

export async function scanFrame(
  frame: Frame,
  client: CDPSession | null,
  route: number[],
) {
  if (!client) {
    return frame.locator("*").evaluateAll(scan);
  }

  const expression = `(() => {
    const view = ${JSON.stringify(route)}.reduce((host, index) => host.frames[index], window);
    const nodes = [];
    const walk = root => {
      for (const node of root.querySelectorAll("*")) {
        nodes.push(node);
        if (node.shadowRoot) walk(node.shadowRoot);
      }
    };
    walk(view.document);
    return (${scan.toString()})(nodes, node => {
      const events = getEventListeners(node);
      return !!(events.click || events.dblclick || events.pointerup || events.mousedown ||
        events.pointerdown || events.touchend || events.mouseup);
    });
  })()`;
  const result = await client.send("Runtime.evaluate", {
    expression,
    includeCommandLineAPI: true,
    returnByValue: true,
  });
  if (result.exceptionDetails) {
    throw new Error("Não foi possível ler os controles do documento no Chromium.");
  }

  return result.result.value as ReturnType<typeof scan>;
}

function scan(elements: Element[], registered?: (node: Element) => boolean) {
  const selector = [
    "a[href],area[href],button,input,select,textarea,summary,label[for]",
    "[tabindex]:not([tabindex='-1']),[contenteditable]:not([contenteditable='false'])",
    "[popovertarget],[commandfor],[onclick],[ondblclick],[onpointerup],[onpointerdown]",
    "[onmousedown],[onmouseup],[ontouchend]",
    "audio[controls],video[controls]",
  ].join(",");
  const roles = new Set(
    "button link checkbox radio switch textbox searchbox combobox listbox option tab menuitem menuitemradio menuitemcheckbox slider spinbutton treeitem scrollbar".split(
      " ",
    ),
  );
  const parent = (node: Element) =>
    node.parentElement ?? ((node.getRootNode() as ShadowRoot).host || null);

  function visible(node: Element) {
    const rect = node.getBoundingClientRect();

    return (
      rect.width > 0 &&
      rect.height > 0 &&
      node.checkVisibility({ opacityProperty: true, visibilityProperty: true })
    );
  }

  function eligible(node: Element) {
    for (let entry: Element | null = node; entry; entry = parent(entry)) {
      if (entry.matches("[inert],[hidden],[aria-disabled='true']")) {
        return false;
      }
    }

    return !node.matches(":disabled,input[type='hidden']");
  }

  function semantic(node: Element) {
    return node.matches(selector) || roles.has(node.getAttribute("role") || "");
  }

  function path(node: Element): string {
    const steps: string[] = [];
    let current: Element | null = node;
    while (current) {
      const root = current.getRootNode();
      const tag = CSS.escape(current.localName);
      if (!(root as ShadowRoot).host && current.id && !current.id.includes(">>")) {
        const id = `#${CSS.escape(current.id)}`;
        if ((root as Document | ShadowRoot).querySelectorAll(id).length === 1) {
          steps.unshift(id);
          break;
        }
      }

      let index = 1;
      for (
        let sibling = current.previousElementSibling;
        sibling;
        sibling = sibling.previousElementSibling
      ) {
        if (sibling.localName === current.localName) {
          index++;
        }
      }
      steps.unshift(`${tag}:nth-of-type(${index})`);
      current = current.parentElement;
    }

    const root = node.getRootNode();
    const prefix = (root as ShadowRoot).host
      ? `${path((root as ShadowRoot).host)} >> css=:scope > `
      : "css:light=";

    return prefix + steps.join(" > ");
  }

  const seen = new Set<Element>();
  const result = [];
  for (const element of elements) {
    const label = element.localName === "label";
    const control = label ? (element as HTMLLabelElement).control : element;
    if (!control || !eligible(control) || seen.has(control)) {
      continue;
    }

    const hit = label && !visible(control) ? element : control;
    if (!visible(hit) || (label && hit === control)) {
      continue;
    }

    const node = control as HTMLElement;
    const delegated = node.matches("html,body") || Boolean(node.querySelector("main"));
    const handler =
      !delegated &&
      (node.onclick || node.onpointerup || node.onmousedown || registered?.(node));
    const explicit = semantic(node) || !!handler;
    if (!explicit) {
      const ancestor = parent(node);
      if (
        node.closest("label") ||
        getComputedStyle(node).cursor !== "pointer" ||
        (ancestor &&
          (getComputedStyle(ancestor).cursor === "pointer" || semantic(ancestor)))
      ) {
        continue;
      }
    }

    seen.add(control);
    const source = path(control);
    result.push({ target: hit === control ? source : path(hit), source });
  }

  return result;
}
