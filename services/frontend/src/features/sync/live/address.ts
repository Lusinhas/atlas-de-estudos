import { clientId } from "~/features/sync/client";

export function liveAddress(page: string, owner: string) {
  const url = new URL("/api/notebook/live", page);

  url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
  url.searchParams.set("client", clientId());
  url.searchParams.set("student", owner);

  return url;
}

export function parse(data: unknown): { type?: string; origin?: string } | null {
  if (typeof data !== "string") {
    return null;
  }

  try {
    return JSON.parse(data);
  } catch {
    return null;
  }
}
