import { useCallback, useRef, useState } from "react";
import type { Api } from "~/application/routing";

export async function read(api: Api, path: string) {
  const response = await api(path);

  if (!response.ok) {
    throw Object.assign(new Error(), { status: response.status });
  }

  return response.json();
}

export async function request(
  path: string,
  method: string,
  token: string,
  body?: unknown,
) {
  const data = body instanceof FormData ? body : JSON.stringify(body);
  const headers = new Headers({ "X-CSRF-Token": token });

  if (data && typeof data === "string") {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(`/api/admin/${path}`, {
    method,
    credentials: "same-origin",
    mode: "same-origin",
    redirect: "error",
    referrerPolicy: "no-referrer",
    cache: "no-store",
    headers,
    body: data,
  });
  const result = await res.json().catch(() => undefined);

  if (!res.ok || result === undefined) {
    const message = result?.error?.message;
    throw Object.assign(
      new Error(
        typeof message === "string" && message.trim()
          ? message
          : "Não foi possível concluir a ação.",
      ),
      {
        status: res.status,
      },
    );
  }

  return result;
}

export function useAction(successTone: "success" | "info" = "success") {
  const busy = useRef(false);
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  const [message, setMessage] = useState("");

  async function run(action: () => Promise<string | undefined>) {
    if (busy.current) {
      return;
    }

    busy.current = true;
    setPending(true);
    setFailed(false);
    setMessage("");

    try {
      setMessage((await action()) ?? "");
    } catch (error) {
      setFailed(true);
      setMessage(
        error instanceof Error ? error.message : "Não foi possível concluir a ação.",
      );
    } finally {
      busy.current = false;
      setPending(false);
    }
  }

  const dismiss = useCallback(() => setMessage(""), []);

  const notice = { message, dismiss, tone: failed ? "error" : successTone } as const;
  return { run, pending, notice };
}
