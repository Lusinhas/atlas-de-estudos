import type { Question } from "../../runtime";

const gymnastics = "unicamp-2005-discursiva-fisica-01";
const original = "media/521974746f96c3bd2b4a340e.webp";
const enlarged = "media/846b975ab874ddc739263d6c.webp";

export function illustration(question: Question): Question {
  if (question.sourceKey !== gymnastics) {
    return question;
  }

  const blocks = question.statement;
  const index = (key: string) =>
    blocks.findIndex((block) => block.type === "figure" && block.asset.key === key);
  const first = index(original);
  const second = index(enlarged);
  const graph = blocks[second];

  if (first < 0 || second <= first || !graph) {
    return question;
  }

  const statement = [...blocks];
  statement[first] = graph;
  statement.splice(second, 1);

  return { ...question, statement };
}
