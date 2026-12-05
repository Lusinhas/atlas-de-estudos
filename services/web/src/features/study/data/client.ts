import { useEffect, useState } from "react";
import { useInitial } from "../initial";
import { object, type RecordData, text } from "./values";

type Result = { data: RecordData } | { message: string; status?: number };
type State = { endpoint: string; attempt: number; result: Result };

export function useResource(endpoint: string) {
  const [state, setState] = useState<State>();
  const [attempt, setAttempt] = useState(0);
  const initial = useInitial(endpoint);

  useEffect(() => {
    if (!endpoint || (initial && attempt === 0)) {
      return;
    }

    const request = new AbortController();
    void load(endpoint, request.signal).then((result) => {
      if (!request.signal.aborted) {
        setState({ endpoint, attempt, result });
      }
    });

    return () => request.abort();
  }, [endpoint, attempt, initial]);

  const result =
    state?.endpoint === endpoint && state.attempt === attempt
      ? state.result
      : initial && attempt === 0
        ? { data: initial }
        : undefined;

  return {
    data: result && "data" in result ? result.data : undefined,
    error: result && "message" in result ? result.message : undefined,
    status: result && "message" in result ? result.status : undefined,
    pending: Boolean(endpoint) && !result,
    retry() {
      setAttempt((previous) => previous + 1);
    },
  };
}

export async function load(endpoint: string, signal?: AbortSignal): Promise<Result> {
  try {
    const timeout = AbortSignal.timeout(20_000);
    const response = await fetch(`/api${endpoint}`, {
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
      headers: { Accept: "application/json" },
    });
    const data = object(await response.json());

    if (response.ok) {
      return { data };
    }

    return {
      status: response.status,
      message:
        text(object(data.error).message) ||
        (response.status === 404
          ? "Conteúdo não encontrado."
          : "Não foi possível carregar o acervo."),
    };
  } catch {
    return { message: "Não foi possível conectar ao acervo. Tente novamente." };
  }
}

export function withSearch(path: string, params: URLSearchParams) {
  const query = params.toString();

  return query ? `${path}?${query}` : path;
}
