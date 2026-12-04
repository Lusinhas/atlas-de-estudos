import type { Database } from "bun:sqlite";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const directory = join(import.meta.dir, "../../data/migrations");
const upgrade = "0008_transcription.sql";

export function beforeUpgrade(db: Database) {
  for (const name of readdirSync(directory).sort()) {
    if (name.endsWith(".sql") && name < upgrade) {
      db.exec(readFileSync(join(directory, name), "utf8"));
    }
  }

  db.exec(`INSERT INTO questions
    (rowid,id,source_key,exam_id,number,statement,metadata,created_at)
    VALUES (71,'q','raio','prova',3,'[{"type":"paragraph","text":"Qual medida?"}]',
      '{"credit":"Escola"}','antes'),
      (84,'legado','antiga','prova',5,'[]','metadado antigo','antes');
    INSERT INTO question_choices (id,question_id,letter,content)
      VALUES ('letra','q','A','[{"type":"paragraph","text":"Cinco metros."}]');
    INSERT INTO question_solutions (id,question_id,steps,parts,created_at)
      VALUES ('solucao','q','[]','[]','antes');
    INSERT INTO essay_prompts
      (rowid,id,source_key,slug,year,title,theme,context,created_at)
      VALUES (43,'p','pontes','pontes',2020,'Pontes','Convivência','[]','antes');
    INSERT INTO essay_models
      (id,prompt_id,slug,board,year,title,theme,content,comments,created_at)
      VALUES ('modelo','p','original','Escola',2020,'Caminhos','Convivência',
        '[]','[]','antes');
    INSERT INTO vault_records VALUES
      ('cofre','essay','rascunho','cifra','iv',2,
       'salvo',NULL,'aparelho','sincronizado');`);
}

export function migrate(db: Database) {
  db.exec(readFileSync(join(directory, upgrade), "utf8"));
}

export function history(db: Database) {
  const tables = [
    "questions",
    "question_choices",
    "question_solutions",
    "essay_models",
    "vault_records",
    "export_revision",
  ];

  return tables.map((name) =>
    db.query(`SELECT rowid AS sqlite_id,* FROM ${name} ORDER BY rowid`).all(),
  );
}
