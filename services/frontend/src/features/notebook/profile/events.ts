import { profile } from "./state";

const name = "atlas-notebook-owner";

export async function activeOwner() {
  return (await profile()).owner;
}

export function announceOwner(owner: string) {
  if (typeof BroadcastChannel !== "undefined") {
    const channel = new BroadcastChannel(name);
    channel.postMessage(owner);
    channel.close();
  } else {
    window.dispatchEvent(new CustomEvent(name, { detail: owner }));
  }
}

export function onOwnerChange(listener: (owner: string) => void) {
  if (typeof BroadcastChannel !== "undefined") {
    const channel = new BroadcastChannel(name);
    channel.onmessage = (event) => {
      if (typeof event.data === "string") {
        listener(event.data);
      }
    };

    return () => channel.close();
  }

  const handler = (event: Event) => listener((event as CustomEvent<string>).detail);
  window.addEventListener(name, handler);

  return () => window.removeEventListener(name, handler);
}
