type QuestionAlias = "parent" | "q" | "accepted";

export function disputedAnswer(alias: QuestionAlias) {
  const metadata = `${alias}.metadata`;

  return `(CASE WHEN json_valid(${metadata}) THEN
    json_type(${metadata},'$.keyDisputed') IS 'true' OR (
      ${metadata}->>'$.transcription.status' IS 'verified' AND
      json_type(${metadata},'$.transcription.keyDisputed') IS 'true')
    ELSE 0 END)`;
}

export function assessmentQuestion(alias: QuestionAlias) {
  return `${assessmentReference(alias)} AND NOT ${disputedAnswer(alias)}`;
}

export function assessmentReference(alias: QuestionAlias) {
  const letters = "('A','B','C','D','E')";

  return `${alias}.kind='objetiva' AND ${alias}.answer IN ${letters}
    AND (SELECT count(*) BETWEEN 2 AND 5
      AND max(c.letter=${alias}.answer)=1
      AND min(c.letter IN ${letters}
        AND (json_array_length(c.content)>0
          OR EXISTS (SELECT 1 FROM assets a WHERE a.id=c.asset_id)))=1
      FROM question_choices c WHERE c.question_id=${alias}.id)`;
}
