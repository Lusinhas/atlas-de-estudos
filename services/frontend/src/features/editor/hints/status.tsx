import { object } from "@/application/data/notebook";

import type { DeskItem } from "../access";

export function Transcription({ data }: { data: DeskItem }) {
  const state = object(object(data.metadata).transcription).status;

  return (
    <>
      <p>
        Transcrição: {state === "verified" ? "Verificada" : "Pendente de conferência"}
      </p>
      <label className="field">
        Conferência da transcrição
        <select name="transcriptionStatus" defaultValue="">
          <option value="">Manter o fluxo de conferência</option>
          <option value="pending">Marcar como pendente</option>
          <option value="verified">Marcar como verificada</option>
        </select>
      </label>
    </>
  );
}
