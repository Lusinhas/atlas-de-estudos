const captured = new Map<string, string>();

export function captureProse(root: ParentNode) {
  for (const element of root.querySelectorAll<HTMLElement>("[data-prose]")) {
    captured.set(element.dataset.prose ?? "", element.innerHTML);
  }
}

export function capturedProse(key: string) {
  return captured.get(key) ?? "";
}
