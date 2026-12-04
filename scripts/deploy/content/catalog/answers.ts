import { type Bank, fields, identity, Table } from "../schema";

export function answers(source: Bank) {
  const choices = source.questions.flatMap((row) =>
    row.choices.map((choice) => ({
      id: identity("choice", row.sourceKey + "/" + choice.letter),
      question_id: identity("question", row.sourceKey),
      ...fields(choice, "letter", "content", "position"),
      asset_id: null,
    })),
  );
  const solutions = source.questions.flatMap((row) => {
    const item = row.solution;

    if (!item) {
      return [];
    }

    return [
      {
        id: identity("solution", row.sourceKey),
        question_id: identity("question", row.sourceKey),
        ...fields(item, "title", "steps", "why", "parts", "author", "kind"),
        ...fields(item, "sourceProvider", "sourceUrl", "sourcePage"),
        created_at: source.manifest.createdAt,
      },
    ];
  });

  return [
    new Table("question_choices", choices),
    new Table("question_solutions", solutions),
  ];
}
