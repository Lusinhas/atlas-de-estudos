import { brandIcons } from "./policy";

const personal = /\sdata-student="/u;
const anonymous = /\sdata-session="none"/u;

export async function fetchShell(url: string) {
  const response = await fetch(url, {
    credentials: "omit",
    redirect: "error",
    cache: "no-store",
  });

  if (!response.ok || response.headers.get("x-atlas-offline") !== "public") {
    return null;
  }

  const markup = await response.text();

  if (!accountFree(markup)) {
    return null;
  }

  return new Response(markup, {
    status: response.status,
    statusText: response.statusText,
    headers: response.headers,
  });
}

export async function shellIcons(shell: Response) {
  return brandIcons(await shell.clone().text());
}

export function accountFree(markup: string) {
  return anonymous.test(markup) && !personal.test(markup);
}
