import { brandIcons } from "./policy";

const personal = /\sdata-student="/u;
const anonymous = /\sdata-session="none"/u;

export interface Loaded {
  shell: Response | null;
  exposed: boolean;
}

export async function fetchShell(url: string) {
  return (await loadShell(url)).shell;
}

export async function loadShell(url: string): Promise<Loaded> {
  const response = await fetch(url, {
    credentials: "omit",
    redirect: "error",
    cache: "no-store",
  });

  if (!response.ok) {
    return { shell: null, exposed: response.status === 403 };
  }

  const markup = await response.text();

  if (response.headers.get("x-atlas-offline") !== "public" || !accountFree(markup)) {
    return { shell: null, exposed: true };
  }

  const shell = new Response(markup, {
    status: response.status,
    statusText: response.statusText,
    headers: response.headers,
  });

  return { shell, exposed: false };
}

export async function shellIcons(shell: Response) {
  return brandIcons(await shell.clone().text());
}

export function accountFree(markup: string) {
  return anonymous.test(markup) && !personal.test(markup);
}
