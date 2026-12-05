import { object, text } from "../data";

export async function submitAssessment(
  endpoint: string,
  version: string,
  answers: { id: string; choice: string }[],
) {
  try {
    const response = await fetch(`/api${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ version, answers }),
      signal: AbortSignal.timeout(20_000),
    });
    const data = object(await response.json());

    if (!response.ok) {
      return {
        error:
          text(object(data.error).message) || "Não foi possível corrigir a aferição.",
      };
    }

    return { data };
  } catch {
    return { error: "Não foi possível conectar para corrigir a aferição." };
  }
}
