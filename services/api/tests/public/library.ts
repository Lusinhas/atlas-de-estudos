import {
  essayLibraryDtoSchema,
  essayModelDetailDtoSchema,
  essayModelListDtoSchema,
  essayRepertoireDetailDtoSchema,
  trainingTrackDetailDtoSchema,
} from "@atlas/core";

import { type Client, confirm } from "../fixtures";

export async function library(client: Client) {
  const db = client.env.DB;
  const date = "2025-02-01T12:00:00.000Z";
  const track = crypto.randomUUID();
  const stage = crypto.randomUUID();

  await db.batch([
    db
      .prepare(`INSERT INTO essay_models(id,slug,year,title,theme,content,comments,
      institution_id,board,created_at)
      VALUES(?,'cultura--popular',2024,'Cultura','Memória','[]','[]',
        (SELECT id FROM institutions WHERE slug='fuvest'),'FUVEST',?)`)
      .bind(crypto.randomUUID(), date),
    db
      .prepare(`INSERT INTO essay_repertoires(id,slug,name,uses,created_at)
      VALUES(?,'memoria','Memória','[]',?)`)
      .bind(crypto.randomUUID(), date),
    db
      .prepare(`INSERT INTO training_tracks(id,slug,title,created_at)
      VALUES(?,'leitura','Leitura',?)`)
      .bind(track, date),
    db
      .prepare(`INSERT INTO training_stages(id,track_id,slug,title,created_at)
      VALUES(?,?,'inicial','Inicial',?)`)
      .bind(stage, track, date),
    db
      .prepare(`INSERT INTO training_items(id,stage_id,kind,lesson_id,created_at)
      SELECT ?,?,'lesson',id,? FROM lessons WHERE published_at IS NOT NULL`)
      .bind(crypto.randomUUID(), stage, date),
  ]);

  const hub = essayLibraryDtoSchema.parse(await client.json("biblioteca-redacoes"));
  const model = essayModelDetailDtoSchema.parse(
    await client.json("modelos/cultura-popular"),
  );
  const reference = essayRepertoireDetailDtoSchema.parse(
    await client.json("repertorios/memoria"),
  );
  const training = trainingTrackDetailDtoSchema.parse(
    await client.json("treinos/leitura"),
  );

  confirm(
    hub.counts.models === 1 && model.urlSlug === "cultura-popular",
    "Modelo comentado",
  );
  confirm(reference.name === "Memória", "Repertório");
  confirm(
    training.stages[0]?.items[0]?.lesson?.courseSlug === "fisica",
    "Etapa de treino",
  );
  await combinedFilters(client, model.id);
}

async function combinedFilters(client: Client, id: string) {
  const options = Array.from({ length: 39 }, (_, index) => `banca-${index}`);
  const query = new URLSearchParams({
    instituicoes: ["fuvest", ...options].join(","),
    bancas: ["FUVEST", ...options].join(","),
    anos: Array.from({ length: 40 }, (_, index) => 2000 + index).join(","),
  });
  const result = await client.read(essayModelListDtoSchema, `modelos?${query}`);

  confirm(result.total === 1 && result.items[0]?.id === id, "Filtros combinados");
}
