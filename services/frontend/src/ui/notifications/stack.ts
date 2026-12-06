import { useLayoutEffect, useRef, useState } from "react";

export function useStack(active: boolean) {
  const origin = useRef<HTMLSpanElement>(null);
  const [host, setHost] = useState<HTMLElement | null>(null);

  useLayoutEffect(() => {
    if (active && origin.current) {
      const stack = acquireStack(origin.current.ownerDocument);
      setHost(stack.element);
      return stack.release;
    }

    setHost(null);
  }, [active]);

  return { origin, host };
}

const stacks = new WeakMap<Document, ToastStack>();

function acquireStack(doc: Document) {
  const stack = stacks.get(doc) ?? new ToastStack(doc);
  stacks.set(doc, stack);
  stack.users++;

  return {
    element: stack.element,
    release() {
      if (--stack.users === 0) {
        stack.remove();
        stacks.delete(doc);
      }
    },
  };
}

class ToastStack {
  readonly element: HTMLDivElement;
  users = 0;

  constructor(private readonly doc: Document) {
    this.element = doc.createElement("div");
    this.element.className = "toast";
    this.element.setAttribute("popover", "manual");
    this.position();
    doc.addEventListener("toggle", this.onToggle, true);
  }

  remove() {
    this.observer.disconnect();
    this.doc.removeEventListener("toggle", this.onToggle, true);
    this.element.remove();
  }

  private readonly observer = new MutationObserver(() => {
    if (!this.element.isConnected) {
      this.position();
    }
  });

  private readonly onToggle = (event: Event) => {
    if (event.target instanceof HTMLDialogElement) {
      this.position(event.target);
    }
  };

  private position(dialog?: HTMLDialogElement) {
    const parent =
      (dialog?.matches(":modal") && dialog) ||
      this.doc.activeElement?.closest("dialog:modal") ||
      Array.from(this.doc.querySelectorAll("dialog:modal")).at(-1) ||
      this.doc.body;

    if (this.element.parentElement !== parent) {
      this.observer.disconnect();
      parent.append(this.element);
      this.element.showPopover?.();
      if (parent !== this.doc.body) {
        this.observer.observe(this.doc.body, { childList: true, subtree: true });
      }
    }
  }
}
