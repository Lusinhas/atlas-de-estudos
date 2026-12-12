import { account } from "./state";

export async function activeOwner() {
  return owner();
}

export function onOwnerChange(listener: (owner: string) => void) {
  const notify = () => listener(owner());

  window.addEventListener("atlas-session", notify);

  return () => window.removeEventListener("atlas-session", notify);
}

function owner() {
  return account() ?? "offline";
}
