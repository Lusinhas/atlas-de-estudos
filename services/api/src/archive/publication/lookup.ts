import { Failure, first, missing } from "../../runtime";

export async function missingTranscription(
  db: D1Database,
  resource: "questions" | "essay_prompts",
  key: string,
): Promise<never> {
  const match = resource === "questions" ? "id=?1" : "(id=?1 OR slug=?1)";
  const row = await first(db, `SELECT 1 FROM ${resource} WHERE ${match} LIMIT 1`, key);

  if (!row) {
    missing();
  }

  throw new Failure(
    409,
    "PENDING_TRANSCRIPTION",
    "A transcrição deste conteúdo aguarda conferência com a prova original.",
  );
}
