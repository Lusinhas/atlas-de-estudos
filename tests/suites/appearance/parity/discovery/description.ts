export function describe([element]: Element[]) {
  if (!element?.isConnected) {
    return;
  }

  const node = element as HTMLElement;
  const role = node.getAttribute("role")?.split(/\s+/)[0] ?? "";
  const input = node instanceof HTMLInputElement ? node : undefined;
  const select = node instanceof HTMLSelectElement ? node : undefined;
  const button = node instanceof HTMLButtonElement ? node : undefined;
  const tag = node.localName;
  const owner =
    input?.form ??
    button?.form ??
    select?.form ??
    (node instanceof HTMLTextAreaElement ? node.form : null);
  const buttonType = button?.type === "submit" && !owner ? "button" : button?.type;
  const type = input?.type ?? buttonType ?? select?.type ?? tag;
  const clean = (text: string | null | undefined) =>
    (text ?? "").normalize("NFC").replace(/\s+/g, " ").trim();
  const labelled = (el: Element) =>
    clean(
      el
        .getAttribute("aria-labelledby")
        ?.split(/\s+/)
        .map(
          (id) =>
            (el.getRootNode() as Document | ShadowRoot).getElementById(id)?.textContent,
        )
        .join(" ") || el.getAttribute("aria-label"),
    );
  const labels = [
    ...(input?.labels ??
      select?.labels ??
      button?.labels ??
      (node instanceof HTMLTextAreaElement ? node.labels : []) ??
      []),
  ];
  const text = (el: Element, exclude: string) => {
    if (!el.querySelector(exclude)) {
      return el.textContent;
    }

    const clone = el.cloneNode(true) as Element;
    for (const field of clone.querySelectorAll(exclude)) {
      field.remove();
    }

    return clone.textContent;
  };
  const hidden = "[hidden],[inert],[aria-hidden=true]";
  const childControls =
    "a[href],button,input,select,textarea,summary,[role=button],[role=link]";
  const contents =
    !role && ["div", "span", "section", "main", "search", "nav"].includes(tag)
      ? `${hidden},${childControls}`
      : hidden;
  const name =
    labelled(node) ||
    clean(
      labels
        .map((label) => text(label, `input,select,textarea,button,${hidden}`))
        .join(" "),
    ) ||
    (input
      ? clean(
          input.alt ||
            (["button", "submit", "reset"].includes(type) ? input.value : ""),
        )
      : "") ||
    (select || input || node.isContentEditable || node instanceof HTMLTextAreaElement
      ? ""
      : clean(text(node, contents))) ||
    clean(
      node.getAttribute("title") ||
        node.getAttribute("placeholder") ||
        node.querySelector("img[alt]")?.getAttribute("alt"),
    );

  function url(raw: string | null) {
    if (!raw) {
      return "";
    }

    try {
      const link = new URL(raw, document.baseURI);
      if (link.protocol !== "http:" && link.protocol !== "https:") {
        return link.protocol;
      }

      const safe = new URLSearchParams();
      for (const [key, value] of link.searchParams) {
        if (
          /^(?:aba|tab|page|pagina|modo|etapa|examId|curso|tipo|formato|area)$/i.test(
            key,
          ) &&
          /^[\p{L}\d_-]{1,100}$/u.test(value)
        ) {
          safe.append(key, value);
        }
      }
      safe.sort();
      const origin = link.origin === location.origin ? "" : link.origin;
      return origin + link.pathname + (safe.size ? `?${safe}` : "");
    } catch {
      return "";
    }
  }

  const route = url(node.getAttribute("href"));
  const contexts: string[] = [];
  let nearestGroup = "";
  const parent = (el: Element) =>
    el.parentElement ?? (el.getRootNode() as ShadowRoot).host ?? null;
  for (let el = parent(node); el; el = parent(el)) {
    if (
      el.matches(
        "header,main,footer,nav,dialog,[role=dialog],form,section,article,fieldset,li,tr,details",
      )
    ) {
      const title =
        labelled(el) ||
        clean(
          el.querySelector(
            ":scope > :is(h1,h2,h3,h4,legend,summary,th), :scope > header > :is(h1,h2,h3,h4)",
          )?.textContent,
        );
      const first = el.matches("li,tr")
        ? el.querySelector("strong,h3,h4,th,a[href]")
        : null;
      const group = title || (first !== node ? clean(first?.textContent) : "");
      nearestGroup ||= group;
      if (group || el.matches("header,main,footer,nav,dialog,form")) {
        contexts.unshift(group || el.localName);
      }
    }
  }

  const raw =
    select?.value ??
    (input && ["radio", "checkbox", "number", "range"].includes(type)
      ? input.value
      : "");
  function choice(value: string) {
    return value.startsWith("/")
      ? url(value)
      : /^[\p{L}\d .,+:_-]{1,96}$/u.test(value)
        ? value
        : "";
  }

  const value = select?.multiple
    ? JSON.stringify([...select.selectedOptions].map((option) => choice(option.value)))
    : choice(raw);
  const checked =
    input && ["checkbox", "radio"].includes(type)
      ? input.checked
      : node.hasAttribute("aria-checked")
        ? node.getAttribute("aria-checked") === "true"
        : null;
  const states: string[] = [];
  const popover = node.getAttribute("popovertarget");
  if (popover) {
    const target = (node.getRootNode() as Document | ShadowRoot).getElementById(
      popover,
    );
    states.push(`popover=${target?.matches(":popover-open") ?? false}`);
  }

  for (const key of [
    "pressed",
    "selected",
    "expanded",
    "checked",
    "current",
    "valuenow",
  ]) {
    if (node.hasAttribute(`aria-${key}`)) {
      states.push(`${key}=${node.getAttribute(`aria-${key}`)}`);
    }
  }

  if (checked !== null && !node.hasAttribute("aria-checked")) {
    states.push(`checked=${checked}`);
  }

  if (tag === "summary") {
    states.push(`open=${node.closest("details")?.open ?? false}`);
  }

  if (select || type === "number" || type === "range") {
    states.push(`value=${value}`);
  }

  return {
    tag,
    type,
    role,
    name,
    context: contexts.join(" › "),
    group: nearestGroup,
    destination: route,
    value,
    checked,
    state: states.sort().join("|"),
    field: clean(node.getAttribute("name")),
    formMethod: owner
      ? (node.getAttribute("formmethod") || owner.method).toUpperCase()
      : "",
    formAction: owner ? url(node.getAttribute("formaction") || owner.action) : "",
    editable: node.isContentEditable,
  };
}
