import { palette } from "./color";

export function sample(anchor: Element) {
  const probe = document.createElement("span");
  const host = anchor.parentElement ?? document.body;

  probe.hidden = true;
  host.append(probe);

  try {
    return palette((token) => {
      probe.style.color = `var(${token})`;

      return getComputedStyle(probe).color;
    });
  } finally {
    probe.remove();
  }
}
