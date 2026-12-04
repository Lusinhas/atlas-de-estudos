import { modes, single, standard } from "./names";

function words(column: string) {
  const marks = ["º", "ª", "°"];
  const dividers = ["·", "-", "–", "—", ":", "/"];
  let value = `lower(trim(${column}))`;

  for (const mark of marks) {
    value = `replace(${value},'${mark}','')`;
  }

  for (const divider of dividers) {
    value = `replace(${value},'${divider}',' ')`;
  }

  return `' '||${value}||' '`;
}

function day(column: string) {
  const ordinals = ["primeiro", "segundo", "terceiro", "quarto"];
  const cases = ordinals.map((ordinal, index) => {
    const n = index + 1;
    const names = [`${n} dia`, `${n}o dia`, `dia ${n}`, `${ordinal} dia`];
    const matches = names.map((name) => `instr(${column},' ${name} ')`);

    return `WHEN ${matches.join(" OR ")} THEN '${n}º dia'`;
  });

  return `CASE ${cases.join("\n")} END`;
}

export const phaseLabel = `CASE
  WHEN e.phase IN (${standard}) THEN e.phase
  WHEN e.phase IN ('Etapa única','Prova única','Fase única','Exame único')
    AND i.slug<>'enem' AND e.kind<>'enem' THEN 'Fase única'
  ELSE (
  WITH terms AS MATERIALIZED (SELECT ${words("e.phase")} AS phase,
    ${words("e.booklet")} AS booklet)
  SELECT CASE
    WHEN phase GLOB ' [1-9] fase *' OR phase GLOB ' [1-9]a fase *'
      THEN substr(trim(phase),1,1)||'ª fase'
    WHEN phase GLOB ' [1-9] etapa *' OR phase GLOB ' [1-9]a etapa *'
      THEN substr(trim(phase),1,1)||'ª etapa'
    WHEN e.kind='enem' OR i.slug='enem'
      THEN coalesce(${day("phase")},${day("booklet")})
    WHEN trim(replace(replace(phase,'Ú','ú'),'Í','í')) IN (${single})
      THEN 'Fase única'
    WHEN trim(phase) IN (${modes}) OR phase GLOB '* caderno *' OR trim(phase)=''
      OR trim(phase) GLOB 'aplicaç*' OR trim(phase) GLOB 'reaplicaç*'
      THEN coalesce(${day("phase")},${day("booklet")})
    ELSE coalesce(${day("phase")},nullif(trim(e.phase),''))
  END FROM terms) END`;
