import { Filter } from "../../runtime";
import { actions, fold, resources } from "./labels";

const vocabulary = [...actions.entries, ...resources.entries];

export const auditText = "action||' '||resource_type||' '||coalesce(resource_id,'')";

export function auditAliases(text: string) {
  const filter = new Filter();
  const words = [...new Set(text.toLowerCase().split(/\s+/u))];
  const known = words
    .map(fold)
    .filter((word) => vocabulary.some((v) => v.terms.includes(word)));
  const other = words.filter((word) => !known.includes(fold(word)));
  const choices = matches(known);

  if (choices.clauses.length) {
    const clauses = [
      `(${choices.clauses.join(" OR ")})`,
      ...other.map(() => `instr(lower(${auditText}),?)>0`),
    ];

    filter.add(`(${clauses.join(" AND ")})`, ...choices.args, ...other);
  }

  if (other.length && /\s/u.test(text)) {
    const readable = `replace(replace(${auditText},'_',' '),'-',' ')`;

    filter.add(`instr(lower(${readable}),lower(?))>0`, text);
  }

  return filter;
}

function matches(words: string[]) {
  const filter = new Filter();

  if (!words.length) {
    return filter;
  }

  const covers = (text: string) => words.every((word) => text.includes(word));
  const pairs: string[][] = [];

  for (const action of actions.entries.filter((a) => !covers(a.terms))) {
    for (const resource of resources.entries.filter((r) => !covers(r.terms))) {
      if (covers(`${action.terms} ${resource.terms}`)) {
        pairs.push([action.code, resource.code]);
      }
    }
  }

  filter.list(
    "action",
    actions.entries.filter((a) => covers(a.terms)).map((a) => a.code),
  );
  filter.list(
    "resource_type",
    resources.entries.filter((r) => covers(r.terms)).map((r) => r.code),
  );

  const [pair] = pairs;

  if (pair && pairs.length === 1) {
    filter.add("(action=? AND resource_type=?)", ...pair);
  } else if (pairs.length) {
    filter.add(
      "(action,resource_type) IN (SELECT value->>0,value->>1 FROM json_each(?))",
      JSON.stringify(pairs),
    );
  }

  return filter;
}
