import { openChannel } from "~/features/identity/access";
import { scoped } from "~/features/identity/session/scope";
import { profile } from "./state";

const name = "atlas-notebook-owner";

export async function activeOwner() {
  return (await profile()).owner;
}

export function announceOwner(owner: string) {
  const channel = openChannel(scoped(name));
  if (channel) {
    channel.postMessage(owner);
    channel.close();
  } else {
    window.dispatchEvent(new CustomEvent(name, { detail: owner }));
  }
}

export function onOwnerChange(listener: (owner: string) => void) {
  const channel = openChannel(scoped(name));
  if (channel) {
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
