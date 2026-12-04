const shown = `CASE block.value->>'$.type'
  WHEN 'paragraph' THEN CASE WHEN block.value->>'$.role' IS NOT 'note'
    THEN block.value->>'$.text' END
  WHEN 'quote' THEN block.value->>'$.text'
  WHEN 'callout' THEN block.value->>'$.text'
  WHEN 'formula' THEN coalesce(nullif(block.value->>'$.label',''),block.value->>'$.tex')
  WHEN 'figure' THEN coalesce(nullif(block.value->>'$.asset.caption',''),
    block.value->>'$.asset.alt')
  WHEN 'list' THEN (SELECT group_concat(value,' ') FROM json_each(block.value,'$.items')
    WHERE type='text')
  WHEN 'table' THEN coalesce(nullif(block.value->>'$.caption',''),
    (SELECT group_concat(value,' ') FROM json_each(block.value,'$.headers')))
END`;

export function statementPreview(alias: "q" | "x", limit: number) {
  const field = `${alias}.statement`;
  const document = `CASE WHEN json_valid(${field}) THEN ${field} ELSE '[]' END`;

  const legacy = alias === "x" ? `nullif(trim(${alias}.statement_text),''),` : "";

  return `substr(coalesce((SELECT group_concat(line,' ') FROM (
    SELECT nullif(trim(substr(${shown},1,${limit})),'') AS line
    FROM json_tree(${document}) block WHERE block.type='object' AND line IS NOT NULL
    LIMIT 4)),nullif(trim(json_extract(${document},'$[0].text')),''),
      ${legacy}'Questão '||${alias}.number),1,${limit})`;
}
