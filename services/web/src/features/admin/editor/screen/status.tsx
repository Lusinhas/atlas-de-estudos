import type { EditorialRecord } from "../data";

export function Transcription({ record }: { record?: EditorialRecord }) {
  const status = transcription(record);
  return (
    <>
      <p>
        Transcrição: {status === "verified" ? "Verificada" : "Pendente de conferência"}
      </p>
      <label className="field">
        Conferência da transcrição
        <select name="transcriptionStatus" defaultValue="">
          <option value="">Manter o fluxo de conferência</option>
          <option value="pending">Marcar como pendente</option>
          <option value="verified">Marcar como verificada</option>
        </select>
      </label>
      <p>Alterar o enunciado ou o texto de apoio exige uma nova conferência.</p>
    </>
  );
}

export function transcription(record?: Record<string, unknown>) {
  const metadata = record?.metadata;

  if (
    typeof metadata !== "object" ||
    metadata === null ||
    !("transcription" in metadata)
  ) {
    return;
  }

  const value = metadata.transcription;
  if (typeof value === "object" && value !== null && "status" in value) {
    return value.status;
  }
}

export function Publication({ record }: { record?: EditorialRecord }) {
  const published =
    typeof record?.publishedAt === "string" && record.publishedAt.length > 0;

  return (
    <label className="field">
      Publicação da aula
      <select name="publication" defaultValue="">
        <option value="">
          {published ? "Manter publicada" : "Manter em rascunho"}
        </option>
        <option value={published ? "draft" : "published"}>
          {published ? "Retirar de publicação" : "Publicar aula"}
        </option>
      </select>
    </label>
  );
}
